import { useState } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Table2,
  UserCheck,
  UserX,
  Clock3,
  Percent,
} from "lucide-react";

import MainLayout from "../../components/Layout/layout";
import StatCard from "../../components/StatCard";
import Table from "../../components/Table";
import StatusBadge from "../../components/StatusBadge";

import useFetch from "../../hooks/useFetch";
import employeeAttendanceServices from "../../services/employeeAttendanceServices";

import PageHeader from "../../components/PageHeader";

import attendanceServices from "../../services/attendanceServices";

const columns = [
  {
    key: "Date",
    label: "DATE",
  },
  {
    key: "checkIn",
    label: "CHECK IN",
  },
  {
    key: "checkOut",
    label: "CHECK OUT",
  },
  {
    key: "hours",
    label: "WORKING HOURS",
  },
  {
    key: "status",
    label: "STATUS",
    render: (value) => <StatusBadge status={value} />,
  },
];
export default function EmployeeAttendance() {
  const [view, setView] = useState("calendar");

  const { data = {} } = useFetch(employeeAttendanceServices);

  console.log(data);

  const attendance = data.attendance || [];
  const stats = data.stats || {};

  const present = stats.presentDays + stats.lateDays + stats.halfDays;

  const attendanceData = attendance.map((item) => ({
    id: item.id,

    Date: new Date(item.attendance_date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),

    checkIn: item.check_in
      ? new Date(`1970-01-01T${item.check_in}`).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-",

    checkOut: item.check_out
      ? new Date(`1970-01-01T${item.check_out}`).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-",

    hours: item.working_hours || "-",

    status: item.status.replaceAll(" ", ""),
  }));
  const statCards = [
    {
      title: "Present Days",
      value: present,
      icon: UserCheck,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Absent Days",
      value: stats.absentDays || 0,
      icon: UserX,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
    {
      title: "Late Days",
      value: stats.lateDays || 0,
      icon: Clock3,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    {
      title: "Attendance %",
      value: `${stats.attendancePercentage || 0}%`,
      icon: Percent,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  ];

  return (
    <MainLayout title="Attendance" icon={CalendarCheck}>
      <div className="space-y-6">
        <PageHeader
          title="Attendance"
          actions={[
            {
              label: "Check-In",
              onClick: async () => {
                try {
                  await attendanceServices.signIn();
                } catch (error) {
                  alert(
                    error.response?.data?.message ||
                      error.message ||
                      "Check-in failed.",
                  );
                }
              },
            },
            {
              label: "Check-Out",
              onClick: async () => {
                try {
                  await attendanceServices.signOut();
                } catch (error) {
                  alert(
                    error.response?.data?.message ||
                      error.message ||
                      "Check-out failed.",
                  );
                }
              },
            },
          ]}
        />
        {/* Stat Cards */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {statCards.map((card) => (
            <StatCard
              key={card.title}
              title={card.title}
              value={card.value}
              icon={card.icon}
              iconBg={card.iconBg}
              iconColor={card.iconColor}
            />
          ))}
        </div>

        {/* Toggle Buttons */}

        {/* View Toggle */}

        <div className="inline-flex rounded-xl bg-gray-100 p-1">
          <button
            onClick={() => setView("calendar")}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg transition ${
              view === "calendar"
                ? "bg-white shadow font-medium"
                : "text-gray-500"
            }`}
          >
            <CalendarDays size={18} />
            Calendar
          </button>

          <button
            onClick={() => setView("table")}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg transition ${
              view === "table" ? "bg-white shadow font-medium" : "text-gray-500"
            }`}
          >
            <Table2 size={18} />
            Records
          </button>
        </div>

        {/* Calendar View */}

        {view === "calendar" && <AttendanceCalendar attendance={attendance} />}

        {/* Table View */}

        {view === "table" && (
          <div className="rounded-xl border border-gray-300 bg-white">
            <div className="p-5">
              <h2 className="text-xl font-semibold">Attendance Records</h2>

              <p className="text-gray-500">Daily attendance history.</p>
            </div>

            <Table columns={columns} data={attendanceData} />
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function AttendanceCalendar({ attendance }) {
  const month = new Date().getMonth();
  const year = new Date().getFullYear();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const firstDay = new Date(year, month, 1).getDay();

  const attendanceMap = {};

  attendance.forEach((item) => {
    const date = item.attendance_date.split("T")[0];
    attendanceMap[date] = item.status;
  });

  const cells = [];

  for (let i = 0; i < firstDay; i++) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  const getStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "present":
        return "bg-green-100 text-green-700";

      case "absent":
        return "bg-red-100 text-red-700";

      case "late":
        return "bg-yellow-100 text-yellow-700";

      case "leave":
        return "bg-orange-100 text-orange-700";

      default:
        return "bg-gray-100";
    }
  };

  return (
    <div className="rounded-xl border border-gray-300 bg-white p-5">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Monthly Attendance Calendar</h2>

        <p className="text-gray-500">Current month attendance summary.</p>
      </div>

      <div className="grid grid-cols-7 gap-4 mb-4">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-center font-semibold">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-4">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={index} className="h-24" />;
          }

          const dateString = `${year}-${String(month + 1).padStart(
            2,
            "0",
          )}-${String(day).padStart(2, "0")}`;

          const status = attendanceMap[dateString];

          return (
            <div
              key={index}
              className={`h-24 rounded-xl border flex items-center justify-center text-lg font-semibold ${getStatusStyles(
                status,
              )}`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-6 mt-8 text-sm">
        <Legend color="bg-green-500" title="Present" />
        <Legend color="bg-red-500" title="Absent" />
        <Legend color="bg-yellow-500" title="Late" />
        <Legend color="bg-orange-500" title="Leave" />
      </div>
    </div>
  );
}

function Legend({ color, title }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-4 w-4 rounded-full ${color}`} />
      <span>{title}</span>
    </div>
  );
}
