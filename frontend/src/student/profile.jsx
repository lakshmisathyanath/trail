import React, { useEffect, useState } from "react";
import axios from "axios";
import "./profile.css";

const API_BASE = "";

function StudentProfile() {

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        phone: "",
        parentPhone: "",
        address: "",
        qualification: "",
        firmName: ""
    });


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


    const loadProfile = async () => {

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
                `${API_BASE}/student/profile/`,
                {
                    params: {
                        studentId: studentId
                    }
                }
            );

            setProfile(response.data);

            setFormData({
                phone: response.data.phone || "",
                parentPhone: response.data.parentPhone || "",
                address: response.data.address || "",
                qualification:
                    response.data.qualification || "",
                firmName: response.data.firmName || ""
            });

        } catch (err) {

            console.error(err);

            if (err.response?.data?.error) {

                setError(
                    err.response.data.error
                );

            } else {

                setError(
                    "Unable to load profile."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        loadProfile();

    }, []);


    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };


    const handleUpdate = async () => {

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const studentId = getStudentId();

            if (!studentId) {

                setError(
                    "Student ID not found. Please login again."
                );

                return;
            }

            const response = await axios.put(
                `${API_BASE}/student/profile/`,
                {
                    studentId: studentId,
                    phone: formData.phone,
                    parentPhone: formData.parentPhone,
                    address: formData.address,
                    qualification: formData.qualification,
                    firmName: formData.firmName
                }
            );

            setSuccess(
                response.data.message ||
                "Profile updated successfully."
            );

            await loadProfile();

        } catch (err) {

            console.error(err);

            if (err.response?.data?.error) {

                setError(
                    err.response.data.error
                );

            } else {

                setError(
                    "Unable to update profile."
                );
            }

        } finally {

            setSaving(false);

        }
    };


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


    if (loading) {

        return (
            <div className="student-profile-page">

                <div className="student-profile-message">
                    Loading profile...
                </div>

            </div>
        );
    }


    if (!profile) {

        return (
            <div className="student-profile-page">

                <div className="student-profile-message error">
                    {error || "Profile not available."}
                </div>

            </div>
        );
    }


    return (
        <div className="student-profile-page">

            <div className="student-profile-header">

                <div>

                    <h1>
                        Profile
                    </h1>

                    <p>
                        View and manage your personal information.
                    </p>

                </div>

            </div>


            {error && (

                <div className="student-profile-alert error">
                    {error}
                </div>

            )}


            {success && (

                <div className="student-profile-alert success">
                    {success}
                </div>

            )}


            {/* PERSONAL INFORMATION */}

            <div className="student-profile-card">

                <div className="student-profile-card-header">

                    <div>

                        <h2>
                            Personal Information
                        </h2>

                        <p>
                            You can update only the editable information below.
                        </p>

                    </div>

                </div>


                <div className="student-profile-grid">


                    {/* STUDENT ID */}

                    <div className="student-profile-field">

                        <label>
                            Student ID
                        </label>

                        <input
                            type="text"
                            value={profile.studentId || ""}
                            disabled
                        />

                    </div>


                    {/* NAME */}

                    <div className="student-profile-field">

                        <label>
                            Student Name
                        </label>

                        <input
                            type="text"
                            value={profile.studentName || ""}
                            disabled
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="student-profile-field">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            value={profile.email || ""}
                            disabled
                        />

                    </div>


                    {/* PHONE */}

                    <div className="student-profile-field">

                        <label>
                            Phone
                        </label>

                        <input
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />

                    </div>


                    {/* PARENT PHONE */}

                    <div className="student-profile-field">

                        <label>
                            Parent Phone
                        </label>

                        <input
                            type="text"
                            name="parentPhone"
                            value={formData.parentPhone}
                            onChange={handleChange}
                        />

                    </div>


                    {/* QUALIFICATION */}

                    <div className="student-profile-field">

                        <label>
                            Qualification
                        </label>

                        <input
                            type="text"
                            name="qualification"
                            value={formData.qualification}
                            onChange={handleChange}
                        />

                    </div>


                    {/* CATEGORY */}

                    <div className="student-profile-field">

                        <label>
                            Category
                        </label>

                        <input
                            type="text"
                            value={profile.category || "-"}
                            disabled
                        />

                    </div>


                    {/* FIRM NAME */}

                    <div className="student-profile-field">

                        <label>
                            Firm Name
                        </label>

                        <input
                            type="text"
                            name="firmName"
                            value={formData.firmName}
                            onChange={handleChange}
                        />

                    </div>


                    {/* ADDRESS */}

                    <div className="student-profile-field full-width">

                        <label>
                            Address
                        </label>

                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows="3"
                        />

                    </div>

                </div>

            </div>


            {/* ACADEMIC INFORMATION */}

            <div className="student-profile-card">

                <div className="student-profile-card-header">

                    <div>

                        <h2>
                            Academic Information
                        </h2>

                        <p>
                            Academic and enrollment information is managed by Finedge.
                        </p>

                    </div>

                </div>


                <div className="student-profile-grid">


                    {/* COURSE */}

                    <div className="student-profile-field">

                        <label>
                            Course
                        </label>

                        <input
                            type="text"
                            value={profile.courseName || "-"}
                            disabled
                        />

                    </div>


                    {/* BATCH */}

                    <div className="student-profile-field">

                        <label>
                            Batch
                        </label>

                        <input
                            type="text"
                            value={profile.batchId || "-"}
                            disabled
                        />

                    </div>


                    {/* MODE */}

                    <div className="student-profile-field">

                        <label>
                            Mode
                        </label>

                        <input
                            type="text"
                            value={profile.mode || "-"}
                            disabled
                        />

                    </div>


                    {/* FACULTY */}

                    <div className="student-profile-field">

                        <label>
                            Faculty
                        </label>

                        <input
                            type="text"
                            value={profile.facultyName || "-"}
                            disabled
                        />

                    </div>


                    {/* JOIN DATE */}

                    <div className="student-profile-field">

                        <label>
                            Join Date
                        </label>

                        <input
                            type="text"
                            value={formatDate(profile.joinDate)}
                            disabled
                        />

                    </div>


                    {/* START DATE */}

                    <div className="student-profile-field">

                        <label>
                            Batch Start Date
                        </label>

                        <input
                            type="text"
                            value={formatDate(profile.startDate)}
                            disabled
                        />

                    </div>


                    {/* END DATE */}

                    <div className="student-profile-field">

                        <label>
                            Batch End Date
                        </label>

                        <input
                            type="text"
                            value={formatDate(profile.endDate)}
                            disabled
                        />

                    </div>


                    {/* STATUS */}

                    <div className="student-profile-field">

                        <label>
                            Batch Status
                        </label>

                        <input
                            type="text"
                            value={profile.batchStatus || "-"}
                            disabled
                        />

                    </div>

                </div>

            </div>


            {/* UPDATE BUTTON */}

            <div className="student-profile-actions">

                <button
                    className="student-profile-update-button"
                    onClick={handleUpdate}
                    disabled={saving}
                >
                    {saving
                        ? "Updating..."
                        : "Update Profile"
                    }
                </button>

            </div>

        </div>
    );
}

export default StudentProfile;
