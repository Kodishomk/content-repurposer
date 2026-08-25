import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@/lib/supabase/server';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const PROMPTS: Record<string, string> = {
  twitter: `Repurpose the following article into an engaging 5-7 tweet X/Twitter thread. Use clear spacing, engaging hooks, and numbered tweets (1/, 2/, etc.). Do not include meta text or commentary outside the thread content.`,
  linkedin: `Repurpose the following article into a high-converting, professional LinkedIn post. Use concise paragraphs, bullet points for key takeaways, strong line breaks, and 3-5 relevant hashtags at the bottom.`,
  email: `Repurpose the following article into a catchy Email Newsletter Blurb. Include a Subject Line, Preheader text, a short engaging summary body (2-3 paragraphs), and a clear call-to-action link placeholder [Read Full Article].`,
  video_hooks: `Extract 5 short video hook ideas (for TikTok/Reels/Shorts) based on this article. Format each hook as:
1. Hook Text: "..." | Visual/Delivery Tip: ...`
};

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sourceContent, outputType, generationId } = await req.json();

    if (!sourceContent || !outputType || !generationId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const systemInstruction = PROMPTS[outputType];
    if (!systemInstruction) {
      return NextResponse.json({ error: 'Invalid output type' }, { status: 400 });
    }

    // Call Gemini 3.6 Flash
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: `${systemInstruction}\n\n--- SOURCE CONTENT ---\n${sourceContent}` }
          ]
        }
      ]
    });

    const generatedText = response.text || 'Failed to generate content.';

    // Save individual generated output row to Supabase
    const { data: savedOutput, error: dbError } = await supabase
      .from('generated_outputs')
      .insert({
        generation_id: generationId,
        output_type: outputType,
        content: generatedText,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, output: savedOutput });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}