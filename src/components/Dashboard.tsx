import React, { useState, useEffect } from 'react';
import { DatabaseState, Dream, Checklist, Mood } from '../types';
import { DAILY_WISDOM_QUOTES } from '../lib/seed';
import { Smile, CheckCircle2, Circle, AlertCircle, Quote, Plus, Heart, Sparkles, TrendingUp, Calendar, BookOpen, Edit2 } from 'lucide-react';

interface DashboardProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onToggleChecklist: (id: string) => void;
  onQuickMood: (score: number, note: string) => void;
  onNavigateTab: (tab: string) => void;
  user: any;
}

export default function Dashboard({
  state,
  activeWorkspaceId,
  onToggleChecklist,
  onQuickMood,
  onNavigateTab,
  user
}: DashboardProps) {
  // Daily wisdom selection
  const [wisdom, setWisdom] = useState({ quote: '', author: '' });
  const [showWisdomModal, setShowWisdomModal] = useState(false);
  const [customQuotes, setCustomQuotes] = useState<Array<{ quote: string; author: string }>>([]);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteAuthor, setNewQuoteAuthor] = useState('');

  // Mood picker state
  const [quickMoodScore, setQuickMoodScore] = useState<number | null>(null);
  const [quickMoodNote, setQuickMoodNote] = useState('');
  const [moodSubmittedToday, setMoodSubmittedToday] = useState(false);

  useEffect(() => {
    // Load custom quotes from localStorage
    const saved = localStorage.getItem('dream_planner_custom_quotes');
    let allQuotes = [...DAILY_WISDOM_QUOTES];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCustomQuotes(parsed);
        allQuotes = [...allQuotes, ...parsed];
      } catch (e) {
        console.error('Error loading custom quotes', e);
      }
    }

    // Pick a random quote based on current day so it changes once a day, or is randomized
    const day = new Date().getDate();
    const index = (day * 7) % allQuotes.length;
    setWisdom(allQuotes[index] || DAILY_WISDOM_QUOTES[0]);

    // Check if mood is already logged today
    const todayStr = new Date().toISOString().split('T')[0];
    const loggedToday = state.moods.some(m => m.date === todayStr);
    setMoodSubmittedToday(loggedToday);
  }, [state.moods]);

  // Get active workspace dreams
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);
  const activeDreams = workspaceDreams.filter(d => d.status === 'active');
  const topDreams = activeDreams.slice(0, 3);

  // Get today's checklist items (filtered by active workspace dreams)
  const todayStr = new Date().toISOString().split('T')[0];
  const todayChecklist = state.checklists.filter(c => {
    // Must belong to a dream in the active workspace
    const dream = state.dreams.find(d => d.id === c.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId && c.due_date === todayStr;
  });

  // Calculate top dreams progress
  const getDreamProgress = (dreamId: string) => {
    const dreamChecklists = state.checklists.filter(c => c.dream_id === dreamId);
    if (dreamChecklists.length === 0) return 0;
    const completed = dreamChecklists.filter(c => c.completed).length;
    return Math.round((completed / dreamChecklists.length) * 100);
  };

  // Weekly mood summary (last 7 days)
  const getWeeklyMoods = () => {
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const mood = state.moods.find(m => m.date === date);
      return {
        date,
        dayName: new Date(date).toLocaleDateString('id-ID', { weekday: 'short' }),
        score: mood ? mood.score : null,
      };
    });
  };

  const weeklyMoodData = getWeeklyMoods();
  const moodEmojis: Record<number, string> = {
    1: '😢',
    2: '😕',
    3: '😐',
    4: '🙂',
    5: '😄',
  };
  const moodColors: Record<number, string> = {
    1: 'bg-red-200 border-red-300 text-red-800',
    2: 'bg-orange-200 border-orange-300 text-orange-800',
    3: 'bg-amber-200 border-amber-300 text-amber-800',
    4: 'bg-lime-200 border-lime-300 text-lime-800',
    5: 'bg-green-200 border-green-300 text-green-800',
  };

  // Handle saving new custom quote
  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;
    const author = newQuoteAuthor.trim() || 'Anonim';
    const updated = [...customQuotes, { quote: newQuoteText.trim(), author }];
    setCustomQuotes(updated);
    localStorage.setItem('dream_planner_custom_quotes', JSON.stringify(updated));
    setNewQuoteText('');
    setNewQuoteAuthor('');
    setWisdom({ quote: newQuoteText.trim(), author });
    setShowWisdomModal(false);
  };

  const handleQuickMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMoodScore) return;
    onQuickMood(quickMoodScore, quickMoodNote.trim());
    setQuickMoodScore(null);
    setQuickMoodNote('');
    setMoodSubmittedToday(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Daily Wisdom, Top Dreams, Quick Actions */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        
        {/* Daily Wisdom Widget */}
        <div className="relative bg-white border border-[#E5E2D9] p-8 rounded-[32px] shadow-sm overflow-hidden flex flex-col justify-between min-h-[160px]">
          <div className="absolute right-4 top-4 opacity-5 text-[#7C9A6E]">
            <Quote className="h-20 w-20 transform rotate-180" />
          </div>
          <div className="relative z-10 flex-grow">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#7C9A6E] font-bold">
                <Sparkles className="h-3.5 w-3.5 text-[#7C9A6E]" /> Daily Wisdom
              </span>
              <button
                id="btn-edit-wisdom"
                onClick={() => setShowWisdomModal(true)}
                className="p-1.5 rounded-full text-[#7C9A6E] hover:bg-[#F5F2EA] transition-all cursor-pointer"
                title="Sesuaikan Kutipan"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xl font-serif italic leading-relaxed text-[#4A4A4A]">
              &ldquo;{wisdom.quote}&rdquo;
            </p>
          </div>
          <p className="mt-4 text-[10px] text-[#A09E94] uppercase tracking-wider flex items-center gap-1">
            <span className="h-[1px] w-4 bg-[#7C9A6E]/50"></span>
            — {wisdom.author}
          </p>
        </div>

        {/* Top 3 Dreams Progress */}
        <div className="bg-white border border-[#E5E2D9] p-8 rounded-[32px] shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E]">
              Active Journeys
            </h3>
            <button
              id="btn-nav-dreams"
              onClick={() => onNavigateTab('dreams')}
              className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] opacity-60 hover:opacity-100 transition-all cursor-pointer"
            >
              View All
            </button>
          </div>

          {topDreams.length === 0 ? (
            <div className="py-10 text-center bg-[#F5F2EA]/40 rounded-[24px] border border-dashed border-[#E5E2D9]">
              <AlertCircle className="h-6 w-6 text-[#7C9A6E] mx-auto mb-2" />
              <p className="text-xs text-[#2D2D2D] font-medium opacity-70">Belum ada impian aktif di Workspace ini</p>
              <button
                id="btn-add-first-dream"
                onClick={() => onNavigateTab('dreams')}
                className="mt-4 bg-[#7C9A6E] text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                Buat Impian Pertama
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {topDreams.map((dream) => {
                const pct = getDreamProgress(dream.id);
                return (
                  <div key={dream.id} className="bg-white p-6 rounded-[24px] border border-[#E5E2D9] space-y-4">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-sm text-[#2D2D2D]">{dream.name}</h4>
                      <span className="text-[10px] bg-[#F5F2EA] px-2 py-0.5 rounded text-[#7C9A6E] font-semibold">{dream.category}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full bg-[#F5F2EA] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#7C9A6E] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-right opacity-50 font-semibold">{pct}% Complete</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white border border-[#E5E2D9] p-8 rounded-[32px] shadow-sm">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Tombol Pintasan
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              id="btn-quick-journal"
              onClick={() => onNavigateTab('journal')}
              className="flex flex-col items-center justify-center p-4 bg-[#F5F2EA]/50 hover:bg-[#F5F2EA] border border-[#E5E2D9] rounded-[20px] transition-all gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-white rounded-full text-[#7C9A6E] group-hover:scale-110 transition-transform border border-[#E5E2D9]">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D2D2D]">Jurnal</span>
            </button>

            <button
              id="btn-quick-checklist"
              onClick={() => onNavigateTab('checklist')}
              className="flex flex-col items-center justify-center p-4 bg-[#F5F2EA]/50 hover:bg-[#F5F2EA] border border-[#E5E2D9] rounded-[20px] transition-all gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-white rounded-full text-[#7C9A6E] group-hover:scale-110 transition-transform border border-[#E5E2D9]">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D2D2D]">Tugas</span>
            </button>

            <button
              id="btn-quick-calendar"
              onClick={() => onNavigateTab('checklist')}
              className="flex flex-col items-center justify-center p-4 bg-[#F5F2EA]/50 hover:bg-[#F5F2EA] border border-[#E5E2D9] rounded-[20px] transition-all gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-white rounded-full text-[#7C9A6E] group-hover:scale-110 transition-transform border border-[#E5E2D9]">
                <Calendar className="h-4 w-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D2D2D]">Kalender</span>
            </button>

            <button
              id="btn-quick-finance"
              onClick={() => onNavigateTab('finance')}
              className="flex flex-col items-center justify-center p-4 bg-[#F5F2EA]/50 hover:bg-[#F5F2EA] border border-[#E5E2D9] rounded-[20px] transition-all gap-2 cursor-pointer group"
            >
              <div className="p-2 bg-white rounded-full text-[#7C9A6E] group-hover:scale-110 transition-transform border border-[#E5E2D9]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D2D2D]">Keuangan</span>
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Checklist Hari Ini, Weekly Mood Tracker */}
      <div className="flex flex-col gap-6">
        
        {/* Today's Checklist Widget */}
        <div className="bg-white border border-[#E5E2D9] p-8 rounded-[32px] shadow-sm flex flex-col justify-between h-full min-h-[300px]">
          <div>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#E5E2D9]/40">
              <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#7C9A6E]" />
                Today's Ritual
              </h3>
              <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EA] text-[#7C9A6E] px-2.5 py-0.5 rounded-full border border-[#E5E2D9]/60 font-extrabold">
                {todayChecklist.filter(c => c.completed).length}/{todayChecklist.length}
              </span>
            </div>

            {todayChecklist.length === 0 ? (
              <div className="py-12 text-center">
                <AlertCircle className="h-6 w-6 text-[#7C9A6E] mx-auto mb-2 opacity-50" />
                <p className="text-xs text-[#2D2D2D]/60 font-semibold uppercase tracking-wider">Bebas tugas hari ini.</p>
                <button
                  id="btn-nav-add-checklist"
                  onClick={() => onNavigateTab('checklist')}
                  className="mt-3 text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] hover:underline cursor-pointer"
                >
                  Kelola checklist di sini
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 max-h-[220px] overflow-y-auto pr-1">
                {todayChecklist.map((item) => (
                  <button
                    id={`btn-toggle-checklist-${item.id}`}
                    key={item.id}
                    onClick={() => onToggleChecklist(item.id)}
                    className="flex items-center text-left gap-4 p-1.5 transition-all cursor-pointer w-full group"
                  >
                    {item.completed ? (
                      <div className="w-5 h-5 border-2 border-[#7C9A6E] rounded bg-[#7C9A6E] flex items-center justify-center transition-all">
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-5 h-5 border-2 border-[#7C9A6E]/30 rounded group-hover:border-[#7C9A6E] transition-all"></div>
                    )}
                    <span className={`text-sm font-medium transition-all ${item.completed ? 'line-through text-[#4A4A4A]/40' : 'text-[#4A4A4A]'}`}>
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            id="btn-nav-all-checklists"
            onClick={() => onNavigateTab('checklist')}
            className="w-full text-center py-3 bg-[#F5F2EA]/60 hover:bg-[#F5F2EA] text-[10px] font-bold uppercase tracking-widest text-[#7C9A6E] rounded-full border border-[#E5E2D9] mt-6 transition-all cursor-pointer"
          >
            Kelola Semua Checklist
          </button>
        </div>

        {/* Weekly Mood Tracker */}
        <div className="bg-white border border-[#E5E2D9] p-8 rounded-[32px] shadow-sm">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 flex items-center gap-2">
            <Smile className="h-4 w-4 text-[#7C9A6E]" />
            Weekly Mood
          </h3>

          <div className="grid grid-cols-7 gap-1.5 mb-6">
            {weeklyMoodData.map((m, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <span className="text-[10px] text-[#A09E94] font-bold uppercase tracking-wider">{m.dayName}</span>
                <div
                  className={`h-9 w-9 flex items-center justify-center rounded-full border text-base font-bold transition-all shadow-xs ${
                    m.score ? moodColors[m.score] : 'bg-[#F5F2EA]/40 border-[#E5E2D9] text-[#A09E94]/40 border-dashed'
                  }`}
                  title={m.score ? `Skor: ${m.score}` : 'Belum diisi'}
                >
                  {m.score ? moodEmojis[m.score] : '?'}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Log Mood Form */}
          {moodSubmittedToday ? (
            <div className="p-4 bg-[#F5F2EA]/40 text-[#7C9A6E] text-xs font-semibold rounded-2xl border border-[#E5E2D9] flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7C9A6E]" />
              <span>Mencatat suasana hati Anda hari ini selesai.</span>
            </div>
          ) : (
            <form onSubmit={handleQuickMoodSubmit} className="border-t border-[#E5E2D9]/40 pt-4">
              <p className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4">Current Mood</p>
              
              <div className="flex items-center justify-between gap-1.5 mb-4">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    id={`btn-mood-score-${score}`}
                    key={score}
                    type="button"
                    onClick={() => setQuickMoodScore(score)}
                    className={`h-10 w-10 flex items-center justify-center rounded-full border text-lg transition-all cursor-pointer hover:scale-110 ${
                      quickMoodScore === score
                        ? 'bg-[#7C9A6E] border-[#7C9A6E] text-white shadow-md'
                        : 'bg-[#FDFBF7] border-[#E5E2D9] hover:border-[#7C9A6E]/40'
                    }`}
                  >
                    {moodEmojis[score]}
                  </button>
                ))}
              </div>

              {quickMoodScore && (
                <div className="flex flex-col gap-3">
                  <input
                    id="quick-mood-note"
                    type="text"
                    placeholder="Tuliskan catatan singkat perasaanmu hari ini..."
                    value={quickMoodNote}
                    onChange={(e) => setQuickMoodNote(e.target.value)}
                    className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-[#FDFBF7] rounded-full"
                    maxLength={100}
                  />
                  <button
                    id="btn-submit-quick-mood"
                    type="submit"
                    className="w-full bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-full shadow-sm transition-all cursor-pointer"
                  >
                    Simpan Perasaan
                  </button>
                </div>
              )}
            </form>
          )}
        </div>

      </div>

      {/* Daily Wisdom Customizer Modal */}
      {showWisdomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs px-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-primary-100">
            <h3 className="text-lg font-bold font-display text-primary-950 mb-1">Sesuaikan Kata Bijak (Daily Wisdom)</h3>
            <p className="text-xs text-primary-700/80 mb-4">Ubah kata bijak hari ini, atau tambahkan koleksi kata bijak pribadi Anda.</p>
            
            <form onSubmit={handleAddQuote} className="flex flex-col gap-4">
              <div>
                <label htmlFor="quote-text" className="block text-xs font-semibold text-primary-900 mb-1">Kutipan Kata Mutiara</label>
                <textarea
                  id="quote-text"
                  required
                  placeholder="Misal: Kegagalan hari ini adalah bahan bakar kesuksesan hari esok."
                  value={newQuoteText}
                  onChange={(e) => setNewQuoteText(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  rows={3}
                  maxLength={160}
                />
              </div>

              <div>
                <label htmlFor="quote-author" className="block text-xs font-semibold text-primary-900 mb-1">Tokoh / Penulis</label>
                <input
                  id="quote-author"
                  type="text"
                  placeholder="Misal: Soekarno"
                  value={newQuoteAuthor}
                  onChange={(e) => setNewQuoteAuthor(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  maxLength={40}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-primary-100">
                <button
                  type="button"
                  onClick={() => setShowWisdomModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Terapkan & Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
