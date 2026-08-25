'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, History, LogOut } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <span>ContentAI</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/"
            className={`text-sm font-medium flex items-center gap-1.5 transition ${
              pathname === '/' ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Generate
          </Link>
          <Link
            href="/history"
            className={`text-sm font-medium flex items-center gap-1.5 transition ${
              pathname.startsWith('/history') ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            History
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-slate-400 hover:text-red-400 flex items-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}