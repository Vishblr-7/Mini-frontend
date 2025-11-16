import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from './LoginForm';
import GoogleLoginButton from './GoogleLoginButton';

const AuthPage: React.FC = () => {
  const [user, setUser] = useState<string | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    try {
      // Call backend API for email/password login
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.email);
        setError('');
        // persist user and navigate to home (so URL changes)
        try { localStorage.setItem('user', data.email) } catch (e) {}
        navigate('/');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  // Handle Google OAuth callback (token in URL)
  React.useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#access_token=')) {
      // In a real app, send token to backend for verification
      setUser('Google User');
      setError('');
    }
  }, []);

  if (user) {
    return <div className="p-6">Welcome, {user}! <button onClick={() => setUser(null)} className="ml-4 px-3 py-1 bg-gray-200 rounded">Logout</button></div>;
  }

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      <LoginForm onLogin={handleLogin} />
      <div className="my-4 text-center text-gray-500">or</div>
      <GoogleLoginButton />
      {error && <div className="text-red-500 mt-4" role="alert">{error}</div>}
    </div>
  );
};

export default AuthPage;
