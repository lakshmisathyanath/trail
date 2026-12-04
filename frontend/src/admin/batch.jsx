import { useEffect, useState } from "react";
import axios from "axios";
import "./batch.css";

const API_URL = "/admin_mod";

function Batch() {

  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);

  const [editingBatch, setEditingBatch] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);

  const [formData, setFormData] = useState({
    courseId: "",
    mode: "",
    timeSlotId: "",
    startDate: "",
    endDate: "",
    facultyId: "",
    batchStatus: "Active",
  });


  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  useEffect(() => {
    loadBatches();
    loadCourses();
    loadTeachers();
    loadTimeSlots();
  }, []);


  // --------------------------------------------------
  // GET BATCHES
  // --------------------------------------------------

  const loadBatches = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/batches/`
      );

      setBatches(response.data);

    } catch (error) {

      console.error("Error loading batches:", error);

    }
  };


  // --------------------------------------------------
  // GET COURSES
  // --------------------------------------------------

  const loadCourses = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/courses/`
      );

      setCourses(response.data);

    } catch (error) {

      console.error("Error loading courses:", error);

    }
  };


  // --------------------------------------------------
  // GET TEACHERS
  // --------------------------------------------------

  const loadTeachers = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/users/`
      );

      const teacherList = response.data.filter(
        (user) => user.role === "Teacher"
      );

      setTeachers(teacherList);

    } catch (error) {

      console.error("Error loading teachers:", error);

    }
  };


  // --------------------------------------------------
  // GET TIME SLOTS
  // --------------------------------------------------

  const loadTimeSlots = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/time-slots/`
      );

      setTimeSlots(response.data);

    } catch (error) {

      console.error("Error loading time slots:", error);

    }
  };


  // --------------------------------------------------
  // HANDLE FORM INPUT
  // --------------------------------------------------

  const handleChange = (event) => {

    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };


  // --------------------------------------------------
  // OPEN CREATE FORM
  // --------------------------------------------------

  const openCreateForm = () => {

    setEditingBatch(null);

    setFormData({
      courseId: "",
      mode: "",
      timeSlotId: "",
      startDate: "",
      endDate: "",
      facultyId: "",
      batchStatus: "Active",
    });

    setShowForm(true);
  };


  // --------------------------------------------------
  // OPEN EDIT FORM
  // --------------------------------------------------

  const openEditForm = (batch) => {

    setEditingBatch(batch);

    setFormData({
      courseId: batch.courseId,
      mode: batch.mode,
      timeSlotId: batch.timeSlotId || "",
      startDate: batch.startDate,
      endDate: batch.endDate || "",
      facultyId: batch.facultyId,
      batchStatus: batch.batchStatus,
    });

    setShowView(false);
    setShowForm(true);

  };


  // --------------------------------------------------
  // SAVE BATCH
  // --------------------------------------------------

  const handleSubmit = async (event) => {

    event.preventDefault();

    try {

      if (editingBatch) {

        await axios.put(
          `${API_URL}/batches/update/`,
          {
            batchId: editingBatch.batchId,
            ...formData,
          }
        );

      } else {

        await axios.post(
          `${API_URL}/batches/create/`,
          formData
        );

      }

      setShowForm(false);
      setEditingBatch(null);

      await loadBatches();
      await loadTimeSlots();

    } catch (error) {

      console.error("Error saving batch:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to save batch.";

      alert(message);

    }
  };


  // --------------------------------------------------
  // DELETE BATCH
  // --------------------------------------------------

  const deleteBatch = async (batchId) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this batch?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      await axios.delete(
        `${API_URL}/batches/delete/`,
        {
          data: {
            batchId: batchId,
          },
        }
      );

      setShowView(false);

      await loadBatches();
      await loadTimeSlots();

    } catch (error) {

      console.error("Error deleting batch:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to delete batch.";

      alert(message);

    }
  };


  // --------------------------------------------------
  // VIEW BATCH
  // --------------------------------------------------

  const openView = (batch) => {

    setSelectedBatch(batch);
    setShowView(true);

  };


  return (
    <div className="batch-page">


      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="batch-header">

        <div>

          <h1>Batch</h1>

          <p>
            Manage training batches
          </p>

        </div>


        <button
          className="add-batch-button"
          onClick={openCreateForm}
        >
          + Create Batch
        </button>

      </div>



      {/* ==================================================
          BATCH LIST
      ================================================== */}

      <div className="batch-list-container">

        <div className="batch-list-header">

          <h2>
            Existing Batches
          </h2>

          <span>
            {batches.length} Batches
          </span>

        </div>


        <table className="batch-table">

          <thead>

            <tr>

              <th>Batch ID</th>

              <th>Course</th>

              <th>Mode</th>

              <th>Time Slot</th>

              <th>Start Date</th>

              <th>End Date</th>

              <th>Faculty</th>

              <th>Status</th>

              <th>Action</th>

            </tr>

          </thead>


          <tbody>

            {batches.length === 0 ? (

              <tr>

                <td colSpan="9">
                  No batches available
                </td>

              </tr>

            ) : (

              batches.map((batch) => (

                <tr key={batch.batchId}>

                  <td>
                    {batch.batchId}
                  </td>


                  <td>
                    {batch.courseName}
                  </td>


                  <td>
                    {batch.mode}
                  </td>


                  <td>
                    {batch.timeSlot || "-"}
                  </td>


                  <td>
                    {batch.startDate}
                  </td>


                  <td>
                    {batch.endDate || "-"}
                  </td>


                  <td>
                    {batch.facultyName}
                  </td>


                  <td>
                    {batch.batchStatus}
                  </td>


                  <td>

                    <button
                      className="view-button"
                      onClick={() =>
                        openView(batch)
                      }
                    >
                      View
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>



      {/* ==================================================
          CREATE / EDIT FORM
      ================================================== */}

      {showForm && (

        <div className="batch-modal-overlay">

          <div className="batch-modal">


            <div className="batch-modal-header">

              <h2>

                {editingBatch
                  ? "Edit Batch"
                  : "Create Batch"}

              </h2>


              <button
                className="close-button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>

            </div>



            <form onSubmit={handleSubmit}>


              <div className="batch-form-grid">


                {/* COURSE */}

                <div className="batch-form-group">

                  <label>
                    Course
                  </label>


                  <select
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select Course
                    </option>


                    {courses.map((course) => (

                      <option
                        key={course.courseId}
                        value={course.courseId}
                      >
                        {course.courseName}
                      </option>

                    ))}

                  </select>

                </div>



                {/* MODE */}

                <div className="batch-form-group">

                  <label>
                    Mode
                  </label>


                  <select
                    name="mode"
                    value={formData.mode}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select Mode
                    </option>


                    <option value="Online">
                      Online
                    </option>


                    <option value="Offline">
                      Offline
                    </option>

                  </select>

                </div>



                {/* TIME SLOT */}

                <div className="batch-form-group">

                  <label>
                    Time Slot
                  </label>


                  <select
                    name="timeSlotId"
                    value={formData.timeSlotId}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select Time Slot
                    </option>


                    {timeSlots.map((slot) => (

                      <option
                        key={slot.slotId}
                        value={slot.slotId}
                        disabled={
                          slot.isFull &&
                          slot.slotId !== formData.timeSlotId
                        }
                      >

                        {slot.timeSlot}
                        {" — "}
                        {slot.occupied}/{slot.available}
                        {slot.isFull
                          ? " (Full)"
                          : " (Available)"}

                      </option>

                    ))}

                  </select>

                </div>



                {/* START DATE */}

                <div className="batch-form-group">

                  <label>
                    Start Date
                  </label>


                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />

                </div>



                {/* END DATE */}

                <div className="batch-form-group">

                  <label>
                    Expected End Date
                  </label>


                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />

                </div>



                {/* FACULTY */}

                <div className="batch-form-group">

                  <label>
                    Faculty
                  </label>


                  <select
                    name="facultyId"
                    value={formData.facultyId}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select Faculty
                    </option>


                    {teachers.map((teacher) => (

                      <option
                        key={teacher.userId}
                        value={teacher.userId}
                      >
                        {teacher.name}
                      </option>

                    ))}

                  </select>

                </div>



                {/* STATUS */}

                <div className="batch-form-group">

                  <label>
                    Batch Status
                  </label>


                  <select
                    name="batchStatus"
                    value={formData.batchStatus}
                    onChange={handleChange}
                    required
                  >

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

                </div>


              </div>



              {/* FORM ACTIONS */}

              <div className="batch-form-actions">


                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="save-button"
                >

                  {editingBatch
                    ? "Update Batch"
                    : "Create Batch"}

                </button>


              </div>


            </form>

          </div>

        </div>

      )}



      {/* ==================================================
          VIEW BATCH
      ================================================== */}

      {showView && selectedBatch && (

        <div className="batch-modal-overlay">

          <div className="batch-modal batch-view-modal">


            <div className="batch-modal-header">

              <h2>
                Batch Details
              </h2>


              <button
                className="close-button"
                onClick={() =>
                  setShowView(false)
                }
              >
                ×
              </button>

            </div>



            <div className="batch-details">


              <div>

                <span>
                  Batch ID
                </span>

                <strong>
                  {selectedBatch.batchId}
                </strong>

              </div>



              <div>

                <span>
                  Course
                </span>

                <strong>
                  {selectedBatch.courseName}
                </strong>

              </div>



              <div>

                <span>
                  Mode
                </span>

                <strong>
                  {selectedBatch.mode}
                </strong>

              </div>



              <div>

                <span>
                  Time Slot
                </span>

                <strong>
                  {selectedBatch.timeSlot || "-"}
                </strong>

              </div>



              <div>

                <span>
                  Start Date
                </span>

                <strong>
                  {selectedBatch.startDate}
                </strong>

              </div>



              <div>

                <span>
                  Expected End Date
                </span>

                <strong>
                  {selectedBatch.endDate || "-"}
                </strong>

              </div>



              <div>

                <span>
                  Faculty
                </span>

                <strong>
                  {selectedBatch.facultyName}
                </strong>

              </div>



              <div>

                <span>
                  Enrolled Students
                </span>

                <strong>
                  {selectedBatch.studentCount || 0}
                </strong>

              </div>



              <div>

                <span>
                  Batch Status
                </span>

                <strong>
                  {selectedBatch.batchStatus}
                </strong>

              </div>


            </div>



            <div className="batch-view-actions">


              <button
                className="edit-button"
                onClick={() =>
                  openEditForm(selectedBatch)
                }
              >
                Edit
              </button>


              <button
                className="delete-button"
                onClick={() =>
                  deleteBatch(
                    selectedBatch.batchId
                  )
                }
              >
                Delete
              </button>


            </div>


          </div>

        </div>

      )}

    </div>
  );
}

export default Batch;
