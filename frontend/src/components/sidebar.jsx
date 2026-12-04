
import "./sidebar.css";
import { useNavigate, useLocation } from "react-router-dom";


function Sidebar() {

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
            location.pathname === "/dashboard" ||
            location.pathname === "/"
              ? "active"
              : ""
          }
          onClick={() => navigate("/dashboard")}
        >
          <span className="menu-icon">⌂</span>
          <span>Dashboard</span>
        </button>


        {/* USER */}

        <button
          className={
            location.pathname === "/user"
              ? "active"
              : ""
          }
          onClick={() => navigate("/user")}
        >
          <span className="menu-icon">♙</span>
          <span>User</span>
        </button>


        {/* COURSE */}

        <button
          className={
            location.pathname === "/course"
              ? "active"
              : ""
          }
          onClick={() => navigate("/course")}
        >
          <span className="menu-icon">▣</span>
          <span>Course</span>
        </button>


       {/* TIME SLOTS */}

        <button
           className={
             location.pathname === "/time-slots"
             ? "active": ""
            }
           onClick={() => navigate("/time-slots")}
           >
          <span className="menu-icon">◷</span>
          <span>Time Slots</span>
        </button> 


        {/* BATCH */}

        <button
          className={
            location.pathname === "/batch"
              ? "active"
              : ""
          }
          onClick={() => navigate("/batch")}
        >
          <span className="menu-icon">▤</span>
          <span>Batch</span>
        </button>


        {/* REPORTS */}

        <button
          className={
            location.pathname === "/report"
              ? "active"
              : ""
          }
          onClick={() => navigate("/report")}
        >
          <span className="menu-icon">▥</span>
          <span>Reports</span>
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


export default Sidebar;

