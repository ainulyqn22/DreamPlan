import React, { useState } from 'react';
import { DatabaseState, Dream, DreamStatus, Blueprint } from '../types';
import { Plus, ListChecks, Trash2, Edit2, CheckCircle2, Circle, Clock, ChevronRight, Sparkles, FolderOpen, AlertCircle, Layout } from 'lucide-react';

interface DreamsSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddDream: (name: string, category: string, description: string) => void;
  onUpdateDream: (id: string, updates: Partial<Dream>) => void;
  onDeleteDream: (id: string) => void;
  onAddBlueprint: (dreamId: string, title: string, description: string) => void;
  onUpdateBlueprint: (id: string, updates: Partial<Blueprint>) => void;
  onDeleteBlueprint: (id: string) => void;
}

const CATEGORIES = [
  'Karier & Bisnis',
  'Keuangan',
  'Kesehatan & Kebugaran',
  'Hubungan & Sosial',
  'Pengembangan Diri',
  'Hobi & Kreativitas',
  'Spiritual & Mindfulness',
];

export default function DreamsSection({
  state,
  activeWorkspaceId,
  onAddDream,
  onUpdateDream,
  onDeleteDream,
  onAddBlueprint,
  onUpdateBlueprint,
  onDeleteBlueprint,
}: DreamsSectionProps) {
  // Navigation inside dreams
  const [selectedDreamId, setSelectedDreamId] = useState<string | null>(null);
  
  // Forms states
  const [showAddDreamModal, setShowAddDreamModal] = useState(false);
  const [dreamName, setDreamName] = useState('');
  const [dreamCategory, setDreamCategory] = useState(CATEGORIES[0]);
  const [dreamDescription, setDreamDescription] = useState('');

  const [showEditDreamModal, setShowEditDreamModal] = useState<Dream | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<DreamStatus>('draft');

  // Blueprint forms
  const [newBpTitle, setNewBpTitle] = useState('');
  const [newBpDesc, setNewBpDesc] = useState('');

  // Filter dreams belonging to active workspace
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);
  const selectedDream = workspaceDreams.find(d => d.id === selectedDreamId);

  // Filter blueprints for selected dream
  const dreamBlueprints = selectedDream
    ? state.blueprints
        .filter(b => b.dream_id === selectedDream.id)
        .sort((a, b) => a.step_number - b.step_number)
    : [];

  const handleCreateDream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamName.trim()) return;
    onAddDream(dreamName.trim(), dreamCategory, dreamDescription.trim());
    setDreamName('');
    setDreamDescription('');
    setShowAddDreamModal(false);
  };

  const handleUpdateDreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditDreamModal || !editName.trim()) return;

    // Check if status is changed to Completed to generate Memory Box warning or feedback
    if (editStatus === 'completed' && showEditDreamModal.status !== 'completed') {
      const confirmed = window.confirm(
        'Selamat! Mengubah status impian menjadi "Selesai" (Completed) akan mengunci impian ini dan mengumpulkan semua data perjalanan Anda ke dalam Memory Box digital. Apakah Anda yakin impian ini sudah selesai?'
      );
      if (!confirmed) return;
    }

    onUpdateDream(showEditDreamModal.id, {
      name: editName.trim(),
      category: editCategory,
      description: editDescription.trim(),
      status: editStatus,
    });

    setShowEditDreamModal(null);
  };

  const handleDeleteDreamClick = (id: string) => {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menghapus impian ini? Semua Blueprint, Checklist, Anggaran, Jurnal, dan file pendukung yang terhubung akan ikut dihapus. Tindakan ini tidak dapat dibatalkan.'
    );
    if (confirmed) {
      onDeleteDream(id);
      if (selectedDreamId === id) setSelectedDreamId(null);
    }
  };

  const handleCreateBlueprint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDreamId || !newBpTitle.trim()) return;
    onAddBlueprint(selectedDreamId, newBpTitle.trim(), newBpDesc.trim());
    setNewBpTitle('');
    setNewBpDesc('');
  };

  const getDreamProgressPercent = (dreamId: string) => {
    const dreamChecklists = state.checklists.filter(c => c.dream_id === dreamId);
    if (dreamChecklists.length === 0) return 0;
    const completed = dreamChecklists.filter(c => c.completed).length;
    return Math.round((completed / dreamChecklists.length) * 100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT: List of Dreams in Workspace */}
      <div className="lg:col-span-4 bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E5E2D9]/40">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-2">
            <Layout className="h-4 w-4" />
            Daftar Impian ({workspaceDreams.length})
          </h3>
          <button
            id="btn-add-dream-modal"
            onClick={() => setShowAddDreamModal(true)}
            className="p-1.5 bg-[#7C9A6E] text-white rounded-full hover:opacity-90 transition-all cursor-pointer"
            title="Tambah Impian"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {workspaceDreams.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#F5F2EA]/40 rounded-2xl border border-dashed border-[#E5E2D9]">
            <AlertCircle className="h-6 w-6 text-[#7C9A6E] mx-auto mb-2 opacity-60" />
            <p className="text-xs text-[#2D2D2D]/60 font-semibold uppercase tracking-wider">Belum ada impian.</p>
            <button
              id="btn-add-dream-inline"
              onClick={() => setShowAddDreamModal(true)}
              className="mt-4 bg-[#7C9A6E] text-white px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all cursor-pointer"
            >
              Tambah Sekarang
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5 max-h-[500px] overflow-y-auto pr-1">
            {workspaceDreams.map((dream) => {
              const active = selectedDreamId === dream.id;
              const pct = getDreamProgressPercent(dream.id);
              return (
                <div
                  key={dream.id}
                  onClick={() => setSelectedDreamId(dream.id)}
                  className={`p-5 rounded-[20px] border transition-all cursor-pointer text-left ${
                    active
                      ? 'bg-[#F5F2EA] border-[#7C9A6E] shadow-sm'
                      : 'border-[#E5E2D9] hover:border-[#7C9A6E]/40 hover:bg-[#F5F2EA]/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-[#F5F2EA]/80 text-[#7C9A6E] px-2 py-0.5 rounded border border-[#E5E2D9]/40">
                      {dream.category}
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      dream.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : dream.status === 'active'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {dream.status === 'completed' ? 'Selesai' : dream.status === 'active' ? 'Aktif' : 'Draft'}
                    </span>
                  </div>
                  
                  <h4 className="text-sm font-semibold text-[#2D2D2D] line-clamp-1 mb-1">{dream.name}</h4>
                  <p className="text-xs text-[#4A4A4A] opacity-80 line-clamp-2 mb-4 leading-relaxed">{dream.description || 'Tanpa deskripsi'}</p>
                  
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-grow">
                      <div className="flex items-center justify-between text-[9px] text-[#A09E94] uppercase tracking-wider font-bold mb-1">
                        <span>Progress</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1 w-full bg-[#F5F2EA] rounded-full overflow-hidden">
                        <div className="h-full bg-[#7C9A6E] rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                    <ChevronRight className={`h-4 w-4 text-[#7C9A6E] shrink-0 transform transition-transform ${active ? 'translate-x-1' : ''}`} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT: Detailed view of Selected Dream & Blueprint Step Builder */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        {selectedDream ? (
          <div className="flex flex-col gap-6">
            
            {/* Dream Detail Header */}
            <div className="bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-4 border-b border-[#E5E2D9]/40">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-[#F5F2EA] text-[#7C9A6E] text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded border border-[#E5E2D9]/60">
                      {selectedDream.category}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                      selectedDream.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : selectedDream.status === 'active'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedDream.status === 'completed' ? 'Selesai' : selectedDream.status === 'active' ? 'Aktif' : 'Draft'}
                    </span>
                  </div>
                  <h2 className="text-xl font-serif text-[#2D2D2D] leading-tight">{selectedDream.name}</h2>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    id="btn-edit-dream"
                    onClick={() => {
                      setEditName(selectedDream.name);
                      setEditCategory(selectedDream.category);
                      setEditDescription(selectedDream.description);
                      setEditStatus(selectedDream.status);
                      setShowEditDreamModal(selectedDream);
                    }}
                    className="p-2 bg-[#F5F2EA] text-[#7C9A6E] rounded-full hover:opacity-90 transition-all cursor-pointer border border-[#E5E2D9]"
                    title="Edit Impian"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    id="btn-delete-dream"
                    onClick={() => handleDeleteDreamClick(selectedDream.id)}
                    className="p-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all cursor-pointer border border-red-100"
                    title="Hapus Impian"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="bg-[#F5F2EA]/40 p-5 rounded-[20px] border border-[#E5E2D9]">
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-2">Deskripsi Impian</h4>
                <p className="text-xs text-[#4A4A4A] leading-relaxed whitespace-pre-wrap">{selectedDream.description || 'Tidak ada deskripsi rinci untuk impian ini.'}</p>
              </div>
            </div>

            {/* Blueprint Section */}
            <div className="bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
              <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] mb-6 pb-3 border-b border-[#E5E2D9]/40 flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-[#7C9A6E]" />
                Blueprint: Langkah Aksi Bertahap
              </h3>

              {dreamBlueprints.length === 0 ? (
                <div className="text-center py-10 bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9] mb-6">
                  <AlertCircle className="h-6 w-6 text-[#7C9A6E] mx-auto mb-2 opacity-60" />
                  <p className="text-xs text-[#2D2D2D]/60 font-medium">Blueprint belum dibuat. Masukkan langkah aksi pertama Anda di bawah ini!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-5 mb-6">
                  {dreamBlueprints.map((bp, index) => (
                    <div key={bp.id} className="relative flex gap-4 items-start pl-4">
                      {/* Timeline Line Connector */}
                      {index !== dreamBlueprints.length - 1 && (
                        <div className="absolute left-[31px] top-9 bottom-[-24px] w-[1px] bg-[#E5E2D9]"></div>
                      )}
                      
                      {/* Step index badge */}
                      <div className="h-9 w-9 shrink-0 rounded-full bg-[#7C9A6E] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        {bp.step_number}
                      </div>

                      {/* Step content card */}
                      <div className="flex-grow p-5 bg-[#F5F2EA]/20 border border-[#E5E2D9] rounded-[20px] text-left">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h4 className="text-sm font-semibold text-[#2D2D2D]">{bp.title}</h4>
                          
                          {/* Step state select dropdown */}
                          <div className="flex items-center gap-2">
                            <select
                              id={`bp-status-${bp.id}`}
                              value={bp.status}
                              onChange={(e) => onUpdateBlueprint(bp.id, { status: e.target.value as any })}
                              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md cursor-pointer border focus:outline-none ${
                                bp.status === 'completed'
                                  ? 'bg-green-100 text-green-800 border-green-200'
                                  : bp.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-800 border-blue-200'
                                  : 'bg-gray-100 text-gray-800 border-gray-200'
                              }`}
                            >
                              <option value="pending">Belum Dimulai</option>
                              <option value="in_progress">Dalam Proses</option>
                              <option value="completed">Selesai</option>
                            </select>

                            <button
                              id={`btn-delete-bp-${bp.id}`}
                              onClick={() => {
                                const confirmed = window.confirm('Apakah Anda yakin ingin menghapus langkah ini?');
                                if (confirmed) onDeleteBlueprint(bp.id);
                              }}
                              className="p-1 hover:text-red-600 text-[#A09E94] rounded transition-all cursor-pointer"
                              title="Hapus Langkah"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#4A4A4A] leading-relaxed whitespace-pre-wrap">{bp.description || 'Tanpa rincian langkah'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Blueprint Step Form */}
              <form onSubmit={handleCreateBlueprint} className="bg-[#F5F2EA]/40 p-6 border border-[#E5E2D9] rounded-[20px]">
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Tambah Langkah Baru (Step {dreamBlueprints.length + 1})
                </h4>
                <div className="flex flex-col gap-3">
                  <div>
                    <input
                      id="bp-title-input"
                      type="text"
                      required
                      placeholder="Judul langkah aksi (misal: Mulai menabung dana darurat)"
                      value={newBpTitle}
                      onChange={(e) => setNewBpTitle(e.target.value)}
                      className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#7C9A6E] bg-white rounded-full"
                      maxLength={60}
                    />
                  </div>
                  <div>
                    <textarea
                      id="bp-desc-input"
                      placeholder="Keterangan atau sub-tugas spesifik untuk langkah ini..."
                      value={newBpDesc}
                      onChange={(e) => setNewBpDesc(e.target.value)}
                      className="w-full border border-[#E5E2D9] px-4 py-3 text-xs focus:outline-none focus:border-[#7C9A6E] bg-white rounded-[16px]"
                      rows={2}
                      maxLength={180}
                    />
                  </div>
                  <button
                    id="btn-add-bp-step"
                    type="submit"
                    className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all cursor-pointer"
                  >
                    Tambah Langkah
                  </button>
                </div>
              </form>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-[#E5E2D9] p-12 rounded-[24px] shadow-sm text-center flex flex-col items-center justify-center min-h-[400px]">
            <FolderOpen className="h-10 w-10 text-[#7C9A6E]/40 mb-3" />
            <h3 className="text-base font-serif text-[#2D2D2D] mb-1">Detail Impian Anda</h3>
            <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm mb-4 leading-relaxed">Pilih salah satu impian di kolom sebelah kiri untuk menyusun Blueprint langkah aksi bertahap dan mengelola perjalanannya.</p>
          </div>
        )}
      </div>

      {/* Add Dream Modal */}
      {showAddDreamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs px-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-primary-100">
            <h3 className="text-lg font-bold font-display text-primary-950 mb-1">Rancang Impian Baru</h3>
            <p className="text-xs text-primary-700/80 mb-4">Setiap impian besar berawal dari rencana yang terstruktur.</p>
            
            <form onSubmit={handleCreateDream} className="flex flex-col gap-4">
              <div>
                <label htmlFor="dream-name" className="block text-xs font-semibold text-primary-900 mb-1">Nama Impian</label>
                <input
                  id="dream-name"
                  type="text"
                  required
                  placeholder="Misal: Kuliah S2 di Jerman"
                  value={dreamName}
                  onChange={(e) => setDreamName(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  maxLength={50}
                />
              </div>

              <div>
                <label htmlFor="dream-category" className="block text-xs font-semibold text-primary-900 mb-1">Kategori Impian</label>
                <select
                  id="dream-category"
                  value={dreamCategory}
                  onChange={(e) => setDreamCategory(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50 cursor-pointer"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dream-desc" className="block text-xs font-semibold text-primary-900 mb-1">Deskripsi & Catatan</label>
                <textarea
                  id="dream-desc"
                  placeholder="Ceritakan mengapa impian ini penting bagi Anda dan gambaran umum mencapainya..."
                  value={dreamDescription}
                  onChange={(e) => setDreamDescription(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  rows={3}
                  maxLength={250}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-primary-100">
                <button
                  type="button"
                  onClick={() => setShowAddDreamModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Simpan Impian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Dream Modal */}
      {showEditDreamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs px-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-primary-100">
            <h3 className="text-lg font-bold font-display text-primary-950 mb-1">Edit Impian</h3>
            <p className="text-xs text-primary-700/80 mb-4">Perbarui informasi, status, atau arah tujuan impian Anda.</p>
            
            <form onSubmit={handleUpdateDreamSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="edit-dream-name" className="block text-xs font-semibold text-primary-900 mb-1">Nama Impian</label>
                <input
                  id="edit-dream-name"
                  type="text"
                  required
                  placeholder="Nama Impian"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  maxLength={50}
                />
              </div>

              <div>
                <label htmlFor="edit-dream-category" className="block text-xs font-semibold text-primary-900 mb-1">Kategori Impian</label>
                <select
                  id="edit-dream-category"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50 cursor-pointer"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="edit-dream-desc" className="block text-xs font-semibold text-primary-900 mb-1">Deskripsi & Catatan</label>
                <textarea
                  id="edit-dream-desc"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  rows={3}
                  maxLength={250}
                />
              </div>

              <div>
                <label htmlFor="edit-dream-status" className="block text-xs font-semibold text-primary-900 mb-1">Status Impian</label>
                <select
                  id="edit-dream-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as DreamStatus)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50 cursor-pointer"
                >
                  <option value="draft">Draft (Ide / Rencana Awal)</option>
                  <option value="active">Aktif (Sedang Dijalani)</option>
                  <option value="completed">Selesai (Completed)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-primary-100">
                <button
                  type="button"
                  onClick={() => setShowEditDreamModal(null)}
                  className="px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
