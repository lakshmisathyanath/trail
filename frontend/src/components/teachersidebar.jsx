import "./sidebar.css";
import { useNavigate, useLocation } from "react-router-dom";


function TeacherSidebar() {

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
            location.pathname === "/teacher"
              ? "active"
              : ""
          }
          onClick={() => navigate("/teacher")}
        >

          <span className="menu-icon">⌂</span>

          <span>Dashboard</span>

        </button>


        {/* BATCHES */}

        <button
          className={
            location.pathname === "/teacher/batches"
              ? "active"
              : ""
          }
          onClick={() => navigate("/teacher/batches")}
        >

          <span className="menu-icon">▤</span>

          <span>Batches</span>

        </button>


        {/* ASSIGNMENTS */}

        <button
          className={
            location.pathname === "/teacher/assignments"
              ? "active"
              : ""
          }
          onClick={() => navigate("/teacher/assignments")}
        >

          <span className="menu-icon">📝</span>

          <span>Assignments</span>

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


export default TeacherSidebar;
