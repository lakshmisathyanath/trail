import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./assignments.css";

function TeacherAssignments() {

    const navigate = useNavigate();

    const [assignments, setAssignments] = useState([]);
    const [batches, setBatches] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showPopup, setShowPopup] = useState(false);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        batchId: "",
        assignmentName: "",
        issueDate: "",
        submissionDeadline: "",
        status: "Active",
    });

    const [assignmentFile, setAssignmentFile] = useState(null);

    const user = JSON.parse(localStorage.getItem("user"));
    const teacherId = user?.userId || user?.user_id;


    // ============================================================
    // LOAD DATA
    // ============================================================

    useEffect(() => {

        if (!teacherId) {
            setLoading(false);
            return;
        }

        loadAssignments();
        loadBatches();

    }, [teacherId]);


    // ============================================================
    // LOAD ASSIGNMENTS
    // ============================================================

    const loadAssignments = async () => {

        try {

            const response = await axios.get(
                `/teacher/assignments/?teacherId=${teacherId}`
            );

            setAssignments(
                response.data.assignments || []
            );

        } catch (error) {

            console.error(
                "Error loading assignments:",
                error
            );

        } finally {

            setLoading(false);

        }
    };


    // ============================================================
    // LOAD TEACHER'S BATCHES
    // ============================================================

    const loadBatches = async () => {

        try {

            const response = await axios.get(
                `/teacher/assignment-batches/?teacherId=${teacherId}`
            );

            setBatches(
                response.data.batches || []
            );

        } catch (error) {

            console.error(
                "Error loading batches:",
                error
            );

        }
    };


    // ============================================================
    // FORMAT DATE
    // ============================================================

    const formatDate = (date) => {

        if (!date) return "-";

        const parts = date.split("-");

        if (parts.length !== 3) return date;

        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    };


    // ============================================================
    // VIEW ASSIGNMENT
    // ============================================================

    const handleView = (assignmentId) => {

        navigate(
            `/teacher/assignments/${assignmentId}`
        );

    };


    // ============================================================
    // OPEN POPUP
    // ============================================================

    const openAddPopup = () => {

        setFormData({
            batchId: "",
            assignmentName: "",
            issueDate: "",
            submissionDeadline: "",
            status: "Active",
        });

        setAssignmentFile(null);

        setShowPopup(true);
    };


    // ============================================================
    // CLOSE POPUP
    // ============================================================

    const closePopup = () => {

        if (saving) return;

        setShowPopup(false);

    };


    // ============================================================
    // HANDLE INPUT
    // ============================================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

    };


    // ============================================================
    // HANDLE FILE
    // ============================================================

    const handleFileChange = (e) => {

        setAssignmentFile(
            e.target.files[0]
        );

    };


    // ============================================================
    // CREATE ASSIGNMENT
    // ============================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        // -----------------------------
        // VALIDATION
        // -----------------------------

        if (!formData.batchId) {

            alert("Please select a batch.");

            return;
        }


        if (!formData.assignmentName.trim()) {

            alert("Please enter assignment name.");

            return;
        }


        if (!formData.issueDate) {

            alert("Please select issue date.");

            return;
        }


        if (!formData.submissionDeadline) {

            alert(
                "Please select submission deadline."
            );

            return;
        }


        if (
            formData.submissionDeadline <
            formData.issueDate
        ) {

            alert(
                "Submission deadline cannot be before issue date."
            );

            return;
        }


        // -----------------------------
        // FORM DATA
        // -----------------------------

        const data = new FormData();

        data.append(
            "batchId",
            formData.batchId
        );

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


        // -----------------------------
        // SAVE
        // -----------------------------

        try {

            setSaving(true);

            await axios.post(
                `/teacher/assignments/?teacherId=${teacherId}`,
                data
            );


            alert(
                "Assignment created successfully."
            );


            setShowPopup(false);


            // Refresh assignment list

            loadAssignments();


        } catch (error) {

            console.error(
                "Error creating assignment:",
                error
            );

            alert(
                error.response?.data?.error ||
                "Unable to create assignment."
            );

        } finally {

            setSaving(false);

        }

    };


    return (

        <div className="teacher-assignments-page">


            {/* ==================================================
                PAGE HEADER
            ================================================== */}

            <div className="assignments-header">

                <div>

                    <h1>
                        Assignments
                    </h1>

                    <p>
                        Manage assignments for your batches
                    </p>

                </div>


                <button
                    className="add-assignment-btn"
                    onClick={openAddPopup}
                >
                    + Add Assignment
                </button>

            </div>


            {/* ==================================================
                ASSIGNMENT LIST
            ================================================== */}

            {loading ? (

                <div className="assignments-message">
                    Loading assignments...
                </div>

            ) : assignments.length === 0 ? (

                <div className="assignments-empty">

                    <h3>
                        No assignments yet
                    </h3>

                    <p>
                        Create an assignment for one of your
                        assigned batches.
                    </p>

                </div>

            ) : (

                <div className="assignments-grid">

                    {assignments.map((assignment) => (

                        <div
                            className="assignment-card"
                            key={assignment.assignmentId}
                        >


                            {/* CARD HEADER */}

                            <div className="assignment-card-header">

                                <div>

                                    <h3>
                                        {assignment.assignmentName}
                                    </h3>

                                    <span>
                                        {assignment.batchId}
                                    </span>

                                </div>


                                <span
                                    className={
                                        assignment.status === "Active"
                                            ? "assignment-status active"
                                            : "assignment-status inactive"
                                    }
                                >
                                    {assignment.status}
                                </span>

                            </div>


                            {/* CARD BODY */}

                            <div className="assignment-card-body">

                                <div className="assignment-info">

                                    <label>
                                        Course
                                    </label>

                                    <p>
                                        {assignment.courseName}
                                    </p>

                                </div>


                                <div className="assignment-info">

                                    <label>
                                        Issue Date
                                    </label>

                                    <p>
                                        {formatDate(
                                            assignment.issueDate
                                        )}
                                    </p>

                                </div>


                                <div className="assignment-info">

                                    <label>
                                        Submission Deadline
                                    </label>

                                    <p>
                                        {formatDate(
                                            assignment.submissionDeadline
                                        )}
                                    </p>

                                </div>

                            </div>


                            {/* CARD FOOTER */}

                            <div className="assignment-card-footer">

                                <button
                                    className="view-assignment-btn"
                                    onClick={() =>
                                        handleView(
                                            assignment.assignmentId
                                        )
                                    }
                                >
                                    View
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}


            {/* ==================================================
                ADD ASSIGNMENT POPUP
            ================================================== */}

            {showPopup && (

                <div
                    className="assignment-modal-overlay"
                    onClick={closePopup}
                >

                    <div
                        className="assignment-modal"
                        onClick={(e) =>
                            e.stopPropagation()
                        }
                    >


                        {/* POPUP HEADER */}

                        <div className="assignment-modal-header">

                            <div>

                                <h2>
                                    Add Assignment
                                </h2>

                                <p>
                                    Create an assignment for your batch
                                </p>

                            </div>


                            <button
                                type="button"
                                className="assignment-modal-close"
                                onClick={closePopup}
                            >
                                ×
                            </button>

                        </div>


                        {/* POPUP FORM */}

                        <form
                            className="assignment-form"
                            onSubmit={handleSubmit}
                        >


                            {/* BATCH */}

                            <div className="form-group">

                                <label>
                                    Batch
                                </label>

                                <select
                                    name="batchId"
                                    value={formData.batchId}
                                    onChange={handleChange}
                                >

                                    <option value="">
                                        Select Batch
                                    </option>

                                    {batches.map((batch) => (

                                        <option
                                            key={batch.batchId}
                                            value={batch.batchId}
                                        >
                                            {batch.batchId} -{" "}
                                            {batch.courseName}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            {/* ASSIGNMENT NAME */}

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


                            {/* DATES */}

                            <div className="form-row">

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

                            </div>


                            {/* FILE */}

                            <div className="form-group">

                                <label>
                                    Assignment File
                                </label>

                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                />

                                <small>
                                    Optional. Upload the assignment
                                    instructions or question paper.
                                </small>

                            </div>


                            {/* STATUS */}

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


                            {/* ACTIONS */}

                            <div className="assignment-form-actions">

                                <button
                                    type="button"
                                    className="cancel-assignment-btn"
                                    onClick={closePopup}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="save-assignment-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Creating..."
                                        : "Create Assignment"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default TeacherAssignments;
