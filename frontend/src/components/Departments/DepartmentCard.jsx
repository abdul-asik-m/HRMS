import { Pencil, Trash2, Users, MoreVertical } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export default function DepartmentCard({ department, onDelete, onEdit }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between relative">
        <div className="w-14 h-14 rounded-2xl bg-yellow-100 flex items-center justify-center">
          <Users className="text-black" />
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen(!open)}
            className="hover:bg-gray-100 p-1 rounded-full overflow-visible"
          >
            <MoreVertical size={20} />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-32 bg-white border rounded-xl shadow-lg z-10">
              <button
                onClick={() => {
                  onEdit(department.id);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-300 rounded-xl"
              >
                <Pencil size={16} />
                Edit
              </button>

              <button
                onClick={() => {
                  onDelete(department.id);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-500 rounded-xl"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <h2 className="text-xl font-bold mt-3">{department.department_name}</h2>

      <p className="text-gray-500 mt-1">Head: {department.department_head}</p>

      <p className="text-gray-600 mt-1">{department.description}</p>

      <div className="flex justify-between font-medium border-t border-gray-300 mt-3 pt-2">
        <span className="text-gray-500">Employees</span>
        <span>{department.employees}</span>
      </div>
    </div>
  );
}
