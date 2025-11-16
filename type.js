import React, { useState, useRef } from "react";

// LegalSummariser.jsx
// Single-file React component (default export) built with Tailwind CSS.
// Purpose: Frontend for the Legal Judgment Summariser hackathon MVP.
// Features:
// - Drag & drop / file picker (PDF/DOCX/TXT)
// - Upload with progress and basic validation
// - Polling for job status and fetching structured JSON result
// - Render structured legal summary as cards
// - Side-by-side source snippets with highlighting
// - Copy summary / download JSON / download as plain text
// - Minimal, clean aesthetic (Tailwind)

// How to use:
// - Add this component to a React app where Tailwind is configured.
// - Backend endpoints expected:
//    POST /api/upload           -> accepts FormData { file }
//       returns: { jobId: string }
//    GET  /api/status/:jobId    -> returns: { status: 'queued'|'processing'|'done'|'error', progress?: number, message?: string }
//    GET  /api/result/:jobId    -> returns: { success: true, summary: {...structured JSON...}, sources: [{id, text, page, start, end}], rawText?: string }
// - You can adapt endpoint paths/names easily in the `endpoints` object below.

const endpoints = {
  upload: "/api/upload",
  status: (jobId) => `/api/status/${jobId}`,
  result: (jobId) => `/api/result/${jobId}`,
};

// --- Helper utilities (moved to top-level to avoid re-creation on each render) ---
const safeFilename = (name) => name.replace(/[^a-z0-9._-]/gi, "_");

const validateFile = (f) => {
  if (!f) return "No file selected.";
  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ];
  if (!allowed.includes(f.type) && !f.name.match(/\.(pdf|docx|txt)$/i)) {
    return "Unsupported file type. Use PDF, DOCX or TXT.";
  }
  if (f.size > 50 * 1024 * 1024) return "File too large (limit 50MB).";
  return null;
};

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const renderValue = (val) => {
  if (val === null || typeof val === "undefined") return <span className="text-gray-500">—</span>;
  if (Array.isArray(val))
    return val.length ? (
      <ul className="list-disc ml-5">{val.map((v, i) => <li key={i}>{v}</li>)}</ul>
    ) : (
      <span className="text-gray-500">(none)</span>
    );
  if (typeof val === "object") return <pre className="whitespace-pre-wrap">{JSON.stringify(val, null, 2)}</pre>;
  return <span>{val}</span>;
};

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    alert("Copied to clipboard");
  } catch (e) {
    alert("Copy failed: " + e.message);
  }
};

const downloadJSON = (obj, filename = "summary.json") => {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeFilename(filename);
  a.click();
  URL.revokeObjectURL(url);
};

const downloadText = (text, filename = "summary.txt") => {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeFilename(filename);
  a.click();
  URL.revokeObjectURL(url);
};

const HighlightedSnippet = ({ snippet, highlights = [] }) => {
  if (!highlights.length) return <p className="whitespace-pre-wrap">{snippet}</p>;
  let pieces = [snippet];
  highlights.forEach((h) => {
    pieces = pieces.flatMap((p) => (typeof p === "string" ? p.split(new RegExp(`(${escapeRegExp(h)})`, "gi")) : [p]));
  });
  return (
    <p className="whitespace-pre-wrap">
      {pieces.map((p, i) =>
        highlights.some((h) => p.toLowerCase() === h.toLowerCase()) ? (
          <mark key={i} className="bg-yellow-300">{p}</mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </p>
  );
};

const SummaryCards = ({ s }) => {
  if (!s) return null;
  const fields = [
    { key: "case_name", label: "Case name" },
    { key: "court", label: "Court" },
    { key: "date", label: "Date" },
    { key: "parties", label: "Parties" },
    { key: "facts", label: "Factual background" },
    { key: "issues", label: "Issues" },
    { key: "statutes_cited", label: "Statutes cited" },
    { key: "precedents_cited", label: "Precedents cited" },
    { key: "ratio", label: "Ratio decidendi" },
    { key: "holding", label: "Holding / Order" },
    { key: "key_quotes", label: "Key quotations" },
    { key: "practical_takeaway", label: "Practical takeaway" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {fields.map((f) => (
        <div key={f.key} className="bg-white p-4 rounded-2xl shadow-sm border">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">{f.label}</h3>
          <div className="text-sm text-gray-800">{renderValue(s[f.key])}</div>
        </div>
      ))}
    </div>
  );
};

const SourceList = ({ list }) => {
  if (!list || !list.length) return <div className="text-gray-500">No source snippets returned.</div>;
  return (
    <div className="space-y-3">
      {list.map((src) => (
        <div key={src.id} className="bg-white p-3 rounded-lg border">
          <div className="flex items-start justify-between">
            <div className="text-xs text-gray-500">Page: {src.page || "-"} · id: {src.id}</div>
            <div className="flex gap-2">
              <button onClick={() => copyToClipboard(src.text)} className="text-xs px-2 py-1 rounded-md border">Copy</button>
              <button onClick={() => downloadText(src.text, `source_${src.id}.txt`)} className="text-xs px-2 py-1 rounded-md border">Download</button>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-800">
            <HighlightedSnippet snippet={src.text} highlights={src.highlights || []} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default function LegalSummariser() {
  const [file, setFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState(null);
  const [sources, setSources] = useState([]);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // validateFile & safeFilename are defined at top-level

  // Upload file to backend
  const uploadFile = async () => {
    setError(null);
    const err = validateFile(file);
    if (err) return setError(err);
    setStatus("uploading");
    setMessage("Uploading file...");

    try {
      const form = new FormData();
      form.append("file", file);

      const resp = await fetch(endpoints.upload, {
        method: "POST",
        body: form,
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Upload failed: ${txt || resp.statusText}`);
      }
      const data = await resp.json();
      if (!data.jobId) throw new Error("No jobId returned from server.");
      setJobId(data.jobId);
      setStatus("queued");
      setMessage("Queued for processing...");
      startPolling(data.jobId);
    } catch (e) {
      console.error(e);
      setError(e.message || "Upload error");
      setStatus("error");
      setMessage("");
    }
  };

  // Poll for status until done or error
  const startPolling = (id) => {
    setPolling(true);
    setProgress(0);
    setSummary(null);
    setSources([]);
    setError(null);

    const interval = setInterval(async () => {
      try {
        const resp = await fetch(endpoints.status(id));
        if (!resp.ok) throw new Error(`Status check failed: ${resp.statusText}`);
        const data = await resp.json();
        setStatus(data.status);
        setMessage(data.message || "");
        if (typeof data.progress === "number") setProgress(data.progress);

        if (data.status === "done") {
          clearInterval(interval);
          setPolling(false);
          await fetchResult(id);
        } else if (data.status === "error") {
          clearInterval(interval);
          setPolling(false);
          setError(data.message || "Processing error");
        }
      } catch (e) {
        console.error("poll error", e);
        clearInterval(interval);
        setPolling(false);
        setError(e.message || "Polling failed");
      }
    }, 1500);
  };

  // Fetch results when job done
  const fetchResult = async (id) => {
    setMessage("Fetching result...");
    try {
      const resp = await fetch(endpoints.result(id));
      if (!resp.ok) throw new Error(`Result fetch failed: ${resp.statusText}`);
      const data = await resp.json();
      if (!data.success) throw new Error(data.message || "No result");
      setSummary(data.summary || null);
      setSources(data.sources || []);
      setMessage("Done");
      setStatus("done");
    } catch (e) {
      console.error(e);
      setError(e.message || "Result fetch error");
      setStatus("error");
    }
  };

  const onDrop = (ev) => {
    ev.preventDefault();
    const f = ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const onPickFile = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (f) setFile(f);
  };

  const clearAll = () => {
    setFile(null);
    setJobId(null);
    setStatus(null);
    setProgress(0);
    setMessage("");
    setSummary(null);
    setSources([]);
    setError(null);
  };

  // Utilities for rendering
  // renderValue, copyToClipboard, downloadJSON/downloadText, HighlightedSnippet,
  // SummaryCards, SourceList and escapeRegExp are defined at top-level above.

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Legal Judgment Summariser</h1>
            <p className="text-sm text-gray-600">Upload a judgment (PDF / DOCX / TXT). The system will produce a structured legal summary with source traceability.</p>
          </div>
          <div>
            <button onClick={clearAll} className="px-4 py-2 rounded-xl bg-white border shadow-sm">Reset</button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Upload */}
          <section className="col-span-1 lg:col-span-1 bg-white p-4 rounded-2xl border shadow-sm">
            <h2 className="text-lg font-semibold mb-2">Upload</h2>
            <div
              onDrop={onDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-dashed border-2 border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-gray-300"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <input ref={fileInputRef} type="file" hidden onChange={onPickFile} accept=".pdf,.docx,.txt" />
              <div className="text-sm text-gray-600">Drag & drop your judgment here, or click to select a file.</div>
              <div className="mt-3 text-xs text-gray-500">Supported: PDF / DOCX / TXT · Max 50MB</div>
              {file && (
                <div className="mt-4 text-left">
                  <div className="text-sm font-medium">Selected</div>
                  <div className="text-sm text-gray-700">{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg" onClick={uploadFile} disabled={!file || polling}>
                {polling ? "Processing..." : "Start summarisation"}
              </button>
              <button onClick={() => { fileInputRef.current && (fileInputRef.current.value = null); setFile(null); }} className="px-3 py-2 rounded-lg border">Clear</button>
            </div>

            <div className="mt-4">
              <div className="text-xs text-gray-500 mb-2">Status</div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div className="h-3 rounded-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-2 text-sm text-gray-600">{status ? `${status} ${message ? `· ${message}` : ""}` : "Idle"}</div>
              {error && <div className="mt-2 text-sm text-red-600">Error: {error}</div>}
            </div>

            <div className="mt-6 text-xs text-gray-500">
              <strong>Note:</strong> This frontend expects a backend that performs OCR / extraction, chunking, embedding, retrieval and LLM summarisation. See README in repo for backend API contract.
            </div>
          </section>

          {/* Middle column: Summary results */}
          <section className="col-span-1 lg:col-span-2">
            <div className="bg-white p-4 rounded-2xl border shadow-sm mb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Structured Summary</h2>
                <div className="flex gap-2">
                  <button onClick={() => summary && downloadJSON(summary, `${(summary.case_name || 'summary').slice(0,40)}.json`)} className="px-3 py-1 border rounded-md text-sm">Download JSON</button>
                  <button onClick={() => summary && downloadText(JSON.stringify(summary, null, 2), `${(summary.case_name || 'summary').slice(0,40)}.txt`)} className="px-3 py-1 border rounded-md text-sm">Download TXT</button>
                  <button onClick={() => summary && copyToClipboard(JSON.stringify(summary, null, 2))} className="px-3 py-1 border rounded-md text-sm">Copy</button>
                </div>
              </div>

              <div className="mt-4">
                {summary ? (
                  <SummaryCards s={summary} />
                ) : (
                  <div className="text-sm text-gray-500">No summary yet. Upload a judgment and run the summariser.</div>
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Source snippets & Traceability</h2>
                <div className="text-xs text-gray-500">Click a snippet to copy or download</div>
              </div>

              <div className="mt-4">
                {sources.length ? <SourceList list={sources} /> : <div className="text-gray-500">No sources to display. Output will show source snippets returned by backend.</div>}
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-8 text-sm text-gray-500">
        </footer>
      </div>
    </div>
  );
}
