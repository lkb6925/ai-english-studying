import { NextResponse } from 'next/server';

import { computeRankFromRules } from '@/lib/rank';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { RankRule, WordClickResponse } from '@/lib/types';

type WordClickRequest = {
  lemma: string;
  surface: string;
};

type ExistingWord = {
  id: string;
  click_count: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as WordClickRequest;
    if (!body.lemma || !body.surface) {
      return NextResponse.json({ error: 'lemma and surface are required.' }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: rulesData, error: ruleError } = await supabase
      .from('rank_rules')
      .select('id, rank_color, min_click_count, max_click_count')
      .order('min_click_count', { ascending: true });

    if (ruleError || !rulesData || rulesData.length === 0) {
      return NextResponse.json({ error: 'rank_rules not configured' }, { status: 500 });
    }

    const rankRules = rulesData as RankRule[];

    const { data: existing, error: existingError } = await supabase
      .from('user_words')
      .select('id, click_count')
      .eq('user_id', user.id)
      .eq('lemma', body.lemma)
      .maybeSingle<ExistingWord>();

    if (existingError) {
      return NextResponse.json({ error: existingError.message }, { status: 500 });
    }

    const nextClickCount = (existing?.click_count ?? 0) + 1;
    const rankColor = computeRankFromRules(nextClickCount, rankRules);

    if (existing) {
      const { error: updateError } = await supabase
        .from('user_words')
        .update({
          click_count: nextClickCount,
          rank_color: rankColor,
          surface: body.surface,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
    } else {
      const { error: insertError } = await supabase.from('user_words').insert({
        user_id: user.id,
        lemma: body.lemma,
        surface: body.surface,
        click_count: nextClickCount,
        rank_color: rankColor,
      });

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    const response: WordClickResponse = {
      clickCount: nextClickCount,
      rankColor,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
