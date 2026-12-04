from django.db import models

from admin_mod.models import Batch


# ==================================================
# ASSIGNMENT
# ==================================================

class Assignment(models.Model):

    assignment_id = models.AutoField(
        primary_key=True
    )

    batch = models.ForeignKey(
        Batch,
        on_delete=models.CASCADE,
        related_name="assignments"
    )

    assignment_name = models.CharField(
        max_length=200
    )

    issue_date = models.DateField()

    submission_deadline = models.DateField()

    assignment_file = models.FileField(
        upload_to="assignments/issued/",
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=10,
        choices=[
            ("Active", "Active"),
            ("Inactive", "Inactive"),
        ],
        default="Active"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):

        return self.assignment_name