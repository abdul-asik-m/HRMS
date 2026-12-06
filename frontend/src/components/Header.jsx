import { useNavigate, useLocation } from "react-router-dom";
import { adminMenus, employeeMenus } from "./Constants/Menus.js";
import useFetch from "../hooks/useFetch.js";
import dashboardServices from "../services/dashboardServices.js";
import employeeDashboardServices from "../services/employeeDashboardServices.js";
import attendanceServices from "../services/attendanceServices.js";

import {
  Bell,
  Search,
  ChevronDown,
  Settings,
  LogOut,
} from "lucide-react";

import { useState, useRef, useEffect } from "react";

import notificationServices from "../services/notificationServices";

export default function Header({ search, setSearch }) {
  const navigate = useNavigate();
  const location = useLocation();

  // IMPORTANT
  // Detect which portal the user is currently using
  const isEmployee = location.pathname.startsWith("/employee");

  // Dashboard service based on role
  const services = isEmployee
    ? employeeDashboardServices
    : dashboardServices;

  const { data } = useFetch(services);

  // Menu based on role
  const menus = isEmployee ? employeeMenus : adminMenus;

  const filteredMenus = menus.filter((menu) =>
    menu.name.toLowerCase().includes(search.toLowerCase())
  );

  // Notifications
  const {
    data: notifications,
    reload: reloadNotifications,
  } = useFetch(notificationServices);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  // =========================
  // LOGOUT
  // =========================
   const handleLogout = async () => {
     if (loggingOut) return;

     setLoggingOut(true);

     try {
       if (isEmployee) {
         try {
           await attendanceServices.signOut();
           console.log("Checkout successful");
         } catch (error) {
           console.error("Attendance checkout failed:", error);
         }
       }
     } finally {
       sessionStorage.removeItem("auth_token");
       localStorage.removeItem("token");

       navigate(isEmployee ? "/login" : "/", {
         replace: true,
       });
     }
   };
  // =========================
  // NOTIFICATION POLLING
  // =========================
  useEffect(() => {
    const interval = setInterval(() => {
      reloadNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [reloadNotifications]);

  // =========================
  // NOTIFICATION READ
  // =========================
  const handleNotificationRead = async (id) => {
    await notificationServices.markAsRead(id);
    reloadNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationServices.markAllAsRead();
    reloadNotifications();
  };

  // =========================
  // CLICK OUTSIDE
  // =========================
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="h-18 bg-white border-b border-gray-300 px-8 py-3">
      <div className="h-full flex items-center justify-between w-full">
        {/* ================= SEARCH ================= */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="pl-11 pr-4 h-11 w-96 bg-gray-100 border border-gray-400 rounded-xl"
          />

          {search && (
            <div className="absolute mt-2 w-full bg-white border border-gray-400 rounded-xl shadow-lg z-50 overflow-hidden">
              {filteredMenus.length > 0 ? (
                filteredMenus.map((menu) => (
                  <button
                    key={menu.path}
                    onClick={() => {
                      navigate(menu.path);
                      setSearch("");
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100"
                  >
                    {menu.name}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-gray-500">No results found</div>
              )}
            </div>
          )}
        </div>

        {/* ================= RIGHT SIDE ================= */}
        <div className="flex items-center gap-8">
          {/* ================= NOTIFICATIONS ================= */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative"
            >
              <Bell size={20} className="cursor-pointer" />

              <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                {notifications?.filter((item) => !item.is_read).length || 0}
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-4 w-[400px] bg-white rounded-3xl border border-gray-200 shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-gray-300">
                  <h3 className="font-semibold text-xl">Notifications</h3>

                  <button
                    onClick={handleMarkAllRead}
                    className="text-blue-500 text-sm"
                  >
                    Mark all read
                  </button>
                </div>

                <div className="max-h-[450px] overflow-y-auto">
                  {notifications?.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationRead(item.id)}
                      className="border-b px-5 py-5 border-gray-300 hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex gap-3">
                        <div className="h-3 w-3 rounded-full bg-yellow-500 mt-2" />

                        <div>
                          <h4 className="font-semibold text-lg">
                            {item.title}
                          </h4>

                          <p className="text-gray-500">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ================= PROFILE ================= */}
          <div
            ref={profileRef}
            className="relative border-l border-gray-300 pl-6"
          >
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-3"
            >
              <div className="h-10 w-10 rounded-full bg-yellow-500 flex items-center justify-center font-medium">
                {data?.userName?.slice(0, 1).toUpperCase()}
              </div>

              <div className="text-left">
                <h3 className="font-medium">{data?.userName}</h3>

                <p className="text-sm text-gray-500">{data?.role}</p>
              </div>

              <ChevronDown size={18} />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-4 w-64 rounded-3xl border border-gray-200 bg-white shadow-xl overflow-hidden z-50">
                {/* SETTINGS */}
                <button
                  onClick={() => {
                    navigate(
                      isEmployee ? "/employee/settings" : "/admin/settings",
                    );

                    setShowProfileMenu(false);
                  }}
                  className="flex items-center gap-4 w-full px-5 py-5 hover:bg-yellow-200"
                >
                  <Settings size={20} />
                  Settings
                </button>

                <div className="border-t border-gray-400" />

                {/* LOGOUT */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-4 w-full px-5 py-5 text-red-500 hover:bg-red-100"
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
