import * as crud from "./crudServices";

const RESOURCE = "payroll";

const payrollServices = {
  getAll: () => crud.getAll(RESOURCE),
  getByMonth: (month) =>
    crud.getAll(RESOURCE, {
      month,
    }),
  getById: (id) => crud.getById(RESOURCE, id),
  create: (data) => crud.create(RESOURCE, data),
  update: (id, data) => crud.update(RESOURCE, id, data),
  remove: (id) => crud.remove(RESOURCE, id),
};

export default payrollServices;
