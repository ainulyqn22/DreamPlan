import React, { useState, useEffect } from 'react';
import { DatabaseState, Workspace, Dream, Blueprint, Checklist, Budget, SavingPlan, Journal, Mood, Gratitude, Reflection, GalleryItem, DreamStatus } from './types';
import { initAuth, googleSignIn, logout, getAccessToken } from './lib/auth';
import {
  findDatabaseSpreadsheet,
  createDatabaseSpreadsheet,
  loadDatabaseState,
  saveDatabaseState,
  createCalendarEvent,
  deleteCalendarEvent,
  uploadFileToDrive,
  sendGmailReport,
} from './lib/gapi';
import { getInitialSeedData } from './lib/seed';

const SEED_DATA = getInitialSeedData();

// Modular UI Components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import DreamsSection from './components/DreamsSection';
import ChecklistSection from './components/ChecklistSection';
import FinanceSection from './components/FinanceSection';
import JournalSection from './components/JournalSection';
import ReflectionSection from './components/ReflectionSection';
import GallerySection from './components/GallerySection';
import TimelineSection from './components/TimelineSection';
import MemoryBoxSection from './components/MemoryBoxSection';
import ReportsSection from './components/ReportsSection';

// Icons for navigation tabs
import { LayoutDashboard, Target, ListTodo, Wallet, BookHeart, Landmark, HelpCircle, Image, Sparkles, Trophy, Eye, FolderHeart, Calendar, RefreshCw, AlertCircle } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'dreamplanner_offline_db';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Application Data State
  const [dbState, setDbState] = useState<DatabaseState>({
    workspaces: [],
    dreams: [],
    blueprints: [],
    checklists: [],
    budgets: [],
    savings: [],
    journals: [],
    moods: [],
    gratitude: [],
    reflections: [],
    gallery: [],
  });

  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Load Auth Status on Mount
  useEffect(() => {
    const unsubscribe = initAuth((currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        // If not authenticated, load from localStorage or seed
        loadOfflineData();
      } else {
        // Logged in! Let's load from Google Sheets
        loadOnlineData();
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync state changes to backend
  const syncToBackend = async (updatedState: DatabaseState) => {
    setDbState(updatedState);
    const token = await getAccessToken();

    if (user && token && spreadsheetId) {
      setSyncing(true);
      try {
        await saveDatabaseState(spreadsheetId, updatedState, token);
      } catch (err: any) {
        console.error('Failed to sync to Google Sheets:', err);
        setError('Gagal mensinkronkan data ke Google Sheets. Menggunakan penyimpanan lokal sementara.');
      } finally {
        setSyncing(false);
      }
    } else {
      // Local Storage fallback for offline mode
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedState));
    }
  };

  const loadOfflineData = () => {
    setIsLoading(true);
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setDbState(parsed);
        if (parsed.workspaces && parsed.workspaces.length > 0) {
          setActiveWorkspaceId(parsed.workspaces[0].id);
        }
      } else {
        // Populate with seed data
        setDbState(SEED_DATA);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_DATA));
        if (SEED_DATA.workspaces.length > 0) {
          setActiveWorkspaceId(SEED_DATA.workspaces[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load offline data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadOnlineData = async () => {
    setIsLoading(true);
    setError(null);
    const token = await getAccessToken();
    if (!token) {
      loadOfflineData();
      return;
    }

    try {
      // Find or create database spreadsheet
      let sheetId = await findDatabaseSpreadsheet(token);
      if (!sheetId) {
        sheetId = await createDatabaseSpreadsheet(token);
      }
      setSpreadsheetId(sheetId);

      // Load data state from Sheet
      const onlineState = await loadDatabaseState(sheetId, token);
      
      // Merge with any offline-first modifications or just overwrite
      if (onlineState.workspaces.length > 0) {
        setDbState(onlineState);
        setActiveWorkspaceId(onlineState.workspaces[0].id);
      } else {
        // If sheet is empty, populate with seed data first
        await saveDatabaseState(sheetId, SEED_DATA, token);
        setDbState(SEED_DATA);
        setActiveWorkspaceId(SEED_DATA.workspaces[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load online data:', err);
      setError('Gagal memuat data dari Google Drive Anda. Menggunakan penyimpanan lokal sementara.');
      loadOfflineData();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await googleSignIn();
      // On success, initAuth will trigger loadOnlineData
    } catch (err: any) {
      console.error(err);
      alert('Login gagal. Silakan coba kembali.');
    }
  };

  const handleSignOut = async () => {
    const confirmed = window.confirm('Apakah Anda yakin ingin keluar?');
    if (confirmed) {
      await logout();
      setSpreadsheetId(null);
      // initAuth will trigger user change to null and load offline data
    }
  };

  // 1. WORKSPACE OPERATIONS
  const handleAddWorkspace = (name: string) => {
    const newWs: Workspace = {
      id: `ws-${Date.now()}`,
      name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      workspaces: [...dbState.workspaces, newWs],
    };

    syncToBackend(newState);
    setActiveWorkspaceId(newWs.id);
  };

  // 2. DREAM OPERATIONS
  const handleAddDream = (name: string, category: string, description: string) => {
    if (!activeWorkspaceId) return;
    const newDream: Dream = {
      id: `dream-${Date.now()}`,
      workspace_id: activeWorkspaceId,
      name,
      category,
      description,
      status: 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      dreams: [...dbState.dreams, newDream],
    };

    syncToBackend(newState);
  };

  const handleUpdateDream = (id: string, updates: Partial<Dream>) => {
    const newState = {
      ...dbState,
      dreams: dbState.dreams.map(d =>
        d.id === id ? { ...d, ...updates, updated_at: new Date().toISOString() } : d
      ),
    };
    syncToBackend(newState);
  };

  const handleDeleteDream = (id: string) => {
    const newState = {
      ...dbState,
      dreams: dbState.dreams.filter(d => d.id !== id),
      blueprints: dbState.blueprints.filter(b => b.dream_id !== id),
      checklists: dbState.checklists.filter(c => c.dream_id !== id),
      budgets: dbState.budgets.filter(b => b.dream_id !== id),
      savings: dbState.savings.filter(s => s.dream_id !== id),
      journals: dbState.journals.filter(j => j.dream_id !== id),
      reflections: dbState.reflections.filter(r => r.dream_id !== id),
      gallery: dbState.gallery.filter(g => g.dream_id !== id),
    };
    syncToBackend(newState);
  };

  // 3. BLUEPRINT OPERATIONS
  const handleAddBlueprint = (dreamId: string, title: string, description: string) => {
    const existingSteps = dbState.blueprints.filter(b => b.dream_id === dreamId);
    const stepNumber = existingSteps.length + 1;

    const newBp: Blueprint = {
      id: `bp-${Date.now()}`,
      dream_id: dreamId,
      step_number: stepNumber,
      title,
      description,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      blueprints: [...dbState.blueprints, newBp],
    };
    syncToBackend(newState);
  };

  const handleUpdateBlueprint = (id: string, updates: Partial<Blueprint>) => {
    const newState = {
      ...dbState,
      blueprints: dbState.blueprints.map(b =>
        b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b
      ),
    };
    syncToBackend(newState);
  };

  const handleDeleteBlueprint = (id: string) => {
    const newState = {
      ...dbState,
      blueprints: dbState.blueprints.filter(b => b.id !== id),
    };
    syncToBackend(newState);
  };

  // 4. CHECKLIST OPERATIONS (including Google Calendar integration)
  const handleAddChecklist = async (title: string, dreamId: string, blueprintId: string, dueDate: string, syncToCalendar: boolean) => {
    let calendarEventId = '';
    const token = await getAccessToken();

    if (syncToCalendar && user && token) {
      try {
        calendarEventId = await createCalendarEvent(token, `DreamPlanner: ${title}`, 'Tugas harian dari Dream Planner', dueDate);
      } catch (err) {
        console.error('Failed to sync to Google Calendar:', err);
        alert('Gagal mensinkronkan agenda ke Google Calendar. Checklist akan tetap tersimpan lokal.');
      }
    }

    const newChecklist: Checklist = {
      id: `chk-${Date.now()}`,
      dream_id: dreamId,
      blueprint_id: blueprintId || '',
      title,
      due_date: dueDate,
      completed: false,
      completed_at: '',
      calendar_event_id: calendarEventId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      checklists: [...dbState.checklists, newChecklist],
    };
    syncToBackend(newState);
  };

  const handleToggleChecklist = (id: string) => {
    const newState = {
      ...dbState,
      checklists: dbState.checklists.map(c => {
        if (c.id === id) {
          const wasCompleted = c.completed;
          return {
            ...c,
            completed: !wasCompleted,
            completed_at: !wasCompleted ? new Date().toISOString() : '',
            updated_at: new Date().toISOString(),
          };
        }
        return c;
      }),
    };
    syncToBackend(newState);
  };

  const handleDeleteChecklist = async (id: string) => {
    const item = dbState.checklists.find(c => c.id === id);
    const token = await getAccessToken();

    if (item && item.calendar_event_id && user && token) {
      try {
        await deleteCalendarEvent(token, item.calendar_event_id);
      } catch (err) {
        console.error('Failed to delete Google Calendar event:', err);
      }
    }

    const newState = {
      ...dbState,
      checklists: dbState.checklists.filter(c => c.id !== id),
    };
    syncToBackend(newState);
  };

  // 5. BUDGET OPERATIONS
  const handleAddBudget = (name: string, dreamId: string, amount: number) => {
    const newBudget: Budget = {
      id: `budget-${Date.now()}`,
      dream_id: dreamId,
      name,
      amount,
      actual: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      budgets: [...dbState.budgets, newBudget],
    };
    syncToBackend(newState);
  };

  const handleUpdateBudgetActual = (id: string, actual: number) => {
    const newState = {
      ...dbState,
      budgets: dbState.budgets.map(b =>
        b.id === id ? { ...b, actual, updated_at: new Date().toISOString() } : b
      ),
    };
    syncToBackend(newState);
  };

  // 6. SAVING PLANS
  const handleAddSaving = (name: string, dreamId: string, targetAmount: number, currency: 'IDR' | 'USD', dueDate: string) => {
    const newSaving: SavingPlan = {
      id: `saving-${Date.now()}`,
      dream_id: dreamId,
      name,
      target_amount: targetAmount,
      current_amount: 0,
      currency,
      due_date: dueDate,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      savings: [...dbState.savings, newSaving],
    };
    syncToBackend(newState);
  };

  const handleAddSavingProgress = (id: string, amountToAdd: number) => {
    const newState = {
      ...dbState,
      savings: dbState.savings.map(s =>
        s.id === id ? { ...s, current_amount: s.current_amount + amountToAdd, updated_at: new Date().toISOString() } : s
      ),
    };
    syncToBackend(newState);
  };

  // 7. JOURNAL & MOOD & GRATITUDE
  const handleAddJournal = async (title: string, dreamId: string, content: string, imageFile: File | null) => {
    let imageUrl = '';
    let driveFileId = '';
    const token = await getAccessToken();

    if (imageFile && user && token) {
      try {
        const uploadResult = await uploadFileToDrive(imageFile, 'root', token);
        imageUrl = uploadResult.webViewLink;
        driveFileId = uploadResult.fileId;
      } catch (err) {
        console.error('Failed to upload journal image to Drive:', err);
        // Fallback local visual preview base64 or URL
        imageUrl = URL.createObjectURL(imageFile);
      }
    } else if (imageFile) {
      // Offline local preview
      imageUrl = URL.createObjectURL(imageFile);
    }

    const newJournal: Journal = {
      id: `journal-${Date.now()}`,
      dream_id: dreamId,
      title,
      content,
      image_url: imageUrl,
      drive_file_id: driveFileId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      journals: [...dbState.journals, newJournal],
    };
    syncToBackend(newState);
  };

  const handleDeleteJournal = (id: string) => {
    const newState = {
      ...dbState,
      journals: dbState.journals.filter(j => j.id !== id),
    };
    syncToBackend(newState);
  };

  const handleAddMood = (score: number, note: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newMood: Mood = {
      id: `mood-${Date.now()}`,
      score,
      note,
      date: todayStr,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      moods: [...dbState.moods, newMood],
    };
    syncToBackend(newState);
  };

  const handleAddGratitude = (content: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newGrat: Gratitude = {
      id: `grat-${Date.now()}`,
      content,
      date: todayStr,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      gratitude: [...dbState.gratitude, newGrat],
    };
    syncToBackend(newState);
  };

  // 8. REFLECTIONS (weekly & monthly diagnostic tests)
  const handleAddReflection = (dreamId: string, type: 'weekly' | 'monthly', qa: Array<{ q: string; a: string }>) => {
    const newRef: Reflection = {
      id: `ref-${Date.now()}`,
      dream_id: dreamId,
      type,
      questions_answers: JSON.stringify(qa),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      reflections: [...dbState.reflections, newRef],
    };
    syncToBackend(newState);
  };

  // 9. GALLERY (Vision Board Manifestations)
  const handleAddGallery = async (dreamId: string, caption: string, file: File) => {
    let imageUrl = '';
    let driveFileId = '';
    const token = await getAccessToken();

    if (user && token) {
      try {
        const uploadResult = await uploadFileToDrive(file, 'root', token);
        imageUrl = uploadResult.webViewLink;
        driveFileId = uploadResult.fileId;
      } catch (err) {
        console.error('Failed to upload vision image to Drive:', err);
        imageUrl = URL.createObjectURL(file);
      }
    } else {
      imageUrl = URL.createObjectURL(file);
    }

    const newItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      dream_id: dreamId,
      image_url: imageUrl,
      drive_file_id: driveFileId,
      caption,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newState = {
      ...dbState,
      gallery: [...dbState.gallery, newItem],
    };
    syncToBackend(newState);
  };

  const handleDeleteGallery = (id: string) => {
    const newState = {
      ...dbState,
      gallery: dbState.gallery.filter(g => g.id !== id),
    };
    syncToBackend(newState);
  };

  // 10. SEND KEEPSAKE GMAIL
  const handleSendEmailKeepsake = async (dreamId: string, emailHtml: string) => {
    const token = await getAccessToken();
    if (!user || !token) {
      alert('Tolong hubungkan ke Google Account Anda untuk mengirim keepsake via Gmail.');
      return;
    }

    const dream = dbState.dreams.find(d => d.id === dreamId);
    if (!dream) return;

    await sendGmailReport(token, user.email, `Kenangan Dream Planner: ${dream.name}`, emailHtml);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2D2D] flex flex-col font-sans select-none antialiased">
      
      {/* NAVBAR */}
      <Navbar
        user={user}
        onLogin={handleSignIn}
        onLogout={handleSignOut}
        isLoggingIn={isLoading}
        workspaces={dbState.workspaces}
        activeWorkspaceId={activeWorkspaceId}
        setActiveWorkspaceId={setActiveWorkspaceId}
        onAddWorkspace={handleAddWorkspace}
        isSyncing={syncing}
        onManualSync={loadOnlineData}
        spreadsheetId={spreadsheetId}
      />

      {/* Syncing indicator status banner */}
      {syncing && (
        <div className="bg-primary-600 text-white text-center py-1 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
          <RefreshCw className="h-3 w-3 animate-spin" />
          <span>Sinkronisasi data ke Google Sheets Cloud...</span>
        </div>
      )}

      {/* Error notification banner */}
      {error && (
        <div className="bg-red-500 text-white text-center py-1.5 text-xs font-semibold flex items-center justify-center gap-2 px-4">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
          <button id="btn-dismiss-error" onClick={() => setError(null)} className="ml-2 font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}

      {/* MAIN CONTAINER */}
      {isLoading ? (
        <div className="flex-grow flex flex-col items-center justify-center py-24 gap-4">
          <RefreshCw className="h-8 w-8 text-[#7C9A6E] animate-spin" />
          <p className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] animate-pulse">Menghubungkan & Memuat Rencana Impian Anda...</p>
        </div>
      ) : (
        <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
          
          {/* TAB SELECTION RAIL BAR */}
          <div className="flex items-center overflow-x-auto gap-2 pb-0.5 border-b border-[#E5E2D9] scrollbar-none shrink-0 bg-[#FDFBF7]/90 backdrop-blur-md sticky top-0 z-40">
            {renderTabButton('dashboard', <LayoutDashboard className="h-3.5 w-3.5" />, 'Beranda')}
            {renderTabButton('dreams', <Target className="h-3.5 w-3.5" />, 'Daftar Impian')}
            {renderTabButton('checklist', <ListTodo className="h-3.5 w-3.5" />, 'Checklist Harian')}
            {renderTabButton('finance', <Wallet className="h-3.5 w-3.5" />, 'Keuangan')}
            {renderTabButton('journal', <BookHeart className="h-3.5 w-3.5" />, 'Jurnal Suasana')}
            {renderTabButton('reflection', <HelpCircle className="h-3.5 w-3.5" />, 'Refleksi')}
            {renderTabButton('gallery', <Image className="h-3.5 w-3.5" />, 'Vision Board')}
            {renderTabButton('timeline', <Calendar className="h-3.5 w-3.5" />, 'Linimasa')}
            {renderTabButton('memorybox', <Trophy className="h-3.5 w-3.5" />, 'Memory Box')}
            {renderTabButton('reports', <Landmark className="h-3.5 w-3.5" />, 'Laporan')}
          </div>

          {/* ACTIVE VIEW PORT */}
          <div className="flex-grow">
            {activeTab === 'dashboard' && (
              <Dashboard
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onToggleChecklist={handleToggleChecklist}
                onQuickMood={handleAddMood}
                onNavigateTab={setActiveTab}
                user={user}
              />
            )}

            {activeTab === 'dreams' && (
              <DreamsSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddDream={handleAddDream}
                onUpdateDream={handleUpdateDream}
                onDeleteDream={handleDeleteDream}
                onAddBlueprint={handleAddBlueprint}
                onUpdateBlueprint={handleUpdateBlueprint}
                onDeleteBlueprint={handleDeleteBlueprint}
              />
            )}

            {activeTab === 'checklist' && (
              <ChecklistSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddChecklist={handleAddChecklist}
                onToggleChecklist={handleToggleChecklist}
                onDeleteChecklist={handleDeleteChecklist}
                user={user}
              />
            )}

            {activeTab === 'finance' && (
              <FinanceSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddBudget={handleAddBudget}
                onUpdateBudgetActual={handleUpdateBudgetActual}
                onAddSaving={handleAddSaving}
                onAddSavingProgress={handleAddSavingProgress}
              />
            )}

            {activeTab === 'journal' && (
              <JournalSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddJournal={handleAddJournal}
                onAddMood={handleAddMood}
                onAddGratitude={handleAddGratitude}
                onDeleteJournal={handleDeleteJournal}
                user={user}
              />
            )}

            {activeTab === 'reflection' && (
              <ReflectionSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddReflection={handleAddReflection}
              />
            )}

            {activeTab === 'gallery' && (
              <GallerySection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onAddGallery={handleAddGallery}
                onDeleteGallery={handleDeleteGallery}
                user={user}
              />
            )}

            {activeTab === 'timeline' && (
              <TimelineSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
              />
            )}

            {activeTab === 'memorybox' && (
              <MemoryBoxSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
                onSendEmailKeepsake={handleSendEmailKeepsake}
                user={user}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsSection
                state={dbState}
                activeWorkspaceId={activeWorkspaceId}
              />
            )}
          </div>

        </div>
      )}

      {/* FOOTER */}
      <footer className="py-8 border-t border-[#E5E2D9] bg-white/10 text-center text-[9px] uppercase tracking-widest text-[#A09E94] font-bold mt-auto shrink-0 space-y-1">
        <p>Dream Planner — Personal Goal Management System berbasis Google Workspace.</p>
        <p className="font-medium tracking-normal opacity-70 italic text-stone-450 normal-case">Every Dream Deserves A Plan.</p>
      </footer>

    </div>
  );

  function renderTabButton(tabName: string, icon: React.ReactNode, label: string) {
    const active = activeTab === tabName;
    return (
      <button
        id={`btn-tab-${tabName}`}
        onClick={() => setActiveTab(tabName)}
        className={`flex items-center gap-2 px-3 py-3.5 text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap border-b-2 ${
          active
            ? 'text-[#7C9A6E] border-[#7C9A6E] opacity-100'
            : 'text-[#2D2D2D]/60 hover:text-[#2D2D2D] hover:opacity-100 border-transparent'
        }`}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  }
}
