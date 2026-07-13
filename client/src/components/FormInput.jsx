import React from 'react'

export default function FormInput({
  name,
  type = 'text',
  icon,
  placeholder,
  value,
  onChange,
  rightElement,
  autoComplete = 'off',
  error,
  ...inputProps
}) {
  return (
    <div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4">
            <path d={icon} />
          </svg>
        </div>
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          {...inputProps}
          className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        {rightElement && <div className="absolute inset-y-0 right-3 flex items-center">{rightElement}</div>}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
