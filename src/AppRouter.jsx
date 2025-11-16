import React from "react";
import { Link, Route, Routes, BrowserRouter } from "react-router-dom";
import LegalSummariser from "./LegalSummariser";
import Profile from "./Profile";
// ...existing code...

export default function App() {
  return (
    <BrowserRouter>
      <nav className="flex items-center justify-between px-6 py-4 bg-white/80 shadow-md mb-6 sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-xl font-bold text-primary-700 bg-gradient-to-r from-primary-700 to-accent-500 bg-clip-text text-transparent">Legal Summariser</Link>
        </div>
        <div className="flex gap-4">
          <Link to="/" className="btn btn-ghost">Home</Link>
          <Link to="/profile" className="btn btn-ghost">Profile</Link>
        </div>
      </nav>
      <Routes>
  <Route path="/" element={<LegalSummariser />} />
  <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}
