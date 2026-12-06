import { useState, useEffect } from "react";
import useFetch from "../../hooks/useFetch";
import attendancePolicyServices from "../../services/attendancePolicyServices";
import { useDialog } from "../Dialogbox/DialogContext";

export default function AttendancePolicy() {
  const { alert } = useDialog();

  const [policy, setPolicy] = useState({
    office_start_time: "",
    office_end_time: "",
    grace_period: "",
    half_day_cutoff_time: "",
    working_hours: "",
    weekly_off_days: "",
  });

  const { data, reload } = useFetch(attendancePolicyServices);

  useEffect(() => {
    if (data) {
      setPolicy(data);
    }
  }, [data]);

  const handleSave = async () => {
    try {
      console.log(policy);

      await attendancePolicyServices.update(policy.id, policy);

      await alert({
        title: "Success",
        message: "Attendance policy updated successfully.",
        type: "success",
      });

      reload();
    } catch (error) {
      await alert({
        title: "Error",
        message: error.message,
        type: "error",
      });

      console.log(error);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-2xl font-semibold mb-6">Attendance Policy</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Office Start Time */}
        <div>
          <label className="font-medium">Office Start Time</label>

          <input
            type="time"
            value={policy.office_start_time || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                office_start_time: e.target.value,
              })
            }
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>

        {/* Office End Time */}
        <div>
          <label className="font-medium">Office End Time</label>

          <input
            type="time"
            value={policy.office_end_time || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                office_end_time: e.target.value,
              })
            }
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>

        {/* Grace Period */}
        <div>
          <label className="font-medium">Grace Period (minutes)</label>

          <input
            type="number"
            value={policy.grace_period || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                grace_period: e.target.value,
              })
            }
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>

        {/* Half-Day Cutoff Time */}
        <div>
          <label className="font-medium">Half-Day Cutoff Time</label>

          <input
            type="time"
            value={policy.half_day_cutoff_time || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                half_day_cutoff_time: e.target.value,
              })
            }
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>

        {/* Working Hours */}
        <div>
          <label className="font-medium">Working Hours per Day</label>

          <input
            type="number"
            step="0.5"
            value={policy.working_hours || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                working_hours: e.target.value,
              })
            }
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>

        {/* Weekly Off Days */}
        <div>
          <label className="font-medium">Weekly Off Days</label>

          <input
            value={policy.weekly_off_days || ""}
            onChange={(e) =>
              setPolicy({
                ...policy,
                weekly_off_days: e.target.value,
              })
            }
            placeholder="e.g. Saturday, Sunday"
            className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-400 hover:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button
          onClick={handleSave}
          className="px-6 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500"
        >
          Save Policy
        </button>
      </div>
    </div>
  );
}
