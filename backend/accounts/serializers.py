import re

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import StudentProfile


class RegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(
        max_length=200,
        trim_whitespace=True,
    )
    username = serializers.CharField(
        max_length=30,
        min_length=3,
        trim_whitespace=True,
    )
    email = serializers.EmailField(
        required=False,
        allow_blank=True,
        max_length=150,
    )
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False,
    )
    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    def validate_full_name(self, value):
        value = " ".join(value.split())

        if not value:
            raise serializers.ValidationError(
                "Full name is required."
            )

        return value

    def validate_username(self, value):
        value = value.strip().lower()

        if not value:
            raise serializers.ValidationError(
                "Username is required."
            )

        if not re.fullmatch(r"[a-zA-Z0-9._]{3,30}", value):
            raise serializers.ValidationError(
                "Use 3–30 characters: letters, numbers, dots or underscores."
            )

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken. Choose another one."
            )

        return value

    def validate_email(self, value):
        value = value.strip().lower()

        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        validate_password(attrs["password"])

        return attrs


class StudentProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = StudentProfile
        fields = [
            "full_name",
            "email",
            "age",
            "gender",
            "journey",
            "qualification",
            "course",
            "year_of_study",
            "kcse_grade",
            "academic_information",
            "interests",
            "skills",
            "personality_results",
            "career_goals",
            "hobbies",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "email",
            "created_at",
            "updated_at",
        ]

    def validate_full_name(self, value):
        value = " ".join(value.split())

        if not value:
            raise serializers.ValidationError(
                "Full name cannot be empty."
            )

        return value

    def validate_age(self, value):
        if value is not None and not 1 <= value <= 120:
            raise serializers.ValidationError(
                "Enter a valid age."
            )

        return value

    def validate_gender(self, value):
        allowed = [
            "",
            "male",
            "female",
            "other",
            "prefer-not-to-say",
        ]

        if value not in allowed:
            raise serializers.ValidationError(
                "Invalid gender selection."
            )

        return value

    def validate_journey(self, value):
        allowed = [
            "",
            "after-cbc",
            "after-kcse",
            "university",
            "graduate",
        ]

        if value not in allowed:
            raise serializers.ValidationError(
                "Invalid student journey."
            )

        return value

    def update(self, instance, validated_data):
        instance = super().update(instance, validated_data)

        if "full_name" in validated_data:
            user = instance.user
            user.first_name = instance.full_name
            user.save(update_fields=["first_name"])

        return instance