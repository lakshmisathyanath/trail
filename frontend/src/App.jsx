import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/layout";

import Login from "./login/login";

import AdminDashboard from "./admin/admindashboard";
import User from "./admin/user";
import Course from "./admin/course";
import Batch from "./admin/batch";
import TimeSlots from "./admin/timeSlot";
import Report from "./admin/report";

import OfficeDashboard from "./office/dashboard";
import StudentManagement from "./office/student";
import BatchManagement from "./office/batch";
import BatchDetails from "./office/batchdetails";
import FeesCollection from "./office/feescollection";
import Expenses from "./office/expenses";

import TeacherDashboard from "./teacher/dashboard";
import Batches from "./teacher/batches";
import TeacherBatchDetails from "./teacher/batchedet";
import TeacherAssignments from "./teacher/assignments";
import AssignmentDetails from "./teacher/assignmentdetails";

import StudentCourse from "./student/Course";
import StudentPayments from "./student/payments";
import StudentAssignments from "./student/assignments";
import StudentAssignmentDetails from "./student/assignmentDetails";
import StudentProfile from "./student/profile";
import StudentDashboard from "./student/dashboard";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =========================
            LOGIN
        ========================= */}

        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        {/* =========================
            ADMIN
        ========================= */}

        <Route
          path="/dashboard"
          element={
            <Layout role="Admin">
              <AdminDashboard />
            </Layout>
          }
        />

        <Route
          path="/user"
          element={
            <Layout role="Admin">
              <User />
            </Layout>
          }
        />

        <Route
          path="/course"
          element={
            <Layout role="Admin">
              <Course />
            </Layout>
          }
        />

        <Route
          path="/time-slots"
          element={
            <Layout role="Admin">
              <TimeSlots />
            </Layout>
          }
        />

        <Route
          path="/batch"
          element={
            <Layout role="Admin">
              <Batch />
            </Layout>
          }
        />

        <Route
          path="/report"
          element={
            <Layout role="Admin">
              <Report />
            </Layout>
          }
        />

        {/* =========================
            TEACHER
        ========================= */}

        <Route
          path="/teacher"
          element={
            <Layout role="Teacher">
              <TeacherDashboard />
            </Layout>
          }
        />

        <Route
          path="/teacher/batches"
          element={
            <Layout role="Teacher">
              <Batches />
            </Layout>
          }
        />

        <Route
          path="/teacher/batches/:batchId"
          element={
            <Layout role="Teacher">
              <TeacherBatchDetails />
            </Layout>
          }
        />

        <Route
          path="/teacher/assignments"
          element={
            <Layout role="Teacher">
              <TeacherAssignments />
            </Layout>
          }
        />

        <Route
          path="/teacher/assignments/:assignmentId"
          element={
            <Layout role="Teacher">
              <AssignmentDetails />
            </Layout>
          }
        />

        {/* =========================
            OFFICE
        ========================= */}

        <Route
          path="/office"
          element={
            <Layout role="Office">
              <OfficeDashboard />
            </Layout>
          }
        />

        <Route
          path="/office/students"
          element={
            <Layout role="Office">
              <StudentManagement />
            </Layout>
          }
        />

        <Route
          path="/office/batches"
          element={
            <Layout role="Office">
              <BatchManagement />
            </Layout>
          }
        />

        <Route
          path="/office/batch/:batchId"
          element={
            <Layout role="Office">
              <BatchDetails />
            </Layout>
          }
        />

        <Route
          path="/office/fees"
          element={
            <Layout role="Office">
              <FeesCollection />
            </Layout>
          }
        />

        <Route
          path="/office/expenses"
          element={
            <Layout role="Office">
              <Expenses />
            </Layout>
          }
        />

        {/* =========================
            STUDENT
        ========================= */}

        <Route
          path="/student"
          element={
            <Layout role="Student">
              <StudentDashboard />
            </Layout>
          }
        />

        <Route
          path="/student/course"
          element={
            <Layout role="Student">
              <StudentCourse />
            </Layout>
          }
        />

        <Route
          path="/student/payments"
          element={
            <Layout role="Student">
              <StudentPayments />
            </Layout>
          }
        />

        <Route
          path="/student/assignments"
          element={
            <Layout role="Student">
              <StudentAssignments />
            </Layout>
          }
        />

        <Route
          path="/student/assignments/:assignmentId"
          element={
            <Layout role="Student">
              <StudentAssignmentDetails />
            </Layout>
          }
        />

        <Route
          path="/student/profile"
          element={
            <Layout role="Student">
              <StudentProfile />
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
