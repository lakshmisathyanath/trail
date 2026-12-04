from django.urls import path
from .views import (
    users,
    courses,
    topics,
    batches,
    login_create,
    login,
    admin_dashboard,
    time_slots,
)

urlpatterns = [
    # Users
    path("users/", users),
    path("users/create/", users),
    path("users/update/", users),
    path("users/delete/", users),

    # Login
    path("login/create/", login_create),
    path("login/", login),

    # Dashboard
    path("admin/dashboard/", admin_dashboard),

    # Courses
    path("courses/", courses),
    path("courses/create/", courses),
    path("courses/update/", courses),
    path("courses/delete/", courses),

    # Topics
    path("topics/", topics),
    path("topics/create/", topics),
    path("topics/update/", topics),
    path("topics/delete/", topics),

    # Batches
    path("batches/", batches),
    path("batches/create/", batches),
    path("batches/update/", batches),
    path("batches/delete/", batches),

    # Time Slots
    path("time-slots/", time_slots),
    path("time-slots/create/", time_slots),
    path("time-slots/delete/", time_slots),
]
