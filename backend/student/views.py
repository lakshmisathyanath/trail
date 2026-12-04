from django.http import JsonResponse, FileResponse

from django.db.models import Sum

from django.utils import timezone

from django.views.decorators.csrf import csrf_exempt

import json
import os

from office.models import (
    Student,
    StudentFees,
    FeeReceipts
)

from admin_mod.models import Topic

from teacher.models import Assignment

from .models import StudUploads


# ============================================================
# STUDENT COURSE
# ============================================================

def student_course(request):

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error": "Student ID is required."
            },
            status=400
        )

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course",
            "batch__faculty",
            "batch__time_slot"
        ).get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error": "Student not found."
            },
            status=404
        )

    batch = student.batch
    course = batch.course

    topics = Topic.objects.filter(
        course=course
    ).order_by(
        "topic_id"
    )

    topic_data = []

    for topic in topics:

        topic_data.append(
            {
                "topicId":
                    topic.topic_id,

                "topic":
                    topic.topic,

                "topicModules":
                    topic.topic_modules,

                "duration":
                    topic.duration,
            }
        )

    data = {

        "studentId":
            student.student_id,

        "studentName":
            student.student_name,

        "courseName":
            course.course_name,

        "batchId":
            batch.batch_id,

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

        "facultyName": (
            batch.faculty.name
            if batch.faculty
            else "-"
        ),

        "topics":
            topic_data,

    }

    return JsonResponse(data)


# ============================================================
# STUDENT PAYMENTS
# ============================================================

def student_payments(request):

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    try:

        student_fee = StudentFees.objects.select_related(
            "course"
        ).get(
            student=student
        )

    except StudentFees.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Fee details not found for this student."
            },
            status=404
        )

    course = student_fee.course

    receipts = FeeReceipts.objects.filter(
        student=student
    ).order_by(
        "-payment_date",
        "-receipt_no"
    )

    total_paid = receipts.aggregate(
        total=Sum("amount")
    )["total"] or 0

    course_fee = course.fees

    discount = (
        student_fee.discount
        or 0
    )

    net_fee = (
        course_fee
        - discount
    )

    outstanding = (
        net_fee
        - total_paid
    )

    if outstanding < 0:

        outstanding = 0

    payment_history = []

    for receipt in receipts:

        payment_history.append(
            {
                "receiptNo":
                    receipt.receipt_no,

                "amount":
                    receipt.amount,

                "paymentMode":
                    receipt.payment_mode,

                "transactionId": (
                    receipt.transaction_id
                    if receipt.transaction_id
                    else "-"
                ),

                "paymentDate":
                    receipt.payment_date,
            }
        )

    data = {

        "studentId":
            student.student_id,

        "studentName":
            student.student_name,

        "courseName":
            course.course_name,

        "courseFee":
            course_fee,

        "discount":
            discount,

        "netFee":
            net_fee,

        "totalPaid":
            total_paid,

        "outstanding":
            outstanding,

        "paymentMode":
            student.payment_mode,

        "feeMode":
            student.mode,

        "installmentNumbers":
            student_fee.installment_numbers,

        "discountReason": (
            student_fee.discount_reason
            if student_fee.discount_reason
            else "-"
        ),

        "payments":
            payment_history,

    }

    return JsonResponse(data)


# ============================================================
# STUDENT ASSIGNMENTS
# ============================================================

def student_assignments(request):

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET STUDENT
    # --------------------------------------------------------

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # GET ASSIGNMENTS
    # --------------------------------------------------------

    assignments = Assignment.objects.filter(
        batch=student.batch
    ).order_by(
        "-issue_date",
        "-assignment_id"
    )

    assignment_data = []

    today = timezone.localdate()

    for assignment in assignments:

        # ----------------------------------------------------
        # ASSIGNMENT STATUS
        # ----------------------------------------------------

        if today <= assignment.submission_deadline:

            assignment_status = "Active"

        else:

            assignment_status = "Closed"

        # ----------------------------------------------------
        # STUDENT SUBMISSION
        # ----------------------------------------------------

        submission = StudUploads.objects.filter(
            assignment=assignment,
            student=student
        ).first()

        if submission:

            submission_status = "Submitted"

            submitted_file = (
                submission.upload_assign.url
                if submission.upload_assign
                else None
            )

            submitted_at = (
                submission.upload_date
            )

        else:

            submission_status = "Not Submitted"

            submitted_file = None

            submitted_at = None

        # ----------------------------------------------------
        # ASSIGNMENT DATA
        # ----------------------------------------------------

        assignment_data.append(
            {

                "assignmentId":
                    assignment.assignment_id,

                "assignmentName":
                    assignment.assignment_name,

                "courseName":
                    student.batch.course.course_name,

                "batchId":
                    student.batch.batch_id,

                "issueDate":
                    assignment.issue_date,

                "submissionDeadline":
                    assignment.submission_deadline,

                "status":
                    assignment_status,

                "submissionStatus":
                    submission_status,

                "assignmentFile": (
                    assignment.assignment_file.url
                    if assignment.assignment_file
                    else None
                ),

                "submittedFile":
                    submitted_file,

                "submittedAt":
                    submitted_at

            }
        )

    return JsonResponse(
        {

            "studentId":
                student.student_id,

            "studentName":
                student.student_name,

            "courseName":
                student.batch.course.course_name,

            "batchId":
                student.batch.batch_id,

            "assignments":
                assignment_data

        }
    )


# ============================================================
# STUDENT ASSIGNMENT DETAILS
# ============================================================

def student_assignment_detail(
    request,
    assignment_id
):

    if request.method != "GET":

        return JsonResponse(
            {
                "error":
                    "Only GET method is allowed"
            },
            status=405
        )

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET STUDENT
    # --------------------------------------------------------

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # GET ASSIGNMENT
    # ONLY FROM STUDENT'S BATCH
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            assignment_id=assignment_id,
            batch=student.batch
        )

    except Assignment.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Assignment not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # CHECK DEADLINE
    # --------------------------------------------------------

    today = timezone.localdate()

    if today <= assignment.submission_deadline:

        assignment_status = "Active"

    else:

        assignment_status = "Closed"

    # --------------------------------------------------------
    # GET EXISTING SUBMISSION
    # --------------------------------------------------------

    submission = StudUploads.objects.filter(
        student=student,
        assignment=assignment
    ).first()

    # --------------------------------------------------------
    # SUBMISSION DATA
    # --------------------------------------------------------

    if submission:

        submission_status = "Submitted"

        submitted_file = (
            submission.upload_assign.url
            if submission.upload_assign
            else None
        )

        submitted_file_name = (
            os.path.basename(
                submission.upload_assign.name
            )
            if submission.upload_assign
            else None
        )

        submitted_at = (
            submission.upload_date
        )

    else:

        submission_status = "Not Submitted"

        submitted_file = None

        submitted_file_name = None

        submitted_at = None

    # --------------------------------------------------------
    # RESPONSE
    # --------------------------------------------------------

    return JsonResponse(
        {

            "studentId":
                student.student_id,

            "studentName":
                student.student_name,

            "assignmentId":
                assignment.assignment_id,

            "assignmentName":
                assignment.assignment_name,

            "courseName":
                assignment.batch.course.course_name,

            "batchId":
                assignment.batch.batch_id,

            "issueDate":
                assignment.issue_date,

            "submissionDeadline":
                assignment.submission_deadline,

            "status":
                assignment_status,

            "assignmentFile": (
                assignment.assignment_file.url
                if assignment.assignment_file
                else None
            ),

            "submissionStatus":
                submission_status,

            "submittedFile":
                submitted_file,

            "submittedFileName":
                submitted_file_name,

            "submittedAt":
                submitted_at,

            "canSubmit":
                today <= assignment.submission_deadline

        }
    )


# ============================================================
# STUDENT SUBMIT / REPLACE ASSIGNMENT
# ============================================================

@csrf_exempt
def student_submit_assignment(
    request,
    assignment_id
):

    if request.method != "POST":

        return JsonResponse(
            {
                "error":
                    "Only POST method is allowed"
            },
            status=405
        )

    student_id = request.POST.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET FILE
    # --------------------------------------------------------

    submission_file = request.FILES.get(
        "submissionFile"
    )

    if not submission_file:

        return JsonResponse(
            {
                "error":
                    "Please select a file to upload."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET STUDENT
    # --------------------------------------------------------

    try:

        student = Student.objects.get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # GET ASSIGNMENT
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.get(
            assignment_id=assignment_id,
            batch=student.batch
        )

    except Assignment.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Assignment not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # DEADLINE CHECK
    # --------------------------------------------------------

    today = timezone.localdate()

    if today > assignment.submission_deadline:

        return JsonResponse(
            {
                "error":
                    "Submission deadline has passed."
            },
            status=403
        )

    # --------------------------------------------------------
    # GET EXISTING SUBMISSION
    # --------------------------------------------------------

    submission = StudUploads.objects.filter(
        student=student,
        assignment=assignment
    ).first()

    # ========================================================
    # REPLACE EXISTING SUBMISSION
    # ========================================================

    if submission:

        # ----------------------------------------------------
        # DELETE OLD FILE
        # ----------------------------------------------------

        if submission.upload_assign:

            old_file = submission.upload_assign

            if old_file.storage.exists(
                old_file.name
            ):

                old_file.delete(
                    save=False
                )

        # ----------------------------------------------------
        # SAVE NEW FILE
        # ----------------------------------------------------

        submission.upload_assign = (
            submission_file
        )

        submission.upload_date = (
            timezone.now()
        )

        submission.save()

        return JsonResponse(
            {

                "message":
                    "Assignment submission replaced successfully.",

                "uploadId":
                    submission.upload_id,

                "submissionStatus":
                    "Submitted",

                "submittedFile": (
                    submission.upload_assign.url
                    if submission.upload_assign
                    else None
                ),

                "submittedFileName":
                    os.path.basename(
                        submission.upload_assign.name
                    ),

                "submittedAt":
                    submission.upload_date

            }
        )

    # ========================================================
    # NEW SUBMISSION
    # ========================================================

    submission = StudUploads.objects.create(

        student=student,

        assignment=assignment,

        upload_assign=submission_file

    )

    return JsonResponse(
        {

            "message":
                "Assignment submitted successfully.",

            "uploadId":
                submission.upload_id,

            "submissionStatus":
                "Submitted",

            "submittedFile": (
                submission.upload_assign.url
                if submission.upload_assign
                else None
            ),

            "submittedFileName":
                os.path.basename(
                    submission.upload_assign.name
                ),

            "submittedAt":
                submission.upload_date

        },
        status=201
    )


# ============================================================
# DOWNLOAD STUDENT SUBMISSION
# ============================================================

def download_student_submission(
    request,
    assignment_id
):

    if request.method != "GET":

        return JsonResponse(
            {
                "error":
                    "Only GET method is allowed"
            },
            status=405
        )

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET STUDENT
    # --------------------------------------------------------

    try:

        student = Student.objects.get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # GET SUBMISSION
    # --------------------------------------------------------

    try:

        submission = StudUploads.objects.select_related(
            "assignment"
        ).get(
            student=student,
            assignment_id=assignment_id
        )

    except StudUploads.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Submission not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # CHECK FILE
    # --------------------------------------------------------

    if not submission.upload_assign:

        return JsonResponse(
            {
                "error":
                    "No submitted file available."
            },
            status=404
        )

    # --------------------------------------------------------
    # DOWNLOAD
    # --------------------------------------------------------

    try:

        file_handle = (
            submission.upload_assign.open(
                "rb"
            )
        )

        filename = os.path.basename(
            submission.upload_assign.name
        )

        return FileResponse(
            file_handle,
            as_attachment=True,
            filename=filename
        )

    except Exception:

        return JsonResponse(
            {
                "error":
                    "Unable to download submitted file."
            },
            status=404
        )


# ============================================================
# DOWNLOAD ASSIGNMENT FILE
# ============================================================

def download_assignment_file(
    request,
    assignment_id
):

    if request.method != "GET":

        return JsonResponse(
            {
                "error":
                    "Only GET method is allowed"
            },
            status=405
        )

    student_id = request.GET.get(
        "studentId"
    )

    if not student_id:

        return JsonResponse(
            {
                "error":
                    "Student ID is required."
            },
            status=400
        )

    # --------------------------------------------------------
    # GET STUDENT
    # --------------------------------------------------------

    try:

        student = Student.objects.get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Student not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # GET ASSIGNMENT
    # --------------------------------------------------------

    try:

        assignment = Assignment.objects.get(
            assignment_id=assignment_id,
            batch=student.batch
        )

    except Assignment.DoesNotExist:

        return JsonResponse(
            {
                "error":
                    "Assignment not found."
            },
            status=404
        )

    # --------------------------------------------------------
    # CHECK FILE
    # --------------------------------------------------------

    if not assignment.assignment_file:

        return JsonResponse(
            {
                "error":
                    "No assignment file available."
            },
            status=404
        )

    # --------------------------------------------------------
    # DOWNLOAD
    # --------------------------------------------------------

    try:

        file_handle = (
            assignment.assignment_file.open(
                "rb"
            )
        )

        filename = os.path.basename(
            assignment.assignment_file.name
        )

        return FileResponse(
            file_handle,
            as_attachment=True,
            filename=filename
        )

    except Exception:

        return JsonResponse(
            {
                "error":
                    "Unable to download assignment file."
            },
            status=404
        )

@csrf_exempt
def student_profile(request):

    if request.method == "GET":

        student_id = request.GET.get("studentId")

        if not student_id:
            return JsonResponse(
                {"error": "Student ID is required."},
                status=400
            )

        try:
            student = Student.objects.select_related(
                "batch",
                "batch__course",
                "batch__faculty"
            ).get(
                student_id=student_id
            )

        except Student.DoesNotExist:
            return JsonResponse(
                {"error": "Student not found."},
                status=404
            )

        return JsonResponse({

            "studentId": student.student_id,

            "studentName": student.student_name,

            "email": student.student_email,

            "phone": student.phone,

            "parentPhone": student.parent_phone,

            "address": student.address,

            "qualification": student.qualification,

            "category": student.category,

            "firmName": student.firm_name,

            "joinDate": student.join_date,

            "courseName": student.batch.course.course_name,

            "batchId": student.batch.batch_id,

            "mode": student.mode,

            "facultyName": (
                student.batch.faculty.name
                if student.batch.faculty
                else "-"
            ),

            "startDate": student.batch.start_date,

            "endDate": student.batch.end_date,

            "batchStatus": student.batch.batch_status,

        })


    if request.method == "PUT":

        try:

            data = json.loads(request.body)

        except json.JSONDecodeError:

            return JsonResponse(
                {"error": "Invalid request data."},
                status=400
            )

        student_id = data.get("studentId")

        if not student_id:
            return JsonResponse(
                {"error": "Student ID is required."},
                status=400
            )

        try:

            student = Student.objects.get(
                student_id=student_id
            )

        except Student.DoesNotExist:

            return JsonResponse(
                {"error": "Student not found."},
                status=404
            )

        # ONLY these fields can be changed by Student

        if "phone" in data:
            student.phone = data.get("phone", "")

        if "parentPhone" in data:
            student.parent_phone = data.get(
                "parentPhone",
                ""
            )

        if "address" in data:
            student.address = data.get(
                "address",
                ""
            )

        if "qualification" in data:
            student.qualification = data.get(
                "qualification",
                ""
            )

        if "firmName" in data:
            student.firm_name = data.get(
                "firmName",
                ""
            )

        student.save()

        return JsonResponse({
            "message": "Profile updated successfully."
        })


    return JsonResponse(
        {"error": "Only GET and PUT methods are allowed."},
        status=405
    )

def student_dashboard(request):

    if request.method != "GET":

        return JsonResponse(
            {"error": "Only GET method is allowed."},
            status=405
        )

    student_id = request.GET.get("studentId")

    if not student_id:

        return JsonResponse(
            {"error": "Student ID is required."},
            status=400
        )

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course",
            "batch__faculty"
        ).get(
            student_id=student_id
        )

    except Student.DoesNotExist:

        return JsonResponse(
            {"error": "Student not found."},
            status=404
        )


    # ---------------------------------
    # COURSE / BATCH
    # ---------------------------------

    course = student.batch.course


    # ---------------------------------
    # FEES
    # ---------------------------------

    fee_data = StudentFees.objects.filter(
        student=student
    ).first()

    paid_amount = FeeReceipts.objects.filter(
        student=student
    ).aggregate(
        total=Sum("amount")
    )["total"] or 0


    if fee_data:

        net_fee = (
            course.fees -
            fee_data.discount
        )

        outstanding = max(
            net_fee - paid_amount,
            0
        )

        fee_mode = student.mode

        installment_numbers = (
            fee_data.installment_numbers
        )

    else:

        net_fee = course.fees

        outstanding = max(
            net_fee - paid_amount,
            0
        )

        fee_mode = student.mode

        installment_numbers = 0


    # ---------------------------------
    # ASSIGNMENTS
    # ---------------------------------

    assignments = Assignment.objects.filter(
        batch=student.batch
    ).order_by(
        "submission_deadline"
    )


    today = timezone.localdate()


    total_assignments = assignments.count()


    submitted_assignments = StudUploads.objects.filter(
        student=student,
        assignment__batch=student.batch
    ).count()


    pending_assignments = max(
        total_assignments - submitted_assignments,
        0
    )


    # ---------------------------------
    # UPCOMING ASSIGNMENTS
    # ---------------------------------

    upcoming_assignments = []


    for assignment in assignments:

        submission = StudUploads.objects.filter(
            student=student,
            assignment=assignment
        ).first()


        if submission:

            submission_status = "Submitted"

        else:

            submission_status = "Not Submitted"


        assignment_status = (
            "Active"
            if today <= assignment.submission_deadline
            else "Closed"
        )


        upcoming_assignments.append({

            "assignmentId":
                assignment.assignment_id,

            "assignmentName":
                assignment.assignment_name,

            "issueDate":
                assignment.issue_date,

            "submissionDeadline":
                assignment.submission_deadline,

            "status":
                assignment_status,

            "submissionStatus":
                submission_status
        })


    # ---------------------------------
    # RECENT PAYMENTS
    # ---------------------------------

    recent_payments = FeeReceipts.objects.filter(
        student=student
    ).order_by(
        "-payment_date",
        "-receipt_no"
    )[:5]


    payment_list = []


    for payment in recent_payments:

        payment_list.append({

            "receiptNo":
                payment.receipt_no,

            "amount":
                payment.amount,

            "paymentMode":
                payment.payment_mode,

            "paymentDate":
                payment.payment_date,

            "transactionId":
                payment.transaction_id
        })


    # ---------------------------------
    # RESPONSE
    # ---------------------------------

    return JsonResponse({

        "student": {

            "studentId":
                student.student_id,

            "studentName":
                student.student_name,

            "email":
                student.student_email

        },


        "course": {

            "courseName":
                course.course_name,

            "courseId":
                course.course_id,

            "batchId":
                student.batch.batch_id,

            "mode":
                student.mode,

            "facultyName": (
                student.batch.faculty.name
                if student.batch.faculty
                else "-"
            ),

            "startDate":
                student.batch.start_date,

            "endDate":
                student.batch.end_date,

            "batchStatus":
                student.batch.batch_status

        },


        "fees": {

            "courseFee":
                course.fees,

            "netFee":
                net_fee,

            "paid":
                paid_amount,

            "outstanding":
                outstanding,

            "feeMode":
                fee_mode,

            "installments":
                installment_numbers

        },


        "assignments": {

            "total":
                total_assignments,

            "submitted":
                submitted_assignments,

            "pending":
                pending_assignments,

            "upcoming":
                upcoming_assignments[:5]

        },


        "recentPayments":
            payment_list

    })