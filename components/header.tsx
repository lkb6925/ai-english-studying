import Link from 'next/link';
import { BookOpenText } from 'lucide-react';

import { AuthControls } from '@/components/auth-controls';

export function Header() {
  return (
    <header className="border-b border-border bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <BookOpenText className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold tracking-tight">Tap &amp; Know</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/wordbook"
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Wordbook
          </Link>
          <AuthControls />
        </div>
      </div>
    </header>
  );
}
