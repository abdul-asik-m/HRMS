import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";

import employeeSettingsServices from "../../../services/employeeSettingsServices";

export default function ChangePassword() {
  const [show, setShow] = useState({
    current: false,
    password: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleSubmit = async () => {
    try {
      await employeeSettingsServices.changePassword(formData);

      alert("Password updated successfully.");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update password.");
    }
  };

  return (
    <div className="rounded-2xl border border-gray-300 bg-white p-8">
      {/* Header */}

      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 rounded-xl bg-yellow-50">
          <KeyRound className="text-yellow-600" />
        </div>

        <div>
          <h2 className="text-2xl font-semibold">Change Password</h2>

          <p className="text-gray-500">Keep your account secure</p>
        </div>
      </div>

      <div className="space-y-6">
        <PasswordField
          label="Current Password"
          value={formData.currentPassword}
          onChange={(e) =>
            setFormData({
              ...formData,
              currentPassword: e.target.value,
            })
          }
          show={show.current}
          toggle={() =>
            setShow({
              ...show,
              current: !show.current,
            })
          }
        />

        <PasswordField
          label="New Password"
          value={formData.newPassword}
          onChange={(e) =>
            setFormData({
              ...formData,
              newPassword: e.target.value,
            })
          }
          show={show.password}
          toggle={() =>
            setShow({
              ...show,
              password: !show.password,
            })
          }
        />

        <PasswordField
          label="Confirm Password"
          value={formData.confirmPassword}
          onChange={(e) =>
            setFormData({
              ...formData,
              confirmPassword: e.target.value,
            })
          }
          show={show.confirm}
          toggle={() =>
            setShow({
              ...show,
              confirm: !show.confirm,
            })
          }
        />

        <button
          onClick={handleSubmit}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-4 rounded-xl font-semibold"
        >
          Update Password
        </button>
      </div>
    </div>
  );
}

function PasswordField({ label, value, onChange, show, toggle }) {
  return (
    <div>
      <label className="block mb-2 font-semibold">{label}</label>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          className="w-full h-14 border border-gray-300 rounded-xl px-4 outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <button
          type="button"
          onClick={toggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </div>
    </div>
  );
}
