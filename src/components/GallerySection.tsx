import React, { useState } from 'react';
import { DatabaseState, GalleryItem, Dream } from '../types';
import { Plus, Image as ImageIcon, Sparkles, Trash2, Calendar, AlertCircle, Heart } from 'lucide-react';

interface GallerySectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddGallery: (dreamId: string, caption: string, file: File) => void;
  onDeleteGallery: (id: string) => void;
  user: any;
}

export default function GallerySection({
  state,
  activeWorkspaceId,
  onAddGallery,
  onDeleteGallery,
  user,
}: GallerySectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [dreamId, setDreamId] = useState('');
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Active workspace dreams
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);

  // Active workspace gallery items
  const activeGalleryItems = state.gallery.filter(g => {
    const dream = state.dreams.find(d => d.id === g.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Maksimal ukuran file gambar adalah 10 MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamId || !caption.trim() || !imageFile) return;

    setIsUploading(true);
    try {
      await onAddGallery(dreamId, caption.trim(), imageFile);
      setDreamId('');
      setCaption('');
      setImageFile(null);
      setImagePreview(null);
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    const confirmed = window.confirm('Apakah Anda yakin ingin menghapus gambar dari Vision Board ini?');
    if (confirmed) {
      onDeleteGallery(id);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Upper header action */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E5E2D9]/40 bg-white p-8 rounded-[24px] shadow-sm">
        <div>
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[#7C9A6E]" />
            Vision Board & Galeri Impian
          </h3>
          <p className="text-xs text-[#4A4A4A] opacity-70 mt-1">Simpan manifestasi visual (foto, ilustrasi, draf) untuk memicu motivasi impian Anda.</p>
        </div>

        <button
          id="btn-add-vision-board"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Visual</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-6 bg-white border border-[#E5E2D9] rounded-[24px] shadow-sm max-w-xl mx-auto w-full flex flex-col gap-4">
          <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
            <Sparkles className="h-4 w-4" /> Unggah Manifestasi Impian Baru
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="gal-dream-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Hubungkan ke Impian</label>
              <select
                id="gal-dream-selector"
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
              <label htmlFor="gal-image-file" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Pilih File Gambar (Maks 10 MB)</label>
              <input
                id="gal-image-file"
                type="file"
                accept="image/*"
                required
                onChange={handleFileChange}
                className="w-full border border-[#E5E2D9] px-4 py-2 text-xs bg-[#FDFBF7] cursor-pointer focus:outline-none rounded-full file:mr-4 file:py-0.5 file:px-2.5 file:rounded-full file:border-0 file:text-[9px] file:uppercase file:tracking-wider file:font-bold file:bg-[#7C9A6E] file:text-white hover:file:opacity-90"
              />
            </div>
          </div>

          <div>
            <label htmlFor="gal-caption-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Caption / Catatan Motivasi</label>
            <input
              id="gal-caption-input"
              type="text"
              required
              placeholder="Misal: Rumah cluster idaman 2 tingkat, semoga segera terwujud!"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
              maxLength={100}
            />
          </div>

          {imagePreview && (
            <div className="relative inline-block self-start">
              <img
                src={imagePreview}
                alt="Pratinjau Vision"
                className="h-32 w-48 object-cover rounded-[16px] border border-[#E5E2D9] shadow-xs"
              />
              <button
                id="btn-remove-gal-preview"
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                }}
                className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 shadow-sm cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <button
            id="btn-submit-gal"
            type="submit"
            disabled={isUploading}
            className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {isUploading ? 'Sedang Mengunggah...' : 'Sematkan ke Vision Board'}
          </button>
        </form>
      )}

      {/* Vision board grid display */}
      {activeGalleryItems.length === 0 ? (
        <div className="bg-white border border-[#E5E2D9] p-16 rounded-[24px] shadow-sm text-center flex flex-col items-center justify-center min-h-[350px]">
          <ImageIcon className="h-10 w-10 text-[#7C9A6E]/40 mb-3" />
          <h4 className="text-sm uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-2">Vision Board Masih Kosong</h4>
          <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm leading-relaxed mb-4">Gantung foto-foto impian Anda di sini agar selalu memicu api semangat Anda setiap membuka Dream Planner.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {activeGalleryItems.map(item => {
            const dream = state.dreams.find(d => d.id === item.dream_id);
            return (
              <div key={item.id} className="bg-white border border-[#E5E2D9] rounded-[20px] overflow-hidden shadow-xs hover:shadow-md hover:border-[#7C9A6E]/60 transition-all group relative flex flex-col justify-between">
                <div>
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.caption}
                      className="object-cover w-full h-full group-hover:scale-102 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end p-3">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-white bg-[#7C9A6E] px-2.5 py-0.5 rounded">
                        {dream?.name}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-semibold text-[#2D2D2D] leading-relaxed mb-1">"{item.caption}"</p>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-[#7C9A6E] block mt-1">{dream?.name}</span>
                  </div>
                </div>

                <div className="p-4 border-t border-[#E5E2D9]/40 flex items-center justify-between text-[9px] font-bold text-[#A09E94]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>

                  <button
                    id={`btn-delete-gal-${item.id}`}
                    onClick={() => handleDeleteClick(item.id)}
                    className="p-1 text-[#A09E94] hover:text-red-600 transition-all cursor-pointer opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:border-red-100 border border-transparent rounded-full"
                    title="Hapus Visual"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
