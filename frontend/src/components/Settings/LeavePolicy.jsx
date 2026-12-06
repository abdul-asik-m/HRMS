import { useState, useEffect } from "react";
import useFetch from "../../hooks/useFetch";
import leavePolicyServices from "../../services/leavePolicyServices";
import FormInput from "../AddForm/FormInput";
import { useDialog } from "../Dialogbox/DialogContext";

export default function LeavePolicy() {

  const { alert } = useDialog();

    const [policy, setPolicy] = useState({
      casual_leave: "",
      sick_leave: "",
      earned_leave: "",
    });

  const { data, reload } = useFetch(leavePolicyServices);

useEffect(() => {
  if (data) {
    setPolicy((prev) => ({
      ...prev,
      ...data,
    }));
  }
}, [data]);



const handleSave = async () => {
  try {
    await leavePolicyServices.update(policy.id, policy);

    await alert({
      title: "Success",
      message: "Leave Policy Updated Successfully.",
      type: "success",
    });

    reload();
  } catch (error) {
    console.log(error);

    await alert({
      title: "Error",
      message:
        error.response?.data?.message || "Failed to update leave policy.",
      type: "error",
    });
  }
};

const handleChange = (e) => {
  setPolicy({
    ...policy,
    [e.target.name]: e.target.value,
  });
};

  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-2xl font-semibold mb-6">Leave Policy</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <FormInput
          label="Casual Leave (per year)"
          name="casual_leave"
          value={policy.casual_leave}
          onChange={handleChange}
        />

        <FormInput
          label="Sick Leave (per year)"
          name="sick_leave"
          value={policy.sick_leave}
          onChange={handleChange}
        />

        <FormInput
          label="Earned Leave (per year)"
          name="earned_leave"
          value={policy.earned_leave}
          onChange={handleChange}
        />

      </div>

      <div className="flex justify-end ">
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
