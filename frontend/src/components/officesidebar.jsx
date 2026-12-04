import "./sidebar.css";
import { useNavigate, useLocation } from "react-router-dom";


function OfficeSidebar() {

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
            location.pathname === "/office"
              ? "active"
              : ""
          }
          onClick={() => navigate("/office")}
        >

          <span className="menu-icon">⌂</span>

          <span>Dashboard</span>

        </button>


        {/* STUDENT MANAGEMENT */}

        <button
          className={
            location.pathname === "/office/students"
              ? "active"
              : ""
          }
          onClick={() => navigate("/office/students")}
        >

          <span className="menu-icon">♙</span>

          <span>Student Management</span>

        </button>


        {/* BATCH ALLOTMENT */}

        <button
          className={
            location.pathname === "/office/batches"
              ? "active"
              : ""
          }
          onClick={() => navigate("/office/batches")}
        >

          <span className="menu-icon">▤</span>

          <span>Batch Allotment</span>

        </button>


        {/* FEES COLLECTION */}

        <button
          className={
            location.pathname === "/office/fees"
              ? "active"
              : ""
          }
          onClick={() => navigate("/office/fees")}
        >

          <span className="menu-icon">₹</span>

          <span>Fees Collection</span>

        </button>


        {/* EXPENSES */}

        <button
          className={
            location.pathname === "/office/expenses"
              ? "active"
              : ""
          }
          onClick={() => navigate("/office/expenses")}
        >

          <span className="menu-icon">▥</span>

          <span>Expenses</span>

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


export default OfficeSidebar;
