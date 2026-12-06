// server.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import supabase from "./src/config/supabase.js";

// import authRoutes from "./routes/authRoutes.js";
import authRoutes from "./src/routes/authroutes.js";
import employeeRoutes from "./src/routes/employeeRoutes.js";
import departmentRoutes from "./src/routes/departmentRoutes.js";
import attendanceRoutes from "./src/routes/attendanceRoutes.js";
import holidayRoutes from "./src/routes/holidayRoutes.js";
import announcementRoutes from "./src/routes/announcementRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";
import leaveRoutes from "./src/routes/leaveRoutes.js";
import companySettingsRoutes from "./src/routes/companySettingsRoutes.js";
import attendancePolicyRoutes from "./src/routes/attendancePolicyRoutes.js";
import leavePolicyRoutes from "./src/routes/leavePolicyRoutes.js";
import securityRoutes from "./src/routes/securityRoutes.js";
import attendanceChartRoutes from "./src/routes/attendanceChartRoutes.js";
import employeeChartRoutes from "./src/routes/employeeChartRoutes.js";

import salaryConfigurationRoutes from "./src/routes/salaryConfigurationRoutes.js";
import salaryComponentRoutes from "./src/routes/salaryComponentRoutes.js";
import salaryDeductionRoutes from "./src/routes/salaryDeductionRoutes.js";

import payrollRoutes from "./src/routes/payrollRoutes.js";
import payrollItemRoutes from "./src/routes/payrollItemRoutes.js";
import payrollRunRoutes from "./src/routes/payrollRunRoutes.js";

import salaryComponentMasterRoutes from "./src/routes/salaryComponentMasterRoutes.js";
import salaryDeductionMasterRoutes from "./src/routes/salaryDeductionMasterRoutes.js";

import employeeDashboardRoutes from "./src/routes/employeeDashboardRoutes.js";
import employeePayrollRoutes from "./src/routes/employeePayrollRoutes.js";
import employeeAnnouncementRoutes from "./src/routes/employeeAnnouncementRoutes.js";
import employeeSettingsRoutes from "./src/routes/employeeSettingsRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import employeeLeaveRoutes from "./src/routes/employeeLeaveRoutes.js";
import leaveBalanceRoutes from "./src/routes/leaveBalanceRoutes.js";

import "./src/jobs/scheduler.js";

import { apiLimiter } from "./src/middleware/apiLimiter.js";
import { notificationLimiter } from "./src/middleware/apiLimiter.js";




dotenv.config();

const app = express();


app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/holidays", holidayRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/company-settings", companySettingsRoutes);
app.use("/api/attendance-policy", attendancePolicyRoutes);
app.use("/api/leave-policy", leavePolicyRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/attendance-chart", attendanceChartRoutes);
app.use("/api/employee-chart", employeeChartRoutes);


app.use("/api/salary-configurations", salaryConfigurationRoutes);
app.use("/api/salary-components", salaryComponentRoutes);
app.use("/api/salary-deductions", salaryDeductionRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/payroll-items", payrollItemRoutes);
app.use("/api/payroll-runs", payrollRunRoutes);

app.use("/api/salary-component-master", salaryComponentMasterRoutes);
app.use("/api/salary-deduction-master", salaryDeductionMasterRoutes);

app.use("/api/employee-dashboard", employeeDashboardRoutes);
app.use("/api/employee-payroll", employeePayrollRoutes);
app.use("/api/employee-announcements", employeeAnnouncementRoutes);
app.use("/api/employee-settings", employeeSettingsRoutes);
app.use("/api/employee-leave" , employeeLeaveRoutes);
app.use("/api/leave-balance" , leaveBalanceRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/notifications", notificationLimiter);



app.get("/test-supabase", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("employees")
      .select("id, employee_code, status")
      .limit(5);

    if (error) {
      console.error("SUPABASE ERROR:", error);

      return res.status(500).json({
        connected: false,
        error: error.message,
      });
    }

    res.json({
      connected: true,
      employees: data,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      connected: false,
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

