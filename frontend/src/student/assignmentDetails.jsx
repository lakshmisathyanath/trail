import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./assignmentDetails.css";

const API_BASE = "";

function AssignmentDetails() {

    const { assignmentId } = useParams();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

    const loadAssignment = async () => {

        try {

            setLoading(true);
            setError("");

            const studentId = getStudentId();

            if (!studentId) {
                setError("Student ID not found. Please login again.");
                return;
            }

            const response = await axios.get(
                `${API_BASE}/student/assignments/${assignmentId}/`,
                {
                    params: {
                        studentId: studentId
                    }
                }
            );

            setAssignment(response.data);

        } catch (err) {

            console.error(err);

            if (err.response?.data?.error) {
                setError(err.response.data.error);
            } else {
                setError("Unable to load assignment details.");
            }

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {

        loadAssignment();

    }, [assignmentId]);


    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        return new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };


    const formatDateTime = (dateTime) => {

        if (!dateTime) {
            return "-";
        }

        return new Date(dateTime).toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );
    };


    const handleDownloadAssignment = () => {

        const studentId = getStudentId();

        window.open(
            `${API_BASE}/student/assignments/${assignmentId}/download/?studentId=${studentId}`,
            "_blank"
        );
    };


    const handleDownloadSubmission = () => {

        const studentId = getStudentId();

        window.open(
            `${API_BASE}/student/assignments/${assignmentId}/submission/download/?studentId=${studentId}`,
            "_blank"
        );
    };


    const handleSubmit = async () => {

        if (!selectedFile) {
            setError("Please select a file first.");
            return;
        }

        const studentId = getStudentId();

        if (!studentId) {
            setError("Student ID not found. Please login again.");
            return;
        }

        try {

            setUploading(true);
            setError("");
            setSuccess("");

            const formData = new FormData();

            formData.append(
                "studentId",
                studentId
            );

            formData.append(
                "submissionFile",
                selectedFile
            );

            const response = await axios.post(
                `${API_BASE}/student/assignments/${assignmentId}/submit/`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setSuccess(
                response.data.message ||
                "Assignment submitted successfully."
            );

            setSelectedFile(null);

            const fileInput =
                document.getElementById(
                    "assignment-submission-file"
                );

            if (fileInput) {
                fileInput.value = "";
            }

            await loadAssignment();

        } catch (err) {

            console.error(err);

            if (err.response?.data?.error) {
                setError(err.response.data.error);
            } else {
                setError("Unable to submit assignment.");
            }

        } finally {

            setUploading(false);

        }
    };


    if (loading) {

        return (
            <div className="student-assignment-details-page">

                <div className="student-assignment-message">
                    Loading assignment...
                </div>

            </div>
        );
    }


    if (error && !assignment) {

        return (
            <div className="student-assignment-details-page">

                <div className="student-assignment-header">

                    <button
                        className="student-back-link"
                        onClick={() =>
                            navigate("/student/assignments")
                        }
                    >
                        ← Back to Assignments
                    </button>

                </div>

                <div className="student-assignment-message error">
                    {error}
                </div>

            </div>
        );
    }


    if (!assignment) {

        return null;

    }


    return (
        <div className="student-assignment-details-page">

            <div className="student-assignment-header">

                <button
                    className="student-back-link"
                    onClick={() =>
                        navigate("/student/assignments")
                    }
                >
                    ← Back to Assignments
                </button>

                <h1>Assignment Details</h1>

                <p>
                    View assignment details and submit your work.
                </p>

            </div>


            {error && (
                <div className="student-assignment-alert error">
                    {error}
                </div>
            )}


            {success && (
                <div className="student-assignment-alert success">
                    {success}
                </div>
            )}


            <div className="student-assignment-card">

                <div className="student-assignment-card-header">

                    <div>
                        <h2>
                            {assignment.assignmentName}
                        </h2>

                        <span
                            className={
                                assignment.status === "Active"
                                    ? "assignment-status active"
                                    : "assignment-status closed"
                            }
                        >
                            {assignment.status}
                        </span>
                    </div>

                </div>


                <div className="student-assignment-info-grid">

                    <div className="student-assignment-info-item">
                        <span>Course</span>
                        <strong>
                            {assignment.courseName || "-"}
                        </strong>
                    </div>


                    <div className="student-assignment-info-item">
                        <span>Batch</span>
                        <strong>
                            {assignment.batchId || "-"}
                        </strong>
                    </div>


                    <div className="student-assignment-info-item">
                        <span>Issue Date</span>
                        <strong>
                            {formatDate(
                                assignment.issueDate
                            )}
                        </strong>
                    </div>


                    <div className="student-assignment-info-item">
                        <span>Submission Deadline</span>
                        <strong>
                            {formatDate(
                                assignment.submissionDeadline
                            )}
                        </strong>
                    </div>

                </div>


                {assignment.assignmentFile && (

                    <div className="student-assignment-file">

                        <div>

                            <h3>
                                Assignment File
                            </h3>

                            <p>
                                Download the assignment/question file.
                            </p>

                        </div>


                        <button
                            className="student-download-button"
                            onClick={
                                handleDownloadAssignment
                            }
                        >
                            Download
                        </button>

                    </div>

                )}

            </div>


            <div className="student-submission-card">

                <div className="student-submission-header">

                    <h2>
                        Your Submission
                    </h2>

                    <span
                        className={
                            assignment.submissionStatus === "Submitted"
                                ? "submission-status submitted"
                                : "submission-status not-submitted"
                        }
                    >
                        {assignment.submissionStatus}
                    </span>

                </div>


                {assignment.submissionStatus === "Submitted" && (

                    <div className="existing-submission">

                        <div>

                            <h3>
                                Submitted File
                            </h3>

                            <p>
                                {assignment.submittedFileName || "Submitted file"}
                            </p>

                            <small>
                                Submitted on{" "}
                                {formatDateTime(
                                    assignment.submittedAt
                                )}
                            </small>

                        </div>


                        <button
                            className="student-download-button"
                            onClick={
                                handleDownloadSubmission
                            }
                        >
                            Download
                        </button>

                    </div>

                )}


                {assignment.canSubmit ? (

                    <div className="student-upload-area">

                        <h3>
                            {assignment.submissionStatus === "Submitted"
                                ? "Replace Submission"
                                : "Upload Assignment"
                            }
                        </h3>

                        <p>
                            {assignment.submissionStatus === "Submitted"
                                ? "You can replace your submitted file before the deadline."
                                : "Select your assignment file and submit it before the deadline."
                            }
                        </p>


                        <input
                            id="assignment-submission-file"
                            type="file"
                            onChange={(event) => {

                                setSelectedFile(
                                    event.target.files[0]
                                );

                                setError("");
                                setSuccess("");

                            }}
                        />


                        {selectedFile && (

                            <div className="selected-file-name">

                                Selected file:{" "}
                                <strong>
                                    {selectedFile.name}
                                </strong>

                            </div>

                        )}


                        <button
                            className="student-submit-button"
                            onClick={handleSubmit}
                            disabled={uploading}
                        >
                            {uploading
                                ? "Submitting..."
                                : assignment.submissionStatus === "Submitted"
                                    ? "Replace Submission"
                                    : "Submit Assignment"
                            }
                        </button>

                    </div>

                ) : (

                    <div className="deadline-closed">

                        <strong>
                            Submission Closed
                        </strong>

                        <p>
                            The submission deadline has passed.
                        </p>

                    </div>

                )}

            </div>

        </div>
    );
}

export default AssignmentDetails;
