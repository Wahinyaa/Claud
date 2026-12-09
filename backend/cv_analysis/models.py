
import uuid

from django.conf import settings
from django.db import models


class CVAnalysis(models.Model):

    class Status(models.TextChoices):
        UPLOADED = "uploaded", "Uploaded"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # Allows future association with a registered student.
    # Remains optional while registration and login are postponed.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="cv_analyses"
    )

    # Uploaded CV document
    file = models.FileField(
        upload_to="cv_uploads/%Y/%m/"
    )
    original_filename = models.CharField(max_length=255)
    file_type = models.CharField(max_length=10)

    # Extracted CV content
    extracted_text = models.TextField(blank=True)
    extracted_data = models.JSONField(default=dict, blank=True)

    # Analysis output and improvement recommendations
    analysis_results = models.JSONField(default=dict, blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.UPLOADED
    )

    error_message = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "CV Analysis"
        verbose_name_plural = "CV Analyses"

    def __str__(self):
        return f"{self.original_filename} - {self.get_status_display()}"
