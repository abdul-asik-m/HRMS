// employeeLeaveServices.js
import * as crud from "./crudServices";

const RESOURCE = "employee-leave";

const leaveServices = {
  getAll: () => crud.getAll(RESOURCE),
  // getById: (id) => crud.getById(RESOURCE, id),
  create: (data) => crud.create(RESOURCE, data),
};

export default leaveServices;
