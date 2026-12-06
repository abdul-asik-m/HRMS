import useCrud from "../../hooks/useCrud";
import departmentServices from "../../services/departmentServices";
import FormInput from "../AddForm/FormInput";
import { useState, useEffect } from "react";
import { useDialog } from "../Dialogbox/DialogContext";

export default function AddDepartment({ department, onClose, onSuccess }) {

  const { alert } = useDialog();

  const [formData, setFormData] = useState({
    departmentname: "",
    departmenthead: "",
    description: "",
  });

useEffect(() => {
  if (department) {
    setFormData({
      departmentname: department.department_name,
      departmenthead: department.department_head,
      description: department.description,
    });
  }
}, [department]);

  const { create, update } = useCrud(departmentServices);
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!e.target.checkValidity()) {
      e.target.reportValidity();
      return;
    }

    const payload = {
      department_name: formData.departmentname,
      department_head: formData.departmenthead,
      description: formData.description,
    };

    try {
      if (department) {
        await update(department.id, payload);

        await alert({
          title: "Success",
          message: "Department updated successfully.",
          type: "success",
        });
      } else {
        await create(payload);

        await alert({
          title: "Success",
          message: "Department added successfully.",
          type: "success",
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);

      await alert({
        title: "Error",
        message: err.response?.data?.message || "Operation failed.",
        type: "error",
      });
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="bg-white p-2 rounded-2xl w-full">
      <h3 className="text-2xl font-bold mb-2">
        {department ? "Edit Department" : "Add Department"}
      </h3>
      <form onSubmit={handleSubmit}>
        <div>
          <div className="grid gap-5">
            <FormInput
              label="Department Name"
              name="departmentname"
              placeholder="e.g Engineering"
              value={formData.departmentname}
              onChange={handleChange}
            />

            <FormInput
              label="Department Head"
              name="departmenthead"
              placeholder="Manager Name"
              value={formData.departmenthead}
              onChange={handleChange}
            />

            <FormInput
              label="Description"
              name="description"
              placeholder="What this department does..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-100 border border-gray-300 px-5 py-2 rounded-lg hover:bg-red-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="bg-yellow-500 px-5 py-2 rounded-lg hover:bg-yellow-400"
          >
            {department ? "Update" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
