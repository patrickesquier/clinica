import React, { useState, useEffect } from 'react';
import { CreditCard, Search, Filter, MoreVertical, DollarSign, CheckCircle2, X, Printer, Calendar as CalendarIcon, Clock, ChevronDown, ArrowUpRight, ArrowDownRight, Briefcase, TrendingUp, Calculator } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';
import { FinanceTitle, PayableTitle } from '../../types';

interface FinanceiroProps {
  initialTab?: 'titles' | 'cashflow';
}

export default function Financeiro({ initialTab = 'titles' }: FinanceiroProps) {
  const { financeTitles, payableTitles, payTitle, professionals } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'titles' | 'cashflow'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  
  // Filters for Cash Flow
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');
  const [selectedTitle, setSelectedTitle] = useState<FinanceTitle | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [receiptTitle, setReceiptTitle] = useState<FinanceTitle | null>(null);

  const [paymentData, setPaymentData] = useState({
    multiMode: false,
    selectedMethods: [] as string[],
    methodValues: {} as Record<string, string>
  });

  const paymentMethods = [
    'À vista',
    'Cartão de Débito',
    'Cartão de Crédito',
    'PIX',
    'Depósito Bancário'
  ];

  const filteredTitles = financeTitles.filter(t => 
    t.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenPayment = (title: FinanceTitle) => {
    setSelectedTitle(title);
    setPaymentData({ 
        multiMode: false, 
        selectedMethods: [], 
        methodValues: { [paymentMethods[0]]: title.value.toString() } 
    });
    setIsPayModalOpen(true);
  };

  const handleMethodSelect = (method: string) => {
    if (paymentData.multiMode) {
      const exists = paymentData.selectedMethods.includes(method);
      if (exists) {
        const newMethods = paymentData.selectedMethods.filter(m => m !== method);
        const newValues = { ...paymentData.methodValues };
        delete newValues[method];
        setPaymentData({ ...paymentData, selectedMethods: newMethods, methodValues: newValues });
      } else {
        setPaymentData({ 
            ...paymentData, 
            selectedMethods: [...paymentData.selectedMethods, method],
            methodValues: { ...paymentData.methodValues, [method]: '' }
        });
      }
    } else {
      setPaymentData({ ...paymentData, selectedMethods: [method], methodValues: { [method]: selectedTitle?.value.toString() || '' } });
    }
  };

  const confirmPayment = () => {
    if (!selectedTitle) return;

    let total = 0;
    const methods: { method: string; amount: number }[] = [];

    if (paymentData.multiMode) {
      paymentData.selectedMethods.forEach(m => {
        const val = Number(paymentData.methodValues[m] || 0);
        total += val;
        methods.push({ method: m, amount: val });
      });
    } else {
      const method = paymentData.selectedMethods[0] || paymentMethods[0];
      total = selectedTitle.value;
      methods.push({ method, amount: total });
    }

    payTitle(selectedTitle.id, { totalPaid: total, methods });
    
    // Auto-open receipt
    setReceiptTitle({ ...selectedTitle, status: 'paid', paidAt: Date.now(), totalPaid: total, paymentMethods: methods });
    setIsReceiptOpen(true);
    setIsPayModalOpen(false);
  };

  const specialties = Array.from(new Set(financeTitles.map(t => t.specialty)));
  const destinations = Array.from(new Set(payableTitles.map(t => t.destination)));

  const cashflowEntries = [
    ...financeTitles.filter(t => t.status === 'paid').map(t => ({
      id: t.id,
      type: 'income' as const,
      description: t.description,
      category: t.specialty,
      originalValue: t.value,
      finalValue: t.totalPaid || t.value,
      date: new Date(t.paidAt || t.createdAt).toISOString().split('T')[0],
      patientOrProvider: t.patientName
    })),
    ...payableTitles.filter(t => t.status === 'paid').map(t => ({
      id: t.id,
      type: 'expense' as const,
      description: t.description,
      category: t.destination,
      originalValue: t.value,
      finalValue: t.value,
      date: t.paymentDate || new Date(t.createdAt).toISOString().split('T')[0],
      patientOrProvider: t.identifier
    }))
  ].sort((a, b) => b.date.localeCompare(a.date));

  const filteredCashflow = cashflowEntries.filter(e => {
    const matchesPeriod = (!startDate || e.date >= startDate) && (!endDate || e.date <= endDate);
    const matchesSpecialty = !selectedSpecialty || (e.type === 'income' && e.category === selectedSpecialty);
    const matchesDestination = !selectedDestination || (e.type === 'expense' && e.category === selectedDestination);
    
    // If both category filters are set, we check for both (OR behavior for entry type logic)
    // Actually the request was: "filtro por Especialidade (recebimentos) E saídas por Destino"
    // Usually means if I filter specialty, I want to see how it affects cashflow, but maybe only see those entries.
    // Let's implement intersection-like filtering:
    if (selectedSpecialty && e.type !== 'income') return false;
    if (selectedDestination && e.type !== 'expense') return false;

    return matchesPeriod && matchesSpecialty && matchesDestination;
  });

  const totalIncome = filteredCashflow.filter(e => e.type === 'income').reduce((acc, e) => acc + e.finalValue, 0);
  const totalExpense = filteredCashflow.filter(e => e.type === 'expense').reduce((acc, e) => acc + e.finalValue, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col">
           <h1 className="font-serif text-3xl font-bold text-clinic-950">Financeiro</h1>
           <div className="flex gap-4 mt-2">
            <button 
              onClick={() => setActiveTab('titles')}
              className={`text-sm font-bold pb-1 transition-all ${activeTab === 'titles' ? 'text-clinic-600 border-b-2 border-clinic-600' : 'text-slate-400 hover:text-slate-500'}`}
            >
              Títulos a Receber
            </button>
            <button 
              onClick={() => setActiveTab('cashflow')}
              className={`text-sm font-bold pb-1 transition-all ${activeTab === 'cashflow' ? 'text-clinic-600 border-b-2 border-clinic-600' : 'text-slate-400 hover:text-slate-500'}`}
            >
              Fluxo de Caixa
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'titles' && (
            <>
              <button 
                onClick={() => setActiveTab('cashflow')}
                className="flex items-center gap-2 bg-clinic-50 text-clinic-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-clinic-100 transition-all border border-clinic-200"
              >
                <TrendingUp size={14} />
                Fluxo de Caixa
              </button>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Buscar título..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden w-64 shadow-xs"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {activeTab === 'titles' ? (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-2 text-slate-400">
                   <DollarSign size={18} />
                   <p className="text-xs font-bold uppercase tracking-wider">A Receber</p>
                </div>
                <p className="text-2xl font-serif font-bold text-clinic-900">
                   R$ {financeTitles.filter(t => t.status === 'pending').reduce((acc, t) => acc + t.value, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
             </div>
             <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-2 text-emerald-500">
                   <CheckCircle2 size={18} />
                   <p className="text-xs font-bold uppercase tracking-wider">Recebido Hoje</p>
                </div>
                <p className="text-2xl font-serif font-bold text-emerald-600">
                   R$ {financeTitles.filter(t => t.status === 'paid' && new Date(t.paidAt!).toDateString() === new Date().toDateString()).reduce((acc, t) => acc + (t.totalPaid || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
             </div>
          </div>

          {/* Titles List */}
          {/* ... table content remains same as before but wrapping in AnimatePresence ... */}
          <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Paciente</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Descrição</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Especialidade</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Valor</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Status</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold text-right">Ações</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {filteredTitles.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">Nenhum título encontrado</td>
                        </tr>
                      ) : (
                        filteredTitles.map(title => (
                          <tr key={title.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-5">
                               <span className="font-bold text-slate-800">{title.patientName}</span>
                            </td>
                            <td className="px-6 py-5">
                               <span className="text-sm text-slate-500">{title.description}</span>
                            </td>
                            <td className="px-6 py-5">
                               <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{title.specialty}</span>
                            </td>
                            <td className="px-6 py-5">
                               <span className="font-mono font-bold text-slate-700">R$ {title.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                            </td>
                            <td className="px-6 py-5">
                               {title.status === 'paid' ? (
                                 <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Pago</span>
                               ) : (
                                 <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Pendente</span>
                               )}
                            </td>
                            <td className="px-6 py-5 text-right">
                               <div className="flex items-center justify-end gap-2">
                                  {title.status === 'pending' ? (
                                    <button 
                                      onClick={() => handleOpenPayment(title)}
                                      className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/10"
                                    >
                                      <DollarSign size={14} />
                                      Baixar Título
                                    </button>
                                  ) : (
                                    <button 
                                      onClick={() => { setReceiptTitle(title); setIsReceiptOpen(true); }}
                                      className="p-2 text-slate-400 hover:text-clinic-600 rounded-lg hover:bg-clinic-50 transition-colors"
                                      title="Ver Recibo"
                                    >
                                      <Printer size={18} />
                                    </button>
                                  )}
                                  <button className="p-2 text-slate-400 hover:text-slate-600"><MoreVertical size={18} /></button>
                               </div>
                            </td>
                          </tr>
                        ))
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Cash Flow Filters */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
             <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Início</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden w-40 font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Término</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden w-40 font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Especialidade (Receitas)</label>
                  <select value={selectedSpecialty} onChange={(e) => setSelectedSpecialty(e.target.value)} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden appearance-none w-56">
                    <option value="">Todas</option>
                    {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Destino (Saídas)</label>
                  <select value={selectedDestination} onChange={(e) => setSelectedDestination(e.target.value)} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden appearance-none w-56">
                    <option value="">Todos</option>
                    {destinations.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
             </div>
          </div>

          {/* Cash Flow Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-2 text-emerald-600">
                <ArrowUpRight size={20} />
                <p className="text-xs font-bold uppercase tracking-wider">Total Recebido</p>
              </div>
              <p className="text-3xl font-serif font-bold text-emerald-700">R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-red-50 border border-red-100 p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-2 text-red-600">
                <ArrowDownRight size={20} />
                <p className="text-xs font-bold uppercase tracking-wider">Total Pago</p>
              </div>
              <p className="text-3xl font-serif font-bold text-red-700">R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className={`p-6 rounded-2xl border ${balance >= 0 ? 'bg-clinic-50 border-clinic-100' : 'bg-amber-50 border-amber-100'}`}>
              <div className="flex items-center gap-3 mb-2 text-clinic-600">
                <Calculator size={20} />
                <p className="text-xs font-bold uppercase tracking-wider">Saldo Líquido</p>
              </div>
              <p className={`text-3xl font-serif font-bold ${balance >= 0 ? 'text-clinic-900' : 'text-amber-700'}`}>R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          {/* Cash Flow List */}
          <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Data</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Descrição</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Categoria/Espec.</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Valor Original</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Valor Final</th>
                         <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Tipo</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {filteredCashflow.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">Nenhum lançamento no período</td>
                        </tr>
                      ) : (
                        filteredCashflow.map(entry => (
                          <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-5 font-mono text-sm text-slate-600">
                              {new Date(entry.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800">{entry.description}</span>
                                <span className="text-xs text-slate-400">{entry.patientOrProvider}</span>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <span className="text-sm text-slate-500 font-medium">{entry.category}</span>
                            </td>
                            <td className="px-6 py-5">
                              <span className="font-mono text-sm text-slate-400">R$ {entry.originalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                            </td>
                            <td className="px-6 py-5">
                               <span className={`font-mono font-bold ${entry.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                                 {entry.type === 'income' ? '+' : '-'} R$ {entry.finalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                               </span>
                            </td>
                            <td className="px-6 py-5">
                               <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${entry.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                 {entry.type === 'income' ? 'Entrada' : 'Saída'}
                               </span>
                            </td>
                          </tr>
                        ))
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <AnimatePresence>
        {isPayModalOpen && selectedTitle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPayModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 20 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.95, opacity: 0, y: 20 }}
               className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
            >
               <div className="bg-emerald-600 p-8 text-white flex justify-between items-center">
                  <div>
                     <h3 className="font-serif text-2xl font-bold">Baixar Título</h3>
                     <p className="text-white/80">Confirme os valores pagos pelo paciente.</p>
                  </div>
                  <button onClick={() => setIsPayModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
               </div>

               <div className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Valor do Título</p>
                        <p className="text-xl font-mono font-bold text-slate-700">R$ {selectedTitle.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                     </div>
                     <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Valor Total Pago</p>
                        <p className="text-xl font-mono font-bold text-emerald-700">
                           R$ {(paymentData.multiMode 
                                ? Object.values(paymentData.methodValues).reduce((acc, v) => acc + Number(v || 0), 0)
                                : selectedTitle.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                     </div>
                  </div>

                  <div className="space-y-4">
                     <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700">Forma de Pagamento</label>
                        <div className="flex items-center gap-2">
                           <input 
                              type="checkbox" 
                              id="multiMode"
                              checked={paymentData.multiMode}
                              onChange={(e) => setPaymentData({ ...paymentData, multiMode: e.target.checked, selectedMethods: [], methodValues: {} })}
                              className="w-4 h-4 text-emerald-600 rounded"
                           />
                           <label htmlFor="multiMode" className="text-xs font-bold text-slate-400">Pagamento em duas ou mais modalidades</label>
                        </div>
                     </div>

                     <div className="space-y-2">
                        {paymentMethods.map(method => {
                           const isSelected = paymentData.selectedMethods.includes(method) || (!paymentData.multiMode && paymentData.selectedMethods[0] === method);
                           
                           return (
                              <div key={method} className="space-y-2">
                                 <button 
                                    onClick={() => handleMethodSelect(method)}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                                       isSelected 
                                          ? 'border-emerald-500 bg-emerald-50 shadow-sm' 
                                          : 'border-slate-100 bg-white hover:border-slate-200'
                                    }`}
                                 >
                                    <div className="flex items-center gap-3">
                                       <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-emerald-500' : 'border-slate-200'}`}>
                                          {isSelected && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                                       </div>
                                       <span className={`text-sm font-bold ${isSelected ? 'text-emerald-700' : 'text-slate-600'}`}>{method}</span>
                                    </div>
                                    {!paymentData.multiMode && isSelected && <CheckCircle2 size={20} className="text-emerald-500" />}
                                 </button>
                                 
                                 {paymentData.multiMode && isSelected && (
                                   <div className="pl-11 pb-2">
                                      <div className="relative">
                                         <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">R$</span>
                                         <input 
                                            type="number"
                                            step="0.01"
                                            placeholder="Valor pago nesta modalidade"
                                            value={paymentData.methodValues[method] || ''}
                                            onChange={(e) => setPaymentData({
                                               ...paymentData,
                                               methodValues: { ...paymentData.methodValues, [method]: e.target.value }
                                            })}
                                            className="w-full pl-8 pr-4 py-2 bg-white border border-emerald-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-hidden"
                                         />
                                      </div>
                                   </div>
                                 )}
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  <button 
                     onClick={confirmPayment}
                     className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all mt-4"
                  >
                     Efetivar Baixa e Gerar Recibo
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Receipt Modal */}
      <AnimatePresence>
        {isReceiptOpen && receiptTitle && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsReceiptOpen(false)}
                  className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
               />
               <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-10"
               >
                  <div className="text-center mb-8 border-b-2 border-dashed border-slate-100 pb-8">
                     <div className="w-20 h-20 bg-clinic-600 rounded-[2rem] flex items-center justify-center text-white mx-auto mb-4 shadow-xl shadow-clinic-500/30">
                        <CheckCircle2 size={40} />
                     </div>
                     <h3 className="font-serif text-3xl font-bold text-slate-800">Recibo de Pagamento</h3>
                     <p className="text-slate-400 font-medium mt-1">MedCenter - Clínica de Saúde</p>
                  </div>

                  <div className="space-y-6">
                     <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-4">
                         <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Paciente</span>
                         <span className="text-slate-800 font-bold">{receiptTitle.patientName}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-4">
                         <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Procedimento</span>
                         <span className="text-slate-800 font-bold">{receiptTitle.description}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-4">
                         <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Especialidade</span>
                         <span className="text-clinic-600 font-bold">{receiptTitle.specialty}</span>
                     </div>

                     <div className="grid grid-cols-2 gap-8 py-2">
                        <div>
                           <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-2">Valor Total</p>
                           <p className="text-2xl font-mono font-bold text-slate-800">R$ {receiptTitle.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-emerald-500 font-bold uppercase tracking-widest text-[10px] mb-2">Valor Pago</p>
                           <p className="text-2xl font-mono font-bold text-emerald-600">R$ {receiptTitle.totalPaid?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                     </div>

                     <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Forma de Pagamento</p>
                        <div className="space-y-2">
                           {receiptTitle.paymentMethods?.map((m, idx) => (
                             <div key={idx} className="flex justify-between items-center px-1">
                                <span className="text-sm font-bold text-slate-600">{m.method}</span>
                                <span className="text-sm font-mono font-bold text-slate-700">R$ {m.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                             </div>
                           ))}
                        </div>
                     </div>

                     <div className="pt-6 text-center">
                        <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
                           <CalendarIcon size={12} />
                           {new Date(receiptTitle.paidAt || Date.now()).toLocaleDateString('pt-BR')}
                           <span className="text-slate-200">|</span>
                           <Clock size={12} />
                           {new Date(receiptTitle.paidAt || Date.now()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                     </div>
                  </div>

                  <div className="mt-10 pt-4 flex gap-4">
                     <button 
                        onClick={() => window.print()}
                        className="flex-1 flex items-center justify-center gap-3 py-4 border-2 border-slate-100 font-bold rounded-3xl text-slate-600 hover:bg-slate-50 transition-all"
                     >
                        <Printer size={20} />
                        Imprimir
                     </button>
                     <button 
                        onClick={() => setIsReceiptOpen(false)}
                        className="flex-1 py-4 bg-slate-900 text-white font-bold rounded-3xl shadow-xl hover:bg-black transition-all"
                     >
                        Concluído
                     </button>
                  </div>
               </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}
