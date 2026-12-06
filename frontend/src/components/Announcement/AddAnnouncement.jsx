import { useState } from "react";
import FormInput from "../AddForm/FormInput";
import announcementServices from "../../services/announcementServices";
import useFetch from "../../hooks/useFetch";
import departmentServices from "../../services/departmentServices";
import MultiSelect from "../../components/AddForm/MultiSelect";

export default function AddAnnouncement({ announcement, onClose, reload }) {
  const { data: departments = [] } = useFetch(departmentServices);

  const departmentOptions = [
    {
      label: "All Departments",
      value: "All",
    },

    ...departments.map((department) => ({
      label: department.department_name,
      value: department.id,
    })),
  ];

const isAllDepartments =
  announcement?.department?.length === departments.length;

const [formData, setFormData] = useState({
  title: announcement?.title || "",
  description: announcement?.description || "",
  department: isAllDepartments ? ["All"] : announcement?.department || [],
});

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!e.target.checkValidity()) {
    e.target.reportValidity();
    return;
  }

  if (formData.department.length === 0) {
    alert("Please select at least one department.");
    return;
  }

  const status = e.nativeEvent.submitter.value;

  let selectedDepartments = formData.department;

  // Convert "All Departments" into all department IDs
  if (selectedDepartments.includes("All")) {
    selectedDepartments = departments.map((dept) => dept.id);
  }

  const payload = {
    title: formData.title,
    description: formData.description,
    department: selectedDepartments,
    status,
  };

  try {
    if (announcement) {
      await announcementServices.update(announcement.id, payload);
    } else {
      await announcementServices.create(payload);
    }

    reload();
    onClose();
  } catch (error) {
    console.log(error);
  }
};

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-2 w-full max-w-3xl"
    >
      <h2 className="text-2xl font-bold mb-6">
        {announcement ? "Edit Announcement" : "New Announcement"}
      </h2>

      <div className="space-y-8">
        <FormInput
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
        />

        <div>
          <label className="block text-xl font-medium mb-2">Description</label>

          <textarea
            name="description"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-xl p-4
            resize-none focus:outline-none focus:ring-2
            focus:ring-yellow-400"
            required
          />
        </div>

        <MultiSelect
          label="Departments"
          options={departmentOptions}
          value={formData.department}
          onChange={(values) =>
            setFormData((prev) => ({
              ...prev,
              department: values,
            }))
          }
        />
      </div>
      <div className="flex justify-between gap-3 mt-10">
        <div>
          <button
            type="submit"
            value="Draft"
            className="px-8 py-3 border border-gray-400 rounded-xl bg-gray-100 hover:bg-gray-200"
          >
            Save Draft
          </button>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-3 border border-gray-400 rounded-xl bg-gray-100 hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            value="Published"
            className="px-8 py-3 bg-yellow-400 rounded-xl hover:bg-yellow-500"
          >
            Publish
          </button>
        </div>
      </div>
    </form>
  );
}
