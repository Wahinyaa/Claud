
import uuid
import logging
from pathlib import Path

from docx import Document
from pypdf import PdfReader

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import StudentProfile

from .models import CVAnalysis
from .extraction import extract_cv_information
from .evaluation import evaluate_cv
from .skills_assessment import assess_cv_skills

from recommendations.models import AssessmentHistory


logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 5 * 1024 * 1024


# =========================================================
# HELPER FUNCTIONS
# =========================================================

def extract_pdf_text(file):
    """Extract readable text from a PDF document."""

    reader = PdfReader(file)

    if reader.is_encrypted:
        raise ValueError(
            "Password-protected PDFs are not supported."
        )

    return "\n".join(
        page.extract_text() or ""
        for page in reader.pages
    )


def extract_docx_text(file):
    """Extract text from DOCX paragraphs and tables."""

    document = Document(file)

    paragraphs = [
        paragraph.text.strip()
        for paragraph in document.paragraphs
        if paragraph.text.strip()
    ]

    table_text = []

    for table in document.tables:
        for row in table.rows:
            table_text.append(
                " | ".join(
                    cell.text.strip()
                    for cell in row.cells
                )
            )

    return "\n".join(paragraphs + table_text)


def synchronise_cv_skills(profile, extracted_data):
    """
    Synchronize extracted CV skills with the student profile.

    Existing manually entered skills are preserved.
    Duplicate skills are removed using case-insensitive matching.
    """

    structured_data = extracted_data.get(
        "structured_data",
        extracted_data
    )

    extracted_skills = structured_data.get("skills", [])

    if not isinstance(extracted_skills, list):
        extracted_skills = []

    existing_skills = profile.skills or []

    if not isinstance(existing_skills, list):
        existing_skills = []

    merged_skills = []
    seen = set()

    for skill in existing_skills + extracted_skills:

        if not isinstance(skill, str):
            continue

        skill = skill.strip()

        if not skill:
            continue

        skill_key = skill.casefold()

        if skill_key not in seen:
            seen.add(skill_key)
            merged_skills.append(skill)

    profile.skills = merged_skills

    profile.save(
        update_fields=["skills", "updated_at"]
    )

    return merged_skills


def ensure_student_account(request):
    """Prevent administrator accounts from using student CV endpoints."""

    return not (
        request.user.is_staff
        or request.user.is_superuser
    )


# =========================================================
# CV UPLOAD AND ANALYSIS
# =========================================================

class CVUploadView(APIView):

    parser_classes = [
        MultiPartParser,
        FormParser
    ]

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        if not ensure_student_account(request):
            return Response(
                {
                    "error": (
                        "Administrators cannot upload "
                        "student CVs."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        uploaded_file = request.FILES.get("file")

        if not uploaded_file:
            return Response(
                {
                    "error": "Please select a CV file."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        applicant_type = request.data.get(
            "applicant_type",
            ""
        ).strip().lower()

        if applicant_type not in [
            "university_student",
            "graduate"
        ]:
            return Response(
                {
                    "error": (
                        "Applicant type must be "
                        "university_student or graduate."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        target_career = request.data.get(
            "target_career",
            ""
        ).strip()

        if not target_career:
            target_career = None

        extension = Path(
            uploaded_file.name
        ).suffix.lower()

        if extension not in [".pdf", ".docx"]:
            return Response(
                {
                    "error": (
                        "Only PDF and DOCX files are supported."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if uploaded_file.size > MAX_FILE_SIZE:
            return Response(
                {
                    "error": (
                        "File size must not exceed 5 MB."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            # ---------------------------------------------
            # 1. Extract document text
            # ---------------------------------------------

            if extension == ".pdf":
                extracted_text = extract_pdf_text(
                    uploaded_file
                )

            else:
                extracted_text = extract_docx_text(
                    uploaded_file
                )

            if not extracted_text.strip():
                return Response(
                    {
                        "error": (
                            "No readable text was found. "
                            "Please upload a text-based "
                            "PDF or DOCX."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ---------------------------------------------
            # 2. Extract structured CV information
            # ---------------------------------------------

            structured_result = extract_cv_information(
                extracted_text
            )

            # ---------------------------------------------
            # 3. Evaluate CV
            # ---------------------------------------------

            evaluation_result = evaluate_cv(
                extracted_result=structured_result,
                applicant_type=applicant_type,
                target_career=target_career
            )

            # ---------------------------------------------
            # 4. Retrieve or create student profile
            # ---------------------------------------------

            uploaded_file.seek(0)

            with transaction.atomic():

                profile, _ = StudentProfile.objects.get_or_create(
                    user=request.user,
                    defaults={
                        "full_name": (
                            request.user.first_name
                            or request.user.username
                        )
                    }
                )

                # -----------------------------------------
                # 5. Save CV record
                # -----------------------------------------

                cv_record = CVAnalysis.objects.create(
                    user=request.user,
                    file=uploaded_file,
                    original_filename=uploaded_file.name,
                    file_type=extension.lstrip("."),
                    extracted_text=extracted_text,
                    extracted_data=structured_result,
                    analysis_results=evaluation_result,
                    status=CVAnalysis.Status.COMPLETED
                )

                # -----------------------------------------
                # 6. Synchronize extracted skills
                # -----------------------------------------

                synchronized_skills = synchronise_cv_skills(
                    profile,
                    structured_result
                )

            # ---------------------------------------------
            # 7. Return response
            # ---------------------------------------------

            return Response(
                {
                    "message": (
                        "CV uploaded and evaluated successfully."
                    ),
                    "cv_id": str(cv_record.id),
                    "filename": cv_record.original_filename,
                    "file_type": cv_record.file_type,
                    "status": cv_record.status,
                    "extracted_data": structured_result,
                    "analysis_results": evaluation_result,
                    "student_skills": synchronized_skills
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError as error:

            return Response(
                {
                    "error": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:

            logger.exception(
                "CV upload and analysis failed for user %s",
                request.user.id
            )

            return Response(
                {
                    "error": (
                        "Unable to process the CV. "
                        "Please check the document and try again."
                    )
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# CV SKILLS ASSESSMENT
# =========================================================

class CVSkillsAssessmentView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        if not ensure_student_account(request):
            return Response(
                {
                    "error": (
                        "Administrators cannot perform "
                        "student CV assessments."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        cv_id = request.data.get("cv_id")

        desired_career = request.data.get(
            "desired_career",
            ""
        )

        if not cv_id:
            return Response(
                {
                    "error": "CV ID is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if (
            not isinstance(desired_career, str)
            or not desired_career.strip()
        ):
            return Response(
                {
                    "error": (
                        "Please select a desired career."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            parsed_cv_id = uuid.UUID(
                str(cv_id)
            )

        except (ValueError, TypeError, AttributeError):

            return Response(
                {
                    "error": "The supplied CV ID is invalid."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        cv_record = get_object_or_404(
            CVAnalysis,
            id=parsed_cv_id,
            user=request.user
        )

        if cv_record.status != CVAnalysis.Status.COMPLETED:
            return Response(
                {
                    "error": (
                        "This CV has not completed processing."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            desired_career = desired_career.strip()

            result = assess_cv_skills(
                cv_record=cv_record,
                desired_career=desired_career
            )

            if not result.get("success"):

                return Response(
                    result,
                    status=status.HTTP_404_NOT_FOUND
                )

            # ---------------------------------------------
            # Save assessment history
            # ---------------------------------------------

            with transaction.atomic():

                assessment = AssessmentHistory.objects.create(
                    user=request.user,
                    assessment_type=(
                        AssessmentHistory.AssessmentType
                        .CV_SKILLS_ASSESSMENT
                    ),
                    input_data={
                        "desired_career": desired_career,
                        "cv_id": str(cv_record.id)
                    },
                    result_data=result,
                    cv_analysis=cv_record
                )

            result["assessment_id"] = assessment.id

            return Response(
                result,
                status=status.HTTP_200_OK
            )

        except FileNotFoundError:

            logger.exception(
                "CV skills dataset not found."
            )

            return Response(
                {
                    "error": (
                        "The career skills dataset "
                        "could not be found."
                    )
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        except ValueError as error:

            return Response(
                {
                    "error": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:

            logger.exception(
                "CV skills assessment failed for user %s",
                request.user.id
            )

            return Response(
                {
                    "error": (
                        "Unable to complete the "
                        "CV skills assessment."
                    )
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# LATEST CV RETRIEVAL
# =========================================================

class LatestCVView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        if not ensure_student_account(request):
            return Response(
                {
                    "error": (
                        "Administrators cannot access "
                        "student CV endpoints."
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        cv_record = (
            CVAnalysis.objects
            .filter(user=request.user)
            .order_by("-created_at")
            .first()
        )

        if not cv_record:

            return Response(
                {
                    "cv": None,
                    "skill_gap_assessment": None
                },
                status=status.HTTP_200_OK
            )

        latest_assessment = (
            AssessmentHistory.objects
            .filter(
                user=request.user,
                cv_analysis=cv_record,
                assessment_type=(
                    AssessmentHistory.AssessmentType
                    .CV_SKILLS_ASSESSMENT
                )
            )
            .order_by("-created_at")
            .first()
        )

        return Response(
            {
                "cv": {
                    "id": str(cv_record.id),
                    "filename": cv_record.original_filename,
                    "file_type": cv_record.file_type,
                    "status": cv_record.status,
                    "extracted_data": cv_record.extracted_data,
                    "analysis_results": cv_record.analysis_results
                },
                "skill_gap_assessment": (
                    latest_assessment.result_data
                    if latest_assessment
                    else None
                )
            },
            status=status.HTTP_200_OK
        )
