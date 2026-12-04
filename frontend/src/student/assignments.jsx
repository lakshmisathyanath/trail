import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "./assignments.css";


function StudentAssignments() {

  const navigate = useNavigate();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // --------------------------------------------------------
  // GET STUDENT ASSIGNMENTS
  // --------------------------------------------------------

  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem("user")
    );

    const studentId =
      user?.studentId ||
      user?.student_id ||
      user?.userId ||
      user?.user_id;


    if (!studentId) {

      setError(
        "Student information not found."
      );

      setLoading(false);

      return;
    }


    axios.get(
      `/student/assignments/?studentId=${studentId}`
    )
      .then((response) => {

        setAssignments(
          response.data.assignments || []
        );

        setLoading(false);

      })
      .catch((error) => {

        console.error(error);

        setError(
          error.response?.data?.error ||
          "Unable to load assignments."
        );

        setLoading(false);

      });

  }, []);


  // --------------------------------------------------------
  // FORMAT DATE
  // --------------------------------------------------------

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }

    const formattedDate = new Date(
      date + "T00:00:00"
    );

    return formattedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );

  };


  // --------------------------------------------------------
  // LOADING
  // --------------------------------------------------------

  if (loading) {

    return (
      <div className="student-assignments-page">

        <div className="assignments-loading">
          Loading assignments...
        </div>

      </div>
    );

  }


  // --------------------------------------------------------
  // ERROR
  // --------------------------------------------------------

  if (error) {

    return (
      <div className="student-assignments-page">

        <div className="assignments-page-header">

          <h1>Assignments</h1>

          <p>
            View your assignments, deadlines and submissions.
          </p>

        </div>

        <div className="assignments-error">
          {error}
        </div>

      </div>
    );

  }


  // --------------------------------------------------------
  // PAGE
  // --------------------------------------------------------

  return (

    <div className="student-assignments-page">

      <div className="assignments-page-header">

        <h1>Assignments</h1>

        <p>
          View your assignments, deadlines and submissions.
        </p>

      </div>


      {assignments.length === 0 ? (

        <div className="assignments-empty">

          <h3>No Assignments</h3>

          <p>
            No assignments have been assigned to your batch yet.
          </p>

        </div>

      ) : (

        <div className="assignments-grid">

          {assignments.map((assignment) => (

            <div
              className="assignment-card"
              key={assignment.assignmentId}
            >

              {/* ------------------------------------------------
                  CARD HEADER
              ------------------------------------------------ */}

              <div className="assignment-card-header">

                <div className="assignment-title">

                  <h2>
                    {assignment.assignmentName}
                  </h2>

                </div>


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


              {/* ------------------------------------------------
                  COURSE / BATCH
              ------------------------------------------------ */}

              <div className="assignment-info-grid">

                <div className="assignment-info">

                  <span>Course</span>

                  <strong>
                    {assignment.courseName}
                  </strong>

                </div>


                <div className="assignment-info">

                  <span>Batch</span>

                  <strong>
                    {assignment.batchId}
                  </strong>

                </div>

              </div>


              {/* ------------------------------------------------
                  DATES
              ------------------------------------------------ */}

              <div className="assignment-date-grid">

                <div className="assignment-info">

                  <span>Issued</span>

                  <strong>
                    {formatDate(
                      assignment.issueDate
                    )}
                  </strong>

                </div>


                <div className="assignment-info">

                  <span>Deadline</span>

                  <strong>
                    {formatDate(
                      assignment.submissionDeadline
                    )}
                  </strong>

                </div>

              </div>


              {/* ------------------------------------------------
                  CARD FOOTER
              ------------------------------------------------ */}

              <div className="assignment-card-footer">

                <div
                  className={
                    assignment.submissionStatus === "Submitted"
                      ? "submission-status submitted"
                      : "submission-status not-submitted"
                  }
                >

                  {assignment.submissionStatus}

                </div>


                <button
                  className="assignment-view-button"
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

          ))}

        </div>

      )}

    </div>

  );

}


export default StudentAssignments;
