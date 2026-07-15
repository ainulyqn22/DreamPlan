import React, { useState } from 'react';
import { DatabaseState, Budget, SavingPlan, Dream } from '../types';
import { Plus, PiggyBank, Target, Landmark, Coins, AlertCircle, TrendingUp, Sparkles, Trophy } from 'lucide-react';

interface FinanceSectionProps {
  state: DatabaseState;
  activeWorkspaceId: string;
  onAddBudget: (name: string, dreamId: string, amount: number) => void;
  onUpdateBudgetActual: (id: string, actual: number) => void;
  onAddSaving: (name: string, dreamId: string, targetAmount: number, currency: 'IDR' | 'USD', dueDate: string) => void;
  onAddSavingProgress: (id: string, amountToAdd: number) => void;
}

export default function FinanceSection({
  state,
  activeWorkspaceId,
  onAddBudget,
  onUpdateBudgetActual,
  onAddSaving,
  onAddSavingProgress,
}: FinanceSectionProps) {
  // Forms States
  const [showAddBudgetForm, setShowAddBudgetForm] = useState(false);
  const [budgetName, setBudgetName] = useState('');
  const [budgetDreamId, setBudgetDreamId] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');

  const [showAddSavingForm, setShowAddSavingForm] = useState(false);
  const [savingName, setSavingName] = useState('');
  const [savingDreamId, setSavingDreamId] = useState('');
  const [savingTarget, setSavingTarget] = useState('');
  const [savingCurrency, setSavingCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [savingDueDate, setSavingDueDate] = useState('');

  // Quick savings progress adder state
  const [addSavingId, setAddSavingId] = useState<string | null>(null);
  const [savingAddAmount, setSavingAddAmount] = useState('');

  // Active workspace dreams
  const workspaceDreams = state.dreams.filter(d => d.workspace_id === activeWorkspaceId);

  // Budgets belonging to active workspace dreams
  const activeBudgets = state.budgets.filter(b => {
    const dream = state.dreams.find(d => d.id === b.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  // Savings belonging to active workspace dreams
  const activeSavings = state.savings.filter(s => {
    const dream = state.dreams.find(d => d.id === s.dream_id);
    return dream && dream.workspace_id === activeWorkspaceId;
  });

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetName.trim() || !budgetDreamId || !budgetAmount) return;
    onAddBudget(budgetName.trim(), budgetDreamId, Number(budgetAmount));
    setBudgetName('');
    setBudgetAmount('');
    setShowAddBudgetForm(false);
  };

  const handleCreateSaving = (e: React.FormEvent) => {
    e.preventDefault();
    if (!savingName.trim() || !savingDreamId || !savingTarget || !savingDueDate) return;
    onAddSaving(savingName.trim(), savingDreamId, Number(savingTarget), savingCurrency, savingDueDate);
    setSavingName('');
    setSavingTarget('');
    setSavingDueDate('');
    setShowAddSavingForm(false);
  };

  const handleAddSavingProgressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addSavingId || !savingAddAmount) return;
    
    const savingPlan = state.savings.find(s => s.id === addSavingId);
    if (!savingPlan) return;

    const current = savingPlan.current_amount;
    const target = savingPlan.target_amount;
    const addVal = Number(savingAddAmount);
    const newTotal = current + addVal;

    onAddSavingProgress(addSavingId, addVal);

    // Business edge case: Saving Plan target tercapai sebelum tenggat: muncul pesan selamat dan opsi alokasi ulang
    if (newTotal >= target && current < target) {
      setTimeout(() => {
        alert(
          `🎉 Selamat! Target Tabungan "${savingPlan.name}" sebesar ${formatCurrency(target, savingPlan.currency)} telah tercapai! Setiap koin yang Anda kumpulkan membawa Anda lebih dekat ke impian Anda. Anda sekarang dapat memilih untuk mengalokasikan tabungan berlebih ke Saving Plan lainnya.`
        );
      }, 300);
    }

    setSavingAddAmount('');
    setAddSavingId(null);
  };

  const formatCurrency = (val: number, currency: 'IDR' | 'USD') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    }
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
      
      {/* LEFT COLUMN: Budgets Tracker */}
      <div className="lg:col-span-6 bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#E5E2D9]/40">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-2">
            <Landmark className="h-4 w-4" />
            Anggaran Impian (Budgeting)
          </h3>
          <button
            id="btn-add-budget"
            onClick={() => setShowAddBudgetForm(!showAddBudgetForm)}
            className="p-2 bg-[#F5F2EA] hover:opacity-90 text-[#7C9A6E] rounded-full transition-all cursor-pointer border border-[#E5E2D9]"
            title="Tambah Anggaran"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showAddBudgetForm && (
          <form onSubmit={handleCreateBudget} className="mb-6 p-6 bg-[#F5F2EA]/40 border border-[#E5E2D9] rounded-[20px] flex flex-col gap-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Tambah Alokasi Anggaran
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="budget-name-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Nama Anggaran</label>
                <input
                  id="budget-name-input"
                  type="text"
                  required
                  placeholder="Misal: Pembayaran DP 1"
                  value={budgetName}
                  onChange={(e) => setBudgetName(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                  maxLength={40}
                />
              </div>

              <div>
                <label htmlFor="budget-dream-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Hubungkan ke Impian</label>
                <select
                  id="budget-dream-selector"
                  required
                  value={budgetDreamId}
                  onChange={(e) => setBudgetDreamId(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full cursor-pointer focus:outline-none focus:border-[#7C9A6E]"
                >
                  <option value="">-- Pilih --</option>
                  {workspaceDreams.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="budget-amount-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Besar Anggaran (Nominal IDR/USD)</label>
              <input
                id="budget-amount-input"
                type="number"
                required
                placeholder="Misal: 10000000"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                min={1}
              />
            </div>

            <button
              id="btn-submit-budget"
              type="submit"
              className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all cursor-pointer"
            >
              Simpan Anggaran
            </button>
          </form>
        )}

        {activeBudgets.length === 0 ? (
          <div className="py-12 text-center bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9]">
            <AlertCircle className="h-6 w-6 text-[#7C9A6E]/40 mx-auto mb-2" />
            <p className="text-xs text-[#4A4A4A] opacity-70">Belum ada anggaran yang terdaftar untuk Workspace ini.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {activeBudgets.map(budget => {
              const dream = state.dreams.find(d => d.id === budget.dream_id);
              const pct = Math.min(Math.round((budget.actual / budget.amount) * 100), 100);

              return (
                <div key={budget.id} className="p-5 bg-[#F5F2EA]/10 border border-[#E5E2D9] rounded-[20px] transition-all hover:bg-[#F5F2EA]/20">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h4 className="text-xs font-semibold text-[#2D2D2D]">{budget.name}</h4>
                      <p className="text-[10px] text-[#7C9A6E] uppercase tracking-wider font-bold line-clamp-1 mt-0.5">{dream?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-[#2D2D2D]">{formatCurrency(budget.actual, 'IDR')} / {formatCurrency(budget.amount, 'IDR')}</p>
                      <p className="text-[9px] text-[#7C9A6E] uppercase tracking-wider font-black">Terpenuhi {pct}%</p>
                    </div>
                  </div>

                  <div className="h-1.5 w-full bg-[#E5E2D9] rounded-full overflow-hidden mb-4">
                    <div className="h-full bg-[#7C9A6E]" style={{ width: `${pct}%` }}></div>
                  </div>

                  {/* Quick Actual update trigger */}
                  <div className="flex items-center justify-end gap-2 text-[10px] border-t border-[#E5E2D9]/40 pt-3">
                    <span className="font-bold text-[#7C9A6E] uppercase tracking-wider text-[9px]">Perbarui Pengeluaran Aktual:</span>
                    <input
                      id={`budget-actual-input-${budget.id}`}
                      type="number"
                      placeholder="Aktual"
                      className="border border-[#E5E2D9] px-3 py-1 w-28 text-[10px] bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                      onBlur={(e) => {
                        if (e.target.value) {
                          onUpdateBudgetActual(budget.id, Number(e.target.value));
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onUpdateBudgetActual(budget.id, Number((e.target as HTMLInputElement).value));
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Saving Plans */}
      <div className="lg:col-span-6 bg-white border border-[#E5E2D9] p-8 rounded-[24px] shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#E5E2D9]/40">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-2">
            <PiggyBank className="h-4 w-4" />
            Target Tabungan (Saving Plan)
          </h3>
          <button
            id="btn-add-saving"
            onClick={() => setShowAddSavingForm(!showAddSavingForm)}
            className="p-2 bg-[#F5F2EA] hover:opacity-90 text-[#7C9A6E] rounded-full transition-all cursor-pointer border border-[#E5E2D9]"
            title="Tambah Target Tabungan"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showAddSavingForm && (
          <form onSubmit={handleCreateSaving} className="mb-6 p-6 bg-[#F5F2EA]/40 border border-[#E5E2D9] rounded-[20px] flex flex-col gap-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#7C9A6E] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Rancang Target Tabungan Baru
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="saving-name-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Nama Tabungan</label>
                <input
                  id="saving-name-input"
                  type="text"
                  required
                  placeholder="Misal: Tabungan Pokok KPR"
                  value={savingName}
                  onChange={(e) => setSavingName(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                  maxLength={45}
                />
              </div>

              <div>
                <label htmlFor="saving-dream-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Hubungkan ke Impian</label>
                <select
                  id="saving-dream-selector"
                  required
                  value={savingDreamId}
                  onChange={(e) => setSavingDreamId(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full cursor-pointer focus:outline-none focus:border-[#7C9A6E]"
                >
                  <option value="">-- Pilih --</option>
                  {workspaceDreams.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="saving-target-input" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Target Nominal</label>
                <input
                  id="saving-target-input"
                  type="number"
                  required
                  placeholder="Target Nominal"
                  value={savingTarget}
                  onChange={(e) => setSavingTarget(e.target.value)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                  min={1}
                />
              </div>

              <div>
                <label htmlFor="saving-currency-selector" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Mata Uang</label>
                <select
                  id="saving-currency-selector"
                  value={savingCurrency}
                  onChange={(e) => setSavingCurrency(e.target.value as any)}
                  className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full cursor-pointer focus:outline-none focus:border-[#7C9A6E]"
                >
                  <option value="IDR">IDR (Rp)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="saving-due-date" className="block text-[10px] uppercase tracking-wider font-bold text-[#7C9A6E] mb-2">Target Tenggat Waktu</label>
              <input
                id="saving-due-date"
                type="date"
                required
                value={savingDueDate}
                onChange={(e) => setSavingDueDate(e.target.value)}
                className="w-full border border-[#E5E2D9] px-4 py-2.5 text-xs bg-white rounded-full cursor-pointer focus:outline-none focus:border-[#7C9A6E]"
              />
            </div>

            <button
              id="btn-submit-saving"
              type="submit"
              className="self-end px-5 py-2.5 bg-[#7C9A6E] hover:opacity-90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-xs transition-all cursor-pointer"
            >
              Simpan Target Tabungan
            </button>
          </form>
        )}

        {activeSavings.length === 0 ? (
          <div className="py-12 text-center bg-[#F5F2EA]/40 rounded-[20px] border border-dashed border-[#E5E2D9]">
            <AlertCircle className="h-6 w-6 text-[#7C9A6E]/40 mx-auto mb-2" />
            <p className="text-xs text-[#4A4A4A] opacity-70">Belum ada rencana tabungan terdaftar di Workspace ini.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {activeSavings.map(saving => {
              const dream = state.dreams.find(d => d.id === saving.dream_id);
              const pct = Math.min(Math.round((saving.current_amount / saving.target_amount) * 100), 100);
              const isTargetReached = saving.current_amount >= saving.target_amount;

              return (
                <div key={saving.id} className="p-5 bg-[#F5F2EA]/10 border border-[#E5E2D9] rounded-[20px] relative overflow-hidden transition-all hover:bg-[#F5F2EA]/20">
                  {/* Visual splash indicator for finished savings */}
                  {isTargetReached && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#7C9A6E]/10 text-[#7C9A6E] text-[8px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded border border-[#7C9A6E]/30 shadow-2xs">
                      <Trophy className="h-3 w-3" /> Target Tercapai!
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h4 className="text-xs font-semibold text-[#2D2D2D] flex items-center gap-1.5">
                        <Coins className="h-4 w-4 text-[#7C9A6E]" />
                        {saving.name}
                      </h4>
                      <p className="text-[10px] text-[#7C9A6E] uppercase tracking-wider font-bold line-clamp-1 mt-0.5">{dream?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-[#2D2D2D]">
                        {formatCurrency(saving.current_amount, saving.currency)} / {formatCurrency(saving.target_amount, saving.currency)}
                      </p>
                      <p className="text-[9px] text-[#7C9A6E] uppercase tracking-wider font-black">Terkumpul {pct}%</p>
                    </div>
                  </div>

                  <div className="h-1.5 w-full bg-[#E5E2D9] rounded-full overflow-hidden mb-4">
                    <div
                      className={`h-full ${isTargetReached ? 'bg-[#7C9A6E] opacity-90' : 'bg-[#7C9A6E]'}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#E5E2D9]/40 pt-3.5">
                    <span className="text-[9px] uppercase tracking-wider text-[#A09E94] font-bold">Tenggat: {new Date(saving.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    
                    {/* Add progress trigger */}
                    {addSavingId === saving.id ? (
                      <form onSubmit={handleAddSavingProgressSubmit} className="flex items-center gap-1.5">
                        <input
                          id="saving-add-amount-input"
                          type="number"
                          required
                          placeholder="Nominal"
                          value={savingAddAmount}
                          onChange={(e) => setSavingAddAmount(e.target.value)}
                          className="border border-[#E5E2D9] px-3 py-1 w-24 text-[10px] bg-white rounded-full focus:outline-none focus:border-[#7C9A6E]"
                          min={1}
                        />
                        <button
                          id="btn-confirm-add-saving"
                          type="submit"
                          className="px-3 py-1 bg-[#7C9A6E] hover:opacity-90 text-white text-[9px] font-bold uppercase tracking-wider rounded-full cursor-pointer"
                        >
                          Kirim
                        </button>
                        <button
                          id="btn-cancel-add-saving"
                          type="button"
                          onClick={() => setAddSavingId(null)}
                          className="text-[9px] font-bold uppercase tracking-wider text-[#A09E94] hover:text-[#2D2D2D] cursor-pointer"
                        >
                          Batal
                        </button>
                      </form>
                    ) : (
                      <button
                        id={`btn-trigger-add-saving-${saving.id}`}
                        onClick={() => {
                          setAddSavingId(saving.id);
                          setSavingAddAmount('');
                        }}
                        className="text-[9px] font-bold uppercase tracking-widest text-white bg-[#7C9A6E] hover:opacity-90 px-3.5 py-1.5 rounded-full cursor-pointer flex items-center gap-1 transition-all shadow-2xs"
                      >
                        <Plus className="h-3 w-3" /> Tambah Tabungan
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
