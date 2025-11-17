import React from "react";
import { Link, Route, Routes, BrowserRouter } from "react-router-dom";
import LegalSummariser from "./LegalSummariser";
import Profile from "./Profile";
// ...existing code...

export default function App() {
  return (
    <BrowserRouter>
      <nav className="flex items-center justify-between px-6 py-3 bg-white/85 backdrop-blur-sm shadow-sm mb-6 sticky top-0 z-40 rounded-b-lg">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-xl font-bold text-slate-800">Legal Summariser</Link>
        </div>
        <div className="flex gap-4">
          <Link to="/" className="px-3 py-1 rounded-md text-sm text-slate-700 bg-white/50 hover:bg-white">Home</Link>
          <Link to="/profile" className="px-3 py-1 rounded-md text-sm text-slate-700 bg-white/50 hover:bg-white">Profile</Link>
        </div>
      </nav>
      <Routes>
  <Route path="/" element={<LegalSummariser />} />
  <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}
