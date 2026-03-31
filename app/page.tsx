import { Header } from '@/components/header';
import { Viewer } from '@/components/viewer';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Header />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <p className="mb-4 text-sm text-slate-600">
          AI context lookup + Supabase word rank tracking + paywalled wordbook.
        </p>
        <Viewer />
      </div>
    </main>
  );
}
