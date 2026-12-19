"use client";

import { AlertCircle, CheckCircle } from "lucide-react";

export default function FormField({
  label,
  required = false,
  error,
  children,
  helpText,
  maxLength,
  currentLength,
  className = "",
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {/* Label */}
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
        {maxLength && (
          <span className="text-gray-500 ml-2 text-xs">
            ({currentLength || 0}/{maxLength})
          </span>
        )}
      </label>

      {/* Input */}
      <div className="relative">
        {children}

        {/* Validation Icon */}
        {error && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <AlertCircle className="h-4 w-4 text-red-500" />
          </div>
        )}
        {!error && currentLength > 0 && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <CheckCircle className="h-4 w-4 text-green-500" />
          </div>
        )}
      </div>

      {/* Help Text */}
      {helpText && !error && (
        <p className="text-xs text-gray-500">{helpText}</p>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center text-sm text-red-600">
          <AlertCircle className="h-4 w-4 mr-1" />
          {error}
        </div>
      )}
    </div>
  );
}
