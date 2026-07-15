import { DatabaseState } from '../types';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';
import { AlertCircle, TrendingUp, Sparkles, PieChart as PieChartIcon, BarChart2, Activity } from 'lucide-react';

interface ReportsSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
}

export default function ReportsSection({ state, activeWorkspaceId }: ReportsSectionProps) {
  // 1. Filter Workspace Specific Data
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);
  const dreamIds = workspaceDreams.map(d => d.id);
  const workspaceChecklists = state.checklists.filter(c => dreamIds.includes(c.dream_id));
  const workspaceBudgets = state.budgets.filter(b => dreamIds.includes(b.dream_id));
  const workspaceSavings = state.savings.filter(s => dreamIds.includes(s.dream_id));

  // 2. Data Preparation for Mood Trend
  // We can plot the chronological list of moods
  const moodChartData = [...state.moods]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7) // Last 7 logged moods
    .map(m => ({
      date: new Date(m.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      Perasaan: m.score,
    }));

  // 3. Data Preparation for Dream Categories
  const categoryCounts: Record<string, number> = {};
  workspaceDreams.forEach(d => {
    categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    jumlah: categoryCounts[cat],
  }));

  const COLORS = ['#7C9A6E', '#A3B899', '#D9E2D5', '#C2C9BA', '#A09E94', '#E5E2D9', '#B0A89F'];

  // 4. Data Preparation for Checklist completion rates
  const completedChecklistsCount = workspaceChecklists.filter(c => c.completed).length;
  const pendingChecklistsCount = workspaceChecklists.length - completedChecklistsCount;

  const checklistChartData = [
    { name: 'Selesai', value: completedChecklistsCount },
    { name: 'Belum Selesai', value: pendingChecklistsCount },
  ];

  const CHECKLIST_COLORS = ['#7C9A6E', '#E5E2D9'];

  // 5. Data Preparation for Budgets Spend (Expected vs Actual)
  const budgetChartData = workspaceBudgets.slice(0, 5).map(b => ({
    name: b.name.length > 12 ? `${b.name.slice(0, 12)}...` : b.name,
    Anggaran: b.amount,
    Aktual: b.actual,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start text-left">
      
      {/* CARD 1: Mood Trend over time */}
      <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
          <Activity className="h-4 w-4 text-[#7C9A6E]" />
          Tren Mood & Suasana Hati (7 Catatan Terakhir)
        </h3>

        {moodChartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#4A4A4A] opacity-75">
            <AlertCircle className="h-6 w-6 text-[#A09E94] mx-auto mb-2" />
            Catat perasaan harian Anda di tab Jurnal untuk melihat grafik tren kestabilan emosi Anda.
          </div>
        ) : (
          <div className="h-60 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E2D9" strokeOpacity={0.5} />
                <XAxis dataKey="date" stroke="#A09E94" fontSize={9} />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#A09E94" fontSize={9} />
                <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#FDFBF7', borderColor: '#E5E2D9', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="Perasaan" stroke="#7C9A6E" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 1.5, fill: '#7C9A6E' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* CARD 2: Dream Categories distribution */}
      <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
          <PieChartIcon className="h-4 w-4 text-[#7C9A6E]" />
          Distribusi Kategori Impian
        </h3>

        {categoryChartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#4A4A4A] opacity-75">
            <AlertCircle className="h-6 w-6 text-[#A09E94] mx-auto mb-2" />
            Belum ada impian yang terdaftar untuk Workspace ini.
          </div>
        ) : (
          <div className="h-60 w-full text-[10px] flex flex-col justify-between">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="jumlah"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#FDFBF7', borderColor: '#E5E2D9', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend indicators */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-[9px] uppercase tracking-wider text-[#4A4A4A] font-bold">
              {categoryChartData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span>{item.name} ({item.jumlah})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CARD 3: Checklist Completion Rate */}
      <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
          <BarChart2 className="h-4 w-4 text-[#7C9A6E]" />
          Rasio Penyelesaian Checklist Tugas
        </h3>

        {workspaceChecklists.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#4A4A4A] opacity-75">
            <AlertCircle className="h-6 w-6 text-[#A09E94] mx-auto mb-2" />
            Belum ada checklist tugas yang terdaftar untuk Workspace ini.
          </div>
        ) : (
          <div className="h-60 w-full text-[10px] flex flex-col justify-between">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={checklistChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {checklistChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHECKLIST_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#FDFBF7', borderColor: '#E5E2D9', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex justify-center gap-6 text-[9px] uppercase tracking-wider text-[#4A4A4A] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#7C9A6E] rounded-full"></span>
                <span>Selesai ({completedChecklistsCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#E5E2D9] rounded-full"></span>
                <span>Belum Selesai ({pendingChecklistsCount})</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CARD 4: Budget Expected vs Actual spending */}
      <div className="bg-white border border-[#E5E2D9] p-6 rounded-[24px] shadow-sm">
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] mb-4 flex items-center gap-1.5 border-b border-[#E5E2D9]/40 pb-2">
          <TrendingUp className="h-4 w-4 text-[#7C9A6E]" />
          Analisis Anggaran vs Pengeluaran Aktual
        </h3>

        {budgetChartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#4A4A4A] opacity-75">
            <AlertCircle className="h-6 w-6 text-[#A09E94] mx-auto mb-2" />
            Belum ada alokasi anggaran belanja yang terdaftar untuk Workspace ini.
          </div>
        ) : (
          <div className="h-60 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E2D9" strokeOpacity={0.5} />
                <XAxis dataKey="name" fontSize={9} stroke="#A09E94" />
                <YAxis fontSize={9} stroke="#A09E94" />
                <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#FDFBF7', borderColor: '#E5E2D9', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="Anggaran" fill="#E5E2D9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Aktual" fill="#7C9A6E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  );
}
