import FormInput from "../AddForm/FormInput";
import CustomSelect from "../AddForm/Dropdown";
import { useState } from "react";
import employeeLeaveServices from "../../services/employeeLeaveServices";


export default function Applyleave({ onClose, reload }) {

  const [formData, setFormData] = useState({
    leavetype: "",
    startdate: "",
    enddate: "",
    description: "",
    halfDay: false,
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !formData.leavetype ||
    !formData.startdate ||
    (!formData.halfDay && !formData.enddate) ||
    !formData.description
  ) {
    alert("Please fill all required fields.");
    return;
  }

  const payload = {
    leave_type: formData.leavetype,
    start_date: formData.startdate,
    end_date: formData.halfDay ? formData.startdate : formData.enddate,
    is_half_day: formData.halfDay,
    reason: formData.description,
  };

  try {
    await employeeLeaveServices.create(payload);

    // Refresh leave history and stats
    await reload();

    // Close modal
    onClose();
  } catch (error) {
    console.error("Create leave error:", error);

    alert(
      error?.response?.data?.message ||
        error?.message ||
        "Failed to submit leave request.",
    );
  }
};

  return (
    <form onSubmit={handleSubmit} className="bg-white p-2 rounded-2xl w-full">
      <h3 className="text-2xl font-bold mb-2">Apply Leave</h3>

      <div className="grid gap-5">
        <CustomSelect
          label="Leave Type"
          options={["Casual Leave", "Sick Leave", "Earned Leave"]}
          value={formData.leavetype}
          onChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              leavetype: value,
            }))
          }
        />

        <div className="grid grid-cols-2 gap-6">
          <FormInput
            label="Start Date"
            type="date"
            name="startdate"
            value={formData.startdate}
            onChange={handleChange}
          />

          {!formData.halfDay && (
            <FormInput
              label="End Date"
              type="date"
              name="enddate"
              value={formData.enddate}
              onChange={handleChange}
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="halfDay"
            checked={formData.halfDay}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                halfDay: e.target.checked,
              }))
            }
          />

          <label htmlFor="halfDay">Apply for Half Day Leave</label>
        </div>

        <FormInput
          label="Reason"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Briefly describe the reason..."
        />

        <div>
          <label className="block font-medium mb-2">
            Attachment <span className="text-gray-500">(optional)</span>
          </label>

          {/* <input
            type="file"
            name="attachment"
            accept="image/*"
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-400
               hover:border-yellow-300 focus:outline-none
               focus:ring-2 focus:ring-yellow-400"
          /> */}
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-100 border border-gray-300 px-5 py-2 rounded-lg"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="bg-yellow-500 px-5 py-2 rounded-lg"
        >
          Create
        </button>
      </div>
    </form>
  );
}
