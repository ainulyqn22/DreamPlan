import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut, Plus, Folder, LayoutGrid, CheckCircle2, ChevronDown, RefreshCw, Sparkles, HelpCircle } from 'lucide-react';
import { Workspace } from '../types';

interface NavbarProps {
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  isLoggingIn: boolean;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;
  onAddWorkspace: (name: string) => void;
  isSyncing: boolean;
  onManualSync: () => void;
  spreadsheetId: string | null;
}

export default function Navbar({
  user,
  onLogin,
  onLogout,
  isLoggingIn,
  workspaces,
  activeWorkspaceId,
  setActiveWorkspaceId,
  onAddWorkspace,
  isSyncing,
  onManualSync,
  spreadsheetId,
}: NavbarProps) {
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId);

  const handleAddWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!newWorkspaceName.trim()) return;

    if (workspaces.length >= 5) {
      setErrorMsg('Batas tier gratis: Anda hanya dapat memiliki maksimal 5 Workspace.');
      return;
    }

    onAddWorkspace(newWorkspaceName.trim());
    setNewWorkspaceName('');
    setShowWorkspaceModal(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#E5E2D9] px-4 py-5 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        
        {/* Brand Logo & Tagline */}
        <div className="space-y-1">
          <h1 className="text-4xl font-light tracking-tight text-[#1A1A1A] font-serif">
            Dream<span className="italic font-serif text-[#7C9A6E] ml-0.5">Planner</span>
          </h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#7C9A6E] font-bold">Every Dream Deserves A Plan.</p>
        </div>

        {/* Right side controls: Workspace & Auth & Sync */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          
          {/* Workspace selector */}
          <div className="flex items-center gap-2 bg-[#F5F2EA] px-3 py-1.5 rounded-full border border-[#E5E2D9]">
            <Folder className="h-3.5 w-3.5 text-[#7C9A6E]" />
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E]">Workspace:</span>
            <div className="relative inline-block">
              <select
                id="workspace-selector"
                value={activeWorkspaceId}
                onChange={(e) => setActiveWorkspaceId(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#2D2D2D] pr-4 focus:outline-none cursor-pointer appearance-none border-none outline-none"
              >
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id} className="bg-white text-gray-800">
                    {ws.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-3 text-[#7C9A6E] pointer-events-none" />
            </div>
          </div>

          <button
            id="btn-add-workspace"
            onClick={() => {
              setErrorMsg('');
              setShowWorkspaceModal(true);
            }}
            className="flex items-center justify-center h-8 w-8 rounded-full border border-[#E5E2D9] hover:bg-[#F5F2EA] text-[#2D2D2D] transition-all cursor-pointer"
            title="Tambah Workspace Baru"
          >
            <Plus className="h-4 w-4" />
          </button>

          {/* Sync status & profile */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-1.5 bg-[#F5F2EA] text-[#7C9A6E] px-3 py-1.5 rounded-full border border-[#E5E2D9] text-[10px] uppercase tracking-wider font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7C9A6E] animate-pulse"></span>
                <span>Cloud</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-[#F5F2EA]/50 text-[#A09E94] px-3 py-1.5 rounded-full border border-[#E5E2D9] text-[10px] uppercase tracking-wider font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A09E94]"></span>
                <span>Offline</span>
              </div>
            )}

            {user && (
              <button
                id="btn-manual-sync"
                onClick={onManualSync}
                disabled={isSyncing}
                className="flex items-center justify-center p-2 rounded-full border border-[#E5E2D9] hover:bg-[#F5F2EA] text-[#2D2D2D] transition-all disabled:opacity-50 cursor-pointer"
                title="Sinkronisasi Manual"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <img
                  src={user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`}
                  alt="Profile"
                  className="h-8 w-8 rounded-full border border-[#E5E2D9]"
                />
                <button
                  id="btn-logout"
                  onClick={onLogout}
                  className="flex items-center justify-center p-2 rounded-full border border-[#E5E2D9] hover:bg-[#F5F2EA] text-[#2D2D2D] transition-all cursor-pointer"
                  title="Keluar"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="btn-google-login"
                onClick={onLogin}
                disabled={isLoggingIn}
                className="bg-[#7C9A6E] text-white px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                Hubungkan Google
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Add Workspace Modal */}
      {showWorkspaceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs px-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-primary-100">
            <h3 className="text-lg font-bold font-display text-primary-950 mb-1">Buat Workspace Baru</h3>
            <p className="text-xs text-primary-700/80 mb-4">Workspace mewakili pilar kehidupan Anda (misal: Keuangan, Karier, Pengembangan Diri).</p>
            
            <form onSubmit={handleAddWorkspace} className="flex flex-col gap-4">
              <div>
                <label htmlFor="ws-name-input" className="block text-xs font-semibold text-primary-900 mb-1">Nama Workspace</label>
                <input
                  id="ws-name-input"
                  type="text"
                  required
                  placeholder="Misal: Keuangan Pribadi"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className="w-full border border-primary-200 px-3.5 py-2 text-sm focus:outline-none focus:border-primary-500 rounded-xl bg-primary-50/50"
                  maxLength={30}
                />
                {errorMsg && <p className="text-xs text-red-600 mt-2 font-medium">{errorMsg}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-primary-100">
                <button
                  type="button"
                  onClick={() => setShowWorkspaceModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Buat Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
