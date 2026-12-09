from pathlib import Path

import joblib
import pandas as pd

from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status


# Load the trained models from the project's models folder.
MODEL_DIR = Path(settings.BASE_DIR).parent / "models"


def load_model(filename):
    model_path = MODEL_DIR / filename

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found: {model_path}"
        )

    return joblib.load(model_path)


course_model = load_model(
    "Dataset1_Course_Recommendation_model.joblib"
)

career_model = load_model(
    "Dataset2_Career_Prediction_model.joblib"
)

skill_gap_model = load_model(
    "Dataset3_Skill_Gap_Analysis_model.joblib"
)

readiness_model = load_model(
    "Dataset4_Career_Readiness_model.joblib"
)


@api_view(["GET"])
def api_status(request):
    return Response({
        "message": "AI Career Intelligence API is running.",
        "models_loaded": True,
        "available_services": [
            "course_recommendation",
            "career_prediction",
            "skill_gap_analysis",
            "career_readiness",
        ],
    })


@api_view(["POST"])
def recommend_course(request):
    required_fields = [
        "Education_Level",
        "KCSE_Grade",
        "Interest_Area",
        "Personality",
        "Math",
        "English",
        "Science",
        "Communication",
        "Problem_Solving",
    ]

    missing_fields = [
        field
        for field in required_fields
        if field not in request.data
    ]

    if missing_fields:
        return Response(
            {
                "error": "Some required fields are missing.",
                "missing_fields": missing_fields,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        student_data = {
            field: request.data[field]
            for field in required_fields
        }

        grade_map = {
            "A": 12, "A-": 11, "B+": 10,
            "B": 9, "B-": 8, "C+": 7,
            "C": 6, "C-": 5, "D+": 4,
            "D": 3, "D-": 2, "E": 1,
        }

        grade = str(student_data["KCSE_Grade"]).strip().upper()

        student_data["KCSE_Grade"] = grade

        input_data = pd.DataFrame([student_data])
        prediction = course_model.predict(input_data)[0]

        return Response({
            "recommended_course": str(prediction),
        })

    except (ValueError, TypeError) as error:
        return Response(
            {"error": f"Invalid input: {error}"},
            status=status.HTTP_400_BAD_REQUEST,
        )
