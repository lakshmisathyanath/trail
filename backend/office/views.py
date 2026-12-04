from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Sum
from django.db import transaction, IntegrityError

import json

from admin_mod.models import User, Login, Batch
from .models import Student, StudentFees, FeeReceipts, Expense


# =========================================================
# CREATE LOGIN
# =========================================================

def create_login(user):

    Login.objects.update_or_create(

        user=user,

        defaults={

            "email": user.email,

            "password": user.email,

        }

    )


# =========================================================
# STUDENTS
# =========================================================

@csrf_exempt
def students(request):

    # =====================================================
    # GET STUDENTS
    # =====================================================

    if request.method == "GET":

        student_list = Student.objects.select_related(
            "batch",
            "batch__course"
        ).all()

        data = []

        for student in student_list:

            data.append({

                "studentId":
                    student.student_id,

                "batchId":
                    student.batch.batch_id,

                "studentName":
                    student.student_name,

                "address":
                    student.address,

                "phone":
                    student.phone,

                "parentPhone":
                    student.parent_phone,

                "studentEmail":
                    student.student_email,

                "qualification":
                    student.qualification,

                "category":
                    student.category,

                "firmName":
                    student.firm_name,

                "joinDate":
                    student.join_date,

                "paymentMode":
                    student.payment_mode,

                "mode":
                    student.mode,

                "courseId":
                    student.batch.course.course_id,

                "courseName":
                    student.batch.course.course_name,

            })

        return JsonResponse(
            data,
            safe=False
        )

    # =====================================================
    # CREATE STUDENT
    # =====================================================

    elif request.method == "POST":

        try:

            # -------------------------------------------------
            # READ JSON DATA
            # -------------------------------------------------

            try:

                data = json.loads(request.body)

            except json.JSONDecodeError:

                return JsonResponse({

                    "error":
                    "Invalid request data."

                }, status=400)

            # -------------------------------------------------
            # REQUIRED FIELDS
            # -------------------------------------------------

            required_fields = [
                "batchId",
                "studentName",
                "phone",
                "joinDate",
                "mode",
            ]

            for field in required_fields:

                if not data.get(field):

                    return JsonResponse({

                        "error":
                        f"Missing required field: {field}"

                    }, status=400)

            # -------------------------------------------------
            # GET FORM VALUES
            # -------------------------------------------------

            batch_id = data.get(
                "batchId"
            )

            student_name = str(
                data.get(
                    "studentName",
                    ""
                )
            ).strip()

            phone = str(
                data.get(
                    "phone",
                    ""
                )
            ).strip()

            student_email = str(
                data.get(
                    "studentEmail",
                    ""
                )
            ).strip()

            # -------------------------------------------------
            # CHECK BATCH
            # -------------------------------------------------

            try:

                batch = Batch.objects.get(
                    batch_id=batch_id
                )

            except Batch.DoesNotExist:

                return JsonResponse({

                    "error":
                    f"Batch {batch_id} does not exist."

                }, status=400)

            # -------------------------------------------------
            # CHECK EMAIL
            # -------------------------------------------------

            if student_email:

                existing_user = User.objects.filter(
                    email=student_email
                ).first()

                if existing_user:

                    return JsonResponse({

                        "error":
                        f"Email {student_email} is already registered."

                    }, status=400)

            # -------------------------------------------------
            # CREATE STUDENT + USER + LOGIN
            # -------------------------------------------------

            with transaction.atomic():

                # ---------------------------------------------
                # CREATE STUDENT
                # ---------------------------------------------

                student = Student.objects.create(

                    batch=batch,

                    student_name=student_name,

                    address=data.get(
                        "address",
                        ""
                    ),

                    phone=phone,

                    parent_phone=data.get(
                        "parentPhone",
                        ""
                    ),

                    student_email=student_email,

                    qualification=data.get(
                        "qualification",
                        ""
                    ),

                    category=data.get(
                        "category",
                        ""
                    ),

                    firm_name=data.get(
                        "firmName",
                        ""
                    ),

                    join_date=data.get(
                        "joinDate"
                    ),

                    payment_mode=data.get(
                        "paymentMode",
                        ""
                    ),

                    mode=data.get(
                        "mode"
                    ),

                )

                # ---------------------------------------------
                # CREATE USER
                # ---------------------------------------------

                user = User.objects.create(

                    user_id=student.student_id,

                    name=student.student_name,

                    phone=student.phone,

                    email=student.student_email,

                    role="Student",

                    status="Active",

                )

                # ---------------------------------------------
                # CREATE LOGIN AUTOMATICALLY
                # ---------------------------------------------

                create_login(user)

            # -------------------------------------------------
            # SUCCESS RESPONSE
            # -------------------------------------------------

            return JsonResponse({

                "message":
                "Student created successfully",

                "studentId":
                student.student_id

            }, status=201)

        # -----------------------------------------------------
        # DATABASE ERROR
        # -----------------------------------------------------

        except IntegrityError:

            return JsonResponse({

                "error":
                "Student could not be created because some details already exist."

            }, status=400)

        # -----------------------------------------------------
        # INVALID DATA
        # -----------------------------------------------------

        except (
            ValueError,
            TypeError,
            KeyError
        ) as e:

            return JsonResponse({

                "error":
                f"Invalid student details: {str(e)}"

            }, status=400)

        # -----------------------------------------------------
        # OTHER ERROR
        # -----------------------------------------------------

        except Exception as e:

            return JsonResponse({

                "error":
                str(e)

            }, status=400)

    # =====================================================
    # DELETE STUDENT
    # =====================================================

    elif request.method == "DELETE":

        try:

            # -------------------------------------------------
            # READ REQUEST DATA
            # -------------------------------------------------

            try:

                data = json.loads(request.body)

            except json.JSONDecodeError:

                return JsonResponse({

                    "error":
                    "Invalid request data."

                }, status=400)

            # -------------------------------------------------
            # GET STUDENT ID
            # -------------------------------------------------

            student_id = data.get(
                "studentId"
            )

            if not student_id:

                return JsonResponse({

                    "error":
                    "Student ID is required."

                }, status=400)

            # -------------------------------------------------
            # FIND STUDENT
            # -------------------------------------------------

            try:

                student = Student.objects.get(
                    student_id=student_id
                )

            except Student.DoesNotExist:

                return JsonResponse({

                    "error":
                    "Student not found."

                }, status=404)

            # -------------------------------------------------
            # FIND RELATED USER
            # -------------------------------------------------

            user = User.objects.filter(
                user_id=student.student_id
            ).first()

            # -------------------------------------------------
            # DELETE EVERYTHING AS ONE TRANSACTION
            # -------------------------------------------------

            with transaction.atomic():

                # ---------------------------------------------
                # DELETE STUDENT
                #
                # StudentFees and FeeReceipts use CASCADE,
                # so related fee/payment records are removed.
                # ---------------------------------------------

                student.delete()

                # ---------------------------------------------
                # DELETE RELATED USER
                #
                # Login.user uses CASCADE, so the Login record
                # is automatically deleted with the User.
                # ---------------------------------------------

                if user:

                    user.delete()

            # -------------------------------------------------
            # SUCCESS
            # -------------------------------------------------

            return JsonResponse({

                "message":
                "Student deleted successfully",

                "studentId":
                student_id

            }, status=200)

        # -----------------------------------------------------
        # DATABASE ERROR
        # -----------------------------------------------------

        except IntegrityError as e:

            return JsonResponse({

                "error":
                f"Unable to delete student: {str(e)}"

            }, status=400)

        # -----------------------------------------------------
        # OTHER ERROR
        # -----------------------------------------------------

        except Exception as e:

            return JsonResponse({

                "error":
                f"Error deleting student: {str(e)}"

            }, status=400)

    # =====================================================
    # METHOD NOT ALLOWED
    # =====================================================

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# BATCHES
# =========================================================

@csrf_exempt
def batches(request):

    if request.method == "GET":

        batch_list = Batch.objects.select_related(
            "course",
            "faculty",
            "time_slot"
        ).all()

        data = []

        for batch in batch_list:

            student_count = Student.objects.filter(
                batch=batch
            ).count()

            data.append({

                "batchId":
                    batch.batch_id,

                "batchName":
                    f"{batch.course.course_name} - {batch.batch_id}",

                "courseId":
                    batch.course.course_id,

                "courseName":
                    batch.course.course_name,

                "mode":
                    batch.mode,

                "startDate":
                    batch.start_date,

                "endDate":
                    batch.end_date,

                "facultyName":
                    batch.faculty.name
                    if batch.faculty
                    else "-",

                "timeSlot":
                    str(batch.time_slot)
                    if batch.time_slot
                    else "-",

                "batchStatus":
                    batch.batch_status,

                "studentCount":
                    student_count,

            })

        return JsonResponse(
            data,
            safe=False
        )

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# BATCH DETAILS
# =========================================================

@csrf_exempt
def batch_details(request, batch_id):

    if request.method == "GET":

        try:

            batch = Batch.objects.select_related(
                "course",
                "faculty",
                "time_slot"
            ).get(
                batch_id=batch_id
            )

            students_list = Student.objects.filter(
                batch=batch
            ).order_by(
                "student_name"
            )

            student_data = []

            for student in students_list:

                student_data.append({

                    "studentId":
                        student.student_id,

                    "studentName":
                        student.student_name,

                    "phone":
                        student.phone,

                    "studentEmail":
                        student.student_email,

                    "parentPhone":
                        student.parent_phone,

                    "address":
                        student.address,

                    "qualification":
                        student.qualification,

                    "category":
                        student.category,

                    "firmName":
                        student.firm_name,

                    "joinDate":
                        student.join_date,

                    "paymentMode":
                        student.payment_mode,

                    "mode":
                        student.mode,

                    "batchId":
                        student.batch.batch_id,

                })

            # -------------------------------------------------
            # FACULTY
            # -------------------------------------------------

            faculty_name = "-"

            if batch.faculty:

                faculty_name = batch.faculty.name

            # -------------------------------------------------
            # TIME SLOT
            # -------------------------------------------------

            time_slot = "-"

            if batch.time_slot:

                time_slot = str(
                    batch.time_slot
                )

            # -------------------------------------------------
            # RESPONSE
            # -------------------------------------------------

            return JsonResponse({

                "batchId":
                    batch.batch_id,

                "batchName":
                    f"{batch.course.course_name} - {batch.batch_id}",

                "courseId":
                    batch.course.course_id,

                "courseName":
                    batch.course.course_name,

                "courseFees":
                    batch.course.fees,

                "facultyName":
                    faculty_name,

                "mode":
                    batch.mode,

                "timeSlot":
                    time_slot,

                "startDate":
                    batch.start_date,

                "endDate":
                    batch.end_date,

                "batchStatus":
                    batch.batch_status,

                "studentCount":
                    students_list.count(),

                "students":
                    student_data,

            })

        except Batch.DoesNotExist:

            return JsonResponse({

                "error":
                "Batch not found"

            }, status=404)

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# STUDENT DETAILS
# =========================================================

@csrf_exempt
def student_details(request, student_id):

    if request.method == "GET":

        try:

            student = Student.objects.select_related(
                "batch",
                "batch__course"
            ).get(
                student_id=student_id
            )

            return JsonResponse({

                "studentId":
                    student.student_id,

                "studentName":
                    student.student_name,

                "address":
                    student.address,

                "phone":
                    student.phone,

                "parentPhone":
                    student.parent_phone,

                "studentEmail":
                    student.student_email,

                "qualification":
                    student.qualification,

                "category":
                    student.category,

                "firmName":
                    student.firm_name,

                "joinDate":
                    student.join_date,

                "paymentMode":
                    student.payment_mode,

                "mode":
                    student.mode,

                "batchId":
                    student.batch.batch_id,

                "courseId":
                    student.batch.course.course_id,

                "courseName":
                    student.batch.course.course_name,

                "courseFees":
                    student.batch.course.fees,

            })

        except Student.DoesNotExist:

            return JsonResponse({

                "error":
                "Student not found"

            }, status=404)

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# FEE STUDENTS
# =========================================================

@csrf_exempt
def fee_students(request):

    if request.method == "GET":

        students_list = Student.objects.select_related(
            "batch",
            "batch__course"
        ).all()

        data = []

        for student in students_list:

            course = student.batch.course

            course_fees = course.fees

            discount = 0

            discount_reason = ""

            try:

                fee = StudentFees.objects.get(
                    student=student
                )

                discount = fee.discount

                discount_reason = fee.discount_reason

            except StudentFees.DoesNotExist:

                pass

            payable_fee = course_fees - discount

            if payable_fee < 0:

                payable_fee = 0

            paid = FeeReceipts.objects.filter(
                student=student
            ).aggregate(
                total=Sum("amount")
            )["total"] or 0

            balance = payable_fee - paid

            if balance < 0:

                balance = 0

            data.append({

                "studentId":
                    student.student_id,

                "studentName":
                    student.student_name,

                "batchId":
                    student.batch.batch_id,

                "courseId":
                    course.course_id,

                "courseName":
                    course.course_name,

                "courseFees":
                    course_fees,

                "discount":
                    discount,

                "discountReason":
                    discount_reason,

                "payableFee":
                    payable_fee,

                "paid":
                    paid,

                "balance":
                    balance,

                "phone":
                    student.phone,

            })

        return JsonResponse(
            data,
            safe=False
        )

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# STUDENT FEE DETAILS
# =========================================================

@csrf_exempt
def student_fee_details(request, student_id):

    if request.method == "GET":

        try:

            student = Student.objects.select_related(
                "batch",
                "batch__course"
            ).get(
                student_id=student_id
            )

            course = student.batch.course

            course_fees = course.fees

            discount = 0

            discount_reason = ""

            installments = 0

            try:

                fee = StudentFees.objects.get(
                    student=student
                )

                discount = fee.discount

                discount_reason = fee.discount_reason

                installments = fee.installment_numbers

            except StudentFees.DoesNotExist:

                pass

            payable_fee = course_fees - discount

            if payable_fee < 0:

                payable_fee = 0

            paid = FeeReceipts.objects.filter(
                student=student
            ).aggregate(
                total=Sum("amount")
            )["total"] or 0

            balance = payable_fee - paid

            if balance < 0:

                balance = 0

            receipts = FeeReceipts.objects.filter(
                student=student
            ).order_by(
                "-receipt_no"
            )

            receipt_list = []

            for receipt in receipts:

                receipt_list.append({

                    "receiptNo":
                        receipt.receipt_no,

                    "amount":
                        receipt.amount,

                    "paymentMode":
                        receipt.payment_mode,

                    "transactionId":
                        receipt.transaction_id,

                    "paymentDate":
                        receipt.payment_date,

                })

            return JsonResponse({

                "studentId":
                    student.student_id,

                "studentName":
                    student.student_name,

                "phone":
                    student.phone,

                "studentEmail":
                    student.student_email,

                "batchId":
                    student.batch.batch_id,

                "courseId":
                    course.course_id,

                "courseName":
                    course.course_name,

                "courseFees":
                    course_fees,

                "discount":
                    discount,

                "discountReason":
                    discount_reason,

                "payableFee":
                    payable_fee,

                "installments":
                    installments,

                "paid":
                    paid,

                "balance":
                    balance,

                "receipts":
                    receipt_list,

            })

        except Student.DoesNotExist:

            return JsonResponse({

                "error":
                "Student not found"

            }, status=404)

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# STUDENT FEE SETUP
# =========================================================

@csrf_exempt
def student_fee_setup(request, student_id):

    if request.method != "POST":

        return JsonResponse({

            "error":
            "Method not allowed"

        }, status=405)

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            student_id=student_id
        )

        course = student.batch.course

        data = json.loads(
            request.body
        )

        # -------------------------------------------------
        # DISCOUNT
        # -------------------------------------------------

        discount_value = data.get(
            "discount",
            0
        )

        if discount_value in (
            "",
            None
        ):

            discount_value = 0

        discount = int(
            discount_value
        )

        # -------------------------------------------------
        # DISCOUNT REASON
        # -------------------------------------------------

        discount_reason = str(
            data.get(
                "discountReason",
                ""
            )
        ).strip()

        # -------------------------------------------------
        # INSTALLMENTS
        # -------------------------------------------------

        installments = int(
            data.get(
                "installments",
                0
            )
        )

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if installments <= 0:

            return JsonResponse({

                "error":
                "Installments must be greater than 0"

            }, status=400)

        if discount < 0:

            return JsonResponse({

                "error":
                "Discount cannot be negative"

            }, status=400)

        if discount > course.fees:

            return JsonResponse({

                "error":
                "Discount cannot be greater than course fees"

            }, status=400)

        if discount > 0 and not discount_reason:

            return JsonResponse({

                "error":
                "Please enter the reason for the discount"

            }, status=400)

        # -------------------------------------------------
        # EXISTING FEE RECORD
        # -------------------------------------------------

        try:

            fee = StudentFees.objects.get(
                student=student
            )

            # ---------------------------------------------
            # DISCOUNT ALREADY LOCKED
            # ---------------------------------------------

            if fee.discount > 0 and fee.discount_reason:

                if (
                    discount != fee.discount
                    or
                    discount_reason != fee.discount_reason
                ):

                    return JsonResponse({

                        "error":
                        "Discount amount and discount reason cannot be changed once saved."

                    }, status=400)

            # ---------------------------------------------
            # OLD RECORD WITH DISCOUNT BUT NO REASON
            # ---------------------------------------------

            elif fee.discount > 0 and not fee.discount_reason:

                if discount != fee.discount:

                    return JsonResponse({

                        "error":
                        "The saved discount amount cannot be changed."

                    }, status=400)

                if not discount_reason:

                    return JsonResponse({

                        "error":
                        "Please enter the reason for the discount."

                    }, status=400)

                fee.discount_reason = discount_reason

            # ---------------------------------------------
            # NO DISCOUNT SAVED YET
            # ---------------------------------------------

            else:

                fee.discount = discount

                fee.discount_reason = discount_reason

            # -------------------------------------------------
            # INSTALLMENTS
            # -------------------------------------------------

            fee.installment_numbers = installments

            fee.course = course

            # -------------------------------------------------
            # CALCULATE BALANCE
            # -------------------------------------------------

            payable_fee = course.fees - fee.discount

            if payable_fee < 0:

                payable_fee = 0

            paid = FeeReceipts.objects.filter(
                student=student
            ).aggregate(
                total=Sum("amount")
            )["total"] or 0

            balance = payable_fee - paid

            if balance < 0:

                balance = 0

            fee.balance = balance

            fee.save()

        # -------------------------------------------------
        # FIRST FEE SETUP
        # -------------------------------------------------

        except StudentFees.DoesNotExist:

            payable_fee = course.fees - discount

            if payable_fee < 0:

                payable_fee = 0

            paid = FeeReceipts.objects.filter(
                student=student
            ).aggregate(
                total=Sum("amount")
            )["total"] or 0

            balance = payable_fee - paid

            if balance < 0:

                balance = 0

            fee = StudentFees.objects.create(

                student=student,

                course=course,

                installment_numbers=installments,

                discount=discount,

                discount_reason=discount_reason,

                balance=balance,

            )

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return JsonResponse({

            "message":
            "Fee details saved successfully",

            "studentId":
            student.student_id,

            "courseFees":
            course.fees,

            "discount":
            fee.discount,

            "discountReason":
            fee.discount_reason,

            "payableFee":
            course.fees - fee.discount,

            "paid":
            paid,

            "balance":
            fee.balance,

            "installments":
            fee.installment_numbers,

        })

    except Student.DoesNotExist:

        return JsonResponse({

            "error":
            "Student not found"

        }, status=404)

    except (
        ValueError,
        TypeError,
        KeyError,
        json.JSONDecodeError
    ):

        return JsonResponse({

            "error":
            "Invalid fee details"

        }, status=400)

    except Exception as e:

        return JsonResponse({

            "error":
            str(e)

        }, status=400)


# =========================================================
# ADD FEE / PAYMENT
# =========================================================

@csrf_exempt
def add_fee(request, student_id):

    if request.method != "POST":

        return JsonResponse({

            "error":
            "Method not allowed"

        }, status=405)

    try:

        student = Student.objects.select_related(
            "batch",
            "batch__course"
        ).get(
            student_id=student_id
        )

        fee = StudentFees.objects.get(
            student=student
        )

        data = json.loads(
            request.body
        )

        amount = int(
            data.get(
                "amount",
                0
            )
        )

        payment_mode = str(
            data.get(
                "paymentMode",
                ""
            )
        ).strip()

        transaction_id = str(
            data.get(
                "transactionId",
                ""
            )
        ).strip()

        payment_date = data.get(
            "paymentDate"
        )

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if amount <= 0:

            return JsonResponse({

                "error":
                "Payment amount must be greater than 0"

            }, status=400)

        # -------------------------------------------------
        # CURRENT BALANCE
        # -------------------------------------------------

        course_fees = student.batch.course.fees

        payable_fee = course_fees - fee.discount

        if payable_fee < 0:

            payable_fee = 0

        paid = FeeReceipts.objects.filter(
            student=student
        ).aggregate(
            total=Sum("amount")
        )["total"] or 0

        balance = payable_fee - paid

        if balance < 0:

            balance = 0

        if amount > balance:

            return JsonResponse({

                "error":
                f"Payment cannot be greater than pending balance of {balance}"

            }, status=400)

        # -------------------------------------------------
        # CREATE RECEIPT
        # -------------------------------------------------

        receipt = FeeReceipts.objects.create(

            student=student,

            amount=amount,

            payment_mode=payment_mode,

            transaction_id=transaction_id,

            payment_date=payment_date,

        )

        # -------------------------------------------------
        # UPDATE BALANCE
        # -------------------------------------------------

        new_balance = balance - amount

        if new_balance < 0:

            new_balance = 0

        fee.balance = new_balance

        fee.save()

        return JsonResponse({

            "message":
            "Payment added successfully",

            "receiptNo":
            receipt.receipt_no,

            "amount":
            receipt.amount,

            "balance":
            new_balance,

        })

    except Student.DoesNotExist:

        return JsonResponse({

            "error":
            "Student not found"

        }, status=404)

    except StudentFees.DoesNotExist:

        return JsonResponse({

            "error":
            "Please setup fee details before adding payment"

        }, status=400)

    except (
        ValueError,
        TypeError,
        KeyError,
        json.JSONDecodeError
    ):

        return JsonResponse({

            "error":
            "Invalid payment details"

        }, status=400)

    except Exception as e:

        return JsonResponse({

            "error":
            str(e)

        }, status=400)


# =========================================================
# PENDING FEES
# =========================================================

@csrf_exempt
def pending_fees(request):

    if request.method == "GET":

        students_list = Student.objects.select_related(
            "batch",
            "batch__course"
        ).all()

        data = []

        for student in students_list:

            course = student.batch.course

            discount = 0

            discount_reason = ""

            try:

                fee = StudentFees.objects.get(
                    student=student
                )

                discount = fee.discount

                discount_reason = fee.discount_reason

            except StudentFees.DoesNotExist:

                pass

            payable_fee = course.fees - discount

            if payable_fee < 0:

                payable_fee = 0

            paid = FeeReceipts.objects.filter(
                student=student
            ).aggregate(
                total=Sum("amount")
            )["total"] or 0

            balance = payable_fee - paid

            if balance < 0:

                balance = 0

            if balance > 0:

                data.append({

                    "studentId":
                        student.student_id,

                    "studentName":
                        student.student_name,

                    "batchId":
                        student.batch.batch_id,

                    "courseName":
                        course.course_name,

                    "courseFees":
                        course.fees,

                    "discount":
                        discount,

                    "discountReason":
                        discount_reason,

                    "payableFee":
                        payable_fee,

                    "paid":
                        paid,

                    "balance":
                        balance,

                    "phone":
                        student.phone,

                })

        return JsonResponse(
            data,
            safe=False
        )

    return JsonResponse({

        "error":
        "Method not allowed"

    }, status=405)


# =========================================================
# EXPENSES
# =========================================================

@csrf_exempt
def expenses(request):

    # =========================
    # GET - LIST EXPENSES
    # =========================

    if request.method == "GET":

        expenses = Expense.objects.all().order_by(
            "-payment_date",
            "-payment_no"
        )

        data = []

        for expense in expenses:

            data.append({
                "paymentNo": expense.payment_no,
                "purpose": expense.purpose,
                "amount": expense.amount,
                "paymentMode": expense.payment_mode,
                "paymentDate": expense.payment_date,
            })

        return JsonResponse(
            data,
            safe=False
        )


    # =========================
    # POST - CREATE EXPENSE
    # =========================

    elif request.method == "POST":

        try:

            data = json.loads(request.body)

            purpose = data.get("purpose")
            amount = data.get("amount")
            payment_mode = data.get("paymentMode")
            payment_date = data.get("paymentDate")

            if not purpose:

                return JsonResponse({
                    "error": "Purpose is required."
                }, status=400)

            if amount in [None, ""]:

                return JsonResponse({
                    "error": "Amount is required."
                }, status=400)

            if not payment_mode:

                return JsonResponse({
                    "error": "Payment mode is required."
                }, status=400)

            if not payment_date:

                return JsonResponse({
                    "error": "Payment date is required."
                }, status=400)

            expense = Expense.objects.create(

                purpose=purpose,

                amount=int(amount),

                payment_mode=payment_mode,

                payment_date=payment_date

            )

            return JsonResponse({

                "message":
                "Expense added successfully",

                "paymentNo":
                expense.payment_no

            }, status=201)

        except json.JSONDecodeError:

            return JsonResponse({

                "error":
                "Invalid request data."

            }, status=400)

        except ValueError:

            return JsonResponse({

                "error":
                "Amount must be a valid number."

            }, status=400)

        except Exception as e:

            return JsonResponse({

                "error":
                str(e)

            }, status=400)


    # =========================
    # PUT - UPDATE EXPENSE
    # =========================

    elif request.method == "PUT":

        try:

            data = json.loads(request.body)

            payment_no = data.get(
                "paymentNo"
            )

            if not payment_no:

                return JsonResponse({

                    "error":
                    "Payment number is required."

                }, status=400)

            expense = Expense.objects.get(
                payment_no=payment_no
            )

            purpose = data.get(
                "purpose"
            )

            amount = data.get(
                "amount"
            )

            payment_mode = data.get(
                "paymentMode"
            )

            payment_date = data.get(
                "paymentDate"
            )

            if not purpose:

                return JsonResponse({

                    "error":
                    "Purpose is required."

                }, status=400)

            if amount in [None, ""]:

                return JsonResponse({

                    "error":
                    "Amount is required."

                }, status=400)

            if not payment_mode:

                return JsonResponse({

                    "error":
                    "Payment mode is required."

                }, status=400)

            if not payment_date:

                return JsonResponse({

                    "error":
                    "Payment date is required."

                }, status=400)

            expense.purpose = purpose

            expense.amount = int(
                amount
            )

            expense.payment_mode = payment_mode

            expense.payment_date = payment_date

            expense.save()

            return JsonResponse({

                "message":
                "Expense updated successfully"

            })

        except Expense.DoesNotExist:

            return JsonResponse({

                "error":
                "Expense not found."

            }, status=404)

        except json.JSONDecodeError:

            return JsonResponse({

                "error":
                "Invalid request data."

            }, status=400)

        except ValueError:

            return JsonResponse({

                "error":
                "Amount must be a valid number."

            }, status=400)

        except Exception as e:

            return JsonResponse({

                "error":
                str(e)

            }, status=400)


    # =========================
    # DELETE - DELETE EXPENSE
    # =========================

    elif request.method == "DELETE":

        try:

            data = json.loads(request.body)

            payment_no = data.get(
                "paymentNo"
            )

            if not payment_no:

                return JsonResponse({

                    "error":
                    "Payment number is required."

                }, status=400)

            expense = Expense.objects.get(
                payment_no=payment_no
            )

            expense.delete()

            return JsonResponse({

                "message":
                "Expense deleted successfully"

            })

        except Expense.DoesNotExist:

            return JsonResponse({

                "error":
                "Expense not found."

            }, status=404)

        except json.JSONDecodeError:

            return JsonResponse({

                "error":
                "Invalid request data."

            }, status=400)

        except Exception as e:

            return JsonResponse({

                "error":
                str(e)

            }, status=400)


    # =========================
    # OTHER METHODS
    # =========================

    return JsonResponse({

        "error":
        "Method not allowed."

    }, status=405)