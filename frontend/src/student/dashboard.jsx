import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

const API_BASE = "";

function StudentDashboard() {

    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    const getStudentId = () => {

        const user = JSON.parse(
            localStorage.getItem("user")
        );

        return (
            user?.studentId ||
            user?.student_id ||
            user?.userId ||
            user?.user_id
        );
    };


    const loadDashboard = async () => {

        try {

            setLoading(true);
            setError("");

            const studentId = getStudentId();

            if (!studentId) {

                setError(
                    "Student ID not found. Please login again."
                );

                return;
            }


            const response = await axios.get(
                `${API_BASE}/student/dashboard/`,
                {
                    params: {
                        studentId: studentId
                    }
                }
            );


            setDashboard(response.data);

        } catch (err) {

            console.error(err);

            if (err.response?.data?.error) {

                setError(
                    err.response.data.error
                );

            } else {

                setError(
                    "Unable to load dashboard."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        loadDashboard();

    }, []);


    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        return new Date(
            date + "T00:00:00"
        ).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };


    const formatAmount = (amount) => {

        return new Intl.NumberFormat(
            "en-IN",
            {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }
        ).format(amount || 0);
    };


    if (loading) {

        return (
            <div className="student-dashboard-page">

                <div className="student-dashboard-message">
                    Loading dashboard...
                </div>

            </div>
        );
    }


    if (!dashboard) {

        return (
            <div className="student-dashboard-page">

                <div className="student-dashboard-message error">
                    {error || "Dashboard not available."}
                </div>

            </div>
        );
    }


    return (
        <div className="student-dashboard-page">


            {/* WELCOME */}

            <div className="student-dashboard-welcome">

                <div>

                    <h1>
                        Welcome back,{" "}
                        {dashboard.student.studentName}
                    </h1>

                    <p>
                        Here's an overview of your course,
                        payments and assignments.
                    </p>

                </div>

            </div>


            {/* COURSE OVERVIEW */}

            <div className="student-dashboard-course-card">

                <div className="student-dashboard-course-main">

                    <div>

                        <span className="dashboard-label">
                            Current Course
                        </span>

                        <h2>
                            {dashboard.course.courseName}
                        </h2>

                    </div>


                    <span
                        className={
                            dashboard.course.batchStatus === "Active"
                                ? "dashboard-status active"
                                : "dashboard-status"
                        }
                    >
                        {dashboard.course.batchStatus}
                    </span>

                </div>


                <div className="student-dashboard-course-grid">

                    <div>

                        <span>
                            Batch
                        </span>

                        <strong>
                            {dashboard.course.batchId}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Mode
                        </span>

                        <strong>
                            {dashboard.course.mode}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Faculty
                        </span>

                        <strong>
                            {dashboard.course.facultyName}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Start Date
                        </span>

                        <strong>
                            {formatDate(
                                dashboard.course.startDate
                            )}
                        </strong>

                    </div>

                </div>

            </div>


            {/* SUMMARY CARDS */}

            <div className="student-dashboard-summary-grid">


                <div className="student-dashboard-summary-card">

                    <span>
                        Fee Outstanding
                    </span>

                    <strong>
                        {formatAmount(
                            dashboard.fees.outstanding
                        )}
                    </strong>

                </div>


                <div className="student-dashboard-summary-card">

                    <span>
                        Total Assignments
                    </span>

                    <strong>
                        {dashboard.assignments.total}
                    </strong>

                </div>


                <div className="student-dashboard-summary-card">

                    <span>
                        Submitted
                    </span>

                    <strong>
                        {dashboard.assignments.submitted}
                    </strong>

                </div>


                <div className="student-dashboard-summary-card">

                    <span>
                        Pending
                    </span>

                    <strong>
                        {dashboard.assignments.pending}
                    </strong>

                </div>

            </div>


            {/* MAIN CONTENT */}

            <div className="student-dashboard-content">


                {/* UPCOMING ASSIGNMENTS */}

                <div className="student-dashboard-section">

                    <div className="student-dashboard-section-header">

                        <div>

                            <h2>
                                Upcoming Assignments
                            </h2>

                            <p>
                                Your latest assignment deadlines.
                            </p>

                        </div>


                        <button
                            onClick={() =>
                                navigate(
                                    "/student/assignments"
                                )
                            }
                        >
                            View All
                        </button>

                    </div>


                    {dashboard.assignments.upcoming.length === 0 ? (

                        <div className="student-dashboard-empty">
                            No assignments available.
                        </div>

                    ) : (

                        <div className="student-dashboard-assignment-list">

                            {dashboard.assignments.upcoming.map(
                                (assignment) => (

                                    <div
                                        className="student-dashboard-assignment"
                                        key={
                                            assignment.assignmentId
                                        }
                                    >

                                        <div>

                                            <h3>
                                                {
                                                    assignment.assignmentName
                                                }
                                            </h3>

                                            <p>
                                                Deadline:{" "}
                                                {formatDate(
                                                    assignment.submissionDeadline
                                                )}
                                            </p>

                                        </div>


                                        <div className="student-dashboard-assignment-right">

                                            <span
                                                className={
                                                    assignment.submissionStatus ===
                                                    "Submitted"
                                                        ? "dashboard-submission submitted"
                                                        : "dashboard-submission pending"
                                                }
                                            >
                                                {
                                                    assignment.submissionStatus
                                                }
                                            </span>


                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/student/assignments/${assignment.assignmentId}`
                                                    )
                                                }
                                            >
                                                View
                                            </button>

                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </div>


                {/* RECENT PAYMENTS */}

                <div className="student-dashboard-section">

                    <div className="student-dashboard-section-header">

                        <div>

                            <h2>
                                Recent Payments
                            </h2>

                            <p>
                                Your latest fee payments.
                            </p>

                        </div>


                        <button
                            onClick={() =>
                                navigate(
                                    "/student/payments"
                                )
                            }
                        >
                            View All
                        </button>

                    </div>


                    {dashboard.recentPayments.length === 0 ? (

                        <div className="student-dashboard-empty">
                            No payment records available.
                        </div>

                    ) : (

                        <div className="student-dashboard-payment-list">

                            {dashboard.recentPayments.map(
                                (payment) => (

                                    <div
                                        className="student-dashboard-payment"
                                        key={
                                            payment.receiptNo
                                        }
                                    >

                                        <div>

                                            <strong>
                                                Receipt #
                                                {
                                                    payment.receiptNo
                                                }
                                            </strong>

                                            <span>
                                                {
                                                    payment.paymentMode
                                                }
                                                {" • "}
                                                {formatDate(
                                                    payment.paymentDate
                                                )}
                                            </span>

                                        </div>


                                        <strong>
                                            {formatAmount(
                                                payment.amount
                                            )}
                                        </strong>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </div>

            </div>


            {/* QUICK ACTIONS */}

            <div className="student-dashboard-section">

                <div className="student-dashboard-section-header">

                    <div>

                        <h2>
                            Quick Actions
                        </h2>

                        <p>
                            Access your student modules quickly.
                        </p>

                    </div>

                </div>


                <div className="student-dashboard-actions">

                    <button
                        onClick={() =>
                            navigate("/student/course")
                        }
                    >
                        View Course
                    </button>

                    <button
                        onClick={() =>
                            navigate("/student/payments")
                        }
                    >
                        View Payments
                    </button>

                    <button
                        onClick={() =>
                            navigate("/student/assignments")
                        }
                    >
                        View Assignments
                    </button>

                    <button
                        onClick={() =>
                            navigate("/student/profile")
                        }
                    >
                        View Profile
                    </button>

                </div>

            </div>

        </div>
    );
}

export default StudentDashboard;
