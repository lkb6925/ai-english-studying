import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import type { RankRule } from '@/lib/types';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('rank_rules')
      .select('id, rank_color, min_click_count, max_click_count')
      .order('min_click_count', { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json({ rules: (data ?? []) as RankRule[] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load rank rules' },
      { status: 500 },
    );
  }
}
