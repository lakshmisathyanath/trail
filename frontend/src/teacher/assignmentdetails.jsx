import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./assignmentdetails.css";


const API_BASE = "";


function AssignmentDetails() {

    const { assignmentId } = useParams();

    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    const teacherId = user?.userId;


    const [assignment, setAssignment] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [showEditPopup, setShowEditPopup] = useState(false);

    const [showDeletePopup, setShowDeletePopup] = useState(false);

    const [saving, setSaving] = useState(false);

    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        assignmentName: "",
        issueDate: "",
        submissionDeadline: "",
        status: "Active",
    });

    const [assignmentFile, setAssignmentFile] = useState(null);


    // ========================================================
    // LOAD ASSIGNMENT DETAILS
    // ========================================================

    const loadAssignment = async () => {

        try {

            setLoading(true);

            setError("");

            const response = await axios.get(
                `${API_BASE}/teacher/assignments/${assignmentId}/`,
                {
                    params: {
                        teacherId: teacherId
                    }
                }
            );

            setAssignment(
                response.data.assignment
            );

        } catch (err) {

            console.error(
                "Error loading assignment:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load assignment"
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        if (teacherId && assignmentId) {

            loadAssignment();

        }

    }, [teacherId, assignmentId]);


    // ========================================================
    // OPEN EDIT POPUP
    // ========================================================

    const openEditPopup = () => {

        setFormData({

            assignmentName:
                assignment.assignmentName || "",

            issueDate:
                assignment.issueDate || "",

            submissionDeadline:
                assignment.submissionDeadline || "",

            status:
                assignment.status || "Active",

        });

        setAssignmentFile(null);

        setShowEditPopup(true);
    };


    // ========================================================
    // CLOSE EDIT POPUP
    // ========================================================

    const closeEditPopup = () => {

        if (saving) {
            return;
        }

        setShowEditPopup(false);

        setAssignmentFile(null);
    };


    // ========================================================
    // FORM CHANGE
    // ========================================================

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setFormData(
            previous => ({
                ...previous,
                [name]: value
            })
        );
    };


    // ========================================================
    // FILE CHANGE
    // ========================================================

    const handleFileChange = (event) => {

        const file =
            event.target.files?.[0];

        setAssignmentFile(
            file || null
        );
    };


    // ========================================================
    // EDIT ASSIGNMENT
    // ========================================================

    const handleEditSubmit = async (event) => {

        event.preventDefault();

        if (!formData.assignmentName.trim()) {

            alert(
                "Assignment name is required"
            );

            return;
        }

        if (!formData.issueDate) {

            alert(
                "Issue date is required"
            );

            return;
        }

        if (!formData.submissionDeadline) {

            alert(
                "Submission deadline is required"
            );

            return;
        }


        try {

            setSaving(true);

            const data = new FormData();

            data.append(
                "assignmentName",
                formData.assignmentName
            );

            data.append(
                "issueDate",
                formData.issueDate
            );

            data.append(
                "submissionDeadline",
                formData.submissionDeadline
            );

            data.append(
                "status",
                formData.status
            );


            if (assignmentFile) {

                data.append(
                    "assignmentFile",
                    assignmentFile
                );

            }


            await axios.post(

                `${API_BASE}/teacher/assignments/${assignmentId}/edit/`,

                data,

                {
                    params: {
                        teacherId: teacherId
                    }
                }

            );


            alert(
                "Assignment updated successfully"
            );

            setShowEditPopup(false);

            setAssignmentFile(null);

            await loadAssignment();


        } catch (err) {

            console.error(
                "Error updating assignment:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Unable to update assignment"
            );

        } finally {

            setSaving(false);

        }
    };


    // ========================================================
    // DOWNLOAD TEACHER ASSIGNMENT FILE
    // ========================================================

    const downloadAssignmentFile = () => {

        window.open(

            `${API_BASE}/teacher/assignments/${assignmentId}/download/?teacherId=${teacherId}`,

            "_blank"

        );
    };


    // ========================================================
    // DOWNLOAD STUDENT SUBMISSION
    // ========================================================

    const downloadSubmission = (submissionId) => {

        window.open(

            `${API_BASE}/teacher/assignments/submissions/${submissionId}/download/?teacherId=${teacherId}`,

            "_blank"

        );
    };


    // ========================================================
    // DELETE ASSIGNMENT
    // ========================================================

    const handleDelete = async () => {

        try {

            setDeleting(true);

            await axios.delete(

                `${API_BASE}/teacher/assignments/${assignmentId}/delete/`,

                {
                    params: {
                        teacherId: teacherId
                    }
                }

            );

            alert(
                "Assignment deleted successfully"
            );

            navigate(
                "/teacher/assignments"
            );


        } catch (err) {

            console.error(
                "Error deleting assignment:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Unable to delete assignment"
            );

        } finally {

            setDeleting(false);

            setShowDeletePopup(false);

        }
    };


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <div className="assignment-details-page">

                <div className="assignment-loading">

                    Loading assignment...

                </div>

            </div>

        );

    }


    // ========================================================
    // ERROR
    // ========================================================

    if (error || !assignment) {

        return (

            <div className="assignment-details-page">

                <div className="assignment-error">

                    {error || "Assignment not found"}

                </div>

                <button
                    className="back-button"
                    onClick={() =>
                        navigate(
                            "/teacher/assignments"
                        )
                    }
                >
                    ← Back to Assignments
                </button>

            </div>

        );

    }


    // ========================================================
    // MAIN PAGE
    // ========================================================

    return (

        <div className="assignment-details-page">


            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="assignment-details-header">

                <div>

                    <button
                        className="back-link"
                        onClick={() =>
                            navigate(
                                "/teacher/assignments"
                            )
                        }
                    >
                        ← Back to Assignments
                    </button>

                    <h1>
                        Assignment Details
                    </h1>

                    <p>
                        View and manage assignment details
                    </p>

                </div>


                <div className="assignment-header-actions">

                    <button
                        className="edit-assignment-button"
                        onClick={openEditPopup}
                    >
                        ✏️ Edit Assignment
                    </button>

                    <button
                        className="delete-assignment-button"
                        onClick={() =>
                            setShowDeletePopup(true)
                        }
                    >
                        🗑️ Delete
                    </button>

                </div>

            </div>


            {/* ==================================================
                ASSIGNMENT INFORMATION
            ================================================== */}

            <div className="assignment-details-card">

                <div className="assignment-card-title">

                    <div>

                        <h2>
                            {assignment.assignmentName}
                        </h2>

                        <span
                            className={
                                assignment.status === "Active"
                                    ? "status-badge active"
                                    : "status-badge inactive"
                            }
                        >
                            {assignment.status}
                        </span>

                    </div>

                </div>


                <div className="assignment-info-grid">


                    <div className="assignment-info-item">

                        <span>
                            Batch
                        </span>

                        <strong>
                            {assignment.batchId}
                        </strong>

                    </div>


                    <div className="assignment-info-item">

                        <span>
                            Course
                        </span>

                        <strong>
                            {assignment.courseName}
                        </strong>

                    </div>


                    <div className="assignment-info-item">

                        <span>
                            Issue Date
                        </span>

                        <strong>
                            {assignment.issueDate}
                        </strong>

                    </div>


                    <div className="assignment-info-item">

                        <span>
                            Submission Deadline
                        </span>

                        <strong>
                            {assignment.submissionDeadline}
                        </strong>

                    </div>


                </div>


                {/* ==================================================
                    TEACHER ASSIGNMENT FILE
                ================================================== */}

                <div className="teacher-assignment-file">

                    <div>

                        <span className="file-icon">
                            📎
                        </span>

                        <div>

                            <strong>
                                Assignment File
                            </strong>

                            <p>
                                Original file uploaded by teacher
                            </p>

                        </div>

                    </div>


                    {assignment.assignmentFile ? (

                        <button
                            className="download-button"
                            onClick={
                                downloadAssignmentFile
                            }
                        >
                            ⬇ Download Assignment File
                        </button>

                    ) : (

                        <span className="no-file">
                            No file uploaded
                        </span>

                    )}

                </div>

            </div>


            {/* ==================================================
                SUBMISSION SUMMARY
            ================================================== */}

            <div className="submission-summary-card">

                <div>

                    <span className="summary-label">
                        Submitted
                    </span>

                    <strong>
                        {assignment.submittedCount}
                    </strong>

                </div>


                <div className="summary-divider">
                </div>


                <div>

                    <span className="summary-label">
                        Total Students
                    </span>

                    <strong>
                        {assignment.totalStudents}
                    </strong>

                </div>


                <div className="submission-summary-text">

                    <strong>
                        Student Submissions
                    </strong>

                    <p>
                        Files submitted for this assignment
                    </p>

                </div>

            </div>


            {/* ==================================================
                STUDENT SUBMISSIONS
            ================================================== */}

            <div className="student-submissions-card">

                <div className="section-heading">

                    <div>

                        <h2>
                            Student Submissions
                        </h2>

                        <p>
                            View submitted assignments
                        </p>

                    </div>

                    <span className="submission-count">

                        {assignment.submittedCount}
                        {" / "}
                        {assignment.totalStudents}

                    </span>

                </div>


                {assignment.submissions?.length > 0 ? (

                    <div className="submission-table-wrapper">

                        <table className="submission-table">

                            <thead>

                                <tr>

                                    <th>
                                        Student ID
                                    </th>

                                    <th>
                                        Student Name
                                    </th>

                                    <th>
                                        Submitted At
                                    </th>

                                    <th>
                                        File
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {assignment.submissions.map(
                                    submission => (

                                        <tr
                                            key={
                                                submission.submissionId
                                            }
                                        >

                                            <td>
                                                {
                                                    submission.studentId
                                                }
                                            </td>

                                            <td>

                                                <strong>
                                                    {
                                                        submission.studentName
                                                    }
                                                </strong>

                                            </td>

                                            <td>
                                                {
                                                    submission.submittedAt
                                                        ? new Date(
                                                            submission.submittedAt
                                                        ).toLocaleString()
                                                        : "-"
                                                }
                                            </td>

                                            <td>

                                                <span className="submission-file-name">

                                                    {submission.submissionFile
                                                        ? submission.submissionFile
                                                            .split("/")
                                                            .pop()
                                                        : "No file"}

                                                </span>

                                            </td>

                                            <td>

                                                {submission.submissionFile && (

                                                    <button
                                                        className="submission-download-button"
                                                        onClick={() =>
                                                            downloadSubmission(
                                                                submission.submissionId
                                                            )
                                                        }
                                                    >
                                                        ⬇ Download
                                                    </button>

                                                )}

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                ) : (

                    <div className="no-submissions">

                        <div className="no-submissions-icon">
                            📄
                        </div>

                        <h3>
                            No submissions yet
                        </h3>

                        <p>
                            Students have not submitted their assignments yet.
                        </p>

                    </div>

                )}

            </div>


            {/* ==================================================
                EDIT POPUP
            ================================================== */}

            {showEditPopup && (

                <div className="assignment-popup-overlay">

                    <div className="assignment-popup">


                        <div className="assignment-popup-header">

                            <div>

                                <h2>
                                    Edit Assignment
                                </h2>

                                <p>
                                    Update assignment details
                                </p>

                            </div>


                            <button
                                className="popup-close-button"
                                onClick={closeEditPopup}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            onSubmit={handleEditSubmit}
                        >


                            {/* Assignment Name */}

                            <div className="form-group">

                                <label>
                                    Assignment Name
                                </label>

                                <input
                                    type="text"
                                    name="assignmentName"
                                    value={
                                        formData.assignmentName
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter assignment name"
                                />

                            </div>


                            {/* Issue Date */}

                            <div className="form-group">

                                <label>
                                    Issue Date
                                </label>

                                <input
                                    type="date"
                                    name="issueDate"
                                    value={
                                        formData.issueDate
                                    }
                                    onChange={handleChange}
                                />

                            </div>


                            {/* Deadline */}

                            <div className="form-group">

                                <label>
                                    Submission Deadline
                                </label>

                                <input
                                    type="date"
                                    name="submissionDeadline"
                                    value={
                                        formData.submissionDeadline
                                    }
                                    onChange={handleChange}
                                />

                            </div>


                            {/* File */}

                            <div className="form-group">

                                <label>
                                    Assignment File
                                </label>

                                <input
                                    type="file"
                                    onChange={
                                        handleFileChange
                                    }
                                />

                                {assignment.assignmentFile && (

                                    <small>

                                        Current file:
                                        {" "}
                                        {
                                            assignment.assignmentFile
                                                .split("/")
                                                .pop()
                                        }

                                    </small>

                                )}

                            </div>


                            {/* Status */}

                            <div className="form-group">

                                <label>
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={
                                        formData.status
                                    }
                                    onChange={handleChange}
                                >

                                    <option value="Active">
                                        Active
                                    </option>

                                    <option value="Inactive">
                                        Inactive
                                    </option>

                                </select>

                            </div>


                            {/* Buttons */}

                            <div className="popup-actions">

                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={closeEditPopup}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="save-button"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Saving..."
                                        : "Save Changes"
                                    }

                                </button>

                            </div>


                        </form>

                    </div>

                </div>

            )}


            {/* ==================================================
                DELETE POPUP
            ================================================== */}

            {showDeletePopup && (

                <div className="assignment-popup-overlay">

                    <div className="delete-confirmation-popup">

                        <div className="delete-icon">
                            🗑️
                        </div>

                        <h2>
                            Delete Assignment?
                        </h2>

                        <p>
                            Are you sure you want to delete
                            <strong>
                                {" "}
                                {assignment.assignmentName}
                            </strong>
                            ?
                        </p>

                        <p className="delete-warning">
                            This will also remove all student
                            submissions for this assignment.
                        </p>


                        <div className="popup-actions">

                            <button
                                className="cancel-button"
                                onClick={() =>
                                    setShowDeletePopup(false)
                                }
                                disabled={deleting}
                            >
                                Cancel
                            </button>


                            <button
                                className="confirm-delete-button"
                                onClick={handleDelete}
                                disabled={deleting}
                            >

                                {deleting
                                    ? "Deleting..."
                                    : "Yes, Delete"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}


export default AssignmentDetails;
