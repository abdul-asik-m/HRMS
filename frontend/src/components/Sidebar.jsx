import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { adminMenus ,employeeMenus } from "./Constants/Menus.js";
import attendanceServices from "../services/attendanceServices";

import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";


export default function Sidebar({ sidebarOpen, setSidebarOpen }) {

  const navigate = useNavigate();
  const location = useLocation();

  const isEmployee = location.pathname.startsWith("/employee");

  const [loggingOut, setLoggingOut] = useState(false);
  

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      if (isEmployee) {
        const response = await attendanceServices.signOut();
        console.log("Checkout successful:", response);
      }
      sessionStorage.removeItem("auth_token");
      localStorage.removeItem("token");

      navigate(isEmployee ? "/login" : "/", {
        replace: true,
      });
    } catch (error) {
      console.error("Checkout/Logout error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to sign out. Please try again.",
      );

      setLoggingOut(false);
    }
  };

  const menus = isEmployee ? employeeMenus : adminMenus;

  return (
    <div
      className={`${
        sidebarOpen ? "w-72" : "w-20"
      } bg-white border-r border-gray-300 flex flex-col transition-all duration-300`}
    >
      <div
        className={`h-18 border-b border-gray-300 ${
          sidebarOpen ? "px-4 py-2" : "py-4 flex justify-center"
        } border-b border-gray-300`}
      >
        <div className="flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-yellow-500 rounded-xl flex items-center justify-center font-bold text-white">
                P
              </div>

              <div>
                <h2 className="font-bold text-xl">Pulse HR</h2>

                <p className="text-sm text-gray-500">
                  {isEmployee ? "Employee Portal" : "HRMS Suite"}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-600"
          >
            {sidebarOpen ? (
              <PanelLeftClose
                size={20}
                style={{ transform: "translateX(-2px)" }}
              />
            ) : (
              <PanelLeftOpen size={20} />
            )}
          </button>
        </div>
      </div>
      <div className="p-4 flex-1">
        {sidebarOpen && <p className="text-gray-500 text-sm mb-4">Workspace</p>}
        <div className="space-y-1">
          {menus.map((item, i) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={i}
                to={item.path}
                className={({ isActive }) =>
                  `group relative flex items-center ${
                    sidebarOpen ? "gap-3 px-4 justify-start" : "justify-center"
                  } py-3 rounded-xl transition ${
                    isActive
                      ? "bg-yellow-400 text-black"
                      : "text-gray-700 hover:bg-gray-200"
                  }`
                }
              >
                <Icon size={20} />

                {sidebarOpen && <span>{item.name}</span>}

                {!sidebarOpen && (
                  <span
                    className="
              absolute left-16
              invisible opacity-0
              group-hover:visible
              group-hover:opacity-100
              transition-all duration-200
              whitespace-nowrap
              bg-gray-900 text-white
              text-sm px-3 py-1.5
              rounded-lg shadow-lg
              z-50
            "
                  >
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      <div className="p-3 border-t border-gray-300">
        <button
          onClick={handleLogout}
          className={`flex items-center ${
            sidebarOpen ? "gap-3 px-3" : "justify-center"
          } py-2 rounded-lg hover:bg-gray-100 w-full`}
        >
          <LogOut size={18} />
          {sidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
