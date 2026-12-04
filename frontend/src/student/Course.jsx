import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Course.css";

function Course() {

  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      setError("Student login information not found.");
      setLoading(false);
      return;
    }

    const studentId =
      user.studentId ||
      user.student_id ||
      user.userId ||
      user.user_id;

    if (!studentId) {
      setError("Student ID not found.");
      setLoading(false);
      return;
    }

    axios
      .get(
        `/student/course/?studentId=${studentId}`
      )
      .then((response) => {

        setCourseData(response.data);
        setLoading(false);

      })
      .catch((error) => {

        console.error(error);

        setError(
          error.response?.data?.error ||
          "Unable to load course details."
        );

        setLoading(false);

      });

  }, []);


  if (loading) {
    return (
      <div className="course-page">

        <div className="course-loading">
          Loading course...
        </div>

      </div>
    );
  }


  if (error) {
    return (
      <div className="course-page">

        <div className="course-error">
          {error}
        </div>

      </div>
    );
  }


  return (

    <div className="course-page">

      {/* PAGE HEADER */}

      <div className="course-page-header">

        <div>

          <h1>Course</h1>

          <p>
            View your course, batch and syllabus details.
          </p>

        </div>

      </div>


      {/* COURSE OVERVIEW */}

      <div className="course-overview-card">

        <div className="course-overview-left">

          <div className="course-label">
            COURSE
          </div>

          <h2>
            {courseData?.courseName || "-"}
          </h2>

          <div className="course-meta">

            <span>
              Batch: {courseData?.batchId || "-"}
            </span>

            <span>
              Mode: {courseData?.mode || "-"}
            </span>

          </div>

        </div>


        <div className="course-status">

          <span
            className={
              courseData?.batchStatus === "Active"
                ? "status active"
                : "status"
            }
          >
            {courseData?.batchStatus || "-"}
          </span>

        </div>

      </div>


      {/* BATCH INFORMATION */}

      <div className="course-section">

        <h3>Batch Information</h3>

        <div className="course-info-grid">

          <div className="course-info-item">

            <span>Faculty</span>

            <strong>
              {courseData?.facultyName || "-"}
            </strong>

          </div>


          <div className="course-info-item">

            <span>Mode</span>

            <strong>
              {courseData?.mode || "-"}
            </strong>

          </div>


          <div className="course-info-item">

            <span>Start Date</span>

            <strong>
              {courseData?.startDate || "-"}
            </strong>

          </div>


          <div className="course-info-item">

            <span>End Date</span>

            <strong>
              {courseData?.endDate || "-"}
            </strong>

          </div>


          <div className="course-info-item">

            <span>Time Slot</span>

            <strong>
              {courseData?.timeSlot || "-"}
            </strong>

          </div>


          <div className="course-info-item">

            <span>Batch ID</span>

            <strong>
              {courseData?.batchId || "-"}
            </strong>

          </div>

        </div>

      </div>


      {/* SYLLABUS */}

      <div className="course-section">

        <div className="course-section-header">

          <div>

            <h3>Syllabus</h3>

            <p>
              Topics covered in your course
            </p>

          </div>

          <span className="topic-count">
            {courseData?.topics?.length || 0} Topics
          </span>

        </div>


        <div className="topics-list">

          {courseData?.topics?.length > 0 ? (

            courseData.topics.map((topic, index) => (

              <div
                className="topic-card"
                key={topic.topicId || index}
              >

                <div className="topic-number">
                  {String(index + 1).padStart(2, "0")}
                </div>


                <div className="topic-content">

                  <h4>
                    {topic.topic || "-"}
                  </h4>

                  {topic.topicModules && (
                    <p>
                      {topic.topicModules}
                    </p>
                  )}

                </div>


                <div className="topic-duration">

                  {topic.duration && (
                    <>
                      <span>Duration</span>

                      <strong>
                        {topic.duration}
                      </strong>
                    </>
                  )}

                </div>

              </div>

            ))

          ) : (

            <div className="no-topics">
              No syllabus topics available.
            </div>

          )}

        </div>

      </div>

    </div>

  );
}

export default Course;
