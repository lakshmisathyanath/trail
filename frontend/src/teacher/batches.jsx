import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./batches.css";

function Batches() {

  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {

      setError("Teacher login information not found.");
      setLoading(false);

      return;
    }

    try {

      const user = JSON.parse(storedUser);

      const teacherId =
        user.userId ||
        user.user_id;

      if (!teacherId) {

        setError("Teacher ID not found.");
        setLoading(false);

        return;
      }

      axios
        .get(
          `/teacher/batches/?teacherId=${teacherId}`
        )
        .then((response) => {

          setBatches(
            response.data.batches || []
          );

          setLoading(false);

        })
        .catch((err) => {

          console.error(
            "Error loading teacher batches:",
            err
          );

          setError(
            "Unable to load batches."
          );

          setLoading(false);

        });

    } catch (err) {

      console.error(
        "Invalid user data:",
        err
      );

      setError(
        "Invalid teacher login information."
      );

      setLoading(false);
    }

  }, []);


  // ==========================================================
  // VIEW BATCH
  // ==========================================================

  const handleView = (batchId) => {

    navigate(
      `/teacher/batches/${batchId}`
    );

  };


  // ==========================================================
  // STATUS CLASS
  // ==========================================================

  const getStatusClass = (status) => {

    if (status === "Active") {
      return "teacher-batch-status active";
    }

    if (status === "Completed") {
      return "teacher-batch-status completed";
    }

    if (status === "Cancelled") {
      return "teacher-batch-status cancelled";
    }

    return "teacher-batch-status pending";
  };


  return (

    <div className="teacher-batches-page">

      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <div className="teacher-batches-header">

        <div>

          <h1>
            My Batches
          </h1>

          <p>
            View and manage the batches assigned to you.
          </p>

        </div>

      </div>


      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (

        <div className="teacher-batches-message">

          Loading batches...

        </div>

      )}


      {/* =====================================================
          ERROR
      ===================================================== */}

      {!loading && error && (

        <div className="teacher-batches-message error">

          {error}

        </div>

      )}


      {/* =====================================================
          NO BATCHES
      ===================================================== */}

      {!loading &&
        !error &&
        batches.length === 0 && (

          <div className="teacher-batches-content">

            <div className="teacher-batches-empty">

              <div className="empty-icon">
                ▤
              </div>

              <h3>
                No Batches Assigned
              </h3>

              <p>
                There are currently no batches assigned to you.
              </p>

            </div>

          </div>

        )}


      {/* =====================================================
          BATCHES
      ===================================================== */}

      {!loading &&
        !error &&
        batches.length > 0 && (

          <div className="teacher-batches-content">

            <div className="teacher-batches-grid">

              {batches.map((batch) => (

                <div
                  className="teacher-batch-box"
                  key={batch.batchId}
                >

                  {/* =========================================
                      BATCH HEADER
                  ========================================= */}

                  <div className="teacher-batch-box-top">

                    <div>

                      <h2>
                        {batch.batchId}
                      </h2>

                      <p>
                        {batch.courseName}
                      </p>

                    </div>


                    {/* STATUS */}

                    <span
                      className={
                        getStatusClass(
                          batch.batchStatus
                        )
                      }
                    >
                      {batch.batchStatus}
                    </span>

                  </div>


                  {/* =========================================
                      BATCH DETAILS
                  ========================================= */}

                  <div className="teacher-batch-details">

                    {/* MODE */}

                    <div className="teacher-batch-detail-item">

                      <span>
                        Mode
                      </span>

                      <strong>
                        {batch.mode}
                      </strong>

                    </div>


                    {/* STUDENTS */}

                    <div className="teacher-batch-detail-item">

                      <span>
                        Students
                      </span>

                      <strong>
                        {batch.studentCount}
                      </strong>

                    </div>


                    {/* START DATE */}

                    <div className="teacher-batch-detail-item">

                      <span>
                        Start Date
                      </span>

                      <strong>
                        {batch.startDate || "-"}
                      </strong>

                    </div>


                    {/* END DATE */}

                    <div className="teacher-batch-detail-item">

                      <span>
                        End Date
                      </span>

                      <strong>
                        {batch.endDate || "-"}
                      </strong>

                    </div>


                    {/* TIME SLOT */}

                    <div className="teacher-batch-detail-item">

                      <span>
                        Time Slot
                      </span>

                      <strong>
                        {batch.timeSlot || "-"}
                      </strong>

                    </div>

                  </div>


                  {/* =========================================
                      VIEW BUTTON
                  ========================================= */}

                  <div className="teacher-batch-box-footer">

                    <button
                      className="teacher-view-button"
                      onClick={() =>
                        handleView(
                          batch.batchId
                        )
                      }
                    >
                      View
                    </button>

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

    </div>

  );
}

export default Batches;
