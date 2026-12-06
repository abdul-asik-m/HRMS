import { useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Users,
  Eye,
  Check,
  X,
  TreePalm,
} from "lucide-react";

import PageHeader from "../../components/PageHeader";
import StatCard from "../../components/StatCard";
import Table from "../../components/Table";
import StatusBadge from "../../components/StatusBadge";
import MainLayout from "../../components/Layout/layout";
import Filters from "../../components/Filter/Filter";
import useFetch from "../../hooks/useFetch";
import leaveServices from "../../services/leaveServices";
import useCrud from "../../hooks/useCrud";
import Modal from "../../components/Modal/Modal";
import { useDialog } from "../../components/Dialogbox/DialogContext.jsx";

export default function LeaveManagement() {
  const { alert, confirm } = useDialog();

  const { update } = useCrud(leaveServices);
  const { data = {}, reload } = useFetch(leaveServices);

  const userRole = localStorage.getItem("hr_role");

  // const isAdmin = userRole === "Admin";
  const isHR = userRole === "HR";

  const leaves = data.leaves || [];
  const stats = data.stats || {};

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedLeave, setSelectedLeave] = useState(null);

  /*
   * Check whether the current user can manage the request.
   */
  // const canManageLeave = (leave) => {
  //   // Admin can manage every request
  //   if (isAdmin) {
  //     return true;
  //   }

  //   // HR cannot manage HR department requests
  //   if (isHR && leave.isHRRequest) {
  //     return false;
  //   }

  //   // HR can manage normal employee requests
  //   if (isHR && !leave.isHRRequest) {
  //     return true;
  //   }

  //   return false;
  // };

  /*
   * Approve leave request
   */
  const handleApprove = async (leave) => {
    /*
     * HR cannot approve/reject HR department requests.
     * Admin is allowed.
     */
    if (leave.isHRRequest && isHR) {
      await alert(
        "This leave request belongs to the HR department. Only Admin can approve or reject HR leave requests.",
      );

      return;
    }

    /*
     * Confirmation dialog before approving.
     */
    const confirmed = await confirm({
      title: "Approve Leave Request",
      message: `Are you sure you want to approve ${leave.employee}'s leave request?`,
    });

    if (!confirmed) {
      return;
    }

    try {
      await update(leave.id, {
        status: "Approved",
        rejection_reason: null,
      });

      await alert({
        title: "Success",
        message: "Leave request approved successfully.",
        type: "success",
      });

      reload();
    } catch (err) {
      console.error("Failed to approve leave status:", err);

      await alert({
        title: "Error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to approve leave request.",
        type: "error",
      });
    }
  };

  /*
   * Open rejection modal
   */
  const openRejectModal = async (leave) => {
    /*
     * HR cannot reject HR department requests.
     * Admin is allowed.
     */
    if (leave.isHRRequest && isHR) {
      await alert({
        title: "Access Denied",
        message:
          "This leave request belongs to the HR department. Only Admin can approve or reject HR leave requests.",
        type: "error",
      });

      return;
    }

    setSelectedLeave(leave);
    setRejectReason("");
    setShowRejectModal(true);
  };

  /*
   * Reject leave request
   */
  const handleReject = async () => {
    if (!selectedLeave) {
      return;
    }

    if (!rejectReason.trim()) {
      await alert({
        title: "Rejection Reason Required",
        message: "Please provide a rejection reason.",
        type: "error",
      });
      return;
    }

    const confirmed = await confirm({
      title: "Reject Leave Request",
      message: `Are you sure you want to reject ${selectedLeave.employee}'s leave request?`,
    });

    if (!confirmed) {
      return;
    }

    try {
      await update(selectedLeave.id, {
        status: "Rejected",
        rejection_reason: rejectReason.trim(),
      });

      setShowRejectModal(false);
      setSelectedLeave(null);
      setRejectReason("");

      await alert({
        title: "Success",
        message: "Leave request rejected successfully.",
        type: "success",
      });

      reload();
    } catch (err) {
      console.error("Failed to reject leave:", err);

      await alert({
        title: "Error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to reject leave request.",
        type: "error",
      });
    }
  };

  const leaveData = leaves.map((item) => ({
    id: item.id,
    request_id: item.request_id,

    employee: item.employee_name || item.employees?.first_name || "-",

    department:
      item.department_name ||
      item.employees?.departments?.department_name ||
      "-",

    employeeRole: item.employee_role || item.employees?.role || "",

    isHRRequest: item.isHRRequest || false,

    type: item.leave_type,
    from: item.start_date,
    to: item.end_date,
    days: item.days,
    reason: item.reason,
    rejectionReason: item.rejection_reason,
    status: item.status,
  }));

  const statCards = [
    {
      title: "Pending Requests",
      value: stats.pendingRequests || 0,
      icon: ClipboardList,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    {
      title: "Approved",
      value: stats.approved || 0,
      icon: CheckCircle2,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Rejected",
      value: stats.rejected || 0,
      icon: XCircle,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
    {
      title: "On Leave Today",
      value: stats.onLeaveToday || 0,
      icon: Users,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  ];

  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
  });

  const columns = [
    {
      key: "employee",
      label: "Employee",
    },
    {
      key: "department",
      label: "Department",
    },
    {
      key: "type",
      label: "Type",
    },
    {
      key: "from",
      label: "From",
    },
    {
      key: "to",
      label: "To",
    },
    {
      key: "days",
      label: "Days",
    },
    {
      key: "reason",
      label: "Reason",
    },
    {
      key: "status",
      label: "Status",
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        <div className="flex items-center gap-4">
          <Eye size={18} className="cursor-pointer hover:text-blue-500" />

          {row.status === "Pending" && (
            <>
              <button
                type="button"
                onClick={() => handleApprove(row)}
                className={`${
                  row.isHRRequest && isHR
                    ? "text-gray-400"
                    : "text-green-600 hover:text-green-700"
                }`}
                title={
                  row.isHRRequest && isHR
                    ? "Only Admin can approve HR requests"
                    : "Approve"
                }
              >
                <Check size={18} />
              </button>

              <button
                type="button"
                onClick={() => openRejectModal(row)}
                className={`${
                  row.isHRRequest && isHR
                    ? "text-gray-400"
                    : "text-red-600 hover:text-red-700"
                }`}
                title={
                  row.isHRRequest && isHR
                    ? "Only Admin can reject HR requests"
                    : "Reject"
                }
              >
                <X size={18} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const filteredLeaves = leaveData.filter((leave) => {
    const search = filters.search.toLowerCase();

    const matchesSearch =
      String(leave.id).toLowerCase().includes(search) ||
      leave.employee.toLowerCase().includes(search);

    const matchesType = !filters.type || leave.type === filters.type;

    const matchesStatus = !filters.status || leave.status === filters.status;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <MainLayout title="Leave Management" icon={TreePalm}>
      <div className="space-y-6">
        <PageHeader
          title="Leave Management"
          description="Review leave requests and approve in one click."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={item.value}
              icon={item.icon}
              iconBg={item.iconBg}
              iconColor={item.iconColor}
            />
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-300">
          <Filters
            filters={filters}
            setFilters={setFilters}
            searchPlaceholder="Search employee..."
            selects={[
              {
                key: "type",
                placeholder: "All Leave Types",
                options: ["Casual Leave", "Sick Leave", "Earned Leave"],
              },
              {
                key: "status",
                placeholder: "All Statuses",
                options: ["Pending", "Approved", "Rejected"],
              },
            ]}
          />

          <Table columns={columns} data={filteredLeaves} />
        </div>
      </div>

      {/* Reject Leave Modal */}
      {showRejectModal && (
        <Modal
          onClose={() => {
            setShowRejectModal(false);
            setSelectedLeave(null);
            setRejectReason("");
          }}
        >
          <div className="w-full max-w-md p-2">
            <h2 className="text-xl font-semibold text-gray-900">
              Reject Leave Request
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Please provide a reason for rejecting this leave request.
            </p>

            {selectedLeave && (
              <div className="mt-4 bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-500">Employee</p>

                <p className="font-medium text-gray-900">
                  {selectedLeave.employee}
                </p>
              </div>
            )}

            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows={4}
              className="w-full mt-4 border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-red-400"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                type="button"
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedLeave(null);
                  setRejectReason("");
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Reject Leave
              </button>
            </div>
          </div>
        </Modal>
      )}
    </MainLayout>
  );
}
