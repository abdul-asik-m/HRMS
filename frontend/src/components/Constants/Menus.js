import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CalendarDays,
  Wallet,
  PartyPopper,
  Megaphone,
  FileText,
  Settings,
} from "lucide-react";

export const adminMenus = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Employees", path: "/admin/employees", icon: Users },
  { name: "Departments", path: "/admin/departments", icon: Building2 },
  { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
  {
    name: "Leave Management",
    path: "/admin/leavemanagement",
    icon: CalendarDays,
  },
  { name: "Payroll", path: "/admin/payroll", icon: Wallet },
  { name: "Holidays", path: "/admin/holidays", icon: PartyPopper },
  { name: "Announcements", path: "/admin/announcements", icon: Megaphone },
  // { name: "Reports", path: "/admin/reports", icon: FileText },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export const employeeMenus = [
  { name: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
  { name: "Attendance", path: "/employee/attendance", icon: CalendarCheck },
  { name: "Leave", path: "/employee/leave", icon: CalendarDays },
  { name: "Payroll", path: "/employee/payroll", icon: Wallet },
  { name: "Holidays", path: "/employee/holidays", icon: PartyPopper },
  { name: "Announcements", path: "/employee/announcements", icon: Megaphone },
  { name: "Settings", path: "/employee/settings", icon: Settings },
];
