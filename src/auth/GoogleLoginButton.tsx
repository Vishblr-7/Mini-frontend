import React from 'react';

const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with your Google OAuth client ID

const GoogleLoginButton: React.FC = () => {
  const handleGoogleLogin = () => {
    const redirectUri = window.location.origin + '/auth/google/callback';
    const scope = 'email profile';
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(scope)}`;
    window.location.href = url;
  };

  return (
    <button
      type="button"
      className="bg-red-500 text-white px-4 py-2 rounded flex items-center gap-2"
      onClick={handleGoogleLogin}
    >
      <svg width="20" height="20" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.73 1.23 9.24 3.25l6.93-6.93C36.36 2.34 30.52 0 24 0 14.61 0 6.13 5.64 1.67 14.02l8.06 6.27C12.36 13.36 17.73 9.5 24 9.5z"/><path fill="#34A853" d="M46.09 24.5c0-1.64-.15-3.22-.43-4.75H24v9.02h12.41c-.54 2.91-2.18 5.38-4.64 7.04l7.19 5.59C43.98 37.36 46.09 31.36 46.09 24.5z"/><path fill="#FBBC05" d="M9.73 28.29c-1.13-3.36-1.13-6.93 0-10.29l-8.06-6.27C-1.13 17.36-1.13 31.64 1.67 34.98l8.06-6.27z"/><path fill="#EA4335" d="M24 46c6.52 0 12.36-2.34 16.17-6.32l-7.19-5.59c-2.01 1.35-4.59 2.16-7.48 2.16-6.27 0-11.64-3.86-14.27-9.29l-8.06 6.27C6.13 42.36 14.61 48 24 48z"/></g></svg>
      Login with Google
    </button>
  );
};

export default GoogleLoginButton;
