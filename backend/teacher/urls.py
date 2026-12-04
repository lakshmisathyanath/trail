from django.urls import path

from .views import (
    teacher_dashboard,
    teacher_batches,
    teacher_batch_detail,
    update_batch_status,
    update_topic_status,

    teacher_assignments,
    teacher_assignment_batches,
    teacher_assignment_detail,

    download_assignment_file,
    download_assignment_submission,

    edit_assignment,
    delete_assignment
)


urlpatterns = [

    # ========================================================
    # DASHBOARD
    # ========================================================

    path(
        "dashboard/",
        teacher_dashboard
    ),

    # ========================================================
    # BATCHES
    # ========================================================

    path(
        "batches/",
        teacher_batches
    ),

    path(
        "batches/<str:batch_id>/",
        teacher_batch_detail
    ),

    path(
        "batches/<str:batch_id>/status/",
        update_batch_status
    ),

    path(
        "batches/<str:batch_id>/topics/<str:topic_id>/status/",
        update_topic_status
    ),

    # ========================================================
    # ASSIGNMENTS
    # ========================================================

    path(
        "assignments/",
        teacher_assignments
    ),

    path(
        "assignment-batches/",
        teacher_assignment_batches
    ),

    path(
        "assignments/<int:assignment_id>/",
        teacher_assignment_detail
    ),

    path(
        "assignments/<int:assignment_id>/download/",
        download_assignment_file
    ),

    path(
        "assignments/submissions/<int:submission_id>/download/",
        download_assignment_submission
    ),

    path(
        "assignments/<int:assignment_id>/edit/",
        edit_assignment
    ),

    path(
        "assignments/<int:assignment_id>/delete/",
        delete_assignment
    ),

]