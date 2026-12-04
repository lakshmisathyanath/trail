import { useEffect, useState } from "react";
import axios from "axios";
import "./feescollection.css";

const API_URL = "/office";

function FeesCollection() {

    const [students, setStudents] = useState([]);

    const [search, setSearch] = useState("");
    const [batchFilter, setBatchFilter] = useState("All");
    const [courseFilter, setCourseFilter] = useState("All");
    const [sortBy, setSortBy] = useState("studentAsc");

    const [showPending, setShowPending] = useState(false);

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [feeDetails, setFeeDetails] = useState(null);

    const [showDetails, setShowDetails] = useState(false);
    const [showAddFee, setShowAddFee] = useState(false);
    const [showFeeSetup, setShowFeeSetup] = useState(false);

    /* =====================================================
       PAYMENT FORM
    ===================================================== */

    const [feeForm, setFeeForm] = useState({
        amount: "",
        paymentMode: "Cash",
        transactionId: "",
        paymentDate: new Date().toISOString().split("T")[0]
    });

    /* =====================================================
       FEE SETUP FORM
    ===================================================== */

    const [feeSetupForm, setFeeSetupForm] = useState({
        discount: "",
        discountReason: "",
        installments: ""
    });

    /* =====================================================
       NORMALIZE FEE DATA
    ===================================================== */

    const normalizeFeeData = (data) => {

        return {
            ...data,

            studentId:
                data.studentId ??
                data.student_id ??
                "",

            studentName:
                data.studentName ??
                data.student_name ??
                "",

            batchId:
                data.batchId ??
                data.batch_id ??
                "",

            courseId:
                data.courseId ??
                data.course_id ??
                "",

            courseName:
                data.courseName ??
                data.course_name ??
                "",

            phone:
                data.phone ??
                "",

            courseFees:
                Number(
                    data.courseFees ??
                    data.course_fees ??
                    0
                ),

            discount:
                Number(
                    data.discount ?? 0
                ),

            discountReason:
                data.discountReason ??
                data.discount_reason ??
                "",

            installments:
                data.installments ??
                data.installment_numbers ??
                "",

            payableFee:
                Number(
                    data.payableFee ??
                    data.payable_fee ??
                    0
                ),

            paid:
                Number(
                    data.paid ?? 0
                ),

            balance:
                Number(
                    data.balance ?? 0
                ),

            receipts:
                data.receipts ?? []
        };
    };

    /* =====================================================
       LOAD STUDENTS
    ===================================================== */

    const loadStudents = async () => {

        try {

            const response = await axios.get(
                `${API_URL}/fees/students/`
            );

            const normalizedStudents =
                Array.isArray(response.data)
                    ? response.data.map(normalizeFeeData)
                    : [];

            setStudents(normalizedStudents);

        } catch (error) {

            console.error(
                "LOAD STUDENTS ERROR:",
                error
            );

            alert(
                "Unable to load fee details."
            );
        }
    };

    useEffect(() => {

        loadStudents();

    }, []);

    /* =====================================================
       VIEW STUDENT FEE DETAILS
    ===================================================== */

    const viewStudent = async (studentId) => {

        try {

            const response = await axios.get(
                `${API_URL}/fees/student/${studentId}/`
            );

            console.log(
                "FEE DETAILS FROM BACKEND:",
                response.data
            );

            const normalizedData =
                normalizeFeeData(response.data);

            console.log(
                "DISCOUNT REASON:",
                normalizedData.discountReason
            );

            setSelectedStudent(
                normalizedData
            );

            setFeeDetails(
                normalizedData
            );

            setShowDetails(true);

        } catch (error) {

            console.error(
                "VIEW STUDENT ERROR:",
                error
            );

            alert(
                "Unable to load student fee details."
            );
        }
    };

    /* =====================================================
       OPEN ADD PAYMENT
    ===================================================== */

    const openAddFee = () => {

        setFeeForm({
            amount: "",
            paymentMode: "Cash",
            transactionId: "",
            paymentDate:
                new Date()
                    .toISOString()
                    .split("T")[0]
        });

        setShowAddFee(true);
    };

    /* =====================================================
       ADD PAYMENT
    ===================================================== */

    const addFee = async (e) => {

        e.preventDefault();

        if (!feeForm.amount) {

            alert(
                "Please enter amount."
            );

            return;
        }

        if (
            Number(feeForm.amount) <= 0
        ) {

            alert(
                "Amount must be greater than zero."
            );

            return;
        }

        if (
            Number(feeForm.amount) >
            Number(selectedStudent.balance)
        ) {

            alert(
                "Amount cannot be greater than pending fee."
            );

            return;
        }

        try {

            const response = await axios.post(
                `${API_URL}/fees/student/${selectedStudent.studentId}/add/`,
                feeForm
            );

            alert(
                `Payment added successfully.\nReceipt No: ${response.data.receiptNo}`
            );

            setShowAddFee(false);

            await loadStudents();

            const updated =
                await axios.get(
                    `${API_URL}/fees/student/${selectedStudent.studentId}/`
                );

            const normalizedData =
                normalizeFeeData(
                    updated.data
                );

            setSelectedStudent(
                normalizedData
            );

            setFeeDetails(
                normalizedData
            );

            setShowDetails(true);

        } catch (error) {

            console.error(
                "ADD PAYMENT ERROR:",
                error
            );

            if (
                error.response &&
                error.response.data &&
                error.response.data.error
            ) {

                alert(
                    error.response.data.error
                );

            } else {

                alert(
                    "Unable to add payment."
                );
            }
        }
    };

    /* =====================================================
       OPEN FEE SETUP
    ===================================================== */

    const openFeeSetup = () => {

        setFeeSetupForm({

            discount:
                feeDetails?.discount ?? "",

            discountReason:
                feeDetails?.discountReason ?? "",

            installments:
                feeDetails?.installments ?? ""

        });

        setShowFeeSetup(true);
    };

    /* =====================================================
       SET FEE DETAILS
    ===================================================== */

    const setupFeeDetails = async (e) => {

        e.preventDefault();

        const installments =
            Number(
                feeSetupForm.installments
            );

        const discount =
            Number(
                feeSetupForm.discount || 0
            );

        const discountReason =
            String(
                feeSetupForm.discountReason || ""
            ).trim();

        /* -----------------------------------------------
           VALIDATION
        ----------------------------------------------- */

        if (!feeSetupForm.installments) {

            alert(
                "Please enter number of installments."
            );

            return;
        }

        if (installments <= 0) {

            alert(
                "Installments must be greater than zero."
            );

            return;
        }

        if (discount < 0) {

            alert(
                "Discount cannot be negative."
            );

            return;
        }

        if (
            discount >
            Number(selectedStudent.courseFees)
        ) {

            alert(
                "Discount cannot be greater than course fee."
            );

            return;
        }

        if (
            discount > 0 &&
            !discountReason
        ) {

            alert(
                "Please enter the reason for the discount."
            );

            return;
        }

        /* -----------------------------------------------
           SEND DATA TO DJANGO
        ----------------------------------------------- */

        const requestData = {

            discount: discount,

            discountReason:
                discountReason,

            installments:
                installments
        };

        console.log(
            "SENDING FEE SETUP DATA:",
            requestData
        );

        try {

            const response =
                await axios.post(

                    `${API_URL}/fees/student/${selectedStudent.studentId}/setup/`,

                    requestData
                );

            console.log(
                "FEE SETUP RESPONSE:",
                response.data
            );

            /* -------------------------------------------
               NORMALIZE RESPONSE
            ------------------------------------------- */

            const savedData =
                normalizeFeeData(
                    response.data
                );

            console.log(
                "SAVED DISCOUNT REASON:",
                savedData.discountReason
            );

            /* -------------------------------------------
               CLOSE SETUP MODAL
            ------------------------------------------- */

            setShowFeeSetup(false);

            /* -------------------------------------------
               RELOAD STUDENT LIST
            ------------------------------------------- */

            await loadStudents();

            /* -------------------------------------------
               GET FRESH DETAILS FROM DATABASE
            ------------------------------------------- */

            const updated =
                await axios.get(
                    `${API_URL}/fees/student/${selectedStudent.studentId}/`
                );

            console.log(
                "UPDATED FEE DETAILS:",
                updated.data
            );

            const normalizedData =
                normalizeFeeData(
                    updated.data
                );

            console.log(
                "DISCOUNT REASON FROM DATABASE:",
                normalizedData.discountReason
            );

            /* -------------------------------------------
               UPDATE STATE
            ------------------------------------------- */

            setSelectedStudent(
                normalizedData
            );

            setFeeDetails(
                normalizedData
            );

            setShowDetails(true);

            alert(
                "Fee details saved successfully."
            );

        } catch (error) {

            console.error(
                "SAVE FEE DETAILS ERROR:",
                error
            );

            if (
                error.response &&
                error.response.data &&
                error.response.data.error
            ) {

                alert(
                    error.response.data.error
                );

            } else {

                alert(
                    "Unable to save fee details."
                );
            }
        }
    };

    /* =====================================================
       FILTER STUDENTS
    ===================================================== */

    let filteredStudents =
        students.filter(
            (student) => {

                const searchText =
                    search.toLowerCase();

                const matchesSearch =
                    (student.studentId || "")
                        .toLowerCase()
                        .includes(searchText) ||

                    (student.studentName || "")
                        .toLowerCase()
                        .includes(searchText) ||

                    (student.phone || "")
                        .toLowerCase()
                        .includes(searchText);

                const matchesBatch =
                    batchFilter === "All" ||
                    student.batchId === batchFilter;

                const matchesCourse =
                    courseFilter === "All" ||
                    student.courseId === courseFilter;

                const matchesPending =
                    !showPending ||
                    Number(student.balance) > 0;

                return (
                    matchesSearch &&
                    matchesBatch &&
                    matchesCourse &&
                    matchesPending
                );
            }
        );

    /* =====================================================
       SORT
    ===================================================== */

    filteredStudents.sort(
        (a, b) => {

            if (
                sortBy === "studentAsc"
            ) {

                return a.studentId.localeCompare(
                    b.studentId
                );
            }

            if (
                sortBy === "studentDesc"
            ) {

                return b.studentId.localeCompare(
                    a.studentId
                );
            }

            if (
                sortBy === "nameAsc"
            ) {

                return a.studentName.localeCompare(
                    b.studentName
                );
            }

            if (
                sortBy === "nameDesc"
            ) {

                return b.studentName.localeCompare(
                    a.studentName
                );
            }

            if (
                sortBy === "pendingLow"
            ) {

                return (
                    Number(a.balance) -
                    Number(b.balance)
                );
            }

            if (
                sortBy === "pendingHigh"
            ) {

                return (
                    Number(b.balance) -
                    Number(a.balance)
                );
            }

            if (
                sortBy === "paidLow"
            ) {

                return (
                    Number(a.paid) -
                    Number(b.paid)
                );
            }

            if (
                sortBy === "paidHigh"
            ) {

                return (
                    Number(b.paid) -
                    Number(a.paid)
                );
            }

            return 0;
        }
    );

    /* =====================================================
       BATCH LIST
    ===================================================== */

    const batches = [
        ...new Set(
            students.map(
                (student) =>
                    student.batchId
            )
        )
    ];

    /* =====================================================
       COURSE LIST
    ===================================================== */

    const courses = [
        ...new Map(
            students.map(
                (student) => [
                    student.courseId,
                    student.courseName
                ]
            )
        ).entries()
    ];

    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div className="fees-page">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="fees-header">

                <div>

                    <h1>
                        Fees Collection
                    </h1>

                    <p>
                        Manage student fees and payment records
                    </p>

                </div>

                <button
                    className="pending-btn"
                    onClick={() =>
                        setShowPending(
                            !showPending
                        )
                    }
                >

                    {showPending
                        ? "Show All Students"
                        : "Pending Fees"}

                </button>

            </div>

            {/* =================================================
                FILTERS
            ================================================= */}

            <div className="fees-filters">

                <input
                    type="text"
                    placeholder="Search Student ID, Name or Phone"
                    value={search}
                    onChange={(e) =>
                        setSearch(
                            e.target.value
                        )
                    }
                />

                <select
                    value={batchFilter}
                    onChange={(e) =>
                        setBatchFilter(
                            e.target.value
                        )
                    }
                >

                    <option value="All">
                        All Batches
                    </option>

                    {batches.map(
                        (batch) => (

                            <option
                                key={batch}
                                value={batch}
                            >
                                {batch}
                            </option>

                        )
                    )}

                </select>

                <select
                    value={courseFilter}
                    onChange={(e) =>
                        setCourseFilter(
                            e.target.value
                        )
                    }
                >

                    <option value="All">
                        All Courses
                    </option>

                    {courses.map(
                        ([courseId, courseName]) => (

                            <option
                                key={courseId}
                                value={courseId}
                            >
                                {courseName}
                            </option>

                        )
                    )}

                </select>

                <select
                    value={sortBy}
                    onChange={(e) =>
                        setSortBy(
                            e.target.value
                        )
                    }
                >

                    <option value="studentAsc">
                        Student ID ↑
                    </option>

                    <option value="studentDesc">
                        Student ID ↓
                    </option>

                    <option value="nameAsc">
                        Name A-Z
                    </option>

                    <option value="nameDesc">
                        Name Z-A
                    </option>

                    <option value="pendingLow">
                        Pending Low-High
                    </option>

                    <option value="pendingHigh">
                        Pending High-Low
                    </option>

                    <option value="paidLow">
                        Paid Low-High
                    </option>

                    <option value="paidHigh">
                        Paid High-Low
                    </option>

                </select>

            </div>

            {/* =================================================
                STUDENT TABLE
            ================================================= */}

            <div className="fees-table-container">

                <table className="fees-table">

                    <thead>

                        <tr>

                            <th>Student ID</th>
                            <th>Student Name</th>
                            <th>Batch</th>
                            <th>Course</th>
                            <th>Total Fee</th>
                            <th>Discount</th>
                            <th>Payable</th>
                            <th>Paid</th>
                            <th>Pending</th>
                            <th>Action</th>

                        </tr>

                    </thead>

                    <tbody>

                        {filteredStudents.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="10"
                                    className="no-data"
                                >
                                    No students found
                                </td>

                            </tr>

                        ) : (

                            filteredStudents.map(
                                (student) => (

                                    <tr
                                        key={
                                            student.studentId
                                        }
                                    >

                                        <td>
                                            {
                                                student.studentId
                                            }
                                        </td>

                                        <td>
                                            {
                                                student.studentName
                                            }
                                        </td>

                                        <td>
                                            {
                                                student.batchId
                                            }
                                        </td>

                                        <td>
                                            {
                                                student.courseName
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {
                                                student.courseFees
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {
                                                student.discount
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {
                                                student.payableFee
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {
                                                student.paid
                                            }
                                        </td>

                                        <td
                                            className={
                                                Number(
                                                    student.balance
                                                ) > 0
                                                    ? "pending"
                                                    : "paid"
                                            }
                                        >
                                            ₹
                                            {
                                                student.balance
                                            }
                                        </td>

                                        <td>

                                            <button
                                                className="view-btn"
                                                onClick={() =>
                                                    viewStudent(
                                                        student.studentId
                                                    )
                                                }
                                            >
                                                View
                                            </button>

                                        </td>

                                    </tr>

                                )
                            )
                        )}

                    </tbody>

                </table>

            </div>

            {/* =================================================
                STUDENT DETAILS MODAL
            ================================================= */}

            {showDetails &&
                feeDetails && (

                    <div className="modal-overlay">

                        <div className="fee-modal">

                            <div className="modal-header">

                                <h3>
                                    Student Fee Details
                                </h3>

                                <button
                                    className="close-btn"
                                    onClick={() =>
                                        setShowDetails(false)
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            {/* STUDENT DETAILS */}

                            <div className="student-info">

                                <div>

                                    <label>
                                        Student ID
                                    </label>

                                    <strong>
                                        {
                                            feeDetails.studentId
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <label>
                                        Student Name
                                    </label>

                                    <strong>
                                        {
                                            feeDetails.studentName
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <label>
                                        Batch
                                    </label>

                                    <strong>
                                        {
                                            feeDetails.batchId
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <label>
                                        Phone
                                    </label>

                                    <strong>
                                        {
                                            feeDetails.phone
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <label>
                                        Course
                                    </label>

                                    <strong>
                                        {
                                            feeDetails.courseName
                                        }
                                    </strong>

                                </div>

                            </div>

                            {/* =================================================
                                FEE SUMMARY
                            ================================================= */}

                            <div className="fee-summary">

                                <div>

                                    <span>
                                        Course Fee
                                    </span>

                                    <strong>
                                        ₹
                                        {
                                            feeDetails.courseFees
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Discount
                                    </span>

                                    <strong>
                                        ₹
                                        {
                                            feeDetails.discount
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Discount Reason
                                    </span>

                                    <strong>
                                        {
                                            feeDetails.discountReason ||
                                            "-"
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Payable Fee
                                    </span>

                                    <strong>
                                        ₹
                                        {
                                            feeDetails.payableFee
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Total Paid
                                    </span>

                                    <strong>
                                        ₹
                                        {
                                            feeDetails.paid
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Pending
                                    </span>

                                    <strong className="pending">
                                        ₹
                                        {
                                            feeDetails.balance
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Installments
                                    </span>

                                    <strong>
                                        {
                                            feeDetails.installments ||
                                            "-"
                                        }
                                    </strong>

                                </div>

                            </div>

                            {/* =================================================
                                ACTION BUTTONS
                            ================================================= */}

                            <div className="fee-actions">

                                <button
                                    className="setup-fee-btn"
                                    onClick={
                                        openFeeSetup
                                    }
                                >
                                    Set Fee Details
                                </button>

                                <button
                                    className="add-fee-btn"
                                    onClick={
                                        openAddFee
                                    }
                                    disabled={
                                        Number(
                                            feeDetails.balance
                                        ) <= 0 ||
                                        !feeDetails.installments
                                    }
                                >
                                    Add Fees
                                </button>

                            </div>

                            {/* =================================================
                                PAYMENT HISTORY
                            ================================================= */}

                            <h4>
                                Payment History
                            </h4>

                            <div className="receipt-table-container">

                                <table className="receipt-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                Receipt No
                                            </th>

                                            <th>
                                                Amount
                                            </th>

                                            <th>
                                                Payment Mode
                                            </th>

                                            <th>
                                                Transaction ID
                                            </th>

                                            <th>
                                                Date
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {feeDetails.receipts &&
                                        feeDetails.receipts.length > 0 ? (

                                            feeDetails.receipts.map(
                                                (receipt) => (

                                                    <tr
                                                        key={
                                                            receipt.receiptNo
                                                        }
                                                    >

                                                        <td>
                                                            {
                                                                receipt.receiptNo
                                                            }
                                                        </td>

                                                        <td>
                                                            ₹
                                                            {
                                                                receipt.amount
                                                            }
                                                        </td>

                                                        <td>
                                                            {
                                                                receipt.paymentMode
                                                            }
                                                        </td>

                                                        <td>
                                                            {
                                                                receipt.transactionId ||
                                                                "-"
                                                            }
                                                        </td>

                                                        <td>
                                                            {
                                                                receipt.paymentDate
                                                            }
                                                        </td>

                                                    </tr>

                                                )
                                            )

                                        ) : (

                                            <tr>

                                                <td
                                                    colSpan="5"
                                                    className="no-data"
                                                >
                                                    No payments yet
                                                </td>

                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                )}

            {/* =================================================
                FEE SETUP MODAL
            ================================================= */}

            {showFeeSetup &&
                selectedStudent && (

                    <div className="modal-overlay">

                        <div className="add-fee-modal">

                            <div className="modal-header">

                                <h3>
                                    Fee Details
                                </h3>

                                <button
                                    className="close-btn"
                                    onClick={() =>
                                        setShowFeeSetup(false)
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div className="payment-student">

                                <p>
                                    <strong>
                                        Student:
                                    </strong>{" "}
                                    {
                                        selectedStudent.studentName
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Student ID:
                                    </strong>{" "}
                                    {
                                        selectedStudent.studentId
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Course:
                                    </strong>{" "}
                                    {
                                        selectedStudent.courseName
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Course Fee:
                                    </strong>{" "}
                                    ₹
                                    {
                                        selectedStudent.courseFees
                                    }
                                </p>

                            </div>

                            <form
                                onSubmit={
                                    setupFeeDetails
                                }
                            >

                                {/* DISCOUNT */}

                                <label>
                                    Discount
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={
                                        feeSetupForm.discount
                                    }
                                    disabled={
                                        Number(
                                            feeDetails?.discount || 0
                                        ) > 0 ||
                                        Boolean(
                                            feeDetails?.discountReason
                                        )
                                    }
                                    onChange={(e) =>
                                        setFeeSetupForm(
                                            {
                                                ...feeSetupForm,
                                                discount:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    placeholder="Enter discount"
                                />

                                {/* DISCOUNT REASON */}

                                <label>
                                    Discount Reason
                                </label>

                                <input
                                    type="text"
                                    value={
                                        feeSetupForm.discountReason
                                    }
                                    disabled={
                                        Number(
                                            feeDetails?.discount || 0
                                        ) > 0 ||
                                        Boolean(
                                            feeDetails?.discountReason
                                        )
                                    }
                                    onChange={(e) =>
                                        setFeeSetupForm(
                                            {
                                                ...feeSetupForm,
                                                discountReason:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    placeholder="Enter reason for discount"
                                />

                                {/* INSTALLMENTS */}

                                <label>
                                    Number of Installments
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    value={
                                        feeSetupForm.installments
                                    }
                                    onChange={(e) =>
                                        setFeeSetupForm(
                                            {
                                                ...feeSetupForm,
                                                installments:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    placeholder="Enter number of installments"
                                    required
                                />

                                <button
                                    type="submit"
                                    className="save-fee-btn"
                                >
                                    Save Fee Details
                                </button>

                            </form>

                        </div>

                    </div>

                )}

            {/* =================================================
                ADD PAYMENT MODAL
            ================================================= */}

            {showAddFee &&
                selectedStudent && (

                    <div className="modal-overlay">

                        <div className="add-fee-modal">

                            <div className="modal-header">

                                <h3>
                                    Add Fee Payment
                                </h3>

                                <button
                                    className="close-btn"
                                    onClick={() =>
                                        setShowAddFee(false)
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div className="payment-student">

                                <p>
                                    <strong>
                                        Student:
                                    </strong>{" "}
                                    {
                                        selectedStudent.studentName
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Student ID:
                                    </strong>{" "}
                                    {
                                        selectedStudent.studentId
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Pending:
                                    </strong>{" "}
                                    ₹
                                    {
                                        selectedStudent.balance
                                    }
                                </p>

                            </div>

                            <form
                                onSubmit={addFee}
                            >

                                <label>
                                    Amount
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    max={
                                        selectedStudent.balance
                                    }
                                    value={
                                        feeForm.amount
                                    }
                                    onChange={(e) =>
                                        setFeeForm(
                                            {
                                                ...feeForm,
                                                amount:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    placeholder="Enter amount"
                                    required
                                />

                                <label>
                                    Payment Mode
                                </label>

                                <select
                                    value={
                                        feeForm.paymentMode
                                    }
                                    onChange={(e) =>
                                        setFeeForm(
                                            {
                                                ...feeForm,
                                                paymentMode:
                                                    e.target.value
                                            }
                                        )
                                    }
                                >

                                    <option value="Cash">
                                        Cash
                                    </option>

                                    <option value="UPI">
                                        UPI
                                    </option>

                                    <option value="Bank Transfer">
                                        Bank Transfer
                                    </option>

                                </select>

                                <label>
                                    Transaction ID
                                </label>

                                <input
                                    type="text"
                                    value={
                                        feeForm.transactionId
                                    }
                                    onChange={(e) =>
                                        setFeeForm(
                                            {
                                                ...feeForm,
                                                transactionId:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    placeholder="Enter transaction ID"
                                />

                                <label>
                                    Payment Date
                                </label>

                                <input
                                    type="date"
                                    value={
                                        feeForm.paymentDate
                                    }
                                    onChange={(e) =>
                                        setFeeForm(
                                            {
                                                ...feeForm,
                                                paymentDate:
                                                    e.target.value
                                            }
                                        )
                                    }
                                    required
                                />

                                <button
                                    type="submit"
                                    className="save-fee-btn"
                                >
                                    Save Payment
                                </button>

                            </form>

                        </div>

                    </div>

                )}

        </div>
    );
}

export default FeesCollection;
