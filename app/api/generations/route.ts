import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sourceContent } = await req.json();

    const { data: generation, error } = await supabase
      .from('generations')
      .insert({
        user_id: user.id,
        source_content: sourceContent,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ generation });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}