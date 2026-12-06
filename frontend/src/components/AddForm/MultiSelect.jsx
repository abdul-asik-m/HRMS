import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export default function MultiSelect({ label, options, value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);

  const buttonRef = useRef(null);
  const multiSelectRef = useRef(null);

  const selectedLabels = value.map((selectedValue) => {
    const option = options.find(
      (option) => String(option.value) === String(selectedValue),
    );

    return option?.label || selectedValue;
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        multiSelectRef.current &&
        !multiSelectRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (selectedValue) => {
    if (selectedValue === "All") {
      onChange(["All"]);
      return;
    }

    const filteredValues = value.filter((item) => item !== "All");

    if (filteredValues.includes(selectedValue)) {
      onChange(filteredValues.filter((item) => item !== selectedValue));
    } else {
      onChange([...filteredValues, selectedValue]);
    }
  };
  
  const handleOpen = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();

      const dropdownHeight = 220;
      const spaceBelow = window.innerHeight - rect.bottom;

      setOpenUpward(spaceBelow < dropdownHeight);
    }

    setOpen(!open);
  };

  return (
    <div className="relative" ref={multiSelectRef}>
      <label className="block text-xl font-medium mb-2">{label}</label>

      <button
        ref={buttonRef}
        type="button"
        onClick={handleOpen}
        className="w-full border border-gray-400 rounded-xl px-4 py-3 flex justify-between items-center"
      >
        <span>
          {selectedLabels.length
            ? selectedLabels.join(", ")
            : "Select Departments"}
        </span>
        <ChevronDown size={18} />
      </button>

      {open && (
        <div
          className={`
            absolute w-full bg-white border border-gray-400
            rounded-xl shadow-lg z-50 max-h-56 overflow-y-auto
            ${openUpward ? "bottom-full mb-2" : "top-full mt-2"}
          `}
        >
          {options.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-gray-100"
            >
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                onChange={() => handleSelect(option.value)}
              />

              {option.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
