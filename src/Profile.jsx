import React from "react";

export default function Profile() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-pink-50 to-yellow-50 p-8">
      <div className="bg-white/90 rounded-2xl shadow-xl p-8 max-w-md w-full flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mb-4">
          <svg className="w-12 h-12 text-primary-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 19.5a7.5 7.5 0 1115 0v.25a.25.25 0 01-.25.25h-14.5a.25.25 0 01-.25-.25V19.5z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-primary-700 mb-6">Profile</h2>
        <div className="w-full flex flex-col gap-4">
          <ProfileOption icon="⚙️" label="Settings" />
          <ProfileOption icon="📄" label="Saved Documents" />
          <ProfileOption icon="⭐" label="Favourites" />
        </div>
      </div>
    </div>
  );
}

function ProfileOption({ icon, label }) {
  return (
    <button className="flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition text-lg font-medium shadow border border-slate-100">
      <span className="text-2xl">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
