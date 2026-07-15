import React, { useState, useEffect } from 'react';
import { DatabaseState, Journal, Mood, Gratitude, Dream } from '../types';
import { Plus, BookOpen, Smile, Heart, Image as ImageIcon, Sparkles, Trash2, Calendar, AlertCircle, FileText } from 'lucide-react';

interface JournalSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddJournal: (title: string, dreamId: string, content: string, imageFile: File | null) => void;
  onAddMood: (score: number, note: string) => void;
  onAddGratitude: (content: string) => void;
  onDeleteJournal: (id: string) => void;
  user: any;
}

export default function JournalSection({
  state,
  activeWorkspaceId,
  onAddJournal,
  onAddMood,
  onAddGratitude,
  onDeleteJournal,
  user,
}: JournalSectionProps) {
  // Navigation tabs inside Journal
  const [activeSubTab, setActiveSubTab] = useState<'journal' | 'mood' | 'gratitude'>('journal');

  // Journal form states
  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');
  const [journalDreamId, setJournalDreamId] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmittingJournal, setIsSubmittingJournal] = useState(false);

  // Mood form states
  const [moodScore, setMoodScore] = useState<number>(3);
  const [moodNote, setMoodNote] = useState('');
  const [isMoodLoggedToday, setIsMoodLoggedToday] = useState(false);

  // Gratitude states
  const [gratitudeText, setGratitudeText] = useState('');

  // Active workspace dreams
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);

  // Active workspace journals
  const activeJournals = state.journals.filter(j => {
    const dream = state.dreams.find(d => d.id === j.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    // Check if mood is logged today
    const loggedToday = state.moods.some(m => m.date === todayStr);
    setIsMoodLoggedToday(loggedToday);
  }, [state.moods, todayStr]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Maksimal ukuran file gambar adalah 10 MB.');
        return;
      }
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleJournalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle.trim() || !journalContent.trim() || !journalDreamId) return;

    setIsSubmittingJournal(true);
    try {
      await onAddJournal(journalTitle.trim(), journalDreamId, journalContent.trim(), selectedImage);
      setJournalTitle('');
      setJournalContent('');
      setJournalDreamId('');
      setSelectedImage(null);
      setImagePreview(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingJournal(false);
    }
  };

  const handleMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMood(moodScore, moodNote.trim());
    setMoodNote('');
    setIsMoodLoggedToday(true);
  };

  const handleGratitudeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gratitudeText.trim()) return;
    onAddGratitude(gratitudeText.trim());
    setGratitudeText('');
  };

  // Business rule: Data Mood dan Gratitude tidak bisa diedit setelah lewat 24 jam.
  const isExpired = (createdAtStr: string) => {
    const createdTime = new Date(createdAtStr).getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return Date.now() - createdTime > twentyFourHours;
  };

  const moodEmojis: Record<number, string> = {
    1: '😢',
    2: '😕',
    3: '😐',
    4: '🙂',
    5: '😄',
  };

  const moodLabels: Record<number, string> = {
    1: 'Sangat Sedih / Kecewa',
    2: 'Sedikit Kurang Baik',
    3: 'Biasa Saja',
    4: 'Cukup Baik / Produktif',
    5: 'Luar Biasa Bahagia!',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      
      {/* LEFT: Journal Sidebar tabs navigation */}
      <div className="lg:col-span-3 flex flex-col gap-2">
        <button
          id="btn-tab-journal-entry"
          onClick={() => setActiveSubTab('journal')}
          className={`flex items-center gap-3 p-4 rounded-full border text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'journal'
              ? 'bg-[#7C9A6E] text-white border-[#7C9A6E] shadow-sm'
              : 'bg-white border-[#E5E2D9] text-[#2D2D2D]/70 hover:text-[#2D2D2D]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Jurnal Harian</span>
        </button>

        <button
          id="btn-tab-mood-entry"
          onClick={() => setActiveSubTab('mood')}
          className={`flex items-center gap-3 p-4 rounded-full border text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'mood'
              ? 'bg-[#7C9A6E] text-white border-[#7C9A6E] shadow-sm'
              : 'bg-white border-[#E5E2D9] text-[#2D2D2D]/70 hover:text-[#2D2D2D]'
          }`}
        >
          <Smile className="h-4 w-4" />
          <span>Mood Tracker</span>
        </button>

        <button
          id="btn-tab-gratitude-entry"
          onClick={() => setActiveSubTab('gratitude')}
          className={`flex items-center gap-3 p-4 rounded-full border text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'gratitude'
              ? 'bg-[#7C9A6E] text-white border-[#7C9A6E] shadow-sm'
              : 'bg-white border-[#E5E2D9] text-[#2D2D2D]/70 hover:text-[#2D2D2D]'
          }`}
        >
          <Heart className="h-4 w-4" />
          <span>Gratitude Journal</span>
        </button>
      </div>

      {/* RIGHT: Selected Tab Editor & History */}
      <div className="lg:col-span-9 bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
        
        {/* TAB 1: JURNAL HARIAN */}
        {activeSubTab === 'journal' && (
          <div>
            <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#7C9A6E]" />
              Tulis & Catat Perjalanan Impian
            </h3>

            {/* Journal Input Form */}
            <form onSubmit={handleJournalSubmit} className="mb-8 p-6 bg-[#F5F2EA]/40 border border-[#E5E2D9] rounded-[20px] flex flex-col gap-4">
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Jurnal Refleksi Baru
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="journal-title-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Judul Jurnal</label>
                  <input
                    id="journal-title-input"
                    type="text"
                    required
                    placeholder="Misal: Langkah pertama DP rumah hari ini!"
                    value={journalTitle}
                    onChange={(e) => setJournalTitle(e.target.value)}
                    className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                    maxLength={60}
                  />
                </div>

                <div>
                  <label htmlFor="journal-dream-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Hubungkan ke Impian</label>
                  <select
                    id="journal-dream-selector"
                    required
                    value={journalDreamId}
                    onChange={(e) => setJournalDreamId(e.target.value)}
                    className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full cursor-pointer focus:outline-none focus:border-[#7C9A6E]"
                  >
                    <option value="">-- Pilih Impian --</option>
                    {workspaceDreams.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="journal-content-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Isi Jurnal Catatan</label>
                <textarea
                  id="journal-content-input"
                  required
                  placeholder="Bagikan emosi, kejadian, keberhasilan, pelajaran, atau kenangan tentang impian Anda..."
                  value={journalContent}
                  onChange={(e) => setJournalContent(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-3 text-xs bg-white focus:outline-none focus:border-[#7C9A6E] rounded-[16px]"
                  rows={4}
                  maxLength={1000}
                />
              </div>

              {/* Upload image for journal */}
              <div>
                <label htmlFor="journal-image-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2 flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4" />
                  Sertakan Gambar Catatan (Opsional, Maks 10 MB)
                </label>
                <input
                  id="journal-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-[#FDFBF7] rounded-full cursor-pointer focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:uppercase file:tracking-wider file:font-bold file:bg-[#7C9A6E] file:text-white hover:file:opacity-90"
                />

                {imagePreview && (
                  <div className="mt-4 relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Pratinjau Jurnal"
                      className="h-28 w-28 object-cover rounded-[16px] border border-[#E5E2D9] shadow-xs"
                    />
                    <button
                      id="btn-remove-journal-preview"
                      type="button"
                      onClick={() => {
                        setSelectedImage(null);
                        setImagePreview(null);
                      }}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 shadow-sm cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <button
                id="btn-submit-journal"
                type="submit"
                disabled={isSubmittingJournal}
                className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingJournal ? 'Mengunggah & Menyimpan...' : 'Simpan Cerita Jurnal'}
              </button>
            </form>

            {/* Journals List Grid */}
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
              <FileText className="h-4 w-4" /> Riwayat Catatan ({activeJournals.length})
            </h4>

            {activeJournals.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9]">
                <AlertCircle className="h-6 w-6 text-[#7C9A6E]/40 mx-auto mb-2" />
                <p className="text-xs text-[#4A4A4A] opacity-70">Belum ada jurnal yang ditulis di Workspace ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeJournals.map(journal => {
                  const dream = state.dreams.find(d => d.id === journal.dream_id);
                  return (
                    <div key={journal.id} className="p-5 bg-[#F5F2EA]/10 border border-[#E5E2D9] rounded-[20px] flex flex-col justify-between group hover:bg-[#F5F2EA]/20 transition-all">
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <span className="bg-[#F5F2EA] text-[#7C9A6E] text-[9px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded border border-[#E5E2D9]/60">
                            {dream?.name}
                          </span>
                          <button
                            id={`btn-delete-journal-${journal.id}`}
                            onClick={() => {
                              const confirmed = window.confirm('Apakah Anda yakin ingin menghapus catatan jurnal ini?');
                              if (confirmed) onDeleteJournal(journal.id);
                            }}
                            className="p-1 text-[#A09E94] hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all cursor-pointer border border-transparent hover:border-red-100 hover:bg-red-50 rounded-full"
                            title="Hapus Jurnal"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {journal.image_url && (
                          <img
                            src={journal.image_url}
                            alt="Visual"
                            className="w-full h-32 object-cover rounded-[16px] border border-[#E5E2D9] mb-3"
                          />
                        )}

                        <h5 className="text-xs font-semibold text-[#2D2D2D] mb-1">{journal.title}</h5>
                        <p className="text-xs text-[#4A4A4A] leading-relaxed whitespace-pre-wrap">{journal.content}</p>
                      </div>

                      <div className="mt-4 pt-2.5 border-t border-[#E5E2D9]/40 flex items-center gap-1.5 text-[9px] uppercase tracking-wider font-bold text-[#A09E94]">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(journal.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MOOD TRACKER */}
        {activeSubTab === 'mood' && (
          <div>
            <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
              <Smile className="h-4 w-4 text-[#7C9A6E]" />
              Catat & Monitor Suasana Hati
            </h3>

            {isMoodLoggedToday ? (
              <div className="p-5 bg-green-50 text-green-800 text-xs font-semibold rounded-[20px] border border-green-200 flex items-center gap-3 mb-6">
                <Smile className="h-5 w-5 shrink-0" />
                <span>Luar biasa! Perasaan Anda hari ini sudah terekam di sistem. Monitor perubahan emosi Anda di halaman Laporan (Reports).</span>
              </div>
            ) : (
              <form onSubmit={handleMoodSubmit} className="mb-8 p-6 bg-[#F5F2EA]/40 border border-[#E5E2D9] rounded-[20px] flex flex-col gap-4">
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E]">Bagaimana perasaan Anda secara keseluruhan hari ini?</h4>
                
                <div className="flex flex-wrap items-center justify-start gap-3">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      id={`btn-page-mood-${score}`}
                      key={score}
                      type="button"
                      onClick={() => setMoodScore(score)}
                      className={`h-14 w-14 rounded-[16px] border flex flex-col items-center justify-center transition-all cursor-pointer hover:scale-105 ${
                        moodScore === score
                          ? 'bg-[#7C9A6E] border-[#7C9A6E] text-white shadow-sm'
                          : 'bg-white border-[#E5E2D9] hover:border-[#7C9A6E]'
                      }`}
                    >
                      <span className="text-2xl">{moodEmojis[score]}</span>
                    </button>
                  ))}
                </div>

                <div className="bg-white p-4 rounded-[16px] border border-[#E5E2D9] text-xs font-semibold text-[#4A4A4A]">
                  Perasaan: <span className="font-extrabold text-[#7C9A6E] uppercase tracking-wider text-[11px] ml-1">{moodLabels[moodScore]}</span>
                </div>

                <div>
                  <label htmlFor="mood-note-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Catatan Singkat (Opsional)</label>
                  <input
                    id="mood-note-input"
                    type="text"
                    placeholder="Mengapa Anda merasakan hal tersebut hari ini? (Max 100 karakter)"
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                    maxLength={100}
                  />
                </div>

                <button
                  id="btn-submit-mood"
                  type="submit"
                  className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all cursor-pointer"
                >
                  Rekam Perasaan
                </button>
              </form>
            )}

            {/* Mood History List */}
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">Riwayat Catatan Mood (7 Hari Terakhir)</h4>
            <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
              {state.moods.slice(0, 7).map(mood => {
                const expired = isExpired(mood.created_at);
                return (
                  <div key={mood.id} className="p-4 bg-[#F5F2EA]/10 border border-[#E5E2D9] rounded-[20px] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl shrink-0">{moodEmojis[mood.score]}</span>
                      <div>
                        <p className="text-xs font-bold text-[#2D2D2D] leading-tight">{moodLabels[mood.score]}</p>
                        <p className="text-[10px] text-[#4A4A4A] opacity-70 italic mt-0.5">"{mood.note || 'Tidak ada catatan'}"</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-[#A09E94] block">{new Date(mood.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                      {expired && (
                        <span className="text-[8px] uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 border border-amber-200 rounded font-bold mt-1 inline-block">Terkunci (24 Jam)</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: GRATITUDE JOURNAL */}
        {activeSubTab === 'gratitude' && (
          <div>
            <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
              <Heart className="h-4 w-4 text-[#7C9A6E]" />
              Gratitude Journal (Catat Syukur)
            </h3>

            {/* Gratitude input */}
            <form onSubmit={handleGratitudeSubmit} className="mb-8 p-4 bg-[#F5F2EA]/40 border border-[#E5E2D9] rounded-full flex items-center gap-3">
              <div className="flex-grow">
                <input
                  id="gratitude-text-input"
                  type="text"
                  required
                  placeholder="Hal kecil apa yang paling Anda syukuri hari ini? (misal: Selesai tepat waktu)"
                  value={gratitudeText}
                  onChange={(e) => setGratitudeText(e.target.value)}
                  className="w-full border-0 px-4 py-2 text-xs bg-transparent focus:outline-none focus:ring-0"
                  maxLength={100}
                />
              </div>
              <button
                id="btn-submit-gratitude"
                type="submit"
                className="px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all shrink-0 cursor-pointer"
              >
                Simpan
              </button>
            </form>

            {/* Gratitude History */}
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">Daftar Rasa Syukur Anda</h4>
            
            {state.gratitude.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9]">
                <AlertCircle className="h-6 w-6 text-[#7C9A6E]/40 mx-auto mb-2" />
                <p className="text-xs text-[#4A4A4A] opacity-70">Syukur harian belum diisi. Luangkan 1 menit untuk mencatat hal baik hari ini!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                {state.gratitude.map(item => {
                  const expired = isExpired(item.created_at);
                  return (
                    <div key={item.id} className="p-4 bg-[#FDFBF7] border border-[#E5E2D9] rounded-[20px] flex items-start gap-3">
                      <Heart className="h-4 w-4 text-[#7C9A6E] shrink-0 mt-0.5" />
                      <div className="flex-grow">
                        <p className="text-xs font-semibold text-[#2D2D2D] leading-relaxed">"{item.content}"</p>
                        <div className="flex items-center gap-2 mt-1.5 text-[9px] uppercase tracking-wider font-bold text-[#A09E94]">
                          <span>{new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                          {expired && (
                            <span className="text-[8px] uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 border border-amber-200 rounded font-bold">Terkunci</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
