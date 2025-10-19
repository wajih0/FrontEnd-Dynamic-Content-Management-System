'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser(payload);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between">
      <div>DCMS</div>
      <div className="flex gap-4">
        {!user && (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
        {user && (
          <>
            <span>Welcome, {user.email}</span>
            {user?.role === 'ADMIN' && (
            <a href="/articles/create" className="bg-green-600 px-3 py-1 rounded text-white">
              Create Article
            </a>
            )}
            <button onClick={logout} className="bg-red-500 px-2 rounded">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
