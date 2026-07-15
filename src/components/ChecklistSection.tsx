import React, { useState } from 'react';
import { DatabaseState, Checklist, Dream, Blueprint } from '../types';
import { Plus, CheckCircle2, Circle, Calendar, Trash2, AlertCircle, CalendarRange, Clock, Sparkles } from 'lucide-react';

interface ChecklistSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddChecklist: (title: string, dreamId: string, blueprintId: string, dueDate: string, syncToCalendar: boolean) => void;
  onToggleChecklist: (id: string) => void;
  onDeleteChecklist: (id: string) => void;
  user: any;
}

export default function ChecklistSection({
  state,
  activeWorkspaceId,
  onAddChecklist,
  onToggleChecklist,
  onDeleteChecklist,
  user,
}: ChecklistSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [dreamId, setDreamId] = useState('');
  const [blueprintId, setBlueprintId] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [syncToCalendar, setSyncToCalendar] = useState(false);

  // Filter dreams in active workspace
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);

  // Filter blueprints for selected dream in form
  const availableBlueprints = state.blueprints.filter(b => b.dream_id === dreamId);

  // Filter checklists belonging to dreams in active workspace
  const activeWorkspaceChecklists = state.checklists.filter(c => {
    const dream = state.dreams.find(d => d.id === c.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dreamId) return;

    // Business rule: Checklist harian hanya bisa diisi untuk hari yang sama/tanggal mundur maksimal 1 hari
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(dueDate);
    selectedDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - selectedDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
      alert('Aturan Bisnis: Tugas harian hanya bisa dibuat untuk hari ini atau maksimal mundur 1 hari yang lalu.');
      return;
    }

    onAddChecklist(title.trim(), dreamId, blueprintId, dueDate, syncToCalendar);
    setTitle('');
    setBlueprintId('');
    setSyncToCalendar(false);
    setShowAddForm(false);
  };

  // Group checklists chronologically: Overdue (Past), Today, Tomorrow, Future
  const getGroupedChecklists = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const overdue: Checklist[] = [];
    const today: Checklist[] = [];
    const tomorrow: Checklist[] = [];
    const future: Checklist[] = [];

    activeWorkspaceChecklists.forEach(c => {
      if (c.completed) {
        // We put completed tasks into their respective date slot, or we can list them by completion date
        if (c.due_date === todayStr) today.push(c);
        else if (c.due_date === tomorrowStr) tomorrow.push(c);
        else if (c.due_date < todayStr) overdue.push(c); // Or can keep as completed
        else future.push(c);
      } else {
        if (c.due_date < todayStr) {
          overdue.push(c);
        } else if (c.due_date === todayStr) {
          today.push(c);
        } else if (c.due_date === tomorrowStr) {
          tomorrow.push(c);
        } else {
          future.push(c);
        }
      }
    });

    // Sort function
    const sortByDate = (a: Checklist, b: Checklist) => a.due_date.localeCompare(b.due_date);

    return {
      overdue: overdue.sort(sortByDate),
      today: today.sort(sortByDate),
      tomorrow: tomorrow.sort(sortByDate),
      future: future.sort(sortByDate),
    };
  };

  const groups = getGroupedChecklists();

  // Helper to format date beautifully
  const formatDateLabel = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const isUncheckDisabled = (item: Checklist) => {
    if (!item.completed) return false;
    // Business rule: Checklist tercentang tidak bisa di-uncheck setelah hari berganti
    const todayStr = new Date().toISOString().split('T')[0];
    const completedDayStr = item.completed_at ? item.completed_at.split('T')[0] : '';
    return completedDayStr && completedDayStr !== todayStr;
  };

  const handleToggleClick = (item: Checklist) => {
    if (isUncheckDisabled(item)) {
      alert('Aturan Bisnis: Checklist yang sudah selesai tidak bisa dibatalkan (uncheck) setelah hari berganti.');
      return;
    }
    onToggleChecklist(item.id);
  };

  const handleDeleteClick = (id: string) => {
    const confirmed = window.confirm('Apakah Anda yakin ingin menghapus tugas ini?');
    if (confirmed) {
      onDeleteChecklist(id);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      
      {/* LEFT: Checklist Manager & Add Form */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
          <button
            id="btn-toggle-add-checklist-form"
            onClick={() => setShowAddForm(!showAddForm)}
            className="w-full bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] uppercase tracking-widest font-bold py-3.5 rounded-full shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Tugas Harian</span>
          </button>

          {showAddForm && (
            <form onSubmit={handleAddSubmit} className="mt-5 border-t border-[#E5E2D9]/40 pt-5 flex flex-col gap-4">
              <div>
                <label htmlFor="chk-title" className="block text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-2">Nama Tugas</label>
                <input
                  id="chk-title"
                  type="text"
                  required
                  placeholder="Misal: Membeli buku referensi KPR"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-[#FDFBF7] rounded-full"
                  maxLength={60}
                />
              </div>

              <div>
                <label htmlFor="chk-dream-id" className="block text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-2">Hubungkan ke Impian</label>
                <select
                  id="chk-dream-id"
                  required
                  value={dreamId}
                  onChange={(e) => {
                    setDreamId(e.target.value);
                    setBlueprintId('');
                  }}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-[#FDFBF7] rounded-full cursor-pointer"
                >
                  <option value="">-- Pilih Impian --</option>
                  {workspaceDreams.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {dreamId && availableBlueprints.length > 0 && (
                <div>
                  <label htmlFor="chk-bp-id" className="block text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-2">Hubungkan ke Langkah Blueprint</label>
                  <select
                    id="chk-bp-id"
                    value={blueprintId}
                    onChange={(e) => setBlueprintId(e.target.value)}
                    className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-[#FDFBF7] rounded-full cursor-pointer"
                  >
                    <option value="">-- Tanpa Langkah Blueprint --</option>
                    {availableBlueprints.map(b => (
                      <option key={b.id} value={b.id}>Step {b.step_number}: {b.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="chk-due-date" className="block text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-2">Tenggat Tanggal</label>
                <input
                  id="chk-due-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-[#FDFBF7] rounded-full cursor-pointer"
                />
              </div>

              {user && (
                <div className="flex items-center gap-2.5 p-4 bg-[#F5F2EA]/40 rounded-2xl border border-[#E5E2D9]">
                  <input
                    id="chk-sync-calendar"
                    type="checkbox"
                    checked={syncToCalendar}
                    onChange={(e) => setSyncToCalendar(e.target.checked)}
                    className="h-4 w-4 text-[#7C9A6E] focus:ring-[#7C9A6E] border-[#E5E2D9] rounded cursor-pointer"
                  />
                  <label htmlFor="chk-sync-calendar" className="text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] cursor-pointer flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#7C9A6E]" />
                    Sync to Google Calendar
                  </label>
                </div>
              )}

              <button
                id="btn-submit-checklist"
                type="submit"
                className="w-full bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-full shadow-sm transition-all cursor-pointer"
              >
                Simpan Tugas
              </button>
            </form>
          )}
        </div>

        <div className="bg-[#F5F2EA]/40 border border-[#E5E2D9] p-6 rounded-[24px] text-[11px] text-[#4A4A4A] leading-relaxed">
          <h4 className="font-bold text-[#7C9A6E] uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Aturan Tugas Harian
          </h4>
          <ul className="list-disc pl-4 space-y-2">
            <li>Tugas harian hanya bisa dibuat untuk <strong>hari ini</strong> atau maksimal <strong>kemarin</strong> (1 hari mundur).</li>
            <li>Tugas yang telah tercentang <strong>tidak dapat dibatalkan</strong> setelah hari berganti demi komitmen progress Anda.</li>
          </ul>
        </div>
      </div>

      {/* RIGHT: Checklist Timeline Views */}
      <div className="lg:col-span-8 bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
        <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
          <CalendarRange className="h-4 w-4 text-[#7C9A6E]" />
          Linimasa Checklist Tugas
        </h3>

        {activeWorkspaceChecklists.length === 0 ? (
          <div className="py-16 text-center">
            <AlertCircle className="h-8 w-8 text-[#7C9A6E]/40 mx-auto mb-3" />
            <h4 className="text-base font-serif text-[#2D2D2D] mb-1">Checklist Tugas Masih Kosong</h4>
            <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm mx-auto leading-relaxed">Buat tugas harian Anda di panel sebelah kiri untuk mulai mendisiplinkan langkah aksi menuju impian.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            
            {/* Render Groups: Overdue, Today, Tomorrow, Future */}
            {renderChecklistGroup('Tugas Terlewat (Overdue)', groups.overdue, 'border-red-100 bg-red-50/10 text-red-800')}
            {renderChecklistGroup('Hari Ini', groups.today, 'border-primary-100 bg-primary-50/20 text-primary-900')}
            {renderChecklistGroup('Besok', groups.tomorrow, 'border-primary-100 bg-cream-50/20 text-primary-800')}
            {renderChecklistGroup('Mendatang', groups.future, 'border-primary-50 bg-gray-50/10 text-gray-700')}

          </div>
        )}
      </div>

    </div>
  );

  function renderChecklistGroup(title: string, items: Checklist[], styleClasses: string) {
    if (items.length === 0) return null;

    return (
      <div className={`p-6 border rounded-[20px] ${styleClasses} border-[#E5E2D9]`}>
        <h4 className="text-[10px] uppercase tracking-widest font-extrabold mb-4 flex items-center justify-between border-b border-[#E5E2D9]/40 pb-2">
          <span>{title}</span>
          <span className="text-[9px] font-bold bg-[#FDFBF7] px-2 py-0.5 rounded border border-[#E5E2D9]/60">{items.length} Tugas</span>
        </h4>

        <div className="flex flex-col gap-3">
          {items.map((item) => {
            const dream = state.dreams.find(d => d.id === item.dream_id);
            const isUncheckBlocked = isUncheckDisabled(item);

            return (
              <div key={item.id} className="flex items-center justify-between gap-4 p-4 bg-white rounded-[16px] border border-[#E5E2D9] shadow-2xs group">
                <div className="flex items-start gap-3.5 flex-grow">
                  <button
                    id={`btn-checklist-toggle-page-${item.id}`}
                    onClick={() => handleToggleClick(item)}
                    className="shrink-0 mt-0.5 cursor-pointer"
                    title={isUncheckBlocked ? 'Terkunci (Hari berganti)' : 'Tandai Selesai'}
                  >
                    {item.completed ? (
                      <div className={`w-5 h-5 border-2 border-[#7C9A6E] rounded bg-[#7C9A6E] flex items-center justify-center transition-all ${isUncheckBlocked ? 'opacity-50' : ''}`}>
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-5 h-5 border-2 border-[#7C9A6E]/30 rounded hover:border-[#7C9A6E] transition-all"></div>
                    )}
                  </button>

                  <div className="flex-grow">
                    <p className={`text-xs font-semibold leading-relaxed transition-all ${item.completed ? 'line-through text-[#4A4A4A]/40' : 'text-[#2D2D2D]'}`}>
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[9px] uppercase tracking-wider font-extrabold text-[#7C9A6E]">
                      <span className="bg-[#F5F2EA] px-2 py-0.5 rounded text-[#7C9A6E] border border-[#E5E2D9]/50">{dream?.name || 'Impian'}</span>
                      <span className="opacity-40">•</span>
                      <span className="flex items-center gap-1 opacity-70">
                        <Clock className="h-3 w-3" /> {formatDateLabel(item.due_date)}
                      </span>
                      {item.calendar_event_id && (
                        <>
                          <span className="opacity-40">•</span>
                          <span className="text-green-800 bg-green-50 px-2 py-0.5 rounded border border-green-200">Synced to Google Calendar</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  id={`btn-checklist-delete-page-${item.id}`}
                  onClick={() => handleDeleteClick(item.id)}
                  className="p-1.5 hover:text-red-600 text-[#A09E94] transition-all cursor-pointer opacity-0 group-hover:opacity-100 border border-transparent hover:border-red-100 hover:bg-red-50 rounded-full"
                  title="Hapus Tugas"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}
