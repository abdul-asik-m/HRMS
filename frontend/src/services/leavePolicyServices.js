// services/leavePolicyServices.js

import * as crud from "./crudServices";

const RESOURCE = "leave-policy";

const leavePolicyServices = {
  getAll: () => crud.getAll(RESOURCE),
  update: (id, data) => crud.update(RESOURCE, id, data),
};

export default leavePolicyServices;
