
from django.urls import path

from .views import (
    CVUploadView,
    CVSkillsAssessmentView,
    LatestCVView,
)

urlpatterns = [
    path(
        "upload/",
        CVUploadView.as_view(),
        name="cv-upload"
    ),
    path(
        "skills-assessment/",
        CVSkillsAssessmentView.as_view(),
        name="cv-skills-assessment"
    ),
    path(
        "latest/",
        LatestCVView.as_view(),
        name="latest-cv"
    ),
]
