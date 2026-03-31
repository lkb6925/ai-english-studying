import { NextResponse } from 'next/server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rankOrder } from '@/lib/types/domain';

export async function GET(request: Request) {
  const userId = request.headers.get('x-user-id') ?? process.env.NEXT_PUBLIC_DEMO_USER_ID;
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createSupabaseServerClient();

    const profileResult = await supabase
      .from('profiles')
      .select('plan_tier')
      .eq('id', userId)
      .maybeSingle<{ plan_tier: 'free' | 'premium' }>();

    const wordsResult = await supabase
      .from('user_words')
      .select('id, user_id, lemma, surface, click_count, rank_color, updated_at')
      .eq('user_id', userId);

    if (wordsResult.error) {
      return NextResponse.json({ error: wordsResult.error.message }, { status: 500 });
    }

    const words = [...wordsResult.data].sort(
      (a, b) => rankOrder.indexOf(a.rank_color) - rankOrder.indexOf(b.rank_color),
    );

    return NextResponse.json({
      plan_tier: profileResult.data?.plan_tier ?? 'free',
      words,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
