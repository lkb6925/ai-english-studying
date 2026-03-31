import { NextResponse } from 'next/server';
import { z } from 'zod';

import { resolveRank } from '@/lib/rank';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { RankRule } from '@/lib/types/domain';

const bodySchema = z.object({
  lemma: z.string().min(1),
  surface: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const userId = request.headers.get('x-user-id') ?? process.env.NEXT_PUBLIC_DEMO_USER_ID;
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { lemma, surface } = parsed.data;

    const existing = await supabase
      .from('user_words')
      .select('id, click_count')
      .eq('user_id', userId)
      .eq('lemma', lemma)
      .maybeSingle<{ id: string; click_count: number }>();

    const clickCount = (existing.data?.click_count ?? 0) + 1;

    const rulesResult = await supabase
      .from('rank_rules')
      .select('id, rank_color, min_click_count, max_click_count')
      .order('min_click_count', { ascending: true });

    if (rulesResult.error) {
      return NextResponse.json({ error: rulesResult.error.message }, { status: 500 });
    }

    const rank = resolveRank(clickCount, rulesResult.data as RankRule[]);

    const upsertResult = await supabase.from('user_words').upsert(
      {
        id: existing.data?.id,
        user_id: userId,
        lemma,
        surface,
        click_count: clickCount,
        rank_color: rank,
      },
      { onConflict: 'user_id,lemma' },
    );

    if (upsertResult.error) {
      return NextResponse.json({ error: upsertResult.error.message }, { status: 500 });
    }

    return NextResponse.json({ click_count: clickCount, rank_color: rank });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
