import { Header } from '@/components/layout/header';
import { Viewer } from '@/components/viewer/viewer';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header />
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Tap words. Know context.</h1>
          <p className="mt-2 text-muted-foreground">
            Paste an English passage and click words to preview contextual meanings.
          </p>
        </div>
        <Viewer />
      </div>
    </main>
  );
}
