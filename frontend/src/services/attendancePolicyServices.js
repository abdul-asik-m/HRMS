import * as crud from "./crudServices";

const RESOURCE = "attendance-policy";

const attendancePolicyServices = {
  getAll: () => crud.getAll(RESOURCE),
  update: (id, data) => crud.update(RESOURCE, id, data),
};

export default attendancePolicyServices;
