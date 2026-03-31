'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BookOpenText, LogIn, LogOut, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (mounted) {
          setIsLoggedIn(Boolean(user));
        }
      } catch {
        if (mounted) {
          setIsLoggedIn(false);
        }
      }
    }

    void loadUser();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
  };

  return (
    <header className="border-b border-border bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <BookOpenText className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold tracking-tight">Tap &amp; Know</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm text-slate-600">
            <Link className="hover:text-slate-900" href="/">
              Reader
            </Link>
            <Link className="hover:text-slate-900" href="/wordbook">
              Wordbook
            </Link>
          </nav>
        </div>

        {isLoggedIn ? (
          <Button variant="outline" onClick={() => void handleSignOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        ) : (
          <Link href="/login">
            <Button variant="outline">
              <LogIn className="mr-2 h-4 w-4" />
              Login
            </Button>
          </Link>
        )}
      </div>
      <div className="border-t border-slate-100 bg-slate-50/50 py-2 text-center text-xs text-slate-500">
        <Sparkles className="mr-1 inline h-3.5 w-3.5" />
        Context-aware meaning + Rainbow rank vocabulary
      </div>
    </header>
  );
}
