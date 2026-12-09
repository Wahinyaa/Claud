from datetime import timedelta

from django.contrib.auth.models import User
from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import StudentProfile
from .permissions import IsAdminUser
from cv_analysis.models import CVAnalysis
from recommendations.models import AssessmentHistory


def student_queryset():
    """Return student profiles, excluding administrator accounts."""
    return StudentProfile.objects.select_related("user").filter(
        user__is_staff=False,
        user__is_superuser=False,
    )


def paginate(queryset, request):
    """Apply safe pagination to a queryset."""
    try:
        page = max(1, int(request.query_params.get("page", 1)))
        page_size = min(
            100,
            max(1, int(request.query_params.get("page_size", 20))),
        )
    except (TypeError, ValueError):
        page, page_size = 1, 20

    total = queryset.count()
    start = (page - 1) * page_size

    return {
        "results": queryset[start:start + page_size],
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": (total + page_size - 1) // page_size,
        },
    }


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_overview(request):
    """Return key statistics for the administrator dashboard."""
    today = timezone.now()
    last_30_days = today - timedelta(days=30)

    total_users = User.objects.filter(
        is_staff=False,
        is_superuser=False,
    ).count()

    total_profiles = student_queryset().count()

    new_users = User.objects.filter(
        is_staff=False,
        is_superuser=False,
        date_joined__gte=last_30_days,
    ).count()

    journey_distribution = list(
        student_queryset()
        .values("journey")
        .annotate(total=Count("id"))
        .order_by("-total")
    )

    cv_status = {
        "uploaded": CVAnalysis.objects.filter(
            status=CVAnalysis.Status.UPLOADED
        ).count(),
        "processing": CVAnalysis.objects.filter(
            status=CVAnalysis.Status.PROCESSING
        ).count(),
        "completed": CVAnalysis.objects.filter(
            status=CVAnalysis.Status.COMPLETED
        ).count(),
        "failed": CVAnalysis.objects.filter(
            status=CVAnalysis.Status.FAILED
        ).count(),
    }

    return Response({
        "generated_at": today,
        "students": {
            "total_users": total_users,
            "completed_profiles": total_profiles,
            "new_registrations_last_30_days": new_users,
            "journey_distribution": journey_distribution,
        },
        "cv_analyses": {
            "total": sum(cv_status.values()),
            "status_breakdown": cv_status,
        },
        "assessments": {
            "total": AssessmentHistory.objects.count(),
            "last_30_days": AssessmentHistory.objects.filter(
                created_at__gte=last_30_days
            ).count(),
        },
    })


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_students(request):
    """Return searchable and paginated student records."""
    queryset = student_queryset().order_by("-created_at")

    search = request.query_params.get("search", "").strip()
    journey = request.query_params.get("journey", "").strip()

    if search:
        queryset = queryset.filter(
            Q(full_name__icontains=search)
            | Q(user__email__icontains=search)
            | Q(course__icontains=search)
        )

    if journey:
        queryset = queryset.filter(journey=journey)

    page_data = paginate(queryset, request)
    students = []

    for profile in page_data["results"]:
        user_id = profile.user_id

        students.append({
            "id": profile.id,
            "user_id": user_id,
            "full_name": profile.full_name,
            "email": profile.user.email,
            "journey": profile.journey,
            "qualification": profile.qualification,
            "course": profile.course,
            "year_of_study": profile.year_of_study,
            "kcse_grade": profile.kcse_grade,
            "created_at": profile.created_at,
            "updated_at": profile.updated_at,
            "assessment_count": AssessmentHistory.objects.filter(
                user_id=user_id
            ).count(),
            "cv_count": CVAnalysis.objects.filter(
                user_id=user_id
            ).count(),
        })

    return Response({
        "students": students,
        "pagination": page_data["pagination"],
    })


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_analytics(request):
    """Return comprehensive administrator dashboard analytics."""

    today = timezone.now()
    start_date = today - timedelta(days=29)

    # 1. Assessment analytics
    assessments = AssessmentHistory.objects.filter(
        user__is_staff=False,
        user__is_superuser=False,
        created_at__gte=start_date,
    )

    assessment_types = list(
        assessments
        .values("assessment_type")
        .annotate(total=Count("id"))
        .order_by("-total")
    )

    daily_assessments = list(
        assessments
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
        .order_by("day")
    )

    # 2. Daily student registrations
    daily_registrations = list(
        User.objects.filter(
            is_staff=False,
            is_superuser=False,
            date_joined__gte=start_date,
        )
        .annotate(day=TruncDate("date_joined"))
        .values("day")
        .annotate(total=Count("id"))
        .order_by("day")
    )

    # 3. Student journey distribution
    profiles = student_queryset()

    journey_distribution = list(
        profiles
        .values("journey")
        .annotate(total=Count("id"))
        .order_by("-total")
    )

    # 4. Personality analytics
    personality_traits = {}
    primary_personality_traits = {}

    total_student_profiles = 0
    personality_assessments_completed = 0

    for profile in profiles:
        total_student_profiles += 1

        results = profile.personality_results or {}

        if not isinstance(results, dict):
            continue

        traits = results.get("traits", [])
        primary_trait = results.get("primary_trait")

        if not isinstance(traits, list):
            traits = []

        valid_traits = {
            trait.strip()
            for trait in traits
            if isinstance(trait, str) and trait.strip()
        }

        if (
            isinstance(primary_trait, str)
            and primary_trait.strip()
        ):
            primary_trait = primary_trait.strip()
        else:
            primary_trait = None

        if valid_traits or primary_trait:
            personality_assessments_completed += 1

        # Count each selected trait once per student.
        for trait in valid_traits:
            personality_traits[trait] = (
                personality_traits.get(trait, 0) + 1
            )

        # Count primary personality traits.
        if primary_trait:
            primary_personality_traits[primary_trait] = (
                primary_personality_traits.get(primary_trait, 0) + 1
            )

    personality_trait_data = [
        {
            "trait": trait,
            "total": total,
        }
        for trait, total in sorted(
            personality_traits.items(),
            key=lambda item: item[1],
            reverse=True,
        )
    ]

    primary_personality_data = [
        {
            "trait": trait,
            "total": total,
        }
        for trait, total in sorted(
            primary_personality_traits.items(),
            key=lambda item: item[1],
            reverse=True,
        )
    ]

    personality_assessments_pending = max(
        0,
        total_student_profiles - personality_assessments_completed,
    )

    # 5. Analytics response
    return Response({
        "period": {
            "start": start_date,
            "end": today,
            "days": 30,
        },
        "total_assessments": assessments.count(),
        "assessment_types": assessment_types,
        "daily_assessments": daily_assessments,
        "daily_registrations": daily_registrations,
        "journey_distribution": journey_distribution,
        "personality_traits": personality_trait_data,
        "primary_personality_traits": primary_personality_data,
        "personality_summary": {
            "total_student_profiles": total_student_profiles,
            "completed": personality_assessments_completed,
            "pending": personality_assessments_pending,
        },
    })


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_assessments(request):
    """Return student assessment records."""
    queryset = AssessmentHistory.objects.select_related(
        "user",
        "cv_analysis",
    ).filter(
        user__is_staff=False,
        user__is_superuser=False,
    ).order_by("-created_at")

    assessment_type = request.query_params.get(
        "assessment_type", ""
    ).strip()

    if assessment_type:
        queryset = queryset.filter(
            assessment_type=assessment_type
        )

    page_data = paginate(queryset, request)
    records = []

    for assessment in page_data["results"]:
        profile = getattr(
            assessment.user,
            "student_profile",
            None,
        )

        records.append({
            "id": assessment.id,
            "student": {
                "user_id": assessment.user_id,
                "name": (
                    profile.full_name
                    if profile else assessment.user.username
                ),
                "email": assessment.user.email,
            },
            "assessment_type": assessment.assessment_type,
            "input_data": assessment.input_data,
            "result_data": assessment.result_data,
            "cv_analysis_id": (
                str(assessment.cv_analysis_id)
                if assessment.cv_analysis_id else None
            ),
            "created_at": assessment.created_at,
        })

    return Response({
        "assessments": records,
        "pagination": page_data["pagination"],
    })


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_cvs(request):
    """Return CV records, including older unassigned records."""
    queryset = (
        CVAnalysis.objects
        .select_related("user")
        .filter(
            Q(user__isnull=True)
            | Q(user__is_staff=False, user__is_superuser=False)
        )
        .order_by("-created_at")
    )

    cv_status = request.query_params.get("status", "").strip()

    if cv_status:
        queryset = queryset.filter(status=cv_status)

    page_data = paginate(queryset, request)
    records = []

    for cv in page_data["results"]:
        profile = (
            getattr(cv.user, "student_profile", None)
            if cv.user_id else None
        )

        records.append({
            "id": str(cv.id),
            "filename": cv.original_filename,
            "file_type": cv.file_type,
            "status": cv.status,
            "student": {
                "user_id": cv.user_id,
                "name": (
                    profile.full_name
                    if profile
                    else cv.user.email
                    if cv.user_id
                    else "Unassigned"
                ),
                "email": cv.user.email if cv.user_id else None,
            },
            "analysis_results": cv.analysis_results,
            "error_message": cv.error_message,
            "created_at": cv.created_at,
            "updated_at": cv.updated_at,
        })

    return Response({
        "cvs": records,
        "pagination": page_data["pagination"],
    })


@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_student_detail(request, user_id):
    """Return a complete profile, CV history and assessment history."""
    profile = get_object_or_404(
        student_queryset(),
        user_id=user_id,
    )

    user = profile.user

    assessments = AssessmentHistory.objects.filter(
        user_id=user_id
    ).order_by("-created_at")

    cvs = CVAnalysis.objects.filter(
        user_id=user_id
    ).order_by("-created_at")

    return Response({
        "student": {
            "id": profile.id,
            "user_id": user.id,
            "full_name": profile.full_name,
            "email": user.email,
            "age": profile.age,
            "gender": profile.gender,
            "journey": profile.journey,
            "qualification": profile.qualification,
            "course": profile.course,
            "year_of_study": profile.year_of_study,
            "kcse_grade": profile.kcse_grade,
            "academic_information": profile.academic_information,
            "interests": profile.interests,
            "skills": profile.skills,
            "personality_results": profile.personality_results,
            "career_goals": profile.career_goals,
            "hobbies": profile.hobbies,
            "created_at": profile.created_at,
            "updated_at": profile.updated_at,
        },
        "assessments": [
            {
                "id": item.id,
                "assessment_type": item.assessment_type,
                "input_data": item.input_data,
                "result_data": item.result_data,
                "created_at": item.created_at,
            }
            for item in assessments
        ],
        "cvs": [
            {
                "id": str(cv.id),
                "filename": cv.original_filename,
                "file_type": cv.file_type,
                "status": cv.status,
                "analysis_results": cv.analysis_results,
                "error_message": cv.error_message,
                "created_at": cv.created_at,
                "updated_at": cv.updated_at,
            }
            for cv in cvs
        ],
        "summary": {
            "total_assessments": assessments.count(),
            "total_cvs": cvs.count(),
            "completed_cvs": cvs.filter(
                status=CVAnalysis.Status.COMPLETED
            ).count(),
        },
    })