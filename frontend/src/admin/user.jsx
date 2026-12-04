import { useEffect, useState } from "react";
import axios from "axios";
import "./user.css";

const API_URL = "/admin_mod/users/";

function User() {
  const [users, setUsers] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    userId: "",
    name: "",
    phone: "",
    email: "",
    role: "Student",
    status: "Active",
  });

  // =========================
  // LOAD USERS
  // =========================
  useEffect(() => {
    getUsers();
  }, []);

  const getUsers = async () => {
    try {
      const response = await axios.get(API_URL);

      setUsers(response.data);
    } catch (error) {
      console.error("Error loading users:", error);

      alert("Unable to load users.");
    }
  };

  // =========================
  // HANDLE FORM CHANGE
  // =========================
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // =========================
  // OPEN ADD USER
  // =========================
  const openAddForm = () => {
    setEditMode(false);

    setFormData({
      userId: "",
      name: "",
      phone: "",
      email: "",
      role: "Student",
      status: "Active",
    });

    setShowForm(true);
  };

  // =========================
  // OPEN EDIT USER
  // =========================
  const handleEditUser = (user) => {
    console.log("Editing user:", user);

    setFormData({
      userId: user.userId,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    setEditMode(true);
    setShowForm(true);
  };

  // =========================
  // CREATE USER
  // =========================
  const handleCreateUser = async (event) => {
    event.preventDefault();

    try {
      const response = await axios.post(API_URL, {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        role: formData.role,
        status: formData.status,
      });

      console.log("User created:", response.data);

      await getUsers();

      resetForm();

    } catch (error) {
      console.error("Error creating user:", error);

      console.error(
        "Server response:",
        error.response?.data
      );

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to create user.";

      alert(message);
    }
  };

  // =========================
  // UPDATE USER
  // =========================
  const handleUpdateUser = async (event) => {
    event.preventDefault();

    if (!formData.userId) {
      alert("User ID is missing.");
      return;
    }

    try {
      const updateData = {
        userId: formData.userId,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        role: formData.role,
        status: formData.status,
      };

      console.log(
        "Updating user:",
        updateData
      );

      const response = await axios.put(
        API_URL,
        updateData
      );

      console.log(
        "User updated:",
        response.data
      );

      await getUsers();

      resetForm();

    } catch (error) {
      console.error(
        "Error updating user:",
        error
      );

      console.error(
        "Status:",
        error.response?.status
      );

      console.error(
        "Server response:",
        error.response?.data
      );

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to update user.";

      alert(message);
    }
  };

  // =========================
  // DELETE USER
  // =========================
  const handleDeleteUser = async (userId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(API_URL, {
        data: {
          userId: userId,
        },
      });

      await getUsers();

    } catch (error) {
      console.error(
        "Error deleting user:",
        error
      );

      console.error(
        "Server response:",
        error.response?.data
      );

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to delete user.";

      alert(message);
    }
  };

  // =========================
  // RESET FORM
  // =========================
  const resetForm = () => {
    setShowForm(false);
    setEditMode(false);

    setFormData({
      userId: "",
      name: "",
      phone: "",
      email: "",
      role: "Student",
      status: "Active",
    });
  };

  return (
    <div className="user-page">

      {/* =========================
          PAGE HEADER
      ========================= */}
      <div className="user-header">

        <div>
          <h1>User Management</h1>

          <p>
            Manage system users and their access
          </p>
        </div>

        <button
          className="add-user-button"
          onClick={openAddForm}
        >
          + Add User
        </button>

      </div>

      {/* =========================
          USER TABLE
      ========================= */}
      <div className="user-list-container">

        <div className="user-list-header">

          <h2>Users</h2>

          <span>
            {users.length} Users
          </span>

        </div>

        <table className="user-table">

          <thead>

            <tr>

              <th>User ID</th>

              <th>Name</th>

              <th>Phone</th>

              <th>Email</th>

              <th>Role</th>

              <th>Status</th>

              <th>Action</th>

            </tr>

          </thead>

          <tbody>

            {users.length === 0 ? (

              <tr>

                <td
                  colSpan="7"
                  className="no-users"
                >
                  No users available
                </td>

              </tr>

            ) : (

              users.map((user) => (

                <tr key={user.userId}>

                  <td>
                    {user.userId}
                  </td>

                  <td>
                    {user.name}
                  </td>

                  <td>
                    {user.phone}
                  </td>

                  <td>
                    {user.email}
                  </td>

                  <td>
                    {user.role}
                  </td>

                  <td>

                    <span
                      className={
                        user.status === "Active"
                          ? "user-status active"
                          : "user-status inactive"
                      }
                    >
                      {user.status}
                    </span>

                  </td>

                  <td>

                    <button
                      className="edit-user-button"
                      onClick={() =>
                        handleEditUser(user)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-user-button"
                      onClick={() =>
                        handleDeleteUser(
                          user.userId
                        )
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* =========================
          ADD / EDIT MODAL
      ========================= */}
      {showForm && (

        <div className="user-modal-overlay">

          <div className="user-modal">

            {/* MODAL HEADER */}
            <div className="user-modal-header">

              <div>

                <h2>
                  {editMode
                    ? "Edit User"
                    : "Add User"}
                </h2>

                <p>
                  {editMode
                    ? "Update user information"
                    : "Create a new system user"}
                </p>

              </div>

              <button
                className="close-button"
                onClick={resetForm}
              >
                ×
              </button>

            </div>

            {/* FORM */}
            <form
              onSubmit={
                editMode
                  ? handleUpdateUser
                  : handleCreateUser
              }
            >

              {/* =========================
                  NAME
              ========================= */}
              <div className="user-form-group">

                <label>
                  Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter name"
                  required
                />

              </div>

              {/* =========================
                  PHONE
              ========================= */}
              <div className="user-form-group">

                <label>
                  Phone
                </label>

                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />

              </div>

              {/* =========================
                  EMAIL
              ========================= */}
              <div className="user-form-group">

                <label>
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />

              </div>

              {/* =========================
                  ROLE
              ========================= */}
              <div className="user-form-group">

                <label>
                  Role
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >

                  <option value="Student">
                    Student
                  </option>

                  <option value="Teacher">
                    Teacher
                  </option>

                  <option value="Office">
                    Office
                  </option>

                  <option value="Admin">
                    Admin
                  </option>

                </select>

              </div>

              {/* =========================
                  STATUS
              ========================= */}
              <div className="user-form-group">

                <label>
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >

                  <option value="Active">
                    Active
                  </option>

                  <option value="Inactive">
                    Inactive
                  </option>

                </select>

              </div>

              {/* =========================
                  FORM BUTTONS
              ========================= */}
              <div className="user-form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-user-button"
                >
                  {editMode
                    ? "Update User"
                    : "Create User"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default User;
