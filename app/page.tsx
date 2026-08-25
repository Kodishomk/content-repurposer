'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Sparkles, Copy, Check, Loader2, MessageCircle, BriefcaseBusiness, Mail, Video } from 'lucide-react';

const OUTPUT_OPTIONS = [
  { id: 'twitter', label: 'Twitter / X Thread', icon: MessageCircle },
  { id: 'linkedin', label: 'LinkedIn Post', icon: BriefcaseBusiness },
  { id: 'email', label: 'Email Newsletter Blurb', icon: Mail },
  { id: 'video_hooks', label: '5 Short Video Hook Ideas', icon: Video },
];

interface OutputState {
  type: string;
  label: string;
  status: 'pending' | 'loading' | 'completed' | 'error';
  content?: string;
  copied?: boolean;
  error?: string;
}

export default function Dashboard() {
  const [sourceContent, setSourceContent] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['twitter', 'linkedin']);
  const [outputs, setOutputs] = useState<OutputState[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleOption = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!sourceContent.trim() || selectedTypes.length === 0) return;

    setIsGenerating(true);

    // Initialize state card UI for each selected output
    const initialOutputs: OutputState[] = selectedTypes.map((typeId) => ({
      type: typeId,
      label: OUTPUT_OPTIONS.find((opt) => opt.id === typeId)?.label || typeId,
      status: 'loading',
    }));
    setOutputs(initialOutputs);

    try {
      // 1. Create parent generation record
      const res = await fetch('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceContent }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const generationId = data.generation.id;

      // 2. ORCHESTRATION: Fire parallel independent AI requests per output type
      selectedTypes.forEach(async (outputType) => {
        try {
          const itemRes = await fetch('/api/repurpose', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sourceContent,
              outputType,
              generationId,
            }),
          });

          const itemData = await itemRes.json();

          if (!itemRes.ok) throw new Error(itemData.error);

          // Update individual output card upon completion
          setOutputs((prev) =>
            prev.map((item) =>
              item.type === outputType
                ? { ...item, status: 'completed', content: itemData.output.content }
                : item
            )
          );
        } catch (err: any) {
          setOutputs((prev) =>
            prev.map((item) =>
              item.type === outputType
                ? { ...item, status: 'error', error: err.message || 'Generation failed' }
                : item
            )
          );
        }
      });
    } catch (err: any) {
      alert(`Error initializing generation: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (type: string, text: string) => {
    navigator.clipboard.writeText(text);
    setOutputs((prev) =>
      prev.map((item) => (item.type === type ? { ...item, copied: true } : item))
    );
    setTimeout(() => {
      setOutputs((prev) =>
        prev.map((item) => (item.type === type ? { ...item, copied: false } : item))
      );
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Source Content
            </h2>
            <textarea
              rows={10}
              placeholder="Paste your long-form article or blog post here..."
              value={sourceContent}
              onChange={(e) => setSourceContent(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm leading-relaxed"
            />

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-3">Select Desired Outputs</label>
              <div className="grid grid-cols-1 gap-2.5">
                {OUTPUT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isChecked = selectedTypes.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleOption(opt.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-sm font-medium transition ${
                        isChecked
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !sourceContent.trim() || selectedTypes.length === 0}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Generate Repurposed Content
            </button>
          </div>
        </div>

        {/* Right Column: Output Cards */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-semibold">Generated Outputs</h2>

          {outputs.length === 0 ? (
            <div className="border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-500">
              Select formats and click Generate to see live results stream in.
            </div>
          ) : (
            outputs.map((output) => (
              <div key={output.type} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-semibold text-indigo-400">{output.label}</h3>
                  {output.status === 'completed' && (
                    <button
                      onClick={() => copyToClipboard(output.type, output.content || '')}
                      className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-1.5 transition text-slate-300"
                    >
                      {output.copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {output.copied ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>

                {output.status === 'loading' && (
                  <div className="py-8 flex items-center justify-center gap-3 text-slate-400 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                    <span>Generating format...</span>
                  </div>
                )}

                {output.status === 'error' && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
                    {output.error}
                  </div>
                )}

                {output.status === 'completed' && (
                  <div className="whitespace-pre-wrap text-slate-300 text-sm leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
                    {output.content}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}