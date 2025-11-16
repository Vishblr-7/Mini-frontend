import React, { useState, useRef } from "react";
import UploadDropzone from './components/UploadDropzone'
import { uploadFile as apiUpload, getStatus as apiStatus, getResult as apiResult } from './services/api'
import usePolling from './hooks/usePolling'
import { safeFilename as utilSafeFilename, validateFile as utilValidateFile } from './utils/file'
import Toast from './components/Toast'
import Spinner from './components/Spinner'
import Modal from './components/Modal'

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
    return true
  } catch (e) {
    return false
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

const SourceList = ({ list, onCopy, onOpen }) => {
  if (!list || !list.length) return <div className="text-gray-500">No source snippets returned.</div>;
  return (
    <div className="space-y-3">
      {list.map((src) => (
        <div key={src.id} className="snippet bg-white p-3 rounded-lg border">
          <div className="flex items-start justify-between">
            <div className="text-xs text-gray-500">Page: {src.page || "-"} · id: {src.id}</div>
            <div className="flex gap-2">
              <button onClick={() => (onCopy ? onCopy(src.text) : copyToClipboard(src.text))} className="text-xs px-2 py-1 rounded-md border">Copy</button>
              <button onClick={() => downloadText(src.text, `source_${src.id}.txt`)} className="text-xs px-2 py-1 rounded-md border">Download</button>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-800">
            <div onClick={() => onOpen && onOpen(src.text)} className="cursor-pointer">
              <HighlightedSnippet snippet={src.text} highlights={src.highlights || []} />
            </div>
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
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' })
  const [modal, setModal] = useState({ open: false, content: '' })
  const fileInputRef = useRef(null);

  // use modular validateFile & safeFilename

  // Upload file to backend
  const uploadFile = async () => {
    setError(null)
    const err = utilValidateFile(file)
    if (err) {
      setToast({ visible: true, message: err, type: 'error' })
      return setError(err)
    }
    setStatus('uploading')
    setMessage('Uploading file...')
    setPolling(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const data = await apiUpload(form)
      if (!data.jobId) throw new Error('No jobId returned from server.')
      setJobId(data.jobId)
      setStatus('queued')
      setMessage('Queued for processing...')
      setToast({ visible: true, message: 'File uploaded, processing started', type: 'info' })
    } catch (e) {
      console.error(e)
      setError(e.message || 'Upload error')
      setStatus('error')
      setMessage('')
      setToast({ visible: true, message: 'Upload failed', type: 'error' })
    }
  }

  // usePolling hook will perform polling when jobId changes
  const onDone = async (result) => {
    if (result && result.success) {
      setSummary(result.summary || null)
      setSources(result.sources || [])
      setMessage('Done')
      setStatus('done')
      setPolling(false)
      setToast({ visible: true, message: 'Summarisation complete', type: 'success' })
    } else {
      setError(result?.message || 'Result fetch error')
      setStatus('error')
      setPolling(false)
    }
  }
  const poll = usePolling(jobId, onDone, 1500)
  // merge polling values into local state for display
  if (poll.status && poll.status !== status) setStatus(poll.status)
  if (typeof poll.progress === 'number' && poll.progress !== progress) setProgress(poll.progress)
  if (poll.error && poll.error !== error) setError(poll.error)

  // Fetch results when job done
  // fetchResult is handled by the usePolling hook (onDone)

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
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8 hero">
          <div>
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-sm font-semibold"></div>
              <h1 className="text-3xl font-extrabold text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-accent-500">Legal Judgment Summariser</h1>
            </div>
          </div>
          <div>
            <button onClick={clearAll} className="btn btn-ghost">Reset</button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Upload */}
          <section className="col-span-1 lg:col-span-1 card card-strong">
            <h2 className="text-lg font-semibold mb-3">Upload</h2>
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

            <div className="mt-4 flex gap-3">
              <button className="flex-1 btn btn-primary" onClick={uploadFile} disabled={!file || polling}>
                {polling ? "Processing..." : "Start summarisation"}
              </button>
              <button onClick={() => { fileInputRef.current && (fileInputRef.current.value = null); setFile(null); }} className="btn btn-ghost">Clear</button>
            </div>

            <div className="mt-4">
              <div className="text-xs text-slate-500 mb-2">Status</div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-2 text-sm text-slate-600">{status ? `${status} ${message ? `· ${message}` : ""}` : "Idle"}</div>
              {error && <div className="mt-2 text-sm text-red-600">Error: {error}</div>}
            </div>

            <div className="mt-6 text-xs text-gray-500">
              <strong></strong> 
            </div>
          </section>

          {/* Middle column: Summary results */}
          <section className="col-span-1 lg:col-span-2 space-y-4">
            <div className="card mb-0">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Structured Summary</h2>
                <div className="flex gap-2">
                  <button onClick={() => summary && downloadJSON(summary, `${(summary.case_name || 'summary').slice(0,40)}.json`)} className="btn btn-ghost text-sm">Download JSON</button>
                  <button onClick={() => summary && downloadText(JSON.stringify(summary, null, 2), `${(summary.case_name || 'summary').slice(0,40)}.txt`)} className="btn btn-ghost text-sm">Download TXT</button>
                  <button onClick={() => summary && copyToClipboard(JSON.stringify(summary, null, 2))} className="btn btn-ghost text-sm">Copy</button>
                </div>
              </div>

              <div className="mt-4">
                {summary ? (
                  <SummaryCards s={summary} />
                ) : (
                  <div className="text-sm text-slate-500"></div>
                )}
              </div>
            </div>

            <div className="card">
              
              <div className="mt-4">
                {sources.length ? <SourceList list={sources} onCopy={async (text) => { const ok = await copyToClipboard(text); setToast({ visible: true, message: ok ? 'Copied to clipboard' : 'Copy failed', type: ok ? 'success' : 'error' }) }} onOpen={(text) => setModal({ open: true, content: text })} /> : <div className="text-slate-500"></div>}
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-8 text-sm text-gray-500">
          
        </footer>
      </div>
      <Toast visible={toast.visible} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, visible: false })} />
      <Modal open={modal.open} onClose={() => setModal({ open: false, content: '' })} title="Snippet preview">
        <pre className="whitespace-pre-wrap text-sm">{modal.content}</pre>
      </Modal>
    </div>
  );
}
