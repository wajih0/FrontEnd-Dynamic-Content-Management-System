'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await login(email, password);
    if (data.accessToken) {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      router.push('/');
    } else {
      alert(data.message || 'Login failed');
    }
  };

  return (
    <main className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-lg p-8 flex flex-col gap-4 w-full max-w-md animate-fadeIn"
      >
        <h1 className="text-3xl font-extrabold text-center text-gray-800 animate-bounce">
          Login
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <button
          type="submit"
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold p-2 rounded transition-all duration-300"
        >
          Login
        </button>
         <p className="text-center mt-4 text-gray-600">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() => router.push('/register')}
            className="text-purple-600 hover:underline font-semibold"
          >
            Create Account
          </button>
        </p>
      </form>
    </main>
  );
}
