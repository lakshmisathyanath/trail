import "./sidebar.css";
import { useNavigate, useLocation } from "react-router-dom";


function StudentSidebar() {

  const navigate = useNavigate();
  const location = useLocation();


  const handleLogout = () => {

    localStorage.removeItem("user");

    navigate("/login");

  };


  return (

    <aside className="sidebar">

      {/* BRAND */}

      <div className="sidebar-brand">

        <div className="brand-name">
          Fin<span>E</span>dge
        </div>

        <div className="brand-subtitle">
          IT FINISHING SCHOOL
        </div>

      </div>


      {/* SECTION TITLE */}

      <div className="sidebar-section-title">
        MAIN MENU
      </div>


      {/* MENU */}

      <nav className="sidebar-menu">


        {/* DASHBOARD */}

        <button
          className={
            location.pathname === "/student"
              ? "active"
              : ""
          }
          onClick={() => navigate("/student")}
        >

          <span className="menu-icon">⌂</span>

          <span>Dashboard</span>

        </button>


        {/* SYLLABUS */}

        <button
          className={
            location.pathname === "/student/Course"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate("/student/Course")
          }
        >

          <span className="menu-icon">▤</span>

          <span> Course Details</span>

        </button>


        {/* PAYMENTS */}

        <button
          className={
            location.pathname === "/student/payments"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate("/student/payments")
          }
        >

          <span className="menu-icon">₹</span>

          <span>Payments</span>

        </button>


        {/* ASSIGNMENTS */}

        <button
          className={
            location.pathname.startsWith(
              "/student/assignments"
            )
              ? "active"
              : ""
          }
          onClick={() =>
            navigate("/student/assignments")
          }
        >

          <span className="menu-icon">📝</span>

          <span>Assignments</span>

        </button>


        {/* PROFILE */}

        <button
          className={
            location.pathname === "/student/profile"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate("/student/profile")
          }
        >

          <span className="menu-icon">◯</span>

          <span>Profile</span>

        </button>


      </nav>


      {/* LOGOUT */}

      <div className="sidebar-bottom">

        <button
          className="logout-button"
          onClick={handleLogout}
        >

          <span className="menu-icon">↪</span>

          <span>Logout</span>

        </button>

      </div>


    </aside>

  );

}


export default StudentSidebar;
