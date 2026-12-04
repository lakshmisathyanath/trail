from django.urls import path

from . import views


urlpatterns = [

    # ========================================================
    # STUDENT COURSE
    # ========================================================

    path(
        "course/",
        views.student_course,
        name="student_course"
    ),


    # ========================================================
    # STUDENT PAYMENTS
    # ========================================================

    path(
        "payments/",
        views.student_payments,
        name="student_payments"
    ),


    # ========================================================
    # STUDENT ASSIGNMENTS
    # ========================================================

    path(
        "assignments/",
        views.student_assignments,
        name="student_assignments"
    ),


    # ========================================================
    # ASSIGNMENT DETAILS
    # ========================================================

    path(
        "assignments/<int:assignment_id>/",
        views.student_assignment_detail,
        name="student_assignment_detail"
    ),


    # ========================================================
    # SUBMIT / REPLACE ASSIGNMENT
    # ========================================================

    path(
        "assignments/<int:assignment_id>/submit/",
        views.student_submit_assignment,
        name="student_submit_assignment"
    ),


    # ========================================================
    # DOWNLOAD ASSIGNMENT FILE
    # ========================================================

    path(
        "assignments/<int:assignment_id>/download/",
        views.download_assignment_file,
        name="download_assignment_file"
    ),


    # ========================================================
    # DOWNLOAD STUDENT SUBMISSION
    # ========================================================

    path(
        "assignments/<int:assignment_id>/submission/download/",
        views.download_student_submission,
        name="download_student_submission"
    ),

    path(
    "profile/",
    views.student_profile,
    name="student_profile"
    ), 
    
    path(
    "dashboard/",
    views.student_dashboard,
    name="student_dashboard"
),
]