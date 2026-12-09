
from django.urls import path

from . import views, admin_views


urlpatterns = [
    # Student authentication and profile
    path("register/", views.register, name="register"),
    path("login/", views.login, name="login"),
    path("logout/", views.logout, name="logout"),
    path("profile/", views.profile, name="profile"),

    # Administrator authentication
    path("admin-login/", views.admin_login, name="admin-login"),

    # Administrator dashboard
    path(
        "dashboard/overview/",
        admin_views.dashboard_overview,
        name="admin-dashboard-overview",
    ),
    path(
        "dashboard/students/",
        admin_views.dashboard_students,
        name="admin-dashboard-students",
    ),
    path(
        "dashboard/students/<int:user_id>/",
        admin_views.dashboard_student_detail,
        name="admin-dashboard-student-detail",
    ),
    path(
        "dashboard/analytics/",
        admin_views.dashboard_analytics,
        name="admin-dashboard-analytics",
    ),
    path(
        "dashboard/assessments/",
        admin_views.dashboard_assessments,
        name="admin-dashboard-assessments",
    ),
    path(
        "dashboard/cvs/",
        admin_views.dashboard_cvs,
        name="admin-dashboard-cvs",
    ),
]
