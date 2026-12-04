import { useEffect, useState } from "react";
import axios from "axios";
import "./dashboard.css";

const API_URL = "/office";

function OfficeDashboard() {

    const [students, setStudents] = useState([]);
    const [batches, setBatches] = useState([]);
    const [feeStudents, setFeeStudents] = useState([]);
    const [expenses, setExpenses] = useState([]);

    const [loading, setLoading] = useState(true);

    const loadDashboard = async () => {

        try {

            const [
                studentsResponse,
                batchesResponse,
                feesResponse,
                expensesResponse
            ] = await Promise.all([

                axios.get(`${API_URL}/students/`),
                axios.get(`${API_URL}/batches/`),
                axios.get(`${API_URL}/fees/students/`),
                axios.get(`${API_URL}/expenses/`)

            ]);

            setStudents(studentsResponse.data);
            setBatches(batchesResponse.data);
            setFeeStudents(feesResponse.data);
            setExpenses(expensesResponse.data);

        } catch (error) {

            console.error(
                "Dashboard loading error:",
                error
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        loadDashboard();

        const interval = setInterval(() => {
            loadDashboard();
        }, 30000);

        return () => clearInterval(interval);

    }, []);


    /* =========================
       CALCULATIONS
    ========================= */

    const totalStudents = students.length;

    const activeBatches = batches.length;

    const feesCollected = feeStudents.reduce(
        (total, student) =>
            total + Number(student.paid || 0),
        0
    );

    const pendingFees = feeStudents.reduce(
        (total, student) =>
            total + Number(student.balance || 0),
        0
    );

    const totalPayable = feeStudents.reduce(
        (total, student) =>
            total + Number(student.payableFee || 0),
        0
    );

    const totalExpenses = expenses.reduce(
        (total, expense) =>
            total + Number(expense.amount || 0),
        0
    );

    const pendingStudents = feeStudents.filter(
        student =>
            Number(student.balance || 0) > 0
    ).length;


    /* =========================
       TODAY
    ========================= */

    const today =
        new Date().toISOString().split("T")[0];

    const todayExpenses = expenses.filter(
        expense =>
            expense.paymentDate === today
    );

    const todayExpenseAmount =
        todayExpenses.reduce(
            (total, expense) =>
                total + Number(expense.amount || 0),
            0
        );


    /* =========================
       RECENT EXPENSES
    ========================= */

    const recentExpenses = [...expenses]
        .sort(
            (a, b) =>
                new Date(b.paymentDate) -
                new Date(a.paymentDate)
        )
        .slice(0, 5);


    /* =========================
       COLLECTION PERCENTAGE
    ========================= */

    const collectionPercentage =
        totalPayable > 0
            ? Math.round(
                (feesCollected / totalPayable) * 100
            )
            : 0;


    return (

        <div className="office-dashboard">


            {/* ================= HEADER ================= */}

            <div className="office-dashboard-header">

                <div>

                    <h1>
                        Office Dashboard
                    </h1>

                    <p>
                        Overview of students, fees and office activities
                    </p>

                </div>

                <div className="dashboard-live-status">

                    <span></span>

                    Live Data

                </div>

            </div>


            {/* ================= MAIN SUMMARY ================= */}

            <div className="office-summary-grid">


                <div className="office-summary-card students-card">

                    <div className="summary-card-top">

                        <span>
                            Total Students
                        </span>

                        <div className="summary-icon">
                            👨‍🎓
                        </div>

                    </div>

                    <strong>
                        {loading ? "..." : totalStudents}
                    </strong>

                    <small>
                        Registered students
                    </small>

                </div>


                <div className="office-summary-card batches-card">

                    <div className="summary-card-top">

                        <span>
                            Active Batches
                        </span>

                        <div className="summary-icon">
                            📚
                        </div>

                    </div>

                    <strong>
                        {loading ? "..." : activeBatches}
                    </strong>

                    <small>
                        Currently running
                    </small>

                </div>


                <div className="office-summary-card fees-card">

                    <div className="summary-card-top">

                        <span>
                            Fees Collected
                        </span>

                        <div className="summary-icon">
                            ₹
                        </div>

                    </div>

                    <strong>
                        {loading
                            ? "..."
                            : `₹ ${feesCollected.toLocaleString("en-IN")}`
                        }
                    </strong>

                    <small>
                        Total received
                    </small>

                </div>


                <div className="office-summary-card expense-card">

                    <div className="summary-card-top">

                        <span>
                            Total Expenses
                        </span>

                        <div className="summary-icon">
                            💸
                        </div>

                    </div>

                    <strong>
                        {loading
                            ? "..."
                            : `₹ ${totalExpenses.toLocaleString("en-IN")}`
                        }
                    </strong>

                    <small>
                        Office expenses
                    </small>

                </div>


            </div>


            {/* ================= FINANCIAL SECTION ================= */}

            <div className="dashboard-content-grid">


                {/* FEE COLLECTION */}

                <div className="dashboard-panel">

                    <div className="panel-header">

                        <div>

                            <h2>
                                Fee Collection
                            </h2>

                            <p>
                                Overall collection status
                            </p>

                        </div>

                        <div className="collection-percentage">
                            {collectionPercentage}%
                        </div>

                    </div>


                    <div className="collection-amount">

                        ₹ {feesCollected.toLocaleString("en-IN")}

                    </div>

                    <div className="collection-label">
                        collected from ₹ {totalPayable.toLocaleString("en-IN")}
                    </div>


                    <div className="progress-container">

                        <div
                            className="progress-bar"
                            style={{
                                width: `${collectionPercentage}%`
                            }}
                        ></div>

                    </div>


                    <div className="fee-details">

                        <div>

                            <span>
                                Collected
                            </span>

                            <strong>
                                ₹ {feesCollected.toLocaleString("en-IN")}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Pending
                            </span>

                            <strong className="pending-text">
                                ₹ {pendingFees.toLocaleString("en-IN")}
                            </strong>

                        </div>


                    </div>

                </div>


                {/* PENDING FEES */}

                <div className="dashboard-panel pending-panel">

                    <div className="panel-header">

                        <div>

                            <h2>
                                Pending Fees
                            </h2>

                            <p>
                                Students with outstanding payments
                            </p>

                        </div>

                        <div className="pending-icon">
                            !
                        </div>

                    </div>


                    <div className="pending-main">

                        <strong>
                            ₹ {pendingFees.toLocaleString("en-IN")}
                        </strong>

                        <span>
                            Outstanding amount
                        </span>

                    </div>


                    <div className="pending-students">

                        <span>
                            Students with pending fees
                        </span>

                        <strong>
                            {pendingStudents}
                        </strong>

                    </div>

                </div>


            </div>


            {/* ================= TODAY'S OVERVIEW ================= */}

            <div className="office-dashboard-section">

                <h2 className="dashboard-section-title">
                    Today's Overview
                </h2>


                <div className="today-grid">


                    <div className="today-card">

                        <div className="today-icon">
                            👨‍🎓
                        </div>

                        <div>

                            <span>
                                Students
                            </span>

                            <strong>
                                {totalStudents}
                            </strong>

                        </div>

                    </div>


                    <div className="today-card">

                        <div className="today-icon">
                            📚
                        </div>

                        <div>

                            <span>
                                Active Batches
                            </span>

                            <strong>
                                {activeBatches}
                            </strong>

                        </div>

                    </div>


                    <div className="today-card">

                        <div className="today-icon">
                            💰
                        </div>

                        <div>

                            <span>
                                Total Collected
                            </span>

                            <strong>
                                ₹ {feesCollected.toLocaleString("en-IN")}
                            </strong>

                        </div>

                    </div>


                    <div className="today-card">

                        <div className="today-icon">
                            💸
                        </div>

                        <div>

                            <span>
                                Today's Expenses
                            </span>

                            <strong>
                                ₹ {todayExpenseAmount.toLocaleString("en-IN")}
                            </strong>

                        </div>

                    </div>


                </div>

            </div>


            {/* ================= RECENT EXPENSES ================= */}

            <div className="office-dashboard-section">

                <div className="dashboard-section-title-row">

                    <div>

                        <h2 className="dashboard-section-title">
                            Recent Expenses
                        </h2>

                        <p>
                            Latest office transactions
                        </p>

                    </div>

                </div>


                <div className="office-dashboard-table-container">

                    <table className="office-dashboard-table">

                        <thead>

                            <tr>

                                <th>
                                    Payment No
                                </th>

                                <th>
                                    Date
                                </th>

                                <th>
                                    Purpose
                                </th>

                                <th>
                                    Payment Mode
                                </th>

                                <th>
                                    Amount
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {recentExpenses.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="dashboard-no-data"
                                    >
                                        No expenses available
                                    </td>

                                </tr>

                            ) : (

                                recentExpenses.map(
                                    expense => (

                                        <tr
                                            key={expense.paymentNo}
                                        >

                                            <td>
                                                #{expense.paymentNo}
                                            </td>

                                            <td>
                                                {expense.paymentDate}
                                            </td>

                                            <td>
                                                {expense.purpose}
                                            </td>

                                            <td>

                                                <span className="payment-mode">

                                                    {expense.paymentMode}

                                                </span>

                                            </td>

                                            <td className="expense-value">

                                                ₹{" "}
                                                {Number(
                                                    expense.amount
                                                ).toLocaleString(
                                                    "en-IN"
                                                )}

                                            </td>

                                        </tr>

                                    )
                                )

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


        </div>

    );
}

export default OfficeDashboard;
