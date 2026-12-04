import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

import "./batchdetails.css";

const API_URL = "/office";

function BatchDetails() {

  const { batchId } = useParams();
  const navigate = useNavigate();

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentLoading, setStudentLoading] = useState(false);


  useEffect(() => {
    loadBatchDetails();
  }, [batchId]);


  const loadBatchDetails = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/batches/${batchId}/`
      );

      setBatch(response.data);

    } catch (error) {

      console.error(
        "Error loading batch details:",
        error
      );

    } finally {

      setLoading(false);

    }
  };


  // Open student details popup
  const openStudentDetails = async (studentId) => {

    try {

      setStudentLoading(true);

      const response = await axios.get(
        `${API_URL}/students/${studentId}/`
      );

      setSelectedStudent(response.data);

    } catch (error) {

      console.error(
        "Error loading student details:",
        error
      );

    } finally {

      setStudentLoading(false);

    }
  };


  // Close student popup
  const closeStudentDetails = () => {

    setSelectedStudent(null);

  };


  if (loading) {

    return (
      <div className="batch-details-page">
        <h2>Loading batch details...</h2>
      </div>
    );

  }


  if (!batch) {

    return (
      <div className="batch-details-page">

        <h2>Batch not found</h2>

        <button
          onClick={() => navigate("/office/batches")}
        >
          Back to Batches
        </button>

      </div>
    );

  }


  return (

    <div className="batch-details-page">

      {/* HEADER */}

      <div className="batch-details-header">

        <div>

          <h1>{batch.courseName}</h1>

          <p>
            Batch ID: {batch.batchId}
          </p>

        </div>


        <button
          className="back-button"
          onClick={() => navigate("/office/batches")}
        >
          ← Back
        </button>

      </div>


      {/* BATCH INFORMATION */}

      <div className="batch-information">

        <h2>Batch Information</h2>


        <div className="batch-information-grid">

          <div>
            <span>Batch ID</span>
            <strong>{batch.batchId}</strong>
          </div>


          <div>
            <span>Course</span>
            <strong>{batch.courseName}</strong>
          </div>


          <div>
            <span>Faculty</span>
            <strong>{batch.facultyName || "-"}</strong>
          </div>


          <div>
            <span>Mode</span>
            <strong>{batch.mode}</strong>
          </div>


          <div>
            <span>Time Slot</span>
            <strong>{batch.timeSlot || "-"}</strong>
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
            <span>Status</span>
            <strong>{batch.batchStatus}</strong>
          </div>

        </div>

      </div>


      {/* STUDENTS */}

      <div className="batch-students">

        <div className="students-header">

          <h2>Students</h2>

          <span>
            {batch.students ? batch.students.length : 0} Students
          </span>

        </div>


        {batch.students && batch.students.length > 0 ? (

          <div className="students-list">

            {batch.students.map((student) => (

              <div
                className="student-row"
                key={student.studentId}
              >

                <div>

                  <strong>
                    {student.studentName}
                  </strong>

                  <span>
                    {student.studentId}
                  </span>

                </div>


                <button
                  onClick={() =>
                    openStudentDetails(student.studentId)
                  }
                >
                  View
                </button>

              </div>

            ))}

          </div>

        ) : (

          <div className="no-students">

            No students have been added to this batch.

          </div>

        )}

      </div>


      {/* STUDENT DETAILS POPUP */}

      {selectedStudent && (

        <div
          className="student-popup-overlay"
          onClick={closeStudentDetails}
        >

          <div
            className="student-popup"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* POPUP HEADER */}

            <div className="student-popup-header">

              <div>

                <h2>
                  {selectedStudent.studentName}
                </h2>

                <span>
                  Student ID: {selectedStudent.studentId}
                </span>

              </div>


              <button
                className="student-popup-close"
                onClick={closeStudentDetails}
              >
                ×
              </button>

            </div>


            {/* STUDENT DETAILS */}

            <div className="student-popup-details">

              <div>
                <span>Student ID</span>
                <strong>
                  {selectedStudent.studentId}
                </strong>
              </div>


              <div>
                <span>Name</span>
                <strong>
                  {selectedStudent.studentName}
                </strong>
              </div>


              <div>
                <span>Phone</span>
                <strong>
                  {selectedStudent.phone}
                </strong>
              </div>


              <div>
                <span>Email</span>
                <strong>
                  {selectedStudent.studentEmail || "-"}
                </strong>
              </div>


              <div>
                <span>Parent Phone</span>
                <strong>
                  {selectedStudent.parentPhone || "-"}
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
                <span>Firm Name</span>
                <strong>
                  {selectedStudent.firmName || "-"}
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


              <div>
                <span>Batch ID</span>
                <strong>
                  {selectedStudent.batchId || "-"}
                </strong>
              </div>


              <div className="student-address-box">

                <span>Address</span>

                <strong>
                  {selectedStudent.address || "-"}
                </strong>

              </div>

            </div>


            {/* CLOSE BUTTON */}

            <div className="student-popup-footer">

              <button
                onClick={closeStudentDetails}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}


      {/* LOADING POPUP */}

      {studentLoading && (

        <div className="student-popup-overlay">

          <div className="student-loading-popup">

            <p>Loading student details...</p>

          </div>

        </div>

      )}

    </div>

  );

}

export default BatchDetails;
