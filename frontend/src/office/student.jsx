import { useEffect, useState } from "react";
import axios from "axios";
import "./student.css";

const API_URL = "/office";

function StudentManagement() {

  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    batchId: "",
    studentName: "",
    address: "",
    phone: "",
    parentPhone: "",
    studentEmail: "",
    qualification: "",
    category: "",
    firmName: "",
    joinDate: "",
    paymentMode: "",
    mode: "",
  });


  // --------------------------------------------------
  // LOAD STUDENTS AND BATCHES
  // --------------------------------------------------

  useEffect(() => {
    loadStudents();
    loadBatches();
  }, []);


  // --------------------------------------------------
  // GET STUDENTS
  // --------------------------------------------------

  const loadStudents = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/students/`
      );

      setStudents(response.data);

    } catch (error) {

      console.error("Error loading students:", error);

    }
  };


  // --------------------------------------------------
  // GET ACTIVE BATCHES
  // --------------------------------------------------

  const loadBatches = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/batches/`
      );

      const activeBatches = response.data.filter(
        (batch) => batch.batchStatus === "Active"
      );

      setBatches(activeBatches);

    } catch (error) {

      console.error("Error loading batches:", error);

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
  // OPEN ADD STUDENT FORM
  // --------------------------------------------------

  const openCreateForm = () => {

    setEditingStudent(null);

    setFormData({
      batchId: "",
      studentName: "",
      address: "",
      phone: "",
      parentPhone: "",
      studentEmail: "",
      qualification: "",
      category: "",
      firmName: "",
      joinDate: "",
      paymentMode: "",
      mode: "",
    });

    setShowForm(true);

  };


  // --------------------------------------------------
  // OPEN EDIT STUDENT FORM
  // --------------------------------------------------

  const openEditForm = (student) => {

    setEditingStudent(student);

    setFormData({
      batchId: student.batchId,
      studentName: student.studentName,
      address: student.address,
      phone: student.phone,
      parentPhone: student.parentPhone,
      studentEmail: student.studentEmail,
      qualification: student.qualification,
      category: student.category,
      firmName: student.firmName,
      joinDate: student.joinDate,
      paymentMode: student.paymentMode,
      mode: student.mode,
    });

    setShowView(false);
    setShowForm(true);

  };


  // --------------------------------------------------
  // SAVE STUDENT
  // --------------------------------------------------

  const handleSubmit = async (event) => {

    event.preventDefault();

    try {

      if (editingStudent) {

        await axios.put(
          `${API_URL}/students/update/`,
          {
            studentId: editingStudent.studentId,
            ...formData,
          }
        );

      } else {

        await axios.post(
          `${API_URL}/students/create/`,
          formData
        );

      }

      setShowForm(false);
      setEditingStudent(null);

      await loadStudents();

    } catch (error) {

      console.error("Error saving student:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to save student.";

      alert(message);

    }

  };


  // --------------------------------------------------
  // DELETE STUDENT
  // --------------------------------------------------

  const deleteStudent = async (studentId) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      await axios.delete(
        `${API_URL}/students/delete/`,
        {
          data: {
            studentId: studentId,
          },
        }
      );

      setShowView(false);

      await loadStudents();

    } catch (error) {

      console.error("Error deleting student:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to delete student.";

      alert(message);

    }

  };


  // --------------------------------------------------
  // VIEW STUDENT
  // --------------------------------------------------

  const openView = (student) => {

    setSelectedStudent(student);
    setShowView(true);

  };


  // --------------------------------------------------
  // SEARCH STUDENTS
  // --------------------------------------------------

  const filteredStudents = students.filter((student) => {

    const searchText = search.toLowerCase();

    return (
      student.studentId?.toLowerCase().includes(searchText) ||
      student.studentName?.toLowerCase().includes(searchText) ||
      student.batchId?.toLowerCase().includes(searchText) ||
      student.phone?.toLowerCase().includes(searchText)
    );

  });


  return (
    <div className="student-page">


      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="student-header">

        <div>

          <h1>Student Management</h1>

          <p>
            Manage students and student details
          </p>

        </div>

        <button
          className="add-student-button"
          onClick={openCreateForm}
        >
          + Add Student
        </button>

      </div>



      {/* ==================================================
          SEARCH
      ================================================== */}

      <div className="student-search">

        <input
          type="text"
          placeholder="Search by Student ID, Name, Batch or Phone"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

      </div>



      {/* ==================================================
          STUDENT LIST
      ================================================== */}

      <div className="student-list-container">

        <div className="student-list-header">

          <h2>
            Existing Students
          </h2>

          <span>
            {filteredStudents.length} Students
          </span>

        </div>


        <div className="student-table-container">

          <table className="student-table">

            <thead>

              <tr>

                <th>Student ID</th>

                <th>Student Name</th>

                <th>Batch</th>

                <th>Phone</th>

                <th>Mode</th>

                <th>Actions</th>

              </tr>

            </thead>


            <tbody>

              {filteredStudents.length === 0 ? (

                <tr>

                  <td colSpan="6">
                    No students available
                  </td>

                </tr>

              ) : (

                filteredStudents.map((student) => (

                  <tr key={student.studentId}>

                    <td>
                      {student.studentId}
                    </td>

                    <td>
                      {student.studentName}
                    </td>

                    <td>
                      {student.batchId}
                    </td>

                    <td>
                      {student.phone}
                    </td>

                    <td>
                      {student.mode}
                    </td>

                    <td>

                      <button
                        className="view-button"
                        onClick={() =>
                          openView(student)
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

      </div>



      {/* ==================================================
          ADD / EDIT STUDENT FORM
      ================================================== */}

      {showForm && (

        <div className="student-modal-overlay">

          <div className="student-modal">

            <div className="student-modal-header">

              <h2>
                {editingStudent
                  ? "Edit Student"
                  : "Add Student"}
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

              <div className="student-form-grid">


                {/* BATCH */}

                <div className="student-form-group">

                  <label>
                    Batch
                  </label>

                  <select
                    name="batchId"
                    value={formData.batchId}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      Select Batch
                    </option>

                    {batches.map((batch) => (

                      <option
                        key={batch.batchId}
                        value={batch.batchId}
                      >
                        {batch.batchId} - {batch.courseName}
                      </option>

                    ))}

                  </select>

                </div>



                {/* STUDENT NAME */}

                <div className="student-form-group">

                  <label>
                    Student Name
                  </label>

                  <input
                    type="text"
                    name="studentName"
                    value={formData.studentName}
                    onChange={handleChange}
                    maxLength="25"
                    required
                  />

                </div>



                {/* PHONE */}

                <div className="student-form-group">

                  <label>
                    Phone
                  </label>

                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength="10"
                    required
                  />

                </div>



                {/* ADDRESS */}

                <div className="student-form-group">

                  <label>
                    Address
                  </label>

                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    maxLength="100"
                  />

                </div>



                {/* PARENT PHONE */}

                <div className="student-form-group">

                  <label>
                    Parent Phone
                  </label>

                  <input
                    type="text"
                    name="parentPhone"
                    value={formData.parentPhone}
                    onChange={handleChange}
                    maxLength="10"
                  />

                </div>



                {/* STUDENT EMAIL */}

                <div className="student-form-group">

                  <label>
                    Student Email
                  </label>

                  <input
                    type="email"
                    name="studentEmail"
                    value={formData.studentEmail}
                    onChange={handleChange}
                  />

                </div>



                {/* QUALIFICATION */}

                <div className="student-form-group">

                  <label>
                    Qualification
                  </label>

                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    maxLength="20"
                  />

                </div>



                {/* CATEGORY */}

                <div className="student-form-group">

                  <label>
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >

                    <option value="">
                      Select Category
                    </option>

                    <option value="Student">
                      Student
                    </option>

                    <option value="Employee">
                      Employee
                    </option>

                  </select>

                </div>



                {/* FIRM NAME */}

                <div className="student-form-group">

                  <label>
                    Firm / Office / College
                  </label>

                  <input
                    type="text"
                    name="firmName"
                    value={formData.firmName}
                    onChange={handleChange}
                  />

                </div>



                {/* JOIN DATE */}

                <div className="student-form-group">

                  <label>
                    Join Date
                  </label>

                  <input
                    type="date"
                    name="joinDate"
                    value={formData.joinDate}
                    onChange={handleChange}
                    required
                  />

                </div>



                {/* PAYMENT MODE */}

                <div className="student-form-group">

                  <label>
                    Payment Mode
                  </label>

                  <select
                    name="paymentMode"
                    value={formData.paymentMode}
                    onChange={handleChange}
                  >

                    <option value="">
                      Select Payment Mode
                    </option>

                    <option value="Cash">
                      Cash
                    </option>

                    <option value="UPI">
                      UPI
                    </option>

                    <option value="Bank">
                      Bank Transfer
                    </option>

                    <option value="Card">
                      Card
                    </option>

                  </select>

                </div>



                {/* MODE */}

                <div className="student-form-group">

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

                    <option value="Installment">
                      Installment
                    </option>

                    <option value="Lumpsum">
                      Lumpsum
                    </option>

                  </select>

                </div>


              </div>


              {/* FORM ACTIONS */}

              <div className="student-form-actions">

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
                  {editingStudent
                    ? "Update Student"
                    : "Add Student"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}



      {/* ==================================================
          VIEW STUDENT
      ================================================== */}

      {showView && selectedStudent && (

        <div className="student-modal-overlay">

          <div className="student-modal student-view-modal">

            <div className="student-modal-header">

              <h2>
                Student Details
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


            <div className="student-details">

              <div>

                <span>
                  Student ID
                </span>

                <strong>
                  {selectedStudent.studentId}
                </strong>

              </div>


              <div>

                <span>
                  Student Name
                </span>

                <strong>
                  {selectedStudent.studentName}
                </strong>

              </div>


              <div>

                <span>
                  Batch
                </span>

                <strong>
                  {selectedStudent.batchId}
                </strong>

              </div>


              <div>

                <span>
                  Phone
                </span>

                <strong>
                  {selectedStudent.phone}
                </strong>

              </div>


              <div>

                <span>
                  Parent Phone
                </span>

                <strong>
                  {selectedStudent.parentPhone || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Student Email
                </span>

                <strong>
                  {selectedStudent.studentEmail || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Address
                </span>

                <strong>
                  {selectedStudent.address || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Qualification
                </span>

                <strong>
                  {selectedStudent.qualification || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Category
                </span>

                <strong>
                  {selectedStudent.category || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Firm / Office / College
                </span>

                <strong>
                  {selectedStudent.firmName || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Join Date
                </span>

                <strong>
                  {selectedStudent.joinDate || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Payment Mode
                </span>

                <strong>
                  {selectedStudent.paymentMode || "-"}
                </strong>

              </div>


              <div>

                <span>
                  Mode
                </span>

                <strong>
                  {selectedStudent.mode || "-"}
                </strong>

              </div>

            </div>


            <div className="student-view-actions">

              <button
                className="edit-button"
                onClick={() =>
                  openEditForm(selectedStudent)
                }
              >
                Edit
              </button>

              <button
                className="delete-button"
                onClick={() =>
                  deleteStudent(
                    selectedStudent.studentId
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

export default StudentManagement;
