import { useState, useEffect } from "react";
import { Upload, Image, Building2, BriefcaseBusiness } from "lucide-react";
import { useDialog } from "../Dialogbox/DialogContext";
import FormInput from "../AddForm/FormInput";

import useFetch from "../../hooks/useFetch";
import companySettingsServices from "../../services/companySettingsServices";

export default function CompanySettings() {

  const { alert } = useDialog();

  const { data, reload } = useFetch(companySettingsServices);
  console.log(data);

const handleSave = async () => {
  try {
    const { id, ...companyData } = company;

    await companySettingsServices.update(id, companyData);

    reload();

    await alert({
      title: "Success",
      message: "Company settings have been updated successfully.",
      type: "success",
    });
  } catch (error) {
    await alert({
      title: "Error",
      message:
        error.response?.data?.message || "Failed to update company settings.",
      type: "error",
    });

    console.log(error);
  }
};

  const initialCompany = {
    company_name: "",
    company_email: "",
    phone_number: "",
    gst_number: "",
    company_address: "",
    company_logo: "",
  };

  const [company, setCompany] = useState(initialCompany);

  useEffect(() => {
    if (data) {
      setCompany({
        ...initialCompany,
        ...data,
      });
    }
  }, [data]);
  const [logo, setLogo] = useState(null);

  const handleChange = (e) => {
    setCompany({
      ...company,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const preview = URL.createObjectURL(file);

    setLogo(preview);

    setCompany((prev) => ({
      ...prev,
      company_logo: preview,
    }));
  };
  return (
    <div className="bg-gray-100 min-h-screen p-2">
      <div className="grid grid-cols-12 gap-5">
        {/* LEFT LOGO CARD */}
        <div className="col-span-4 bg-white rounded-2xl shadow-sm p-8">
          <div className="flex items-center gap-2 mb-6">
            <Image size={20} className="text-yellow-500" />

            <h2 className="text-xl font-semibold">Company Logo</h2>
          </div>

          <div
            className="
            h-52 border border-dashed rounded-xl
            flex flex-col items-center justify-center
            text-gray-400 mb-5
            "
          >
            {logo ? (
              <img
                src={logo}
                alt="Company Logo"
                className="h-full w-full object-contain rounded-xl"
              />
            ) : (
              <>
                <Image size={40} />

                <p className="mt-3">No logo uploaded</p>
              </>
            )}
          </div>

          <label
            className="
            w-full flex items-center justify-center gap-3
            border border-gray-400 rounded-xl py-3
            cursor-pointer
            hover:bg-gray-300
            "
          >
            <Upload size={18} />

            <span className="font-semibold">Upload Logo</span>

            <input
              type="file"
              hidden
              accept="image/png,image/jpeg,image/svg+xml"
              onChange={handleLogoUpload}
            />
          </label>

          <p className="text-sm text-gray-500 mt-4">
            PNG, JPG or SVG. Recommended 400×400px.
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="col-span-8 space-y-5">
          {/* BASIC INFORMATION */}

          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex items-center gap-2 mb-6">
              <Building2 size={20} className="text-yellow-500" />

              <h2 className="text-xl font-semibold">Basic Information</h2>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="col-span-2">
                <FormInput
                  label="Company Name *"
                  name="company_name"
                  value={company.company_name}
                  onChange={handleChange}
                />
              </div>

              <FormInput
                label="Company Email *"
                name="company_email"
                value={company.company_email}
                onChange={handleChange}
              />

              <FormInput
                label="Phone Number"
                name="phone_number"
                value={company.phone_number}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* BUSINESS INFORMATION */}

          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex items-center gap-2 mb-6">
              <BriefcaseBusiness size={20} className="text-yellow-500" />

              <h2 className="text-xl font-semibold">Business Information</h2>
            </div>

            <div className="space-y-5">
              <FormInput
                label="GST Number"
                name="gst_number"
                value={company.gst_number}
                onChange={handleChange}
              />

              <div>
                <label className="block font-medium mb-2">
                  Company Address
                </label>

                <textarea
                  name="company_address"
                  value={company.company_address}
                  onChange={handleChange}
                  rows={3}
                  className="
                  w-full border border-gray-400 rounded-xl p-4 hover:border-yellow-400
                  focus:outline-none
                  focus:ring-2
                  focus:ring-yellow-400
                  "
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              className="
    bg-yellow-400
    px-8 py-3
    rounded-xl
    hover:bg-yellow-500
  "
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
