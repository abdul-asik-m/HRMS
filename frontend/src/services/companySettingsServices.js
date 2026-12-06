// services/companySettingsServices.js

import * as crud from "../services/crudServices.js";

const RESOURCE = "company-settings";

const companySettingsServices = {
  getAll: () => crud.getAll(RESOURCE),
//   getById: (id) => crud.getById(RESOURCE, id),
  update: (id, data) => crud.update(RESOURCE, id, data),
};

export default companySettingsServices;
