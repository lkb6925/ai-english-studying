import { Header } from '@/components/header';
import { WordbookList } from '@/components/wordbook/wordbook-list';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { PlanTier, UserWord } from '@/lib/types';

export default async function WordbookPage() {
  let words: UserWord[] = [];
  let planTier: PlanTier = 'free';
  let message = 'Login to see your wordbook.';

  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('plan_tier')
        .eq('id', user.id)
        .maybeSingle<{ plan_tier: PlanTier }>();

      planTier = profileData?.plan_tier ?? 'free';

      const { data: wordsData } = await supabase
        .from('user_words')
        .select('id, user_id, lemma, surface, click_count, rank_color, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      words = (wordsData ?? []) as UserWord[];
      message = words.length > 0 ? 'Your rainbow-ranked words.' : 'Click words in Reader to build wordbook.';
    }
  } catch {
    message = 'Supabase is not configured. Set env vars to enable wordbook.';
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Header />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Wordbook</h1>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
        <WordbookList words={words} planTier={planTier} />
      </div>
    </main>
  );
}
