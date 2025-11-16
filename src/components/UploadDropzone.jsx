import React from 'react'

export default function UploadDropzone({ file, setFile, fileInputRef, onPickFile, onDrop }) {
  return (
    <div
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-dashed border-2 border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-gray-300"
      onClick={() => fileInputRef.current && fileInputRef.current.click()}
    >
      <input ref={fileInputRef} type="file" hidden onChange={onPickFile} accept=".pdf,.docx,.txt" />
      <div className="text-sm text-gray-600">Drag & drop your judgment here, or click to select a file.</div>
      <div className="mt-3 text-xs text-slate-500">Supported: PDF / DOCX / TXT · Max 50MB</div>
      {file && (
        <div className="mt-4 text-left">
          <div className="text-sm font-medium">Selected</div>
          <div className="text-sm text-gray-700">{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</div>
        </div>
      )}
    </div>
  )
}
