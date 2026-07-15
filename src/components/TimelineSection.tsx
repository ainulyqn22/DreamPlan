import { DatabaseState } from '../types';
import { Calendar, CheckCircle2, Sparkles, Smile, BookOpen, AlertCircle } from 'lucide-react';

interface TimelineSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
}

interface TimelineEvent {
  id: string;
  type: 'dream' | 'checklist' | 'mood' | 'journal' | 'reflection';
  date: string; // YYYY-MM-DD or full ISO
  title: string;
  description: string;
  meta?: string;
}

export default function TimelineSection({ state, activeWorkspaceId }: TimelineSectionProps) {
  // Aggregate events across multiple tables for active workspace
  const getTimelineEvents = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    // 1. Dream events
    state.dreams
      .filter(d => d.workspace_id === activeWorkspaceId)
      .forEach(d => {
        events.push({
          id: `ev-dream-${d.id}`,
          type: 'dream',
          date: d.created_at,
          title: `Impian Baru Dirancang: ${d.name}`,
          description: d.description || 'Impian terdaftar dalam draft.',
          meta: `Kategori: ${d.category}`,
        });

        if (d.status === 'completed') {
          events.push({
            id: `ev-dream-comp-${d.id}`,
            type: 'dream',
            date: d.updated_at,
            title: `🏆 IMPIAN TERCAPAI: ${d.name}!`,
            description: `Selamat! Anda telah merampungkan seluruh perjalanan menuju impian besar Anda. Seluruh kenangan dan blueprint kini diarsipkan dalam Memory Box.`,
            meta: `Kategori: ${d.category}`,
          });
        }
      });

    // 2. Checklist events (completed checklists only)
    state.checklists
      .filter(c => {
        const d = state.dreams.find(dream => dream.id === c.dream_id);
        return d && d.workspace_id === activeWorkspaceId && c.completed;
      })
      .forEach(c => {
        events.push({
          id: `ev-chk-${c.id}`,
          type: 'checklist',
          date: c.completed_at || c.updated_at,
          title: `Tugas Harian Terselesaikan`,
          description: `Mencentang tugas: "${c.title}"`,
          meta: `Tenggat awal: ${c.due_date}`,
        });
      });

    // 3. Mood events
    state.moods.forEach(m => {
      const moodEmojis: Record<number, string> = { 1: '😢', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };
      events.push({
        id: `ev-mood-${m.id}`,
        type: 'mood',
        date: m.created_at,
        title: `Mencatat Suasana Hati: ${moodEmojis[m.score] || '😐'}`,
        description: m.note ? `Catatan emosi harian: "${m.note}"` : 'Merekam mood harian ke sistem.',
      });
    });

    // 4. Journals
    state.journals
      .filter(j => {
        const d = state.dreams.find(dream => dream.id === j.dream_id);
        return d && d.workspace_id === activeWorkspaceId;
      })
      .forEach(j => {
        events.push({
          id: `ev-journal-${j.id}`,
          type: 'journal',
          date: j.created_at,
          title: `Menulis Cerita Jurnal: ${j.title}`,
          description: j.content.length > 140 ? `${j.content.slice(0, 140)}...` : j.content,
        });
      });

    // 5. Reflections
    state.reflections
      .filter(r => {
        const d = state.dreams.find(dream => dream.id === r.dream_id);
        return d && d.workspace_id === activeWorkspaceId;
      })
      .forEach(r => {
        events.push({
          id: `ev-ref-${r.id}`,
          type: 'reflection',
          date: r.created_at,
          title: `Mengisi Lembar Refleksi ${r.type === 'weekly' ? 'Mingguan' : 'Bulanan'}`,
          description: `Melakukan evaluasi berkala menuju impian Anda.`,
        });
      });

    // Sort events from newest to oldest
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const events = getTimelineEvents();

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'dream':
        return <Sparkles className="h-4 w-4 text-[#7C9A6E]" />;
      case 'checklist':
        return <CheckCircle2 className="h-4 w-4 text-[#7C9A6E]" />;
      case 'mood':
        return <Smile className="h-4 w-4 text-[#7C9A6E]" />;
      case 'journal':
        return <BookOpen className="h-4 w-4 text-[#7C9A6E]" />;
      case 'reflection':
        return <Calendar className="h-4 w-4 text-[#7C9A6E]" />;
      default:
        return <Sparkles className="h-4 w-4 text-[#7C9A6E]" />;
    }
  };

  const getEventBg = (type: string) => {
    switch (type) {
      case 'dream':
        return 'bg-amber-50 border-amber-200';
      case 'checklist':
        return 'bg-emerald-50 border-emerald-200';
      case 'mood':
        return 'bg-amber-50/50 border-amber-100';
      case 'journal':
        return 'bg-blue-50 border-blue-100';
      case 'reflection':
        return 'bg-rose-50 border-rose-100';
      default:
        return 'bg-[#F5F2EA] border-[#E5E2D9]';
    }
  };

  return (
    <div className="bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm text-left max-w-2xl mx-auto">
      <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
        <Calendar className="h-4 w-4 text-[#7C9A6E]" />
        Linimasa Perjalanan Hidup (Timeline)
      </h3>

      {events.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[#E5E2D9] bg-[#F5F2EA]/40 rounded-[20px] p-8">
          <AlertCircle className="h-8 w-8 text-[#7C9A6E]/40 mx-auto mb-2" />
          <h4 className="text-xs uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-2">Linimasa Kosong</h4>
          <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm mx-auto leading-relaxed">Terus lakukan tindakan harian, catat perasaan, dan rancang impian Anda agar linimasa ini penuh dengan petualangan hidup Anda!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 relative pl-6 border-l border-[#E5E2D9]/60 ml-4 py-2">
          {events.map((ev) => (
            <div key={ev.id} className="relative group">
              {/* Timeline dot handle */}
              <div className={`absolute -left-[37px] top-1 h-8 w-8 rounded-full flex items-center justify-center border shadow-2xs group-hover:scale-105 transition-transform ${getEventBg(ev.type)}`}>
                {getEventIcon(ev.type)}
              </div>

              {/* Event card */}
              <div className="p-5 bg-[#F5F2EA]/10 border border-[#E5E2D9]/50 rounded-[20px] shadow-2xs hover:border-[#7C9A6E]/50 hover:bg-[#F5F2EA]/20 transition-all text-left">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h4 className="text-xs font-semibold text-[#2D2D2D]">{ev.title}</h4>
                  <span className="text-[9px] text-[#A09E94] font-bold shrink-0">
                    {new Date(ev.date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs text-[#4A4A4A] leading-relaxed whitespace-pre-wrap">{ev.description}</p>
                {ev.meta && (
                  <span className="inline-block mt-2 text-[8px] font-bold uppercase tracking-wider text-[#7C9A6E] bg-[#FDFBF7] border border-[#E5E2D9]/60 px-2.5 py-0.5 rounded-full">
                    {ev.meta}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
