import { useEffect, useState } from "react";
import axios from "axios";
import "./admindashboard.css";

const API_URL =
    "/admin_mod/admin/dashboard/";


function AdminDashboard() {

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);


    const loadDashboard = async () => {

        try {

            const response = await axios.get(API_URL);

            setDashboard(response.data);

        } catch (error) {

            console.error(
                "Admin dashboard loading error:",
                error
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        loadDashboard();

        const interval = setInterval(
            loadDashboard,
            30000
        );

        return () => clearInterval(interval);

    }, []);


    if (loading) {

        return (
            <div className="admin-dashboard">

                <div className="admin-loading">
                    Loading dashboard...
                </div>

            </div>
        );

    }


    if (!dashboard) {

        return (
            <div className="admin-dashboard">

                <div className="admin-empty-dashboard">
                    Unable to load dashboard data.
                </div>

            </div>
        );

    }


    return (

        <div className="admin-dashboard">


            {/* HEADER */}

            <div className="admin-dashboard-header">

                <div>

                    <h1>
                        Admin Dashboard
                    </h1>

                    <p>
                        A quick overview of your institute
                    </p>

                </div>


                <div className="admin-live-status">

                    <span></span>

                    Live Data

                </div>

            </div>



            {/* SUMMARY CARDS */}

            <div className="admin-summary-grid">


                <div className="admin-summary-card">

                    <div className="admin-card-icon">
                        👥
                    </div>

                    <div className="admin-card-content">

                        <span>
                            Total Users
                        </span>

                        <strong>
                            {dashboard.totalUsers}
                        </strong>

                        <small>
                            Registered users
                        </small>

                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="admin-card-icon">
                        🎓
                    </div>

                    <div className="admin-card-content">

                        <span>
                            Students
                        </span>

                        <strong>
                            {dashboard.totalStudents}
                        </strong>

                        <small>
                            Registered students
                        </small>

                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="admin-card-icon">
                        📚
                    </div>

                    <div className="admin-card-content">

                        <span>
                            Courses
                        </span>

                        <strong>
                            {dashboard.totalCourses}
                        </strong>

                        <small>
                            {dashboard.availableCourses} available
                        </small>

                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="admin-card-icon">
                        🗂️
                    </div>

                    <div className="admin-card-content">

                        <span>
                            Active Batches
                        </span>

                        <strong>
                            {dashboard.activeBatches}
                        </strong>

                        <small>
                            Currently running
                        </small>

                    </div>

                </div>


            </div>



            {/* OVERVIEW */}

            <div className="admin-overview-grid">


                {/* USER OVERVIEW */}

                <div className="admin-panel">

                    <div className="admin-panel-header">

                        <div>

                            <h2>
                                User Overview
                            </h2>

                            <p>
                                Users by role
                            </p>

                        </div>

                        <span className="admin-panel-icon">
                            👤
                        </span>

                    </div>


                    <div className="admin-user-list">


                        <div className="admin-user-row">

                            <div className="admin-user-name">

                                <span className="user-dot student-dot"></span>

                                Students

                            </div>

                            <strong>
                                {dashboard.totalStudents}
                            </strong>

                        </div>


                        <div className="admin-user-row">

                            <div className="admin-user-name">

                                <span className="user-dot teacher-dot"></span>

                                Teachers

                            </div>

                            <strong>
                                {dashboard.totalTeachers}
                            </strong>

                        </div>


                        <div className="admin-user-row">

                            <div className="admin-user-name">

                                <span className="user-dot office-dot"></span>

                                Office

                            </div>

                            <strong>
                                {dashboard.totalOffice}
                            </strong>

                        </div>


                        <div className="admin-user-row">

                            <div className="admin-user-name">

                                <span className="user-dot admin-dot"></span>

                                Admin

                            </div>

                            <strong>
                                {dashboard.totalAdmin}
                            </strong>

                        </div>


                    </div>


                    <div className="admin-active-row">

                        <span>
                            Active Users
                        </span>

                        <strong>
                            {dashboard.activeUsers}
                        </strong>

                    </div>

                </div>



                {/* BATCH OVERVIEW */}

                <div className="admin-panel">

                    <div className="admin-panel-header">

                        <div>

                            <h2>
                                Batch Overview
                            </h2>

                            <p>
                                Current batch status
                            </p>

                        </div>

                        <span className="admin-panel-icon">
                            🗂️
                        </span>

                    </div>


                    <div className="batch-overview-main">

                        <strong>
                            {dashboard.totalBatches}
                        </strong>

                        <span>
                            Total Batches
                        </span>

                    </div>


                    <div className="batch-overview-list">


                        <div className="batch-overview-item">

                            <div>

                                <span className="batch-dot active-dot"></span>

                                Active

                            </div>

                            <strong>
                                {dashboard.activeBatches}
                            </strong>

                        </div>


                        <div className="batch-overview-item">

                            <div>

                                <span className="batch-dot completed-dot"></span>

                                Completed

                            </div>

                            <strong>
                                {dashboard.completedBatches}
                            </strong>

                        </div>


                    </div>

                </div>


            </div>



            {/* ACTIVE BATCHES */}

            <div className="admin-section">

                <div className="admin-section-heading">

                    <div>

                        <h2>
                            Active Batches
                        </h2>

                        <p>
                            Currently running batches
                        </p>

                    </div>

                </div>


                <div className="admin-table-wrapper">

                    <table className="admin-dashboard-table">

                        <thead>

                            <tr>

                                <th>
                                    Batch ID
                                </th>

                                <th>
                                    Course
                                </th>

                                <th>
                                    Faculty
                                </th>

                                <th>
                                    Mode
                                </th>

                                <th>
                                    Start Date
                                </th>

                                <th>
                                    Status
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {!dashboard.recentBatches ||
                            dashboard.recentBatches.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="admin-no-data"
                                    >
                                        No active batches
                                    </td>

                                </tr>

                            ) : (

                                dashboard.recentBatches.map(
                                    (batch) => (

                                        <tr
                                            key={batch.batchId}
                                        >

                                            <td className="batch-id">
                                                #{batch.batchId}
                                            </td>

                                            <td>
                                                {batch.courseName}
                                            </td>

                                            <td>
                                                {batch.facultyName || "-"}
                                            </td>

                                            <td>

                                                <span className="mode-badge">
                                                    {batch.mode}
                                                </span>

                                            </td>

                                            <td>
                                                {batch.startDate}
                                            </td>

                                            <td>

                                                <span className="status-badge">
                                                    {batch.status}
                                                </span>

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

export default AdminDashboard;
