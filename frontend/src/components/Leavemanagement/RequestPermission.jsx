import FormInput from "../AddForm/FormInput";
import CustomSelect from "../AddForm/Dropdown";
import { useState } from "react";

export default function RequestPermission({ onClose }) {
 const [formData, setFormData] = useState({
   permissionType: "",
   date: "",
   startTime: "",
   endTime: "",
   reason: "",
   attachment: "",
   halfDay: false,
 });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);

    onClose();
  };

  return (
    <div className="w-full">
      <h3 className="text-2xl font-bold mb-5">Request Permission</h3>

      <div className="grid gap-5">
        <CustomSelect
          label="Permission Type"
          options={["Late Arrival", "Early Leave", "Medical", "Personal"]}
          value={formData.permissionType}
          onChange={(value) =>
            setFormData({
              ...formData,
              permissionType: value,
            })
          }
        />

        <FormInput
          label="Date"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
        />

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
            className="h-4 w-4 cursor-pointer"
          />

          <label
            htmlFor="halfDay"
            className="text-sm font-medium text-gray-700 cursor-pointer"
          >
            Request Half Day
          </label>
        </div>

        {!formData.halfDay && (
          <div className="grid grid-cols-2 gap-6">
            <FormInput
              label="Start Time"
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
            />

            <FormInput
              label="End Time"
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
            />
          </div>
        )}

        <FormInput
          label="Reason"
          name="reason"
          placeholder="Briefly describe the reason..."
          value={formData.reason}
          onChange={handleChange}
        />

        <FormInput
          label="Attachment (optional)"
          name="attachment"
          placeholder="Upload supporting document"
          value={formData.attachment}
          onChange={handleChange}
        />
      </div>

      <div className="flex justify-end gap-3 mt-8 ">
        <button
          onClick={onClose}
          className="bg-gray-100 border border-gray-300 px-5 py-2 rounded-lg"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          className="bg-yellow-500 px-5 py-2 rounded-lg"
        >
          Submit
        </button>
      </div>
    </div>
  );
}
