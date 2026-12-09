from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction

from rest_framework import status
from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .models import StudentProfile
from .serializers import (
    RegistrationSerializer,
    StudentProfileSerializer,
)


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegistrationSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    data = serializer.validated_data

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                username=data["username"],
                email=data.get("email", ""),
                password=data["password"],
                first_name=data["full_name"],
            )

            profile = StudentProfile.objects.create(
                user=user,
                full_name=data["full_name"],
            )

            token, _ = Token.objects.get_or_create(user=user)

        return Response(
            {
                "message": "Student account created successfully.",
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "full_name": profile.full_name,
                },
            },
            status=status.HTTP_201_CREATED,
        )

    except Exception:
        return Response(
            {
                "error": "Unable to create account. Please try again."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    identifier = (
        request.data.get("identifier")
        or request.data.get("username")
        or request.data.get("email")
        or ""
    ).strip()

    password = request.data.get("password", "")

    if not identifier or not password:
        return Response(
            {"error": "Username or email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user_record = User.objects.filter(
        username__iexact=identifier
    ).first()

    if user_record is None:
        user_record = User.objects.filter(
            email__iexact=identifier
        ).first()

    if user_record is None:
        return Response(
            {"error": "Invalid username/email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = authenticate(
        request,
        username=user_record.username,
        password=password,
    )

    if user is None:
        return Response(
            {"error": "Invalid username/email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if user.is_staff or user.is_superuser:
        return Response(
            {"error": "Please use the administrator login."},
            status=status.HTTP_403_FORBIDDEN,
        )

    with transaction.atomic():
        profile, _ = StudentProfile.objects.get_or_create(
            user=user,
            defaults={
                "full_name": user.first_name or user.username,
            },
        )

        token, _ = Token.objects.get_or_create(user=user)

    return Response(
        {
            "message": "Login successful.",
            "token": token.key,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": profile.full_name,
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    if request.auth:
        request.auth.delete()

    return Response(
        {"message": "Logout successful."},
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def profile(request):
    if request.user.is_staff or request.user.is_superuser:
        return Response(
            {
                "error": "Administrator accounts do not have student profiles."
            },
            status=status.HTTP_403_FORBIDDEN,
        )

    student_profile, _ = StudentProfile.objects.get_or_create(
        user=request.user,
        defaults={
            "full_name": (
                request.user.first_name or request.user.username
            ),
        },
    )

    if request.method == "GET":
        serializer = StudentProfileSerializer(student_profile)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    serializer = StudentProfileSerializer(
        student_profile,
        data=request.data,
        partial=True,
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def admin_login(request):
    email = request.data.get("email", "").strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {"error": "Email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user_record = User.objects.filter(
        email__iexact=email
    ).first()

    if user_record is None:
        return Response(
            {"error": "Invalid administrator credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = authenticate(
        request,
        username=user_record.username,
        password=password,
    )

    if user is None:
        return Response(
            {"error": "Invalid administrator credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_staff:
        return Response(
            {
                "error": "This account does not have administrator access."
            },
            status=status.HTTP_403_FORBIDDEN,
        )

    token, _ = Token.objects.get_or_create(user=user)

    return Response(
        {
            "message": "Administrator login successful.",
            "token": token.key,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.get_full_name() or user.username,
                "is_staff": user.is_staff,
            },
        },
        status=status.HTTP_200_OK,
    )