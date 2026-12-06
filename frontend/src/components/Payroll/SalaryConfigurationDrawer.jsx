import { X, Plus, Pencil } from "lucide-react";

import { useState, useEffect } from "react";

import useFetch from "../../hooks/useFetch";

import salaryComponentServices from "../../services/salaryCompServces";

import salaryConfigurationServices from "../../services/salaryConfigServices";

import salaryDeductionServices from "../../services/salaryDeductServices";

import salaryComponentMasterServices from "../../services/salaryComponentMasterServices";

import salaryDeductionMasterServices from "../../services/salaryDeductionMasterServices";

export default function SalaryConfigurationDrawer({ open, onClose }) {

  // const { data: components = [] } = useFetch(salaryComponentServices);

  // const { data: deductions = [] } = useFetch(salaryDeductionServices);

  const [salaryConfig, setSalaryConfig] = useState({
    min_salary: "",
    max_salary: "",
    effective_from: "",
  });

  const { data: components = [] } = useFetch(salaryComponentMasterServices);

  const { data: deductions = [] } = useFetch(salaryDeductionMasterServices);

  const [salaryComponents, setSalaryComponents] = useState([]);

  const [salaryDeductions, setSalaryDeductions] = useState([]);

  useEffect(() => {
    if (components.length > 0) {
      setSalaryComponents(
        components.map((item) => ({
          component_master_id: item.id,
          component_name: item.component_name,
          amount: "",
          is_included: false,
        })),
      );
    }
  }, [components]);

  useEffect(() => {
    if (deductions.length > 0) {
      setSalaryDeductions(
        deductions.map((item) => ({
          deduction_master_id: item.id,
          deduction_name: item.deduction_name,
          amount: "",
          is_included: false,
        })),
      );
    }
  }, [deductions]);



  const handleSaveConfiguration = async () => {
    try {
      // Salary configuration validations
      if (!salaryConfig.min_salary || Number(salaryConfig.min_salary) <= 0) {
        alert("Please enter a valid minimum salary.");
        return;
      }

      if (!salaryConfig.max_salary || Number(salaryConfig.max_salary) <= 0) {
        alert("Please enter a valid maximum salary.");
        return;
      }

      if (!salaryConfig.effective_from) {
        alert("Please select the effective date.");
        return; 
      }

      if (Number(salaryConfig.min_salary) > Number(salaryConfig.max_salary)) {
        alert("Minimum salary cannot be greater than maximum salary.");
        return;
      }

      // Component validations
      const invalidComponent = salaryComponents.find(
        (item) => item.is_included && !item.amount,
      );

      if (invalidComponent) {
        alert(`Please enter amount for ${invalidComponent.component_name}.`);
        return;
      }

      // Deduction validations
      const invalidDeduction = salaryDeductions.find(
        (item) => item.is_included && !item.amount,
      );

      if (invalidDeduction) {
        alert(`Please enter amount for ${invalidDeduction.deduction_name}.`);
        return;
      }

      // Create salary configuration
      const configuration = await salaryConfigurationServices.create({
        min_salary: salaryConfig.min_salary,
        max_salary: salaryConfig.max_salary,
        effective_from: salaryConfig.effective_from,
      });

      const configurationId = configuration.id;

      // Save selected salary components
      const selectedComponents = salaryComponents.filter(
        (item) => item.is_included,
      );

      for (const component of selectedComponents) {
        await salaryComponentServices.create({
          salary_configuration_id: configurationId,
          component_master_id: component.component_master_id,
          component_name: component.component_name,
          amount: component.amount,
          is_included: true,
        });
      }

      // Save selected deductions
      const selectedDeductions = salaryDeductions.filter(
        (item) => item.is_included,
      );

      for (const deduction of selectedDeductions) {
        await salaryDeductionServices.create({
          salary_configuration_id: configurationId,
          deduction_master_id: deduction.deduction_master_id,
          deduction_name: deduction.deduction_name,
          amount: deduction.amount,
          is_included: true,
        });
      }

      alert("Salary configuration saved.");
      onClose();
    } catch (error) {
      console.log(error);
      alert("Something went wrong.");
    }
  };

  const handleAddComponent = async () => {
    const name = prompt("Enter component name");

    if (!name) return;

    const newComponent = await salaryComponentMasterServices.create({
      component_name: name,
    });

    setSalaryComponents((prev) => [
      ...prev,
      {
        component_master_id: newComponent.id,
        component_name: newComponent.component_name,
        amount: "",
        is_included: false,
      },
    ]);
  };

  const handleAddDeduction = async () => {
    const name = prompt("Enter deduction name");

    if (!name) return;

    const newDeduction = await salaryDeductionMasterServices.create({
      deduction_name: name,
    });

    setSalaryDeductions((prev) => [
      ...prev,
      {
        deduction_master_id: newDeduction.id,
        deduction_name: newDeduction.deduction_name,
        amount: "",
        is_included: false,
      },
    ]);
  };

  const handleEditComponent = async (component) => {
    const updatedName = prompt("Edit component name", component.component_name);

    if (!updatedName || updatedName === component.component_name) return;

    await salaryComponentMasterServices.update(component.component_master_id, {
      component_name: updatedName,
    });

    setSalaryComponents((prev) =>
      prev.map((item) =>
        item.component_master_id === component.component_master_id
          ? {
              ...item,
              component_name: updatedName,
            }
          : item,
      ),
    );
  };

  const handleEditDeduction = async (deduction) => {
    const updatedName = prompt("Edit deduction name", deduction.deduction_name);

    if (!updatedName || updatedName === deduction.deduction_name) return;

    await salaryDeductionMasterServices.update(deduction.deduction_master_id, {
      deduction_name: updatedName,
    });

    setSalaryDeductions((prev) =>
      prev.map((item) =>
        item.deduction_master_id === deduction.deduction_master_id
          ? {
              ...item,
              deduction_name: updatedName,
            }
          : item,
      ),
    );
  };

  if (!open) return null;

  return (
    <>
      {/* Overlay */}

      <div onClick={onClose} className="fixed inset-0 bg-black/20 z-40" />

      {/* Drawer */}

      <div
        className="
        fixed
        top-0
        right-0
        h-screen
        w-[560px]
        bg-white
        z-50
        overflow-y-auto
        shadow-2xl
        "
      >
        {/* Header */}

        <div className="p-6 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-semibold">Configure Salary</h2>

            <p className="text-sm text-gray-500 mt-1">
              Set salary structure and applicable deductions for the employee.
            </p>
          </div>

          <button>
            <X size={18} className="text-gray-500" onClick={onClose} />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-5">
          {/* Salary */}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">
                Salary Range
                <span className="text-red-500"> *</span>
              </label>

              <div className="flex items-center gap-3 mt-2">
                {/* Minimum Salary */}
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    value={salaryConfig.min_salary}
                    onChange={(e) =>
                      setSalaryConfig({
                        ...salaryConfig,
                        min_salary: e.target.value,
                      })
                    }
                    placeholder="10000"
                    className="
          w-full
          h-11
          border
          border-gray-400
          rounded-md
          pl-8
          pr-3
          text-sm
          outline-none
        "
                  />
                </div>

                {/* TO */}
                <span className="text-gray-500 font-medium">to</span>

                {/* Maximum Salary */}
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    value={salaryConfig.max_salary}
                    onChange={(e) =>
                      setSalaryConfig({
                        ...salaryConfig,
                        max_salary: e.target.value,
                      })
                    }
                    placeholder="50000"
                    className="
          w-full
          h-11
          border
          border-gray-400
          rounded-md
          pl-8
          pr-3
          text-sm
          outline-none
        "
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-2">
                Example: ₹10,000 to ₹50,000
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">
                Effective From
                <span className="text-red-500"> *</span>
              </label>

              <div className="relative mt-2">
                <input
                  type="date"
                  value={salaryConfig.effective_from}
                  onChange={(e) =>
                    setSalaryConfig({
                      ...salaryConfig,
                      effective_from: e.target.value,
                    })
                  }
                  className="
                  w-full
                  h-11
                  border
                  border-gray-400
                  rounded-md
                  px-3
                  text-sm
                  outline-none
                  "
                />
              </div>
            </div>
          </div>

          {/* Components */}

          <div className="border border-gray-400 rounded-lg overflow-hidden">
            <div className="p-4">
              <h3 className="font-semibold">Salary Components</h3>

              <p className="text-xs text-gray-500 mt-1">
                Select components and enter amount.
              </p>
            </div>

            <div className="bg-gray-50 grid grid-cols-4 px-4 py-2 text-xs font-semibold border-y border-gray-400">
              <p>Component</p>
              <p className="text-center">Include</p>
              <p className="text-center">Amount (₹)</p>
              <p className="text-center">Action</p>
            </div>

            {salaryComponents.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-4 items-center px-4 py-3 border-b border-gray-400 text-sm"
              >
                <input
                  type="text"
                  placeholder="Component Name"
                  value={item.component_name}
                  disabled
                  className="border border-gray-400 rounded-md px-2 h-9"
                />

                <div className="flex justify-center">
                  <input
                    type="checkbox"
                    checked={item.is_included}
                    onChange={(e) => {
                      const updated = [...salaryComponents];
                      updated[index].is_included = e.target.checked;
                      setSalaryComponents(updated);
                    }}
                  />
                </div>

                <input
                  type="number"
                  placeholder="Amount"
                  value={item.amount}
                  onChange={(e) => {
                    const updated = [...salaryComponents];
                    updated[index].amount = e.target.value;
                    setSalaryComponents(updated);
                  }}
                  className="border border-gray-400 rounded-md h-9 px-3"
                />
                <div className="flex justify-center">
                  <button
                    onClick={() => handleEditComponent(item)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              </div>
            ))}

            <div className="p-3">
              <button
                onClick={handleAddComponent}
                className="
                w-full
                h-10
                border-2
                border-dashed
                border-yellow-400
                rounded-md
                font-semibold
                text-sm
                text-yellow-500
                flex
                items-center
                justify-center
                gap-2
                "
              >
                <Plus size={14} />
                Add Component
              </button>
            </div>
          </div>

          {/* Deductions */}

          <div className="border border-gray-400 rounded-lg overflow-hidden">
            <div className="p-4">
              <h3 className="font-semibold">Deductions</h3>

              <p className="text-xs text-gray-500 mt-1">
                Select deductions applicable for the employee.
              </p>
            </div>

            <div className="bg-gray-50 grid grid-cols-4 px-4 py-2 text-xs font-semibold border-y border-gray-400">
              <p>Deduction</p>
              <p className="text-center">Include</p>
              <p className="text-center">Amount (₹)</p>
              <p className="text-center">Action</p>
            </div>

            {salaryDeductions.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-4 items-center px-4 py-3 border-b border-gray-400 text-sm"
              >
                <input
                  type="text"
                  disabled
                  placeholder="Deduction Name"
                  value={item.deduction_name}
                  className="border border-gray-400 rounded-md px-2 h-9"
                />

                <div className="flex justify-center">
                  <input
                    type="checkbox"
                    checked={item.is_included}
                    onChange={(e) => {
                      const updated = [...salaryDeductions];
                      updated[index].is_included = e.target.checked;
                      setSalaryDeductions(updated);
                    }}
                  />
                </div>

                <input
                  type="number"
                  placeholder="Amount"
                  value={item.amount}
                  onChange={(e) => {
                    const updated = [...salaryDeductions];
                    updated[index].amount = e.target.value;
                    setSalaryDeductions(updated);
                  }}
                  className="border border-gray-400 rounded-md h-9 px-3"
                />

                <div className="flex justify-center">
                  <button
                    onClick={() => handleEditDeduction(item)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              </div>
            ))}

            <div className="p-3">
              <button
                onClick={handleAddDeduction}
                className="
                w-full
                h-10
                border-2
                border-dashed
                border-yellow-400
                rounded-md
                font-semibold
                text-sm
                text-yellow-500
                flex
                items-center
                justify-center
                gap-2
                "
              >
                <Plus size={14} />
                Add Deduction
              </button>
            </div>
          </div>

          {/* Summary */}

          {/* <div className="bg-gray-50 border border-gray-400 rounded-lg p-5">
            <h3 className="font-semibold mb-4">Summary</h3>

            <div className="grid grid-cols-4 ">
              <div>
                <p className="text-xs text-gray-500">Gross Salary</p>

                <p className="font-bold text-lg mt-2">₹10,000</p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total Allowances</p>

                <p className="font-bold text-green-600 text-lg mt-2">₹1,000</p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total Deductions</p>

                <p className="font-bold text-red-600 text-lg mt-2">₹200</p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Estimated Net Salary</p>

                <p className="font-bold text-lg mt-2">₹10,800</p>
              </div>
            </div>
          </div> */}

          {/* Footer */}

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="
              w-28
              h-10
              border
               border-gray-400
              rounded-md
              text-sm
              "
            >
              Cancel
            </button>

            <button
              onClick={handleSaveConfiguration}
              className="
              w-44
              h-10
              rounded-md
              bg-yellow-400
              hover:bg-yellow-500
              font-medium
              text-sm
              "
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
