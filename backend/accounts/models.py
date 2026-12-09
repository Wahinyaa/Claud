
from django.db import models
from django.contrib.auth.models import User


class StudentProfile(models.Model):
    JOURNEY_CHOICES = [
        ("after-cbc", "After CBC"),
        ("after-kcse", "After KCSE"),
        ("university", "University Student"),
        ("graduate", "Graduate"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="student_profile"
    )

    full_name = models.CharField(max_length=200)
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=30, blank=True)

    journey = models.CharField(
        max_length=30,
        choices=JOURNEY_CHOICES,
        blank=True
    )

    qualification = models.CharField(max_length=150, blank=True)
    course = models.CharField(max_length=200, blank=True)
    year_of_study = models.CharField(max_length=50, blank=True)
    kcse_grade = models.CharField(max_length=10, blank=True)

    academic_information = models.JSONField(default=dict, blank=True)
    interests = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    personality_results = models.JSONField(default=dict, blank=True)
    career_goals = models.JSONField(default=list, blank=True)
    hobbies = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.full_name
