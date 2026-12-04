from django.db import models


# ============================================================
# SYSTEM ID GENERATOR
# ============================================================

def generate_id(model, field_name, prefix):
    last_object = model.objects.order_by(f"-{field_name}").first()

    if not last_object:
        number = 1
    else:
        last_id = getattr(last_object, field_name)

        try:
            number = int(last_id.replace(prefix, "")) + 1
        except (ValueError, AttributeError):
            number = 1

    return f"{prefix}{number:04d}"


# ============================================================
# USER
# ============================================================

class User(models.Model):
    user_id = models.CharField(
        max_length=10,
        primary_key=True,
        editable=False
    )

    name = models.CharField(max_length=100)

    phone = models.CharField(max_length=15)

    email = models.CharField(max_length=100)

    role = models.CharField(
        max_length=10,
        choices=[
            ("Student", "Student"),
            ("Teacher", "Teacher"),
            ("Office", "Office"),
            ("Admin", "Admin"),
        ]
    )

    status = models.CharField(
        max_length=15,
        choices=[
            ("Active", "Active"),
            ("Inactive", "Inactive"),
        ],
        default="Active"
    )

    def save(self, *args, **kwargs):
        if not self.user_id:
            self.user_id = generate_id(
                User,
                "user_id",
                "USR"
            )

        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


# ============================================================
# LOGIN
# ============================================================

class Login(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        primary_key=True
    )

    email = models.CharField(max_length=100)

    password = models.CharField(max_length=100)

    def __str__(self):
        return self.email


# ============================================================
# COURSE
# ============================================================

class Course(models.Model):
    course_id = models.CharField(
        max_length=10,
        primary_key=True,
        editable=False
    )

    course_name = models.CharField(max_length=100)

    category = models.CharField(
        max_length=10,
        choices=[
            ("Regular", "Regular"),
            ("Addon", "Addon"),
            ("Corp", "Corp"),
        ]
    )

    duration = models.IntegerField()

    duration_unit = models.CharField(
        max_length=10,
        choices=[
            ("Hours", "Hours"),
            ("Days", "Days"),
            ("Months", "Months"),
        ]
    )

    fees = models.IntegerField()

    status = models.CharField(
        max_length=15,
        choices=[
            ("Available", "Available"),
            ("Not Available", "Not Available"),
        ],
        default="Available"
    )

    def save(self, *args, **kwargs):
        if not self.course_id:
            self.course_id = generate_id(
                Course,
                "course_id",
                "CRS"
            )

        super().save(*args, **kwargs)

    def __str__(self):
        return self.course_name


# ============================================================
# TOPIC / SYLLABUS
# ============================================================

class Topic(models.Model):
    topic_id = models.CharField(
        max_length=10,
        primary_key=True,
        editable=False
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="topics"
    )

    topic = models.CharField(max_length=100)

    topic_modules = models.CharField(
        max_length=100,
        blank=True
    )

    duration = models.IntegerField(
        blank=True,
        null=True
    )

    def save(self, *args, **kwargs):
        if not self.topic_id:
            self.topic_id = generate_id(
                Topic,
                "topic_id",
                "TOP"
            )

        super().save(*args, **kwargs)

    def __str__(self):
        return self.topic


# ============================================================
# BATCH
# ============================================================
class Batch(models.Model):
    batch_id = models.CharField(max_length=10, primary_key=True, editable=False)

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="batches"
    )

    mode = models.CharField(
        max_length=10,
        choices=[
            ("Online", "Online"),
            ("Offline", "Offline")
        ]
    )

    start_date = models.DateField()

    end_date = models.DateField(
        null=True,
        blank=True
    )

    faculty = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="faculty_batches"
    )

    time_slot = models.ForeignKey(
        "TimeSlotMaster",
        on_delete=models.PROTECT,
        related_name="batches",
        null=True,
        blank=True
    )

    batch_status = models.CharField(
        max_length=10,
        choices=[
            ("Active", "Active"),
            ("Completed", "Completed"),
            ("Cancelled", "Cancelled"),
            ("Pending", "Pending"),
        ],
        default="Pending"
    )

    def save(self, *args, **kwargs):
        if not self.batch_id:
            self.batch_id = generate_id(
                Batch,
                "batch_id",
                "BAT"
            )
        super().save(*args, **kwargs)

    def __str__(self):
        return self.batch_id
# ============================================================
# BATCH TOPIC STATUS
# ============================================================

class BatchTopicStatus(models.Model):
    batch = models.ForeignKey(
        Batch,
        on_delete=models.CASCADE,
        related_name="topic_statuses"
    )

    topic = models.ForeignKey(
        Topic,
        on_delete=models.CASCADE,
        related_name="batch_statuses"
    )

    status = models.CharField(
        max_length=15,
        choices=[
            ("Pending", "Pending"),
            ("Ongoing", "Ongoing"),
            ("Completed", "Completed"),
        ],
        default="Pending"
    )

    def __str__(self):
        return f"{self.batch.batch_id} - {self.topic.topic}"

    # ============================================================
# TIME SLOT MASTER
# ============================================================

class TimeSlotMaster(models.Model):
    slot_id = models.CharField(
        max_length=10,
        primary_key=True,
        editable=False
    )

    time_slot = models.CharField(max_length=20)

    # Maximum classes allowed in this time slot
    available = models.IntegerField()

    # System-controlled occupied count
    occupied = models.IntegerField(
        default=0,
        editable=False
    )

    def save(self, *args, **kwargs):
        if not self.slot_id:
            self.slot_id = generate_id(
                TimeSlotMaster,
                "slot_id",
                "TS"
            )

        super().save(*args, **kwargs)

    def __str__(self):
        return self.time_slot