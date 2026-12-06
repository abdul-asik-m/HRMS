// // authservices.js
// import axios from "axios";
import api from "./api";

export const LoginUser = async (employee_code, password) => {
  const response = await api.post("/auth/login", {
    employee_code,
    password,
  });

  sessionStorage.setItem("auth_token", response.data.token);

  return response.data;
};
