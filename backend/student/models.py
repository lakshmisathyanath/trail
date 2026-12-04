from django.db import models

from office.models import Student
from teacher.models import Assignment


# ============================================================
# STUDENT ASSIGNMENT UPLOAD
# ============================================================

class StudUploads(models.Model):

    upload_id = models.AutoField(
        primary_key=True
    )

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="assignment_uploads"
    )

    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name="student_uploads"
    )

    upload_assign = models.FileField(
        upload_to="assignments/submissions/"
    )

    upload_date = models.DateTimeField(
        auto_now=True
    )


    class Meta:

        constraints = [
            models.UniqueConstraint(
                fields=[
                    "student",
                    "assignment"
                ],
                name="unique_student_assignment_upload"
            )
        ]


    def __str__(self):

        return (
            f"{self.student.student_id} - "
            f"{self.assignment.assignment_name}"
        )