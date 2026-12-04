from django.http import JsonResponse, FileResponse
from django.views.decorators.csrf import csrf_exempt

import json

from admin_mod.models import (
    User,
    Batch,
    Topic,
    BatchTopicStatus
)

from office.models import Student

from student.models import StudUploads

from .models import Assignment


# ============================================================
# TEACHER DASHBOARD
# ============================================================

@csrf_exempt
def teacher_dashboard(request):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # TEACHER BATCHES
    # --------------------------------------------------------

    batches = Batch.objects.filter(
        faculty=teacher
    )

    total_batches = batches.count()

    active_batches = batches.filter(
        batch_status="Active"
    ).count()

    completed_batches = batches.filter(
        batch_status="Completed"
    ).count()


    # --------------------------------------------------------
    # TOTAL STUDENTS
    # --------------------------------------------------------

    total_students = Student.objects.filter(
        batch__in=batches
    ).count()


    # --------------------------------------------------------
    # ASSIGNMENTS
    # --------------------------------------------------------

    total_assignments = Assignment.objects.filter(
        batch__in=batches
    ).count()


    # --------------------------------------------------------
    # RECENT BATCHES
    # --------------------------------------------------------

    recent_batches = []


    for batch in batches.select_related(
        "course",
        "time_slot"
    ).order_by(
        "-start_date"
    )[:5]:

        student_count = Student.objects.filter(
            batch=batch
        ).count()


        recent_batches.append({

            "batchId":
                batch.batch_id,

            "courseName":
                batch.course.course_name,

            "mode":
                batch.mode,

            "startDate":
                batch.start_date,

            "endDate":
                batch.end_date,

            "timeSlot": (
                batch.time_slot.time_slot
                if batch.time_slot
                else "-"
            ),

            "studentCount":
                student_count,

            "status":
                batch.batch_status

        })


    # --------------------------------------------------------
    # RESPONSE
    # --------------------------------------------------------

    return JsonResponse({

        "teacherId":
            teacher.user_id,

        "teacherName":
            teacher.name,

        "totalBatches":
            total_batches,

        "activeBatches":
            active_batches,

        "completedBatches":
            completed_batches,

        "totalStudents":
            total_students,

        "totalAssignments":
            total_assignments,

        "recentBatches":
            recent_batches

    })


# ============================================================
# TEACHER BATCHES
# ============================================================

@csrf_exempt
def teacher_batches(request):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ONLY THIS TEACHER'S BATCHES
    # --------------------------------------------------------

    batches = Batch.objects.filter(
        faculty=teacher
    ).select_related(
        "course",
        "time_slot"
    ).order_by(
        "-start_date"
    )


    batch_list = []


    for batch in batches:

        student_count = Student.objects.filter(
            batch=batch
        ).count()


        batch_list.append({

            "batchId":
                batch.batch_id,

            "courseName":
                batch.course.course_name,

            "mode":
                batch.mode,

            "startDate":
                batch.start_date,

            "endDate":
                batch.end_date,

            "timeSlot": (
                batch.time_slot.time_slot
                if batch.time_slot
                else "-"
            ),

            "batchStatus":
                batch.batch_status,

            "studentCount":
                student_count

        })


    # --------------------------------------------------------
    # RESPONSE
    # --------------------------------------------------------

    return JsonResponse({

        "teacherId":
            teacher.user_id,

        "teacherName":
            teacher.name,

        "batches":
            batch_list

    })


# ============================================================
# TEACHER BATCH DETAILS
# ============================================================

@csrf_exempt
def teacher_batch_detail(
    request,
    batch_id
):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNED BATCH
    # --------------------------------------------------------

    try:

        batch = Batch.objects.select_related(
            "course",
            "faculty",
            "time_slot"
        ).get(
            batch_id=batch_id,
            faculty=teacher
        )

    except Batch.DoesNotExist:

        return JsonResponse({
            "message": (
                "Batch not found or you are not assigned "
                "to this batch"
            )
        }, status=404)


    # ========================================================
    # STUDENTS
    # ========================================================

    students = Student.objects.filter(
        batch=batch
    ).order_by(
        "student_name"
    )


    student_list = []


    for student in students:

        student_list.append({

            "studentId":
                student.student_id,

            "studentName":
                student.student_name,

            "phone": getattr(
                student,
                "phone",
                ""
            ),

            "email": getattr(
                student,
                "student_email",
                ""
            ),

            "qualification": getattr(
                student,
                "qualification",
                ""
            ),

            "category": getattr(
                student,
                "category",
                ""
            ),

            "joinDate": getattr(
                student,
                "join_date",
                None
            ),

            "paymentMode": getattr(
                student,
                "payment_mode",
                ""
            ),

            "mode": getattr(
                student,
                "mode",
                ""
            )

        })


    # ========================================================
    # COURSE TOPICS
    # ========================================================

    topics = Topic.objects.filter(
        course=batch.course
    ).order_by(
        "topic_id"
    )


    topic_list = []


    for topic in topics:

        topic_list.append({

            "topicId":
                topic.topic_id,

            "topic":
                topic.topic,

            "topicModules":
                topic.topic_modules,

            "duration":
                topic.duration

        })


    # ========================================================
    # BATCH DATA
    # ========================================================

    batch_data = {

        "batchId":
            batch.batch_id,

        "courseName":
            batch.course.course_name,

        "mode":
            batch.mode,

        "startDate":
            batch.start_date,

        "endDate":
            batch.end_date,

        "timeSlot": (
            batch.time_slot.time_slot
            if batch.time_slot
            else "-"
        ),

        "batchStatus":
            batch.batch_status,

        "facultyName":
            batch.faculty.name,

        "studentCount":
            students.count()

    }


    # ========================================================
    # RESPONSE
    # ========================================================

    return JsonResponse({

        "batch":
            batch_data,

        "batchId":
            batch.batch_id,

        "courseName":
            batch.course.course_name,

        "mode":
            batch.mode,

        "startDate":
            batch.start_date,

        "endDate":
            batch.end_date,

        "timeSlot": (
            batch.time_slot.time_slot
            if batch.time_slot
            else "-"
        ),

        "batchStatus":
            batch.batch_status,

        "facultyName":
            batch.faculty.name,

        "studentCount":
            students.count(),

        "students":
            student_list,

        "topics":
            topic_list

    })


# ============================================================
# UPDATE BATCH STATUS
# ============================================================

@csrf_exempt
def update_batch_status(
    request,
    batch_id
):

    if request.method != "POST":

        return JsonResponse({
            "message": "Only POST method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNED BATCH
    # --------------------------------------------------------

    try:

        batch = Batch.objects.get(
            batch_id=batch_id,
            faculty=teacher
        )

    except Batch.DoesNotExist:

        return JsonResponse({
            "message": (
                "Batch not found or you are not assigned "
                "to this batch"
            )
        }, status=404)


    # --------------------------------------------------------
    # READ REQUEST
    # --------------------------------------------------------

    try:

        data = json.loads(
            request.body
        )

        status = data.get(
            "status"
        )

    except Exception:

        return JsonResponse({
            "message": "Invalid request data"
        }, status=400)


    # --------------------------------------------------------
    # ALLOWED STATUS
    # --------------------------------------------------------

    allowed_status = [
        "Pending",
        "Active",
        "Completed",
        "Cancelled"
    ]


    if status not in allowed_status:

        return JsonResponse({
            "message": "Invalid batch status"
        }, status=400)


    # --------------------------------------------------------
    # UPDATE
    # --------------------------------------------------------

    batch.batch_status = status

    batch.save(
        update_fields=[
            "batch_status"
        ]
    )


    # --------------------------------------------------------
    # RESPONSE
    # --------------------------------------------------------

    return JsonResponse({

        "message":
            "Batch status updated successfully",

        "batchId":
            batch.batch_id,

        "batchStatus":
            batch.batch_status

    })


# ============================================================
# UPDATE TOPIC STATUS
# ============================================================

@csrf_exempt
def update_topic_status(
    request,
    batch_id,
    topic_id
):

    if request.method != "POST":

        return JsonResponse({
            "message": "Only POST method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # CHECK BATCH
    # --------------------------------------------------------

    try:

        batch = Batch.objects.get(
            batch_id=batch_id,
            faculty=teacher
        )

    except Batch.DoesNotExist:

        return JsonResponse({
            "message": (
                "Batch not found or you are not assigned "
                "to this batch"
            )
        }, status=404)


    # --------------------------------------------------------
    # CHECK TOPIC
    # --------------------------------------------------------

    try:

        topic = Topic.objects.get(
            topic_id=topic_id,
            course=batch.course
        )

    except Topic.DoesNotExist:

        return JsonResponse({
            "message": "Topic not found for this batch"
        }, status=404)


    # --------------------------------------------------------
    # READ REQUEST
    # --------------------------------------------------------

    try:

        data = json.loads(
            request.body
        )

        status = data.get(
            "status"
        )

    except Exception:

        return JsonResponse({
            "message": "Invalid request data"
        }, status=400)


    # --------------------------------------------------------
    # ALLOWED TOPIC STATUS
    # --------------------------------------------------------

    allowed_status = [
        "Pending",
        "Ongoing",
        "Completed"
    ]


    if status not in allowed_status:

        return JsonResponse({
            "message": "Invalid status"
        }, status=400)


    # --------------------------------------------------------
    # CREATE / UPDATE
    # --------------------------------------------------------

    batch_topic_status, created = (
        BatchTopicStatus.objects.update_or_create(

            batch=batch,

            topic=topic,

            defaults={
                "status": status
            }

        )
    )


    # --------------------------------------------------------
    # RESPONSE
    # --------------------------------------------------------

    return JsonResponse({

        "message":
            "Topic status updated successfully",

        "batchId":
            batch.batch_id,

        "topicId":
            topic.topic_id,

        "status":
            batch_topic_status.status

    })


# ============================================================
# TEACHER ASSIGNMENTS
# ============================================================

@csrf_exempt
def teacher_assignments(request):

    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse(
            {
                "error":
                    "Teacher ID is required"
            },
            status=400
        )


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Teacher not found"
            },
            status=404
        )


    # ========================================================
    # GET ASSIGNMENTS
    # ========================================================

    if request.method == "GET":

        assignments = Assignment.objects.filter(
            batch__faculty=teacher
        ).select_related(
            "batch",
            "batch__course"
        ).order_by(
            "-created_at"
        )


        assignment_list = []


        for assignment in assignments:

            assignment_list.append({

                "assignmentId":
                    assignment.assignment_id,

                "batchId":
                    assignment.batch.batch_id,

                "courseName":
                    assignment.batch.course.course_name,

                "assignmentName":
                    assignment.assignment_name,

                "issueDate":
                    assignment.issue_date,

                "submissionDeadline":
                    assignment.submission_deadline,

                "assignmentFile": (
                    assignment.assignment_file.url
                    if assignment.assignment_file
                    else None
                ),

                "status":
                    assignment.status

            })


        return JsonResponse({

            "assignments":
                assignment_list

        })


    # ========================================================
    # CREATE ASSIGNMENT
    # ========================================================

    if request.method == "POST":

        batch_id = request.POST.get(
            "batchId"
        )

        assignment_name = request.POST.get(
            "assignmentName"
        )

        issue_date = request.POST.get(
            "issueDate"
        )

        submission_deadline = request.POST.get(
            "submissionDeadline"
        )

        status = request.POST.get(
            "status",
            "Active"
        )


        # ----------------------------------------------------
        # REQUIRED FIELDS
        # ----------------------------------------------------

        if not batch_id:

            return JsonResponse(
                {
                    "error":
                        "Batch is required"
                },
                status=400
            )


        if not assignment_name:

            return JsonResponse(
                {
                    "error":
                        "Assignment name is required"
                },
                status=400
            )


        if not issue_date:

            return JsonResponse(
                {
                    "error":
                        "Issue date is required"
                },
                status=400
            )


        if not submission_deadline:

            return JsonResponse(
                {
                    "error":
                        "Submission deadline is required"
                },
                status=400
            )


        # ----------------------------------------------------
        # CHECK BATCH
        # ----------------------------------------------------

        try:

            batch = Batch.objects.get(
                batch_id=batch_id,
                faculty=teacher
            )

        except Batch.DoesNotExist:

            return JsonResponse(
                {
                    "error":
                        "You are not assigned to this batch"
                },
                status=403
            )


        # ----------------------------------------------------
        # ASSIGNMENT FILE
        # ----------------------------------------------------

        assignment_file = request.FILES.get(
            "assignmentFile"
        )


        # ----------------------------------------------------
        # CREATE
        # ----------------------------------------------------

        assignment = Assignment.objects.create(

            batch=batch,

            assignment_name=assignment_name,

            issue_date=issue_date,

            submission_deadline=submission_deadline,

            assignment_file=assignment_file,

            status=status

        )


        return JsonResponse({

            "message":
                "Assignment created successfully",

            "assignmentId":
                assignment.assignment_id

        }, status=201)


    # ========================================================
    # INVALID METHOD
    # ========================================================

    return JsonResponse(
        {
            "error":
                "Method not allowed"
        },
        status=405
    )


# ============================================================
# TEACHER ASSIGNMENT BATCHES
# ============================================================

@csrf_exempt
def teacher_assignment_batches(request):

    if request.method != "GET":

        return JsonResponse(
            {
                "error":
                    "Only GET method is allowed"
            },
            status=405
        )


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse(
            {
                "error":
                    "Teacher ID is required"
            },
            status=400
        )


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Teacher not found"
            },
            status=404
        )


    # --------------------------------------------------------
    # GET TEACHER BATCHES
    # --------------------------------------------------------

    batches = Batch.objects.filter(
        faculty=teacher
    ).select_related(
        "course"
    )


    batch_list = []


    for batch in batches:

        batch_list.append({

            "batchId":
                batch.batch_id,

            "courseName":
                batch.course.course_name,

            "mode":
                batch.mode,

            "startDate":
                batch.start_date,

            "endDate":
                batch.end_date,

            "batchStatus":
                batch.batch_status

        })


    return JsonResponse({

        "batches":
            batch_list

    })


# ============================================================
# ASSIGNMENT DETAILS
# ============================================================

@csrf_exempt
def teacher_assignment_detail(
    request,
    assignment_id
):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNMENT
    # ONLY IF ASSIGNMENT BELONGS TO TEACHER'S BATCH
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            assignment_id=assignment_id,
            batch__faculty=teacher
        )

    except Assignment.DoesNotExist:

        return JsonResponse({
            "message": (
                "Assignment not found or you are not "
                "assigned to this assignment"
            )
        }, status=404)


    # ========================================================
    # TOTAL STUDENTS
    # ========================================================

    total_students = Student.objects.filter(
        batch=assignment.batch
    ).count()


    # ========================================================
    # STUDENT SUBMISSIONS
    # ========================================================

    submissions = StudUploads.objects.filter(
        assignment=assignment
    ).select_related(
        "student"
    ).order_by(
        "student__student_name"
    )


    submitted_count = submissions.count()


    submission_list = []


    for submission in submissions:

        submission_list.append({

            "submissionId":
                submission.upload_id,

            "studentId":
                submission.student.student_id,

            "studentName":
                submission.student.student_name,

            "submissionFile": (
                submission.upload_assign.url
                if submission.upload_assign
                else None
            ),

            "submittedAt":
                submission.upload_date

        })


    # ========================================================
    # ASSIGNMENT DATA
    # ========================================================

    assignment_data = {

        "assignmentId":
            assignment.assignment_id,

        "assignmentName":
            assignment.assignment_name,

        "batchId":
            assignment.batch.batch_id,

        "courseName":
            assignment.batch.course.course_name,

        "issueDate":
            assignment.issue_date,

        "submissionDeadline":
            assignment.submission_deadline,

        "status":
            assignment.status,

        "assignmentFile": (
            assignment.assignment_file.url
            if assignment.assignment_file
            else None
        ),

        "totalStudents":
            total_students,

        "submittedCount":
            submitted_count,

        "submissions":
            submission_list

    }


    # ========================================================
    # RESPONSE
    # ========================================================

    return JsonResponse({

        "assignment":
            assignment_data

    })


# ============================================================
# DOWNLOAD TEACHER ASSIGNMENT FILE
# ============================================================

@csrf_exempt
def download_assignment_file(
    request,
    assignment_id
):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNMENT
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.get(
            assignment_id=assignment_id,
            batch__faculty=teacher
        )

    except Assignment.DoesNotExist:

        return JsonResponse({
            "message": "Assignment not found"
        }, status=404)


    # --------------------------------------------------------
    # CHECK FILE
    # --------------------------------------------------------

    if not assignment.assignment_file:

        return JsonResponse({
            "message": "No assignment file available"
        }, status=404)


    # --------------------------------------------------------
    # OPEN FILE
    # --------------------------------------------------------

    try:

        file_handle = assignment.assignment_file.open(
            "rb"
        )


        return FileResponse(
            file_handle,
            as_attachment=True,
            filename=(
                assignment.assignment_file.name
                .split("/")[-1]
            )
        )


    except Exception:

        return JsonResponse({
            "message": "Unable to download assignment file"
        }, status=404)


# ============================================================
# DOWNLOAD STUDENT SUBMISSION
# ============================================================

@csrf_exempt
def download_assignment_submission(
    request,
    submission_id
):

    if request.method != "GET":

        return JsonResponse({
            "message": "Only GET method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET STUDENT SUBMISSION
    # ONLY FROM TEACHER'S ASSIGNMENT
    # --------------------------------------------------------

    try:

        submission = (
            StudUploads.objects
            .select_related(
                "assignment",
                "student"
            )
            .get(
                upload_id=submission_id,
                assignment__batch__faculty=teacher
            )
        )

    except StudUploads.DoesNotExist:

        return JsonResponse({
            "message": "Submission not found"
        }, status=404)


    # --------------------------------------------------------
    # CHECK FILE
    # --------------------------------------------------------

    if not submission.upload_assign:

        return JsonResponse({
            "message": "No submission file available"
        }, status=404)


    # --------------------------------------------------------
    # OPEN FILE
    # --------------------------------------------------------

    try:

        file_handle = submission.upload_assign.open(
            "rb"
        )


        filename = (
            submission.upload_assign.name
            .split("/")[-1]
        )


        return FileResponse(
            file_handle,
            as_attachment=True,
            filename=filename
        )


    except Exception:

        return JsonResponse({
            "message": "Unable to download submission file"
        }, status=404)


# ============================================================
# EDIT ASSIGNMENT
# ============================================================

@csrf_exempt
def edit_assignment(
    request,
    assignment_id
):

    if request.method != "POST":

        return JsonResponse({
            "message": "Only POST method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNMENT
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.get(
            assignment_id=assignment_id,
            batch__faculty=teacher
        )

    except Assignment.DoesNotExist:

        return JsonResponse({
            "message": "Assignment not found"
        }, status=404)


    # --------------------------------------------------------
    # GET VALUES
    # --------------------------------------------------------

    assignment_name = request.POST.get(
        "assignmentName"
    )

    issue_date = request.POST.get(
        "issueDate"
    )

    submission_deadline = request.POST.get(
        "submissionDeadline"
    )

    status = request.POST.get(
        "status"
    )


    # --------------------------------------------------------
    # UPDATE ONLY PROVIDED VALUES
    # --------------------------------------------------------

    if assignment_name:

        assignment.assignment_name = (
            assignment_name
        )


    if issue_date:

        assignment.issue_date = (
            issue_date
        )


    if submission_deadline:

        assignment.submission_deadline = (
            submission_deadline
        )


    if status:

        if status not in [
            "Active",
            "Inactive"
        ]:

            return JsonResponse({
                "message":
                    "Invalid assignment status"
            }, status=400)


        assignment.status = status


    # --------------------------------------------------------
    # NEW FILE
    # --------------------------------------------------------

    new_file = request.FILES.get(
        "assignmentFile"
    )


    if new_file:

        assignment.assignment_file = (
            new_file
        )


    # --------------------------------------------------------
    # SAVE
    # --------------------------------------------------------

    assignment.save()


    return JsonResponse({

        "message":
            "Assignment updated successfully",

        "assignmentId":
            assignment.assignment_id

    })


# ============================================================
# DELETE ASSIGNMENT
# ============================================================

@csrf_exempt
def delete_assignment(
    request,
    assignment_id
):

    if request.method != "DELETE":

        return JsonResponse({
            "message": "Only DELETE method is allowed"
        }, status=405)


    teacher_id = request.GET.get(
        "teacherId"
    )


    if not teacher_id:

        return JsonResponse({
            "message": "Teacher ID is required"
        }, status=400)


    # --------------------------------------------------------
    # CHECK TEACHER
    # --------------------------------------------------------

    try:

        teacher = User.objects.get(
            user_id=teacher_id,
            role="Teacher",
            status="Active"
        )

    except User.DoesNotExist:

        return JsonResponse({
            "message": "Teacher not found"
        }, status=404)


    # --------------------------------------------------------
    # GET ASSIGNMENT
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.get(
            assignment_id=assignment_id,
            batch__faculty=teacher
        )

    except Assignment.DoesNotExist:

        return JsonResponse({
            "message": "Assignment not found"
        }, status=404)


    # --------------------------------------------------------
    # DELETE
    # --------------------------------------------------------

    assignment.delete()


    return JsonResponse({

        "message":
            "Assignment deleted successfully"

    })