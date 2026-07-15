import React, { useState } from 'react';
import { DatabaseState, Reflection, Dream } from '../types';
import { Plus, BookOpen, Calendar, HelpCircle, Save, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

interface ReflectionSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddReflection: (dreamId: string, type: 'weekly' | 'monthly', qa: Array<{ q: string; a: string }>) => void;
}

const QUESTIONS = {
  weekly: [
    'Apa kemajuan terbesar yang Anda capai minggu ini menuju impian Anda?',
    'Apa rintangan atau hambatan terbesar yang menghalangi Anda minggu ini?',
    'Bagaimana Anda mengatasi rintangan tersebut, atau apa rencana Anda mengatasinya di minggu depan?',
    'Apa pelajaran berharga atau insight baru yang Anda temukan tentang diri Anda sendiri minggu ini?',
  ],
  monthly: [
    'Tinjau kembali progress satu bulan terakhir. Apakah arah perjalanannya sesuai ekspektasi?',
    'Bagaimana tingkat konsistensi Anda dalam menyelesaikan Checklist harian bulan ini? Apa yang perlu diperbaiki?',
    'Apakah rencana keuangan atau Saving Plan Anda berjalan aman bulan ini?',
    'Tuliskan satu pesan motivasi untuk diri Anda yang akan berjuang lagi di bulan depan.',
  ],
};

export default function ReflectionSection({
  state,
  activeWorkspaceId,
  onAddReflection,
}: ReflectionSectionProps) {
  const [dreamId, setDreamId] = useState('');
  const [reflectionType, setReflectionType] = useState<'weekly' | 'monthly'>('weekly');
  
  // Reflection Answers
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  // Active workspace dreams
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);

  // Active workspace reflections
  const activeReflections = state.reflections.filter(r => {
    const dream = state.dreams.find(d => d.id === r.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamId) return;

    const currentQuestions = QUESTIONS[reflectionType];
    const qa = currentQuestions.map(q => ({
      q,
      a: (answers[q] || '').trim(),
    }));

    // Check if any answer is empty
    if (qa.some(item => !item.a)) {
      alert('Tolong jawab semua pertanyaan reflektif terlebih dahulu.');
      return;
    }

    onAddReflection(dreamId, reflectionType, qa);
    setAnswers({});
    setDreamId('');
    setShowAddForm(false);
  };

  const handleAnswerChange = (question: string, text: string) => {
    setAnswers(prev => ({
      ...prev,
      [question]: text,
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      
      {/* LEFT: Reflection Creator */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
          <button
            id="btn-trigger-reflection"
            onClick={() => {
              setAnswers({});
              setShowAddForm(!showAddForm);
            }}
            className="w-full bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Mulai Refleksi Terjadwal</span>
          </button>

          {showAddForm && (
            <form onSubmit={handleCreateSubmit} className="mt-6 border-t border-[#E5E2D9]/40 pt-5 flex flex-col gap-4">
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Tinjau & Evaluasi Perjalanan
              </h4>

              <div>
                <label htmlFor="ref-dream-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Pilih Impian yang Direfleksikan</label>
                <select
                  id="ref-dream-selector"
                  required
                  value={dreamId}
                  onChange={(e) => setDreamId(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-[#FDFBF7] cursor-pointer focus:outline-none focus:border-[#7C9A6E] rounded-full"
                >
                  <option value="">-- Pilih Impian --</option>
                  {workspaceDreams.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ref-type-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Periode Refleksi</label>
                <select
                  id="ref-type-selector"
                  value={reflectionType}
                  onChange={(e) => {
                    setReflectionType(e.target.value as any);
                    setAnswers({});
                  }}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-[#FDFBF7] cursor-pointer focus:outline-none focus:border-[#7C9A6E] rounded-full"
                >
                  <option value="weekly">Refleksi Mingguan (Evaluasi Progress)</option>
                  <option value="monthly">Refleksi Bulanan (Audit Konsistensi & Keuangan)</option>
                </select>
              </div>

              <div className="border-t border-[#E5E2D9]/40 pt-4 flex flex-col gap-4">
                {QUESTIONS[reflectionType].map((q, idx) => (
                  <div key={idx} className="flex flex-col gap-2">
                    <label htmlFor={`answer-input-${idx}`} className="text-[10px] font-bold text-[#2D2D2D] flex gap-1.5 items-start leading-relaxed">
                      <HelpCircle className="h-4 w-4 text-[#7C9A6E] shrink-0 mt-0.5" />
                      <span>{q}</span>
                    </label>
                    <textarea
                      id={`answer-input-${idx}`}
                      required
                      placeholder="Tuliskan refleksi jujur dari hati Anda..."
                      value={answers[q] || ''}
                      onChange={(e) => handleAnswerChange(q, e.target.value)}
                      className="w-full border border-[#E5E2D9] px-4 py-3 text-xs bg-white focus:outline-none focus:border-[#7C9A6E] rounded-[16px]"
                      rows={3}
                      maxLength={400}
                    />
                  </div>
                ))}
              </div>

              <button
                id="btn-submit-reflection"
                type="submit"
                className="w-full bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-full shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Simpan Refleksi Privat</span>
              </button>
            </form>
          )}
        </div>

        <div className="bg-[#F5F2EA]/40 border border-[#E5E2D9] p-6 rounded-[24px] text-xs text-[#4A4A4A] leading-relaxed">
          <h4 className="font-extrabold text-[#7C9A6E] uppercase tracking-widest text-[10px] mb-3 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4" /> Mengapa Refleksi Penting?
          </h4>
          <p className="mb-3">Perjalanan hidup tidak hanya diukur dengan angka mutlak, tetapi juga emosi. Dengan melakukan evaluasi berkala, Anda dapat:</p>
          <ul className="list-disc pl-4 space-y-2 font-medium">
            <li>Memperbaiki strategi langkah aksi jika menemui hambatan baru.</li>
            <li>Mengapresiasi pencapaian kecil yang sering luput dari pandangan harian.</li>
            <li>Mencatat pola perasaan (mood) demi kestabilan mental selama berjuang.</li>
          </ul>
        </div>
      </div>

      {/* RIGHT: Historical Reflections Viewer */}
      <div className="lg:col-span-7 bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
        <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#7C9A6E]" />
          Riwayat Lembar Refleksi ({activeReflections.length})
        </h3>

        {activeReflections.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[#E5E2D9] bg-[#F5F2EA]/40 rounded-[20px] p-8">
            <AlertCircle className="h-8 w-8 text-[#7C9A6E]/40 mx-auto mb-3" />
            <h4 className="text-xs uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-2">Belum Ada Lembar Refleksi</h4>
            <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm mx-auto leading-relaxed">Pintu refleksi terbuka bagi mereka yang ingin belajar dari setiap proses. Mulai refleksi pertama Anda di panel sebelah kiri.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 max-h-[600px] overflow-y-auto pr-1">
            {activeReflections.map(ref => {
              const dream = state.dreams.find(d => d.id === ref.dream_id);
              let qaList: Array<{ q: string; a: string }> = [];
              try {
                qaList = JSON.parse(ref.questions_answers);
              } catch (e) {
                console.error(e);
              }

              return (
                <div key={ref.id} className="p-5 border border-[#E5E2D9] rounded-[20px] bg-[#F5F2EA]/10 hover:bg-[#F5F2EA]/20 transition-all">
                  <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#E5E2D9]/40">
                    <div>
                      <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded border ${
                        ref.type === 'weekly' 
                          ? 'bg-blue-50 border-blue-100 text-blue-800' 
                          : 'bg-amber-50 border-amber-100 text-amber-800'
                      }`}>
                        {ref.type === 'weekly' ? 'Mingguan' : 'Bulanan'}
                      </span>
                      <h4 className="text-xs font-semibold text-[#2D2D2D] mt-2">{dream?.name}</h4>
                    </div>
                    
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#A09E94] flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(ref.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3.5">
                    {qaList.map((item, idx) => (
                      <div key={idx} className="bg-white p-4 border border-[#E5E2D9]/50 rounded-[16px]">
                        <p className="text-xs font-semibold text-[#2D2D2D] mb-2 flex gap-1.5 leading-relaxed">
                          <CheckCircle2 className="h-4 w-4 text-[#7C9A6E] shrink-0 mt-0.5" />
                          <span>{item.q}</span>
                        </p>
                        <p className="text-xs text-[#4A4A4A] pl-5.5 leading-relaxed italic">"{item.a}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
