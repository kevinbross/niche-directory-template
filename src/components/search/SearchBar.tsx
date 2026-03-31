'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function SearchBar({ serviceSlug, placeholder }: { serviceSlug?: string; placeholder?: string }) {
  const [input, setInput] = useState('');
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const serviceSuffix = serviceSlug ? '&service=' + encodeURIComponent(serviceSlug) : '';

    // Detect 5-digit zip code
    if (/^\d{5}$/.test(trimmed)) {
      router.push('/search?zip=' + encodeURIComponent(trimmed) + serviceSuffix);
    } else {
      router.push('/search?q=' + encodeURIComponent(trimmed));
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-8 flex max-w-lg items-center rounded-xl bg-white px-5 py-4 shadow-lg"
    >
      <Search className="mr-3 h-5 w-5 shrink-0 text-gray-400" />
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder || "Enter your zip code or city..."}
        className="flex-1 bg-transparent text-sm text-text-heading placeholder:text-gray-400 outline-none"
        aria-label="Search by zip code or city"
      />
      <button
        type="submit"
        disabled={!input.trim()}
        className="ml-3 shrink-0 rounded-lg bg-gradient-to-r from-amber to-amber-dark px-4 py-2 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Search
      </button>
    </form>
  );
}
