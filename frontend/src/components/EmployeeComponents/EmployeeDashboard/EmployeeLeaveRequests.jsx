import { CalendarX2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import StatusBadge from "../../StatusBadge";

export default function EmployeeLeaveRequests({ leaveRequests = [] }) {
  const [search, setSearch] = useState("");

  const filteredLeaves = useMemo(() => {
    return leaveRequests.filter((item) =>
      item.leave_type.toLowerCase().includes(search.toLowerCase()),
    );
  }, [leaveRequests, search]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 h-full">
      {/* Header */}

      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-xl bg-yellow-50 flex items-center justify-center">
          <CalendarX2 size={22} className="text-yellow-600" />
        </div>

        <div>
          <h2 className="text-xl font-semibold">Recent Leave Requests</h2>

          <p className="text-sm text-gray-500">Your latest applications</p>
        </div>
      </div>

      {/* Table */}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-300 text-sm text-gray-700">
              <th className="py-4 text-left font-semibold">LEAVE TYPE</th>

              <th className="py-4 text-left font-semibold">APPLIED DATE</th>

              <th className="py-4 text-left font-semibold">DURATION</th>

              <th className="py-4 text-left font-semibold">STATUS</th>
            </tr>
          </thead>

          <tbody>
            {filteredLeaves.map((item, index) => {
              const startDate = new Date(item.start_date);
              const endDate = new Date(item.end_date);

              const duration =
                Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

              return (
                <tr key={index} className="border-t border-gray-300">
                  <td className="py-5 font-medium">{item.leave_type}</td>

                  <td>
                    {startDate.toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  <td>
                    {duration} {duration > 1 ? "days" : "day"}
                  </td>

                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {!filteredLeaves.length && (
          <p className="text-center py-6 text-gray-500">
            No leave requests found.
          </p>
        )}
      </div>
    </div>
  );
}