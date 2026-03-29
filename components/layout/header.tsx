import { BookOpenText } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="border-b border-border bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <BookOpenText className="h-5 w-5" />
          <span>Tap &amp; Know</span>
        </div>
        <Button variant="outline" size="sm" type="button">
          Login
        </Button>
      </div>
    </header>
  );
}
