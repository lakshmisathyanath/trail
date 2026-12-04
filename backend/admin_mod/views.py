from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from datetime import date

from .models import (
    User,
    Login,
    Course,
    Topic,
    Batch,
    TimeSlotMaster,
)

from office.models import Student


# =========================================================
# LOGIN HELPER
# =========================================================

def create_login(user):
    """
    Creates or updates login details for a user.

    Current project setup:
    Email    = User email
    Password = User email
    """

    Login.objects.update_or_create(
        user=user,
        defaults={
            "email": user.email,
            "password": user.email
        }
    )


# =========================================================
# USERS
# =========================================================

@csrf_exempt
def users(request):

    # -----------------------------------------------------
    # GET USERS
    # -----------------------------------------------------

    if request.method == "GET":

        user_list = []

        for user in User.objects.all():

            user_list.append({

                "userId": user.user_id,
                "name": user.name,
                "phone": user.phone,
                "email": user.email,
                "role": user.role,
                "status": user.status,

            })

        return JsonResponse(
            user_list,
            safe=False
        )

    # -----------------------------------------------------
    # ADD USER
    # -----------------------------------------------------

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            # ID generated automatically
            user = User.objects.create(

                name=data["name"],
                phone=data["phone"],
                email=data["email"],
                role=data["role"],
                status=data["status"],

            )

            # Create login automatically
            create_login(user)

            return JsonResponse({

                "message": "User created successfully",
                "userId": user.user_id

            }, status=201)

        except Exception as e:

            return JsonResponse({

                "message": "Error creating user",
                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # UPDATE USER
    # -----------------------------------------------------

    elif request.method == "PUT":

        try:

            data = json.loads(request.body)

            user = User.objects.get(
                user_id=data["userId"]
            )

            user.name = data["name"]
            user.phone = data["phone"]
            user.email = data["email"]
            user.role = data["role"]
            user.status = data["status"]

            user.save()

            # Keep login table synchronized
            create_login(user)

            return JsonResponse({

                "message": "User updated successfully"

            })

        except User.DoesNotExist:

            return JsonResponse({

                "message": "User not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message": "Error updating user",
                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # DELETE USER
    # -----------------------------------------------------

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            user = User.objects.get(
                user_id=data["userId"]
            )

            user.delete()

            return JsonResponse({

                "message": "User deleted successfully"

            })

        except User.DoesNotExist:

            return JsonResponse({

                "message": "User not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message": "Error deleting user",
                "error": str(e)

            }, status=400)

    return JsonResponse({

        "message": "Method not allowed"

    }, status=405)


# =========================================================
# LOGIN CREATE
# =========================================================

@csrf_exempt
def login_create(request):

    if request.method != "POST":

        return JsonResponse({

            "message": "Method not allowed"

        }, status=405)

    try:

        data = json.loads(request.body)

        user = User.objects.get(
            user_id=data["userId"]
        )

        create_login(user)

        return JsonResponse({

            "message": "Login created successfully"

        })

    except User.DoesNotExist:

        return JsonResponse({

            "message": "User not found"

        }, status=404)

    except Exception as e:

        return JsonResponse({

            "message": "Error creating login",
            "error": str(e)

        }, status=400)


# =========================================================
# LOGIN
# =========================================================

@csrf_exempt
def login(request):

    print("========================================")
    print("LOGIN VIEW CALLED")
    print("========================================")

    if request.method != "POST":

        return JsonResponse({

            "message": "Method not allowed"

        }, status=405)

    try:

        data = json.loads(request.body)

        email = str(
            data.get("email", "")
        ).strip()

        password = str(
            data.get("password", "")
        ).strip()

        print(
            "LOGIN EMAIL:",
            repr(email)
        )

        print(
            "LOGIN PASSWORD:",
            repr(password)
        )

        # -------------------------------------------------
        # CHECK EMPTY VALUES
        # -------------------------------------------------

        if not email or not password:

            print(
                "LOGIN ERROR: Email or password empty"
            )

            return JsonResponse({

                "message":
                "Email and password are required"

            }, status=400)

        # -------------------------------------------------
        # FIND LOGIN BY EMAIL
        # -------------------------------------------------

        try:

            login_user = Login.objects.get(
                email__iexact=email
            )

        except Login.DoesNotExist:

            print(
                "LOGIN ERROR: EMAIL NOT FOUND"
            )

            print(
                "Entered email:",
                repr(email)
            )

            return JsonResponse({

                "message": "Email not found"

            }, status=401)

        # -------------------------------------------------
        # SHOW DATABASE VALUES
        # -------------------------------------------------

        print(
            "DATABASE LOGIN EMAIL:",
            repr(login_user.email)
        )

        print(
            "DATABASE LOGIN PASSWORD:",
            repr(login_user.password)
        )

        # -------------------------------------------------
        # CHECK PASSWORD
        # -------------------------------------------------

        if str(
            login_user.password
        ).strip() != password:

            print(
                "LOGIN ERROR: PASSWORD DOES NOT MATCH"
            )

            return JsonResponse({

                "message": "Invalid password"

            }, status=401)

        # -------------------------------------------------
        # GET USER
        # -------------------------------------------------

        user = login_user.user

        print(
            "USER ID:",
            user.user_id
        )

        print(
            "USER NAME:",
            user.name
        )

        print(
            "USER EMAIL:",
            user.email
        )

        print(
            "USER ROLE:",
            user.role
        )

        print(
            "USER STATUS:",
            user.status
        )

        # -------------------------------------------------
        # CHECK STATUS
        # -------------------------------------------------

        if user.status != "Active":

            print(
                "LOGIN ERROR: USER IS INACTIVE"
            )

            return JsonResponse({

                "message":
                "User account is inactive"

            }, status=403)

        # -------------------------------------------------
        # SUCCESS
        # -------------------------------------------------

        print("LOGIN SUCCESS")
        print("========================================")

        return JsonResponse({

            "message": "Login successful",

            "userId": user.user_id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "status": user.status,

        }, status=200)

    except json.JSONDecodeError:

        print(
            "LOGIN ERROR: INVALID JSON"
        )

        return JsonResponse({

            "message": "Invalid JSON data"

        }, status=400)

    except Exception as e:

        print(
            "LOGIN ERROR:",
            str(e)
        )

        return JsonResponse({

            "message": "Login error",
            "error": str(e)

        }, status=500)


# =========================================================
# COURSES
# =========================================================

@csrf_exempt
def courses(request):

    # -----------------------------------------------------
    # GET
    # -----------------------------------------------------

    if request.method == "GET":

        course_list = []

        for course in Course.objects.all():

            course_list.append({

                "courseId": course.course_id,
                "courseName": course.course_name,
                "category": course.category,
                "duration": course.duration,
                "durationUnit": course.duration_unit,
                "fees": course.fees,
                "status": course.status,

            })

        return JsonResponse(
            course_list,
            safe=False
        )

    # -----------------------------------------------------
    # POST
    # -----------------------------------------------------

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            # ID generated automatically
            course = Course.objects.create(

                course_name=data["courseName"],
                category=data["category"],
                duration=data["duration"],
                duration_unit=data["durationUnit"],
                fees=data["fees"],
                status=data["status"],

            )

            return JsonResponse({

                "message":
                "Course created successfully",

                "courseId":
                course.course_id

            }, status=201)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error creating course",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # PUT
    # -----------------------------------------------------

    elif request.method == "PUT":

        try:

            data = json.loads(request.body)

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            course.course_name = data["courseName"]
            course.category = data["category"]
            course.duration = data["duration"]
            course.duration_unit = data["durationUnit"]
            course.fees = data["fees"]
            course.status = data["status"]

            course.save()

            return JsonResponse({

                "message":
                "Course updated successfully"

            })

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error updating course",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # DELETE
    # -----------------------------------------------------

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            course.delete()

            return JsonResponse({

                "message":
                "Course deleted successfully"

            })

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error deleting course",

                "error": str(e)

            }, status=400)

    return JsonResponse({

        "message":
        "Method not allowed"

    }, status=405)


# =========================================================
# TOPICS / SYLLABUS
# =========================================================

@csrf_exempt
def topics(request):

    # -----------------------------------------------------
    # GET
    # -----------------------------------------------------

    if request.method == "GET":

        topic_list = []

        for topic in Topic.objects.all():

            topic_list.append({

                "topicId":
                topic.topic_id,

                "courseId":
                topic.course.course_id,

                "courseName":
                topic.course.course_name,

                "topic":
                topic.topic,

                "topicModules":
                topic.topic_modules,

                "duration":
                topic.duration,

            })

        return JsonResponse(
            topic_list,
            safe=False
        )

    # -----------------------------------------------------
    # POST
    # -----------------------------------------------------

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            # ID generated automatically
            topic = Topic.objects.create(

                course=course,

                topic=data["topic"],

                topic_modules=data.get(
                    "topicModules",
                    ""
                ),

                duration=data.get(
                    "duration"
                )

            )

            return JsonResponse({

                "message":
                "Topic created successfully",

                "topicId":
                topic.topic_id

            }, status=201)

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error creating topic",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # PUT
    # -----------------------------------------------------

    elif request.method == "PUT":

        try:

            data = json.loads(request.body)

            topic = Topic.objects.get(
                topic_id=data["topicId"]
            )

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            topic.course = course

            topic.topic = data["topic"]

            topic.topic_modules = data.get(
                "topicModules",
                ""
            )

            topic.duration = data.get(
                "duration"
            )

            topic.save()

            return JsonResponse({

                "message":
                "Topic updated successfully"

            })

        except Topic.DoesNotExist:

            return JsonResponse({

                "message":
                "Topic not found"

            }, status=404)

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error updating topic",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # DELETE
    # -----------------------------------------------------

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            topic = Topic.objects.get(
                topic_id=data["topicId"]
            )

            topic.delete()

            return JsonResponse({

                "message":
                "Topic deleted successfully"

            })

        except Topic.DoesNotExist:

            return JsonResponse({

                "message":
                "Topic not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error deleting topic",

                "error": str(e)

            }, status=400)

    return JsonResponse({

        "message":
        "Method not allowed"

    }, status=405)


# =========================================================
# TIME SLOT AVAILABILITY HELPER
# =========================================================

def get_overlapping_batches(
    time_slot,
    start_date,
    end_date,
    exclude_batch_id=None
):
    """
    Returns active batches using the same time slot
    whose date range overlaps the requested range.
    """

    queryset = Batch.objects.filter(

        time_slot=time_slot,

        batch_status="Active",

        start_date__lte=end_date,

        end_date__gte=start_date

    )

    if exclude_batch_id:

        queryset = queryset.exclude(
            batch_id=exclude_batch_id
        )

    return queryset


# =========================================================
# CHECK TIME SLOT AVAILABILITY
# =========================================================

def check_time_slot_availability(
    time_slot,
    start_date,
    end_date,
    exclude_batch_id=None
):

    overlapping_batches = get_overlapping_batches(

        time_slot=time_slot,

        start_date=start_date,

        end_date=end_date,

        exclude_batch_id=exclude_batch_id

    )

    occupied_count = overlapping_batches.count()

    maximum_classes = time_slot.available

    if occupied_count >= maximum_classes:

        return False, occupied_count, maximum_classes

    return True, occupied_count, maximum_classes


# =========================================================
# BATCHES
# =========================================================

@csrf_exempt
def batches(request):

    # -----------------------------------------------------
    # GET BATCHES
    # -----------------------------------------------------

    if request.method == "GET":

        batch_list = []

        for batch in Batch.objects.all():

            # -------------------------------------------------
            # COUNT ENROLLED STUDENTS
            # -------------------------------------------------

            student_count = Student.objects.filter(
                batch=batch
            ).count()

            batch_list.append({

                "batchId":
                batch.batch_id,

                "courseId":
                batch.course.course_id,

                "courseName":
                batch.course.course_name,

                "mode":
                batch.mode,

                "timeSlotId":
                (
                    batch.time_slot.slot_id
                    if batch.time_slot
                    else ""
                ),

                "timeSlot":
                (
                    batch.time_slot.time_slot
                    if batch.time_slot
                    else ""
                ),

                "startDate":
                batch.start_date,

                "endDate":
                batch.end_date,

                "facultyId":
                (
                    batch.faculty.user_id
                    if batch.faculty
                    else ""
                ),

                "facultyName":
                (
                    batch.faculty.name
                    if batch.faculty
                    else ""
                ),

                "batchStatus":
                batch.batch_status,

                # Enrolled student count
                "studentCount":
                student_count,

            })

        return JsonResponse(
            batch_list,
            safe=False
        )

    # -----------------------------------------------------
    # ADD BATCH
    # -----------------------------------------------------

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            # -------------------------------------------------
            # COURSE
            # -------------------------------------------------

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            # -------------------------------------------------
            # FACULTY
            # -------------------------------------------------

            faculty = User.objects.get(
                user_id=data["facultyId"]
            )

            # -------------------------------------------------
            # TIME SLOT
            # -------------------------------------------------

            time_slot = TimeSlotMaster.objects.get(
                slot_id=data["timeSlotId"]
            )

            # -------------------------------------------------
            # DATES
            # -------------------------------------------------

            start_date = data.get(
                "startDate"
            )

            end_date = data.get(
                "endDate"
            )

            if not start_date or not end_date:

                return JsonResponse({

                    "message":
                    "Start date and end date are required"

                }, status=400)

            if end_date < start_date:

                return JsonResponse({

                    "message":
                    "End date cannot be before start date"

                }, status=400)

            # -------------------------------------------------
            # CHECK TIME SLOT
            # -------------------------------------------------

            is_available, occupied_count, maximum_classes = (
                check_time_slot_availability(

                    time_slot=time_slot,

                    start_date=start_date,

                    end_date=end_date

                )
            )

            if not is_available:

                return JsonResponse({

                    "message":
                    "Selected time slot is full for the selected date range",

                    "timeSlot":
                    time_slot.time_slot,

                    "maximumClasses":
                    maximum_classes,

                    "occupiedClasses":
                    occupied_count

                }, status=400)

            # -------------------------------------------------
            # CREATE BATCH
            # -------------------------------------------------

            batch = Batch.objects.create(

                course=course,

                mode=data["mode"],

                time_slot=time_slot,

                start_date=start_date,

                end_date=end_date,

                faculty=faculty,

                batch_status=data["batchStatus"],

            )

            return JsonResponse({

                "message":
                "Batch created successfully",

                "batchId":
                batch.batch_id,

                "timeSlot":
                time_slot.time_slot

            }, status=201)

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except User.DoesNotExist:

            return JsonResponse({

                "message":
                "Faculty not found"

            }, status=404)

        except TimeSlotMaster.DoesNotExist:

            return JsonResponse({

                "message":
                "Time slot not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error creating batch",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # UPDATE BATCH
    # -----------------------------------------------------

    elif request.method == "PUT":

        try:

            data = json.loads(request.body)

            batch = Batch.objects.get(
                batch_id=data["batchId"]
            )

            # -------------------------------------------------
            # COURSE
            # -------------------------------------------------

            course = Course.objects.get(
                course_id=data["courseId"]
            )

            # -------------------------------------------------
            # FACULTY
            # -------------------------------------------------

            faculty = User.objects.get(
                user_id=data["facultyId"]
            )

            # -------------------------------------------------
            # TIME SLOT
            # -------------------------------------------------

            time_slot = TimeSlotMaster.objects.get(
                slot_id=data["timeSlotId"]
            )

            # -------------------------------------------------
            # DATES
            # -------------------------------------------------

            start_date = data.get(
                "startDate"
            )

            end_date = data.get(
                "endDate"
            )

            if not start_date or not end_date:

                return JsonResponse({

                    "message":
                    "Start date and end date are required"

                }, status=400)

            if end_date < start_date:

                return JsonResponse({

                    "message":
                    "End date cannot be before start date"

                }, status=400)

            # -------------------------------------------------
            # CHECK TIME SLOT
            # Exclude current batch
            # -------------------------------------------------

            is_available, occupied_count, maximum_classes = (
                check_time_slot_availability(

                    time_slot=time_slot,

                    start_date=start_date,

                    end_date=end_date,

                    exclude_batch_id=batch.batch_id

                )
            )

            if not is_available:

                return JsonResponse({

                    "message":
                    "Selected time slot is full for the selected date range",

                    "timeSlot":
                    time_slot.time_slot,

                    "maximumClasses":
                    maximum_classes,

                    "occupiedClasses":
                    occupied_count

                }, status=400)

            # -------------------------------------------------
            # UPDATE
            # -------------------------------------------------

            batch.course = course

            batch.mode = data["mode"]

            batch.time_slot = time_slot

            batch.start_date = start_date

            batch.end_date = end_date

            batch.faculty = faculty

            batch.batch_status = data["batchStatus"]

            batch.save()

            return JsonResponse({

                "message":
                "Batch updated successfully"

            })

        except Batch.DoesNotExist:

            return JsonResponse({

                "message":
                "Batch not found"

            }, status=404)

        except Course.DoesNotExist:

            return JsonResponse({

                "message":
                "Course not found"

            }, status=404)

        except User.DoesNotExist:

            return JsonResponse({

                "message":
                "Faculty not found"

            }, status=404)

        except TimeSlotMaster.DoesNotExist:

            return JsonResponse({

                "message":
                "Time slot not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error updating batch",

                "error": str(e)

            }, status=400)

    # -----------------------------------------------------
    # DELETE BATCH
    # -----------------------------------------------------

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            batch = Batch.objects.get(
                batch_id=data["batchId"]
            )

            batch.delete()

            return JsonResponse({

                "message":
                "Batch deleted successfully"

            })

        except Batch.DoesNotExist:

            return JsonResponse({

                "message":
                "Batch not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error deleting batch",

                "error": str(e)

            }, status=400)

    return JsonResponse({

        "message":
        "Method not allowed"

    }, status=405)


# =========================================================
# ADMIN DASHBOARD
# =========================================================

@csrf_exempt
def admin_dashboard(request):

    if request.method != "GET":

        return JsonResponse({

            "message":
            "Method not allowed"

        }, status=405)

    try:

        # -------------------------------------------------
        # USERS
        # -------------------------------------------------

        total_users = User.objects.count()

        total_students = User.objects.filter(
            role="Student"
        ).count()

        total_teachers = User.objects.filter(
            role="Teacher"
        ).count()

        total_office = User.objects.filter(
            role="Office"
        ).count()

        total_admin = User.objects.filter(
            role="Admin"
        ).count()

        active_users = User.objects.filter(
            status="Active"
        ).count()

        # -------------------------------------------------
        # COURSES
        # -------------------------------------------------

        total_courses = Course.objects.count()

        available_courses = Course.objects.filter(
            status="Available"
        ).count()

        # -------------------------------------------------
        # TOPICS
        # -------------------------------------------------

        total_topics = Topic.objects.count()

        # -------------------------------------------------
        # BATCHES
        # -------------------------------------------------

        total_batches = Batch.objects.count()

        active_batches = Batch.objects.filter(
            batch_status="Active"
        ).count()

        completed_batches = Batch.objects.filter(
            batch_status="Completed"
        ).count()

        # -------------------------------------------------
        # TIME SLOTS
        # -------------------------------------------------

        total_time_slots = TimeSlotMaster.objects.count()

        # -------------------------------------------------
        # RECENT BATCHES
        # -------------------------------------------------

        recent_batches = []

        for batch in Batch.objects.filter(
            batch_status="Active"
        ).order_by("-start_date"):

            recent_batches.append({

                "batchId":
                batch.batch_id,

                "courseName":
                batch.course.course_name,

                "facultyName":
                (
                    batch.faculty.name
                    if batch.faculty
                    else ""
                ),

                "mode":
                batch.mode,

                "timeSlot":
                (
                    batch.time_slot.time_slot
                    if batch.time_slot
                    else ""
                ),

                "startDate":
                batch.start_date,

                "endDate":
                batch.end_date,

                "status":
                batch.batch_status,

            })

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return JsonResponse({

            "totalUsers":
            total_users,

            "totalStudents":
            total_students,

            "totalTeachers":
            total_teachers,

            "totalOffice":
            total_office,

            "totalAdmin":
            total_admin,

            "activeUsers":
            active_users,

            "totalCourses":
            total_courses,

            "availableCourses":
            available_courses,

            "totalTopics":
            total_topics,

            "totalBatches":
            total_batches,

            "activeBatches":
            active_batches,

            "completedBatches":
            completed_batches,

            "totalTimeSlots":
            total_time_slots,

            "recentBatches":
            recent_batches,

        })

    except Exception as e:

        return JsonResponse({

            "message":
            "Dashboard error",

            "error":
            str(e)

        }, status=500)


# =========================================================
# TIME SLOT MASTER
# =========================================================

@csrf_exempt
def time_slots(request):

    # -----------------------------------------------------
    # GET TIME SLOTS
    # -----------------------------------------------------

    if request.method == "GET":

        slot_list = []

        today = date.today()

        for slot in TimeSlotMaster.objects.all():

            # -------------------------------------------------
            # Calculate currently occupied classes
            # -------------------------------------------------

            occupied_count = Batch.objects.filter(

                time_slot=slot,

                batch_status="Active",

                start_date__lte=today,

                end_date__gte=today

            ).count()

            slot_list.append({

                "slotId":
                slot.slot_id,

                "timeSlot":
                slot.time_slot,

                "available":
                slot.available,

                "occupied":
                occupied_count,

                "isFull":
                occupied_count >= slot.available,

            })

        return JsonResponse(
            slot_list,
            safe=False
        )

    # -----------------------------------------------------
    # ADD TIME SLOT
    # -----------------------------------------------------

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            available = int(
                data["available"]
            )

            if available <= 0:

                return JsonResponse({

                    "message":
                    "Maximum classes must be greater than 0"

                }, status=400)

            # ID generated automatically
            slot = TimeSlotMaster.objects.create(

                time_slot=data["timeSlot"],

                available=available,

                occupied=0,

            )

            return JsonResponse({

                "message":
                "Time slot created successfully",

                "slotId":
                slot.slot_id

            }, status=201)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error creating time slot",

                "error":
                str(e)

            }, status=400)

    # -----------------------------------------------------
    # DELETE TIME SLOT
    # -----------------------------------------------------

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            slot = TimeSlotMaster.objects.get(

                slot_id=data["slotId"]

            )

            # Check whether any batch is using it
            if Batch.objects.filter(
                time_slot=slot
            ).exists():

                return JsonResponse({

                    "message":
                    "Cannot delete a time slot that is used by a batch"

                }, status=400)

            slot.delete()

            return JsonResponse({

                "message":
                "Time slot deleted successfully"

            })

        except TimeSlotMaster.DoesNotExist:

            return JsonResponse({

                "message":
                "Time slot not found"

            }, status=404)

        except Exception as e:

            return JsonResponse({

                "message":
                "Error deleting time slot",

                "error":
                str(e)

            }, status=400)

    return JsonResponse({

        "message":
        "Method not allowed"

    }, status=405)