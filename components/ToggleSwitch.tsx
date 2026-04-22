"use client";
import { useRef } from "react";
import { useToggleState } from "react-stately";
import { useSwitch, VisuallyHidden } from "react-aria";

interface ToggleSwitchProps {
  isSelected: boolean;
  onChange: (val: boolean) => void;
  label?: string;
}

export default function ToggleSwitch({ isSelected, onChange, label }: ToggleSwitchProps) {
  const state = useToggleState({ isSelected, onChange });
  const ref = useRef<HTMLInputElement>(null);
  const { inputProps } = useSwitch({ "aria-label": label ?? "toggle" }, state, ref);

  return (
    <label className="flex items-center cursor-pointer select-none">
      <VisuallyHidden>
        <input {...inputProps} ref={ref} />
      </VisuallyHidden>

      {/* Track */}
      <div
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
          isSelected ? "bg-indigo-600" : "bg-gray-300"
        }`}
      >
        {/* Thumb */}
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
            isSelected ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </div>
    </label>
  );
}
