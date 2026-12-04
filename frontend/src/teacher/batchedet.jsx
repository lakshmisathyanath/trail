import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import "./batchdet.css";

function TeacherBatchDetails() {
  const { batchId } = useParams();

  const [batch, setBatch] = useState(null);
  const [students, setStudents] = useState([]);
  const [topics, setTopics] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("details");

  const [editingStatus, setEditingStatus] = useState(false);
  const [status, setStatus] = useState("Pending");
  const [editedStatus, setEditedStatus] = useState("Pending");
  const [savingStatus, setSavingStatus] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState(null);

  // ==========================================================
  // GET LOGGED-IN TEACHER
  // ==========================================================

  const user = JSON.parse(localStorage.getItem("user"));

  const teacherId = user?.userId || user?.user_id;

  // ==========================================================
  // LOAD BATCH DETAILS
  // ==========================================================

  useEffect(() => {
    fetchBatchDetails();
  }, [batchId]);

  const fetchBatchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `/teacher/batches/${batchId}/?teacherId=${teacherId}`
      );

      console.log("Batch details:", response.data);

      // ------------------------------------------------------
      // BACKEND RETURNS BOTH TOP LEVEL AND batch OBJECT
      // ------------------------------------------------------

      const batchData = response.data.batch || response.data;

      setBatch(batchData);

      setStudents(response.data.students || []);

      setTopics(response.data.topics || []);

      setStatus(batchData.batchStatus || "Pending");

      setEditedStatus(batchData.batchStatus || "Pending");

    } catch (err) {
      console.error("Batch details error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load batch details."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // SAVE BATCH STATUS
  // ==========================================================

  const handleSaveStatus = async () => {
    try {
      setSavingStatus(true);

      const response = await axios.post(
        `/teacher/batches/${batchId}/status/?teacherId=${teacherId}`,
        {
          status: editedStatus
        }
      );

      setStatus(response.data.batchStatus);

      setBatch((prev) => ({
        ...prev,
        batchStatus: response.data.batchStatus
      }));

      setEditingStatus(false);

    } catch (err) {
      console.error("Status update error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to update batch status."
      );

    } finally {
      setSavingStatus(false);
    }
  };

  // ==========================================================
  // CANCEL STATUS EDIT
  // ==========================================================

  const handleCancelStatus = () => {
    setEditedStatus(status);
    setEditingStatus(false);
  };

  // ==========================================================
  // STATUS CLASS
  // ==========================================================

  const getStatusClass = (value) => {
    switch (value) {
      case "Active":
        return "teacher-status-active";

      case "Completed":
        return "teacher-status-completed";

      case "Cancelled":
        return "teacher-status-cancelled";

      case "Pending":
      default:
        return "teacher-status-pending";
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="teacher-batch-page">

        <div className="teacher-batch-loading">
          Loading batch details...
        </div>

      </div>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error) {
    return (
      <div className="teacher-batch-page">

        <div className="teacher-batch-error">
          {error}
        </div>

      </div>
    );
  }

  // ==========================================================
  // NO DATA
  // ==========================================================

  if (!batch) {
    return (
      <div className="teacher-batch-page">

        <div className="teacher-batch-error">
          Batch details not found.
        </div>

      </div>
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="teacher-batch-page">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <div className="teacher-batch-page-header">

        <div>

          <h1>{batch.courseName}</h1>

          <p>
            Batch ID: <strong>{batch.batchId}</strong>
          </p>

        </div>

        <div className="teacher-header-status">

          {!editingStatus ? (

            <>

              <span
                className={`teacher-status-badge ${getStatusClass(
                  status
                )}`}
              >
                {status}
              </span>

              <button
                className="teacher-edit-status-btn"
                onClick={() => {
                  setEditedStatus(status);
                  setEditingStatus(true);
                }}
              >
                Edit
              </button>

            </>

          ) : (

            <div className="teacher-status-editor">

              <select
                value={editedStatus}
                onChange={(e) =>
                  setEditedStatus(e.target.value)
                }
              >

                <option value="Pending">
                  Pending
                </option>

                <option value="Active">
                  Active
                </option>

                <option value="Completed">
                  Completed
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>

              </select>

              <button
                className="teacher-save-btn"
                onClick={handleSaveStatus}
                disabled={savingStatus}
              >
                {savingStatus ? "Saving..." : "Save"}
              </button>

              <button
                className="teacher-cancel-btn"
                onClick={handleCancelStatus}
              >
                Cancel
              </button>

            </div>

          )}

        </div>

      </div>

      {/* ======================================================
          TAB NAVIGATION
      ====================================================== */}

      <div className="teacher-batch-tabs">

        <button
          className={
            activeTab === "details"
              ? "teacher-tab active"
              : "teacher-tab"
          }
          onClick={() => setActiveTab("details")}
        >
          Batch Details
        </button>

        <button
          className={
            activeTab === "syllabus"
              ? "teacher-tab active"
              : "teacher-tab"
          }
          onClick={() => setActiveTab("syllabus")}
        >
          Syllabus & Topics
        </button>

      </div>

      {/* ======================================================
          BATCH DETAILS
      ====================================================== */}

      {activeTab === "details" && (

        <>

          <div className="teacher-info-card">

            <div className="teacher-card-title">
              Batch Information
            </div>

            <div className="teacher-info-grid">

              <div className="teacher-info-item">
                <span>Batch ID</span>
                <strong>{batch.batchId}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Course</span>
                <strong>{batch.courseName}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Mode</span>
                <strong>{batch.mode}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Faculty</span>
                <strong>{batch.facultyName}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Start Date</span>
                <strong>{batch.startDate || "-"}</strong>
              </div>

              <div className="teacher-info-item">
                <span>End Date</span>
                <strong>{batch.endDate || "-"}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Time Slot</span>
                <strong>{batch.timeSlot || "-"}</strong>
              </div>

              <div className="teacher-info-item">
                <span>Total Students</span>
                <strong>{batch.studentCount}</strong>
              </div>

            </div>

          </div>


          {/* ==================================================
              STUDENTS
          ================================================== */}

          <div className="teacher-info-card">

            <div className="teacher-card-title student-title-row">

              <div>
                Enrolled Students
              </div>

              <span className="teacher-student-count">
                {students.length} Students
              </span>

            </div>

            {students.length === 0 ? (

              <div className="teacher-empty">
                No students enrolled in this batch.
              </div>

            ) : (

              <div className="teacher-student-table-wrapper">

                <table className="teacher-student-table">

                  <thead>

                    <tr>

                      <th>#</th>

                      <th>Student ID</th>

                      <th>Student Name</th>

                      <th>Phone</th>

                      <th>Email</th>

                      <th>Qualification</th>

                      <th>Action</th>

                    </tr>

                  </thead>

                  <tbody>

                    {students.map((student, index) => (

                      <tr key={student.studentId}>

                        <td>
                          {index + 1}
                        </td>

                        <td className="student-id">
                          {student.studentId}
                        </td>

                        <td className="student-name">
                          {student.studentName}
                        </td>

                        <td>
                          {student.phone || "-"}
                        </td>

                        <td>
                          {student.email || "-"}
                        </td>

                        <td>
                          {student.qualification || "-"}
                        </td>

                        <td>

                          <button
                            className="teacher-student-view-btn"
                            onClick={() =>
                              setSelectedStudent(student)
                            }
                          >
                            View
                          </button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </div>

        </>

      )}


      {/* ======================================================
          SYLLABUS
      ====================================================== */}

      {activeTab === "syllabus" && (

        <div className="teacher-info-card">

          <div className="teacher-card-title">
            Syllabus & Topics
          </div>

          {topics.length === 0 ? (

            <div className="teacher-empty">
              No syllabus topics available for this course.
            </div>

          ) : (

            <div className="teacher-topic-list">

              {topics.map((topic, index) => (

                <div
                  className="teacher-topic-row"
                  key={topic.topicId}
                >

                  <div className="teacher-topic-number">
                    {index + 1}
                  </div>

                  <div className="teacher-topic-content">

                    <div className="teacher-topic-name">
                      {topic.topic}
                    </div>

                    {topic.topicModules && (

                      <div className="teacher-topic-module">
                        {topic.topicModules}
                      </div>

                    )}

                  </div>

                  {topic.duration && (

                    <div className="teacher-topic-duration">
                      {topic.duration} Hrs
                    </div>

                  )}

                </div>

              ))}

            </div>

          )}

        </div>

      )}


      {/* ======================================================
          STUDENT DETAILS MODAL
      ====================================================== */}

      {selectedStudent && (

        <div
          className="teacher-modal-overlay"
          onClick={() => setSelectedStudent(null)}
        >

          <div
            className="teacher-student-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="teacher-modal-header">

              <div>

                <h2>
                  Student Details
                </h2>

                <p>
                  {selectedStudent.studentId}
                </p>

              </div>

              <button
                className="teacher-modal-close"
                onClick={() => setSelectedStudent(null)}
              >
                ×
              </button>

            </div>


            <div className="teacher-modal-body">

              <div className="teacher-student-profile">

                <div className="teacher-profile-avatar">
                  {selectedStudent.studentName
                    ?.charAt(0)
                    ?.toUpperCase()}
                </div>

                <div>

                  <h3>
                    {selectedStudent.studentName}
                  </h3>

                  <p>
                    {selectedStudent.studentId}
                  </p>

                </div>

              </div>


              <div className="teacher-modal-grid">

                <div>
                  <span>Phone</span>
                  <strong>
                    {selectedStudent.phone || "-"}
                  </strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>
                    {selectedStudent.email || "-"}
                  </strong>
                </div>

                <div>
                  <span>Qualification</span>
                  <strong>
                    {selectedStudent.qualification || "-"}
                  </strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>
                    {selectedStudent.category || "-"}
                  </strong>
                </div>

                <div>
                  <span>Join Date</span>
                  <strong>
                    {selectedStudent.joinDate || "-"}
                  </strong>
                </div>

                <div>
                  <span>Payment Mode</span>
                  <strong>
                    {selectedStudent.paymentMode || "-"}
                  </strong>
                </div>

                <div>
                  <span>Mode</span>
                  <strong>
                    {selectedStudent.mode || "-"}
                  </strong>
                </div>

              </div>

            </div>


            <div className="teacher-modal-footer">

              <button
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default TeacherBatchDetails;
