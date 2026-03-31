import { Header } from '@/components/header';
import { Viewer } from '@/components/viewer';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl px-4 py-10">
        <Viewer />
      </div>
    </main>
  );
}
