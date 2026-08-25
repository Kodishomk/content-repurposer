import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import { notFound } from 'next/navigation';

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: generation } = await supabase
    .from('generations')
    .select('*, generated_outputs(*)')
    .eq('id', id)
    .single();

  if (!generation) return notFound();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Source Content</h2>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
            {generation.source_content}
          </p>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold">Outputs ({generation.generated_outputs?.length || 0})</h2>

          <div className="space-y-4">
            {generation.generated_outputs?.map((output: any) => (
              <div key={output.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-semibold text-indigo-400 capitalize">{output.output_type.replace('_', ' ')}</h3>
                </div>
                <div className="whitespace-pre-wrap text-slate-300 text-sm leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
                  {output.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}