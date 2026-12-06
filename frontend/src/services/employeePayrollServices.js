import * as crud from "./crudServices";

const RESOURCE = "employee-payroll";

const employeePayrollServices = {
  getAll: () => crud.getAll(RESOURCE),
};

export default employeePayrollServices;
