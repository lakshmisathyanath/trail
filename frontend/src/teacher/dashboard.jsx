import { useEffect, useState } from "react";
import axios from "axios";
import "./dashboard.css";

function TeacherDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      setLoading(false);
      return;
    }

    const user = JSON.parse(storedUser);

    const teacherId = user.userId || user.user_id;

    if (!teacherId) {
      setLoading(false);
      return;
    }

    axios
      .get(
        `/teacher/dashboard/?teacherId=${teacherId}`
      )
      .then((response) => {
        setDashboard(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Teacher dashboard error:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <h2>Teacher Dashboard</h2>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="teacher-dashboard">
        <h2>Teacher Dashboard</h2>
        <p>Unable to load dashboard data.</p>
      </div>
    );
  }

  return (
    <div className="teacher-dashboard">

      {/* HEADER */}
      <div className="teacher-dashboard-header">
        <div>
          <h1>Teacher Dashboard</h1>
          <p>
            Welcome back, {dashboard.teacherName}! Manage your batches and
            assignments from here.
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="teacher-summary-cards">

        <div className="teacher-summary-card">
          <div className="summary-card-icon">▤</div>
          <div>
            <h3>{dashboard.totalBatches}</h3>
            <p>Total Batches</p>
          </div>
        </div>

        <div className="teacher-summary-card">
          <div className="summary-card-icon">✓</div>
          <div>
            <h3>{dashboard.activeBatches}</h3>
            <p>Active Batches</p>
          </div>
        </div>

        <div className="teacher-summary-card">
          <div className="summary-card-icon">♙</div>
          <div>
            <h3>{dashboard.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="teacher-summary-card">
          <div className="summary-card-icon">📝</div>
          <div>
            <h3>{dashboard.totalAssignments}</h3>
            <p>Assignments</p>
          </div>
        </div>

      </div>

      {/* RECENT BATCHES */}
      <div className="teacher-batches-section">

        <div className="section-header">
          <div>
            <h2>My Batches</h2>
            <p>Batches assigned to you</p>
          </div>
        </div>

        {dashboard.recentBatches.length === 0 ? (
          <div className="empty-batches">
            No batches assigned yet.
          </div>
        ) : (
          <div className="teacher-batch-list">

            {dashboard.recentBatches.map((batch) => (
              <div className="teacher-batch-card" key={batch.batchId}>

                <div className="batch-card-top">
                  <div>
                    <h3>{batch.batchId}</h3>
                    <p>{batch.courseName}</p>
                  </div>

                  <span
                    className={
                      batch.status === "Active"
                        ? "batch-status active"
                        : "batch-status completed"
                    }
                  >
                    {batch.status}
                  </span>
                </div>

                <div className="batch-card-details">

                  <div>
                    <span>Mode</span>
                    <strong>{batch.mode}</strong>
                  </div>

                  <div>
                    <span>Start Date</span>
                    <strong>{batch.startDate}</strong>
                  </div>

                  <div>
                    <span>End Date</span>
                    <strong>{batch.endDate || "-"}</strong>
                  </div>

                  <div>
                    <span>Students</span>
                    <strong>{batch.studentCount}</strong>
                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default TeacherDashboard;
