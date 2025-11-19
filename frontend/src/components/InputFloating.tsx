//controlled component
import React from "react";

interface InputFloatingProps {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputFloating: React.FC<InputFloatingProps> = ({
  label,
  name,
  type = "text",
  required = false,
  value,
  onChange,
}) => {
  const isFilled = value.length > 0;

  return (
    <div className="relative w-full mb-5">
      <input
        type={type}
        id={name}
        required={required}
        value={value}
        onChange={onChange}
        className="
          w-full px-4 py-3 bg-[#111]
          border border-[#333] rounded-lg text-sm text-white
          focus:border-green-400 focus:outline-none
        "
      />

      <label
        htmlFor={name}
        className={`
          absolute left-4 pointer-events-none transition-all duration-200
          ${
            isFilled
              ? "-top-3 text-xs text-green-400 bg-[#111] px-1"
              : "top-3 text-sm text-gray-400"
          }
        `}
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
    </div>
  );
};

export default InputFloating;
