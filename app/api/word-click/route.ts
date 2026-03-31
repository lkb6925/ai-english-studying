import { NextResponse } from 'next/server';

import { getRankColorFromRules } from '@/lib/rank';
import { createClient } from '@/lib/supabase/server';
import { normalizeLemma } from '@/lib/text';
import type { RankRule } from '@/lib/types';

type WordClickBody = {
  surface: string;
  sentence: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as WordClickBody;
    if (!body.surface) {
      return NextResponse.json({ error: 'surface is required' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const lemma = normalizeLemma(body.surface);

    const { data: existing } = await supabase
      .from('user_words')
      .select('id, click_count')
      .eq('user_id', user.id)
      .eq('lemma', lemma)
      .maybeSingle();

    const nextCount = (existing?.click_count ?? 0) + 1;

    const { data: rulesData } = await supabase
      .from('rank_rules')
      .select('id, rank_color, min_click_count, max_click_count')
      .order('min_click_count', { ascending: true });

    const rankRules = (rulesData ?? []) as RankRule[];
    const rankColor = getRankColorFromRules(nextCount, rankRules);

    if (existing) {
      await supabase
        .from('user_words')
        .update({ click_count: nextCount, rank_color: rankColor, surface: body.surface, updated_at: new Date().toISOString() })
        .eq('id', existing.id);
    } else {
      await supabase.from('user_words').insert({
        user_id: user.id,
        lemma,
        surface: body.surface,
        click_count: nextCount,
        rank_color: rankColor,
      });
    }

    return NextResponse.json({ click_count: nextCount, rank_color: rankColor });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update word click' },
      { status: 500 },
    );
  }
}
