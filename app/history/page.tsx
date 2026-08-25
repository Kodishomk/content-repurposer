import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { Calendar, ChevronRight } from 'lucide-react';

export default async function HistoryPage() {
  const supabase = await createClient();

  const { data: generations } = await supabase
    .from('generations')
    .select('id, source_content, created_at, generated_outputs(count)')
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <h1 className="text-2xl font-bold">Generation History</h1>

        {!generations || generations.length === 0 ? (
          <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500">
            No past generations found. Create one on the dashboard!
          </div>
        ) : (
          <div className="space-y-3">
            {generations.map((gen: any) => (
              <Link
                key={gen.id}
                href={`/history/${gen.id}`}
                className="block p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                      {gen.source_content}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(gen.created_at).toLocaleDateString()}
                      </span>
                      <span>{gen.generated_outputs?.[0]?.count || 0} Outputs</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}