
from django.conf import settings
from django.db import models

from cv_analysis.models import CVAnalysis


class AssessmentHistory(models.Model):

    class AssessmentType(models.TextChoices):
        COURSE_RECOMMENDATION = (
            "course_recommendation",
            "Course Recommendation"
        )
        CAREER_PREDICTION = (
            "career_prediction",
            "Career Prediction"
        )
        CAREER_PREDICTION_WITH_CV = (
            "career_prediction_with_cv",
            "Career Prediction with CV"
        )
        SKILL_GAP_ANALYSIS = (
            "skill_gap_analysis",
            "Skill Gap Analysis"
        )
        CV_SKILLS_ASSESSMENT = (
            "cv_skills_assessment",
            "CV Skills Assessment"
        )
        CAREER_READINESS = (
            "career_readiness",
            "Career Readiness Assessment"
        )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="assessment_history"
    )

    assessment_type = models.CharField(
        max_length=40,
        choices=AssessmentType.choices,
        db_index=True
    )

    input_data = models.JSONField(default=dict)
    result_data = models.JSONField(default=dict)

    cv_analysis = models.ForeignKey(
        CVAnalysis,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assessment_history"
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        db_index=True
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["user", "assessment_type"],
                name="assess_user_type_idx"
            ),
            models.Index(
                fields=["user", "-created_at"],
                name="assess_user_date_idx"
            ),
        ]

    def __str__(self):
        return (
            f"{self.user} - "
            f"{self.get_assessment_type_display()} - "
            f"{self.created_at:%Y-%m-%d %H:%M}"
        )
