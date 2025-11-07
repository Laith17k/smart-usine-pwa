import React, { useEffect, useRef } from "react";

export default function OtpInput({ length = 6, value, onChange, disabled = false }) {
  const inputsRef = useRef([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const handleChange = (index, nextValue) => {
    const digit = nextValue.replace(/\D/g, "").slice(-1);
    const chars = value.split("");
    chars[index] = digit ?? "";
    const nextCode = chars.join("");
    onChange(nextCode);

    if (digit && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    const padded = pasted.padEnd(length, "");
    onChange(padded);
    const lastIndex = Math.min(pasted.length, length) - 1;
    if (lastIndex >= 0) {
      setTimeout(() => inputsRef.current[lastIndex]?.focus(), 0);
    }
  };

  return (
    <div className="otp-input" onPaste={handlePaste}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[index] || ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
