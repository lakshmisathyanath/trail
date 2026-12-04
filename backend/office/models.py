from django.db import models

from admin_mod.models import Batch, Course, User


# --------------------------------------------------
# AUTO ID GENERATOR
# --------------------------------------------------

def generate_id(model, field_name, prefix):

    last_object = model.objects.order_by(
        f"-{field_name}"
    ).first()

    if not last_object:

        number = 1

    else:

        last_id = getattr(
            last_object,
            field_name
        )

        try:

            number = (
                int(
                    last_id.replace(
                        prefix,
                        ""
                    )
                ) + 1
            )

        except (ValueError, AttributeError):

            number = 1

    return f"{prefix}{number:04d}"


# ==================================================
# STUDENT
# ==================================================

class Student(models.Model):

    student_id = models.CharField(
        max_length=10,
        primary_key=True,
        editable=False
    )

    batch = models.ForeignKey(
        Batch,
        on_delete=models.PROTECT
    )

    student_name = models.CharField(
        max_length=25
    )

    address = models.CharField(
        max_length=100,
        blank=True
    )

    phone = models.CharField(
        max_length=10
    )

    parent_phone = models.CharField(
        max_length=10,
        blank=True
    )

    student_email = models.CharField(
        max_length=100,
        blank=True
    )

    qualification = models.CharField(
        max_length=20,
        blank=True
    )

    category = models.CharField(
        max_length=10,
        choices=[
            ("Student", "Student"),
            ("Employee", "Employee"),
        ],
        blank=True
    )

    firm_name = models.CharField(
        max_length=100,
        blank=True
    )

    join_date = models.DateField()

    payment_mode = models.CharField(
        max_length=15,
        choices=[
            ("Cash", "Cash"),
            ("UPI", "UPI"),
            ("Bank", "Bank"),
            ("Card", "Card"),
        ],
        blank=True
    )

    mode = models.CharField(
        max_length=15,
        choices=[
            ("Installment", "Installment"),
            ("Lumpsum", "Lumpsum"),
        ]
    )

    def save(self, *args, **kwargs):

        if not self.student_id:

            self.student_id = generate_id(
                Student,
                "student_id",
                "STU"
            )

        super().save(*args, **kwargs)

    def __str__(self):

        return self.student_name


# ==================================================
# STUDENT FEES
# ==================================================

class StudentFees(models.Model):

    student = models.OneToOneField(
        Student,
        on_delete=models.CASCADE
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE
    )

    installment_numbers = models.IntegerField()

    discount = models.IntegerField(
        default=0
    )

    discount_reason = models.CharField(
        max_length=200,
        blank=True
    )

    balance = models.IntegerField(
        default=0
    )

    def __str__(self):

        return self.student.student_id


# ==================================================
# FEE RECEIPTS
# ==================================================

class FeeReceipts(models.Model):

    receipt_no = models.AutoField(
        primary_key=True
    )

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE
    )

    amount = models.IntegerField()

    payment_mode = models.CharField(
        max_length=20
    )

    transaction_id = models.CharField(
        max_length=100,
        blank=True
    )

    payment_date = models.DateField()

    def __str__(self):

        return str(self.receipt_no)


# ==================================================
# EXPENSE
# ==================================================

class Expense(models.Model):

    payment_no = models.AutoField(
        primary_key=True
    )

    purpose = models.CharField(
        max_length=50
    )

    amount = models.IntegerField()

    payment_mode = models.CharField(
        max_length=20
    )

    payment_date = models.DateField()

    def __str__(self):

        return str(self.payment_no)