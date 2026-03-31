import { Header } from '@/components/header';
import { WordbookList } from '@/components/wordbook-list';
import { createClient } from '@/lib/supabase/server';
import type { PlanTier, UserWord } from '@/lib/types';

export default async function WordbookPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <Header />
        <div className="mx-auto w-full max-w-3xl px-4 py-10">
          <p className="rounded-xl border border-border bg-white p-6 text-sm text-muted-foreground shadow-sm">
            Please login first to access your wordbook.
          </p>
        </div>
      </main>
    );
  }

  const [{ data: profileData }, { data: wordsData }] = await Promise.all([
    supabase.from('profiles').select('plan_tier').eq('id', user.id).maybeSingle(),
    supabase.from('user_words').select('*').eq('user_id', user.id).order('updated_at', { ascending: false }),
  ]);

  const planTier: PlanTier = profileData?.plan_tier === 'premium' ? 'premium' : 'free';
  const words = (wordsData ?? []) as UserWord[];

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Header />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <WordbookList words={words} planTier={planTier} />
      </div>
    </main>
  );
}
