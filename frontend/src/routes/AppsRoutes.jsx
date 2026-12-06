import { Routes, Route } from "react-router-dom";

import LoginPage from "../pages/Login/LoginPage";
import EmployeeLogin from "../pages/Login/EmployeeLogin";

import Dashboard from "../pages/Dashboard/DashboardPage";
import EmployeesPage from "../pages/Dashboard/Employeeslist";
import Departments from "../pages/Dashboard/Departments";
import Attendance from "../pages/Dashboard/Attendance";
import Holidays from "../pages/Dashboard/Holidays";
import LeaveManagement from "../pages/Dashboard/LeaveManagement";
import Payroll from "../pages/Dashboard/Payroll";
import Settings from "../pages/Dashboard/Settings";
import Announcements from "../pages/Dashboard/Announcements";

import EmployeeSettings from "../pages/EmployeeDashboard/EmployeeSettings";
import EmployeeDashboard from "../pages/EmployeeDashboard/EmployeeDashboard";
import EmployeeAttendance from "../pages/EmployeeDashboard/EmployeeAttendance";
import EmployeeLeave from "../pages/EmployeeDashboard/EmployeeLeave";
import EmployeeHolidays from "../pages/EmployeeDashboard/EmployeeHolidays";
import EmployeePayroll from "../pages/EmployeeDashboard/EmployeePayroll";
import EmployeeAnnouncements from "../pages/EmployeeDashboard/EmployeeAnnouncements";

import ProtectedRoute from "./Protectedroutes";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<EmployeeLogin />} />

      {/* Employee + HR routes */}
      <Route element={<ProtectedRoute allowedRoles={["Employee", "HR"]} />}>
        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />

        <Route path="/employee/attendance" element={<EmployeeAttendance />} />

        <Route path="/employee/leave" element={<EmployeeLeave />} />

        <Route path="/employee/holidays" element={<EmployeeHolidays />} />

        <Route path="/employee/payroll" element={<EmployeePayroll />} />

        <Route
          path="/employee/announcements"
          element={<EmployeeAnnouncements />}
        />

        <Route path="/employee/settings" element={<EmployeeSettings />} />
      </Route>

      {/* Admin + HR routes */}
      <Route element={<ProtectedRoute allowedRoles={["Admin", "HR"]} />}>
        <Route path="/admin/dashboard" element={<Dashboard />} />

        <Route path="/admin/employees" element={<EmployeesPage />} />

        <Route path="/admin/attendance" element={<Attendance />} />

        <Route path="/admin/departments" element={<Departments />} />

        <Route path="/admin/holidays" element={<Holidays />} />

        <Route path="/admin/payroll" element={<Payroll />} />

        <Route path="/admin/leavemanagement" element={<LeaveManagement />} />

        <Route path="/admin/announcements" element={<Announcements />} />

        {/* <Route path="/admin/reports" element={<Reports />} /> */}

        <Route path="/admin/settings" element={<Settings />} />
      </Route>

      {/* Unauthorized */}
      <Route path="/unauthorized" element={<h1>403 - Unauthorized</h1>} />
    </Routes>
  );
}
