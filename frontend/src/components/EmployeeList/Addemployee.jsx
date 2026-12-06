import { useState, useEffect } from "react";
import FormInput from "../AddForm/FormInput";
import CustomSelect from "../AddForm/Dropdown";
import useCrud from "../../hooks/useCrud";
import employeeServices from "../../services/employeeServices";
import departmentServices from "../../services/departmentServices";
import useFetch from "../../hooks/useFetch";
import { useDialog } from "../Dialogbox/DialogContext";

const initialForm = {
  employee_code: "",
  first_name: "",
  gender: "",
  date_of_birth: "",
  phone: "",
  personal_email: "",
  address: "",
  department_id: "",
  designation: "",
  reporting_manager: "",
  joining_date: "",
  employment_type: "",
  role: "",
 monthly_salary: "",
};

export default function AddEmployee({ employee, onClose, onSuccess }) {
  const { alert } = useDialog();

  const maxDOB = new Date();
  maxDOB.setFullYear(maxDOB.getFullYear() - 18);

  const maxDate = maxDOB.toISOString().split("T")[0];

  const { data: departments = [] } = useFetch(departmentServices);
  const departmentOptions = departments.map((department) => ({
    label: department.department_name,
    value: department.id,
  }));

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [formData, setFormData] = useState(initialForm);

useEffect(() => {
  const loadData = async () => {
    if (employee) {
      setFormData({
        employee_code: employee.employee_code || "",
        first_name: employee.first_name || "",
        gender: employee.gender || "",
        date_of_birth: employee.date_of_birth || "",
        phone: employee.phone || "",
        personal_email: employee.personal_email || "",
        address: employee.address || "",
        department_id: employee.department_id || "",
        designation: employee.designation || "",
        reporting_manager: employee.reporting_manager || "",
        joining_date: employee.joining_date || "",
        employment_type: employee.employment_type || "",
        role: employee.role || "",
       monthly_salary: employee.monthly_salary || "",
      });
    } else {
      const data = await employeeServices.getNextEmployeeCode();

      setFormData({
        ...initialForm,
        employee_code: data.employee_code,
      });
    }
  };

  loadData();
}, [employee]);

  const { create, update } = useCrud(employeeServices);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!e.target.checkValidity()) {
      e.target.reportValidity();
      return;
    }

    try {
      if (employee) {
        await update(employee.id, formData);

        await alert({
          title: "Success",
          message: "Employee updated successfully.",
          type: "success",
        });
      } else {
        const response = await create(formData);

        await alert({
          title: "Employee Created Successfully",
          message: `
Employee Code: ${response.employee_code}

Temporary Password: ${response.password}

Please ask the employee to change their password after first login.
`,
          type: "success",
        });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      console.log(err);

      await alert({
        title: "Error",
        message: err.response?.data?.message || "Something went wrong.",
        type: "error",
      });
    }
  };


const handleChange = (e) => {
  const { name, value } = e.target;

  if (name === "phone") {
    if (!/^\d*$/.test(value)) return;
    if (value.length > 10) return;
  }

  if (name === "monthly_salary") {
    if (!/^\d*$/.test(value)) return;
  }

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

  // return (
  //   <div className="bg-white p-2 rounded-2xl w-full">
  //     <h3 className="text-2xl font-bold mb-2">
  //       {employee ? "Edit Employee" : "Add Employee"}
  //     </h3>
  //     <h2 className="text-xl font-semibold mb-2">Personal Information</h2>

  //     <form onSubmit={handleSubmit}>
  //       <div>
  //         <div className="grid grid-cols-2 gap-5">
  //           <FormInput
  //             label="Employee Code"
  //             name="employee_code"
  //             placeholder="EMP-1001"
  //             value={formData.employee_code}
  //             disabled={true}
  //             onChange={handleChange}
  //             pattern="^EMP-[0-9]{4}$"
  //           />

  //           <FormInput
  //             label="Full Name"
  //             name="first_name"
  //             placeholder="John Doe"
  //             value={formData.first_name}
  //             onChange={handleChange}
  //             pattern="^[A-Za-z ]+$"
  //           />

  //           <CustomSelect
  //             label="Gender"
  //             name="gender"
  //             options={["Male", "Female", "Other"]}
  //             value={formData.gender}
  //             placeholder="Select"
  //             onChange={(value) => handleSelectChange("gender", value)}
  //           />

  //           <FormInput
  //             label="Date of Birth"
  //             name="date_of_birth"
  //             type="date"
  //             value={formData.date_of_birth}
  //             onChange={handleChange}
  //             max={maxDate}
  //           />

  //           <FormInput
  //             label="Phone Number"
  //             name="phone"
  //             type="tel"
  //             value={formData.phone}
  //             onChange={handleChange}
  //             pattern="^[6-9][0-9]{9}$"
  //             maxLength={10}
  //           />

  //           <FormInput
  //             label="Email"
  //             name="personal_email"
  //             type="email"
  //             value={formData.personal_email}
  //             onChange={handleChange}
  //             // pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$"
  //           />
  //         </div>

  //         <FormInput
  //           label="Address"
  //           name="address"
  //           value={formData.address}
  //           onChange={handleChange}
  //         />

  //         <h2 className="w-full text-xl font-semibold mb-2 mt-2">
  //           Employment Information
  //         </h2>

  //         <div className="grid grid-cols-2 gap-5">
  //           <CustomSelect
  //             label="Department"
  //             name="department_id"
  //             options={departmentOptions}
  //             value={formData.department_id}
  //             placeholder="Select"
  //             onChange={(value) => handleSelectChange("department_id", value)}
  //           />
  //           <FormInput
  //             label="Designation"
  //             name="designation"
  //             value={formData.designation}
  //             onChange={handleChange}
  //             pattern="^[A-Za-z ]+$"
  //           />
  //           <FormInput
  //             label="Reporting Manager"
  //             name="reporting_manager"
  //             value={formData.reporting_manager}
  //             onChange={handleChange}
  //             pattern="^[A-Za-z ]+$"
  //           />
  //           <FormInput
  //             label="Joining Date"
  //             name="joining_date"
  //             type="date"
  //             value={formData.joining_date}
  //             onChange={handleChange}
  //           />
  //         </div>

  //         <div className="grid grid-cols-2 gap-5">
  //           <CustomSelect
  //             label="Employment Type"
  //             name="employment_type"
  //             options={["Full-Time", "Part-Time", "Contract", "Intern"]}
  //             value={formData.employment_type}
  //             placeholder="Select"
  //             onChange={(value) => handleSelectChange("employment_type", value)}
  //           />
  //           <CustomSelect
  //             label="Role"
  //             name="role"
  //             options={["HR", "Admin", "Employee"]}
  //             value={formData.role}
  //             placeholder="Select"
  //             onChange={(value) => handleSelectChange("role", value)}
  //           />
  //         </div>
  //       </div>

  //       <div className="flex justify-end gap-3 -mx-6 -mb-6 mt-8 px-6 py-4 sticky bottom-0 z-10 bg-white border-t border-gray-200 rounded-b-2xl shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
  //         <button
  //           type="button"
  //           onClick={onClose}
  //           className="bg-gray-100 border border-gray-300 px-5 py-2 rounded-lg hover:bg-red-100"
  //         >
  //           Cancel
  //         </button>

  //         <button
  //           type="submit"
  //           className="bg-yellow-500 text-white px-5 py-2 rounded-lg"
  //         >
  //           {employee ? "Update" : "Save"}
  //         </button>
  //       </div>
  //     </form>
  //   </div>
  // );

return (
  <div className="bg-white rounded-2xl w-full flex flex-col max-h-[80vh]">
    {/* Scrollable content */}
    <div className="overflow-y-auto px-4 pt-4">
      <h3 className="text-2xl font-bold mb-2">
        {employee ? "Edit Employee" : "Add Employee"}
      </h3>
      <h2 className="text-xl font-semibold mb-2">Personal Information</h2>

      <form onSubmit={handleSubmit} id="employee-form">
        <div>
          <div className="grid grid-cols-2 gap-5">
            <FormInput
              label="Employee Code"
              name="employee_code"
              placeholder="EMP-1001"
              value={formData.employee_code}
              disabled={true}
              onChange={handleChange}
              pattern="^EMP-[0-9]{4}$"
            />

            <FormInput
              label="Full Name"
              name="first_name"
              placeholder="John Doe"
              value={formData.first_name}
              onChange={handleChange}
              pattern="^[A-Za-z ]+$"
            />

            <CustomSelect
              label="Gender"
              name="gender"
              options={["Male", "Female", "Other"]}
              value={formData.gender}
              placeholder="Select"
              onChange={(value) => handleSelectChange("gender", value)}
            />

            <FormInput
              label="Date of Birth"
              name="date_of_birth"
              type="date"
              value={formData.date_of_birth}
              onChange={handleChange}
              max={maxDate}
            />

            <FormInput
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              pattern="^[6-9][0-9]{9}$"
              maxLength={10}
            />

            <FormInput
              label="Email"
              name="personal_email"
              type="email"
              value={formData.personal_email}
              onChange={handleChange}
            />
          </div>

          <FormInput
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
          />

          <h2 className="w-full text-xl font-semibold mb-2 mt-2">
            Employment Information
          </h2>

          <div className="grid grid-cols-2 gap-5">
            <CustomSelect
              label="Department"
              name="department_id"
              options={departmentOptions}
              value={formData.department_id}
              placeholder="Select"
              onChange={(value) => handleSelectChange("department_id", value)}
            />
            <FormInput
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              pattern="^[A-Za-z ]+$"
            />
            <FormInput
              label="Monthly_salary"
              name="monthly_salary"
              type="number"
              value={formData.monthly_salary}
              onChange={handleChange}
              placeholder="50000"
            />
            <FormInput
              label="Reporting Manager"
              name="reporting_manager"
              value={formData.reporting_manager}
              onChange={handleChange}
              pattern="^[A-Za-z ]+$"
            />
            <FormInput
              label="Joining Date"
              name="joining_date"
              type="date"
              value={formData.joining_date}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-5 mb-4">
            <CustomSelect
              label="Employment Type"
              name="employment_type"
              options={["Full-Time", "Part-Time", "Contract", "Intern"]}
              value={formData.employment_type}
              placeholder="Select"
              onChange={(value) => handleSelectChange("employment_type", value)}
            />
            <CustomSelect
              label="Role"
              name="role"
              options={["HR", "Admin", "Employee"]}
              value={formData.role}
              placeholder="Select"
              onChange={(value) => handleSelectChange("role", value)}
            />
          </div>
        </div>
      </form>
    </div>

    {/* Fixed footer — outside the scroll area, always docked */}
    <div className="shrink-0 flex justify-end gap-3 px-4 py-3 border-t border-gray-200 bg-white rounded-b-2xl">
      <button
        type="button"
        onClick={onClose}
        className="bg-gray-100 border border-gray-300 px-5 py-2 rounded-lg hover:bg-red-400 "
      >
        Cancel
      </button>

      <button
        type="submit"
        form="employee-form"
        className="bg-yellow-500 text-white px-5 py-2 rounded-lg shadow-sm hover:bg-yellow-300 border border-yellow-400"
      >
        {employee ? "Update" : "Save"}
      </button>
    </div>
  </div>
);
}
