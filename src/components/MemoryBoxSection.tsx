import { useState } from 'react';
import { DatabaseState, Dream } from '../types';
import { Trophy, Mail, Download, AlertCircle, Sparkles, BookOpen, Heart, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

interface MemoryBoxSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onSendEmailKeepsake: (dreamId: string, emailHtml: string) => Promise<void>;
  user: any;
}

export default function MemoryBoxSection({
  state,
  activeWorkspaceId,
  onSendEmailKeepsake,
  user,
}: MemoryBoxSectionProps) {
  const [selectedDreamId, setSelectedDreamId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  // Filter completed dreams for active workspace
  const completedDreams = state.dreams.filter(
    d => d.workspace_id === activeWorkspaceId && d.status === 'completed'
  );

  const selectedDream = completedDreams.find(d => d.id === selectedDreamId);

  // Statistics for memory box
  const blueprints = selectedDream ? state.blueprints.filter(b => b.dream_id === selectedDream.id) : [];
  const checklists = selectedDream ? state.checklists.filter(c => c.dream_id === selectedDream.id) : [];
  const journals = selectedDream ? state.journals.filter(j => j.dream_id === selectedDream.id) : [];
  const reflections = selectedDream ? state.reflections.filter(r => r.dream_id === selectedDream.id) : [];
  const galleryItems = selectedDream ? state.gallery.filter(g => g.dream_id === selectedDream.id) : [];

  const completedChecklistCount = checklists.filter(c => c.completed).length;

  const generateKeepsakeHtml = (dream: Dream) => {
    return `
      <div style="font-family: 'Inter', sans-serif; background-color: #faf6f0; padding: 40px 20px; color: #2c2925; max-width: 600px; margin: 0 auto; border-radius: 16px; border: 1px solid #cfd9c9;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 40px; margin-bottom: 10px;">🏆</div>
          <h1 style="color: #495e3f; font-size: 24px; margin: 0; font-family: 'Space Grotesk', sans-serif;">Memory Box: ${dream.name}</h1>
          <p style="color: #7c9a6e; font-style: italic; margin: 5px 0 0 0;">Setiap impian besar berhak diabadikan.</p>
        </div>

        <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; margin-bottom: 25px; border: 1px solid #e6ebe2;">
          <h3 style="color: #495e3f; margin-top: 0; border-b: 1px solid #f4f6f3; padding-bottom: 8px;">Deskripsi Impian</h3>
          <p style="font-size: 14px; line-height: 1.6; margin: 0; color: #3c4c34;">${dream.description || 'Tidak ada deskripsi'}</p>
        </div>

        <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; margin-bottom: 25px; border: 1px solid #e6ebe2;">
          <h3 style="color: #495e3f; margin-top: 0; border-b: 1px solid #f4f6f3; padding-bottom: 8px;">Statistik Pencapaian</h3>
          <ul style="font-size: 14px; margin: 0; padding-left: 20px; color: #3c4c34; line-height: 1.8;">
            <li>Langkah Blueprint Tersusun: <strong>${blueprints.length} Langkah</strong></li>
            <li>Tugas Harian Terselesaikan: <strong>${completedChecklistCount} dari ${checklists.length} Tugas</strong></li>
            <li>Jurnal Refleksi Tertulis: <strong>${journals.length} Jurnal</strong></li>
            <li>Lembar Evaluasi Mingguan/Bulanan: <strong>${reflections.length} Lembar</strong></li>
          </ul>
        </div>

        ${journals.length > 0 ? `
          <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; margin-bottom: 25px; border: 1px solid #e6ebe2;">
            <h3 style="color: #495e3f; margin-top: 0; border-b: 1px solid #f4f6f3; padding-bottom: 8px;">Sorotan Jurnal Refleksi</h3>
            ${journals.slice(0, 3).map(j => `
              <div style="margin-bottom: 15px; border-left: 3px solid #7c9a6e; padding-left: 10px;">
                <h4 style="margin: 0 0 5px 0; font-size: 13px; color: #495e3f;">${j.title}</h4>
                <p style="font-size: 12px; margin: 0; color: #5d7850; font-style: italic;">"${j.content}"</p>
              </div>
            `).join('')}
          </div>
        ` : ''}

         <div style="text-align: center; font-size: 12px; color: #8da481; margin-top: 40px; border-top: 1px solid #e6ebe2; padding-top: 15px;">
          Dikirim otomatis oleh aplikasi <strong>Dream Planner</strong> Anda.
        </div>
      </div>
    `;
  };

  const handleEmailKeepsake = async () => {
    if (!selectedDream || !user) return;
    setIsSending(true);
    try {
      const html = generateKeepsakeHtml(selectedDream);
      await onSendEmailKeepsake(selectedDream.id, html);
      alert('📧 Sukses! Kotak kenangan digital (keepsake) impian Anda telah dikirimkan ke email terhubung Anda.');
    } catch (e) {
      console.error(e);
      alert('Gagal mengirim keepsake ke Gmail.');
    } finally {
      setIsSending(false);
    }
  };

  const handleExportTextFile = () => {
    if (!selectedDream) return;

    const exportData = {
      dream: selectedDream,
      statistics: {
        totalSteps: blueprints.length,
        totalTasks: checklists.length,
        completedTasks: completedChecklistCount,
        totalJournals: journals.length,
        totalReflections: reflections.length,
      },
      blueprints,
      checklists,
      journals,
      reflections: reflections.map(r => {
        try {
          return { ...r, questions_answers: JSON.parse(r.questions_answers) };
        } catch {
          return r;
        }
      })
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MemoryBox_${selectedDream.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      
      {/* LEFT: List of Completed Dreams */}
      <div className="lg:col-span-4 bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 pb-2 border-b border-[#E5E2D9]/40 flex items-center gap-2">
          <Trophy className="h-4.5 w-4.5 text-[#7C9A6E]" />
          Impian Selesai ({completedDreams.length})
        </h3>

        {completedDreams.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9]">
            <AlertCircle className="h-8 w-8 text-[#7C9A6E]/40 mx-auto mb-2" />
            <p className="text-xs text-[#2D2D2D] font-bold">Belum Ada Impian Selesai</p>
            <p className="text-[10px] text-[#4A4A4A] opacity-70 mt-2">Selesaikan seluruh Checklist dan Blueprint, lalu ubah status impian menjadi 'Completed' di halaman Impian.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-[450px] overflow-y-auto pr-1">
            {completedDreams.map(d => (
              <button
                id={`btn-select-completed-dream-${d.id}`}
                key={d.id}
                onClick={() => setSelectedDreamId(d.id)}
                className={`w-full p-4 rounded-[16px] border text-left transition-all cursor-pointer ${
                  selectedDreamId === d.id
                    ? 'bg-[#F5F2EA] border-[#7C9A6E] shadow-2xs'
                    : 'border-[#E5E2D9] hover:border-[#7C9A6E]/60 hover:bg-[#F5F2EA]/20'
                }`}
              >
                <h4 className="text-xs font-semibold text-[#2D2D2D] line-clamp-1">{d.name}</h4>
                <p className="text-[9px] text-[#7C9A6E] font-extrabold mt-1.5 uppercase tracking-wider">{d.category}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Memory Box Content viewer */}
      <div className="lg:col-span-8">
        {selectedDream ? (
          <div className="bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm relative overflow-hidden bg-[radial-gradient(#F5F2EA_1px,transparent_1px)] [background-size:16px_16px]">
            
            <div className="absolute top-6 right-6 flex gap-2">
              {user && (
                <button
                  id="btn-keepsake-email"
                  onClick={handleEmailKeepsake}
                  disabled={isSending}
                  className="flex items-center gap-1 px-3 py-1.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-xs transition-all cursor-pointer"
                  title="Kirim Keepsake ke Gmail"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{isSending ? 'Mengirim...' : 'Kirim Email'}</span>
                </button>
              )}
              
              <button
                id="btn-keepsake-export"
                onClick={handleExportTextFile}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#A09E94] hover:opacity-90 text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-xs transition-all cursor-pointer"
                title="Ekspor Data"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Ekspor</span>
              </button>
            </div>

            {/* Nostalgic Header */}
            <div className="text-center mb-8 border-b border-[#E5E2D9]/40 pb-5">
              <span className="text-3xl">🏆</span>
              <h2 className="text-sm font-bold font-serif uppercase tracking-widest text-[#2D2D2D] mt-2">KOTAK KENANGAN DIGITAL</h2>
              <p className="text-xs text-[#7C9A6E] font-extrabold italic mt-1">"{selectedDream.name}"</p>
              <p className="text-[9px] text-[#A09E94] mt-2 font-bold uppercase tracking-wider">Kategori: {selectedDream.category}</p>
            </div>

            {/* Stats display */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-[#F5F2EA]/20 border border-[#E5E2D9]/50 rounded-[16px] text-center">
                <span className="text-lg font-bold text-[#2D2D2D] block">{blueprints.length}</span>
                <span className="text-[8px] text-[#7C9A6E] font-extrabold uppercase tracking-wider">Langkah Aksi</span>
              </div>
              <div className="p-4 bg-[#F5F2EA]/20 border border-[#E5E2D9]/50 rounded-[16px] text-center">
                <span className="text-lg font-bold text-[#2D2D2D] block">{completedChecklistCount}/{checklists.length}</span>
                <span className="text-[8px] text-[#7C9A6E] font-extrabold uppercase tracking-wider">Checklists</span>
              </div>
              <div className="p-4 bg-[#F5F2EA]/20 border border-[#E5E2D9]/50 rounded-[16px] text-center">
                <span className="text-lg font-bold text-[#2D2D2D] block">{journals.length}</span>
                <span className="text-[8px] text-[#7C9A6E] font-extrabold uppercase tracking-wider">Jurnal Cerita</span>
              </div>
              <div className="p-4 bg-[#F5F2EA]/20 border border-[#E5E2D9]/50 rounded-[16px] text-center">
                <span className="text-lg font-bold text-[#2D2D2D] block">{reflections.length}</span>
                <span className="text-[8px] text-[#7C9A6E] font-extrabold uppercase tracking-wider">Evaluasi</span>
              </div>
            </div>

            {/* Nostalgic summary sections */}
            <div className="flex flex-col gap-6">
              
              {/* Completed blueprints */}
              <div>
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-3 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7C9A6E]" /> Langkah Sukses Blueprint
                </h4>
                <div className="flex flex-col gap-2.5">
                  {blueprints.map(bp => (
                    <div key={bp.id} className="p-4 bg-[#F5F2EA]/10 border border-[#E5E2D9]/60 rounded-[16px] flex items-start gap-2.5">
                      <span className="text-[9px] font-bold bg-[#7C9A6E] text-white h-5 w-5 rounded-full flex items-center justify-center shrink-0">✓</span>
                      <div>
                        <h5 className="text-xs font-semibold text-[#2D2D2D] leading-tight">{bp.title}</h5>
                        <p className="text-[10px] text-[#4A4A4A] opacity-80 italic mt-1">"{bp.description}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vision snapshots */}
              {galleryItems.length > 0 && (
                <div>
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-3 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-1.5">
                    <ImageIcon className="h-4 w-4 text-[#7C9A6E]" /> Galeri Manifestasi Visual
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {galleryItems.map(item => (
                      <div key={item.id} className="rounded-[16px] overflow-hidden border border-[#E5E2D9] bg-white p-2 shadow-2xs hover:border-[#7C9A6E]/50 transition-all">
                        <img
                          src={item.image_url}
                          alt={item.caption}
                          className="w-full h-20 object-cover rounded-[10px]"
                        />
                        <p className="text-[9px] text-[#4A4A4A] italic text-center mt-2 font-medium line-clamp-1">"{item.caption}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Memory journal notes */}
              {journals.length > 0 && (
                <div>
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-3 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-1.5">
                    <BookOpen className="h-4 w-4 text-[#7C9A6E]" /> Catatan Jurnal Paling Berkesan
                  </h4>
                  <div className="flex flex-col gap-3">
                    {journals.slice(0, 3).map(j => (
                      <div key={j.id} className="p-4 bg-white border border-[#E5E2D9] rounded-[16px] shadow-2xs">
                        <h5 className="text-xs font-semibold text-[#2D2D2D] mb-1">{j.title}</h5>
                        <p className="text-xs text-[#4A4A4A] opacity-90 leading-relaxed italic">"{j.content}"</p>
                        <span className="text-[9px] text-[#A09E94] font-bold block mt-2">{new Date(j.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>
        ) : (
          <div className="bg-white border border-[#E5E2D9] p-16 rounded-[24px] shadow-sm text-center flex flex-col items-center justify-center min-h-[400px]">
            <Trophy className="h-10 w-10 text-[#7C9A6E]/40 mb-3" />
            <h3 className="text-xs uppercase tracking-widest font-extrabold text-[#7C9A6E] mb-2">Kotak Kenangan Digital</h3>
            <p className="text-xs text-[#4A4A4A] opacity-70 max-w-sm leading-relaxed mb-4">Setiap impian besar yang sukses diselesaikan akan melahirkan Kotak Kenangan. Pilih salah satu impian selesai di sebelah kiri untuk membukanya.</p>
          </div>
        )}
      </div>

    </div>
  );
}
