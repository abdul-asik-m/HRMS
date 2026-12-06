import * as crud from "./crudServices";
import api from "./api.js";

const RESOURCE = "attendance";

const attendanceServices = {
  getAll: () => crud.getAll(RESOURCE),

  getFiltered: (params) => crud.getAll(RESOURCE, params),

  getById: (id) => crud.getById(RESOURCE, id),

  create: (data) => crud.create(RESOURCE, data),

  update: (id, data) => crud.update(RESOURCE, id, data),

  remove: (id) => crud.remove(RESOURCE, id),

  // Employee check-in
  signIn: async () => {
    const response = await api.post("/attendance/sign-in");
    return response.data;
  },

  // Employee check-out
  signOut: async () => {
    const response = await api.post("/attendance/sign-out");
    return response.data;
  },
};

export default attendanceServices;
