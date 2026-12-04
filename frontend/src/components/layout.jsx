import Header from "./header";
import Sidebar from "./sidebar";
import OfficeSidebar from "./officesidebar";
import TeacherSidebar from "./teachersidebar";
import StudentSidebar from "./studentsidebar";

import "./layout.css";


function Layout({ children, role }) {

  return (
    <div className="layout">

      {/* ADMIN SIDEBAR */}

      {role === "Admin" && (
        <Sidebar />
      )}


      {/* OFFICE SIDEBAR */}

      {role === "Office" && (
        <OfficeSidebar />
      )}


      {/* TEACHER SIDEBAR */}

      {role === "Teacher" && (
        <TeacherSidebar />
      )}


      {/* STUDENT SIDEBAR */}

      {role === "Student" && (
        <StudentSidebar />
      )}


      <div className="layout-main">

        <Header />

        <main className="layout-content">
          {children}
        </main>

      </div>

    </div>
  );
}


export default Layout;
