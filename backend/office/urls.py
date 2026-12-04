from django.urls import path

from .views import (
    students,
    batches,
    batch_details,
    student_details,
    fee_students,
    student_fee_details,
    student_fee_setup,
    add_fee,
    pending_fees,
    expenses
)


urlpatterns = [

    # STUDENT
    path("students/", students),
    path("students/create/", students),
    path("students/update/", students),
    path("students/delete/", students),

    # BATCH
    path("batches/", batches),
    path("batches/<str:batch_id>/", batch_details),
    path("students/<str:student_id>/",student_details),

    # FEES 
    path("fees/students/",fee_students),
    path("fees/student/<str:student_id>/",student_fee_details),
    path("fees/student/<str:student_id>/setup/",student_fee_setup),
    path("fees/student/<str:student_id>/add/",add_fee),
    path("fees/pending/",pending_fees),

     # Expenses
    path("expenses/", expenses),
]
