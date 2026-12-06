import { useState } from "react";
import FormInput from "../AddForm/FormInput";
import holidayServices from "../../services/holidayServices";
import CustomSelect from "../AddForm/Dropdown";
import { useDialog } from "../Dialogbox/DialogContext";

export default function AddHoliday({ holiday, reload, onClose }) {

    const { alert } = useDialog();

  const [formData, setFormData] = useState({
    holidayName: holiday?.holiday || "",
    date: holiday ? new Date(holiday.date).toISOString().split("T")[0] : "",
    type: holiday?.type || "",
    description: holiday?.description || "",
  });

  const [holidays, setHolidays] = useState([]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const payload = {
      holiday_name: formData.holidayName,
      holiday_date: formData.date,
      type: formData.type,
      description: formData.description,
    };

    if (holiday) {
      await holidayServices.update(holiday.id, payload);

      await alert({
        title: "Success",
        message: "Holiday updated successfully.",
        type: "success",
      });
    } else {
      await holidayServices.create(payload);

      await alert({
        title: "Success",
        message: "Holiday added successfully.",
        type: "success",
      });
    }

    reload();
    onClose();
  } catch (error) {
    console.error(error);

    await alert({
      title: "Error",
      message: error.response?.data?.message || "Something went wrong.",
      type: "error",
    });
  }
};
  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-2 w-full max-w-2xl"
    >
      <h2 className="text-2xl font-bold mb-2">
        {holiday ? "Edit Holiday" : "Add Holiday"}
      </h2>

      <div className="space-y-6">
        <FormInput
          label="Holiday Name"
          name="holidayName"
          placeholder="Republic Day"
          value={formData.holidayName}
          onChange={handleChange}
        />

        <FormInput
          label="Date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
        />

        {/* Holiday Type */}
        <CustomSelect
          label="Type"
          placeholder="Select Type"
          options={["National", "Festival", "Religious", "Company", "Optional"]}
          value={formData.type}
          onChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              type: value,
            }))
          }
        />

        {/* Description */}
        <div>
          <label className="block mb-2 font-medium">Description</label>

          <textarea
            name="description"
            rows="4"
            placeholder="Holiday description..."
            value={formData.description}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 resize-none outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="px-6 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-500"
        >
          {holiday ? "Update Holiday" : "Save Holiday"}
        </button>
      </div>
    </form>
  );
}
