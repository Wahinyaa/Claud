
from django.urls import path

from . import views


urlpatterns = [
    path(
        "status/",
        views.api_status,
        name="api_status"
    ),
    path(
        "course/",
        views.recommend_course,
        name="recommend_course"
    ),
    path(
        "career/",
        views.predict_career,
        name="predict_career"
    ),
    path(
        "career-with-cv/",
        views.predict_career_with_cv,
        name="predict_career_with_cv"
    ),
    path(
        "skill-gap/",
        views.analyze_skill_gap,
        name="analyze_skill_gap"
    ),
    path(
        "readiness/",
        views.assess_readiness,
        name="assess_readiness"
    ),
    path(
        "history/",
        views.get_assessment_history,
        name="assessment_history"
    ),
]
