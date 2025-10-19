'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '../../lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await register(email, password);
    if (data.id) {
      alert('Registration successful!');
      router.push('/login');
    } else {
      alert(data.message || 'Registration failed');
    }
  };

  return (
   <main className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-lg p-8 flex flex-col gap-4 w-full max-w-md animate-fadeIn"
      >
        <h1 className="text-3xl font-extrabold text-center text-gray-800 animate-bounce">
          Register
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 text-white font-bold p-2 rounded transition-all duration-300"
        >
          Register
        </button>
      </form>
      </main>
  );
}
