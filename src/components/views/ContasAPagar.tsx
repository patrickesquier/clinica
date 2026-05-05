import React, { useState } from 'react';
import { CreditCard, Search, Filter, MoreVertical, DollarSign, CheckCircle2, X, Printer, Calendar as CalendarIcon, Clock, ChevronDown, Plus, ChevronLeft, ChevronRight, Calculator } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';
import { PayableTitle } from '../../types';

export default function ContasAPagar() {
  const { payableTitles, addPayableTitle, payPayableTitle } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedTitle, setSelectedTitle] = useState<PayableTitle | null>(null);

  const [newTitle, setNewTitle] = useState({
    destination: '',
    description: '',
    identifier: '',
    value: '',
    dueDate: new Date().toISOString().split('T')[0],
    paymentDate: '',
    observations: ''
  });

  const [paymentData, setPaymentData] = useState({
    paymentDate: new Date().toISOString().split('T')[0],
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

  const destinations = [
    'Pagamento de Profissionais',
    'Compra de insumos',
    'Pagamento de Contas',
    'Manutenção Predial',
    'Manutenção de Equipamentos',
    'Material de Expediente',
    'Materiais de Limpeza',
    'Compra de equipamentos',
    'Despesas Diversas'
  ];

  const filteredTitles = payableTitles.filter(t => {
    const matchesSearch = t.identifier.includes(searchTerm) || t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStart = !dateStart || t.dueDate >= dateStart;
    const matchesEnd = !dateEnd || t.dueDate <= dateEnd;
    return matchesSearch && matchesStart && matchesEnd;
  });

  const handleAddTitle = (e: React.FormEvent) => {
    e.preventDefault();
    addPayableTitle({
      destination: newTitle.destination,
      description: newTitle.description,
      identifier: newTitle.identifier,
      value: Number(newTitle.value),
      dueDate: newTitle.dueDate,
      paymentDate: newTitle.paymentDate || undefined,
      observations: newTitle.observations
    });
    setIsModalOpen(false);
    setNewTitle({
      destination: '',
      description: '',
      identifier: '',
      value: '',
      dueDate: new Date().toISOString().split('T')[0],
      paymentDate: '',
      observations: ''
    });
  };

  const handleOpenPayment = (title: PayableTitle) => {
    setSelectedTitle(title);
    setPaymentData({
      paymentDate: new Date().toISOString().split('T')[0],
      multiMode: false,
      selectedMethods: [paymentMethods[0]],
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
    const methods: { method: string; amount: number }[] = [];
    if (paymentData.multiMode) {
      paymentData.selectedMethods.forEach(m => {
        methods.push({ method: m, amount: Number(paymentData.methodValues[m] || 0) });
      });
    } else {
      methods.push({ method: paymentData.selectedMethods[0], amount: selectedTitle.value });
    }

    payPayableTitle(selectedTitle.id, { 
      paymentDate: paymentData.paymentDate,
      methods 
    });
    setIsPayModalOpen(false);
  };

  // Calendar Sidebar Logic
  const today = new Date();
  const calendarDays = [];
  for(let i = -5; i <= 15; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);
    calendarDays.push(d);
  }

  return (
    <div className="flex h-full gap-8">
      <div className="flex-1 space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-clinic-950">Contas a Pagar</h1>
            <p className="text-slate-500 font-medium">Gestão de despesas e pagamentos de saída</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all active:scale-95"
          >
            <Plus size={20} />
            Nova Saída
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Início</label>
              <input 
                type="date" 
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 w-40 font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Término</label>
              <input 
                type="date" 
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 w-40 font-mono"
              />
            </div>
            <div className="flex-1 min-w-[200px] space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">CPF / CNPJ / Registro</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Pesquisar por identificador ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 shadow-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Vencimento</th>
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Destino</th>
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Identificador</th>
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Valor</th>
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold">Status</th>
                       <th className="px-6 py-5 font-serif text-slate-500 text-sm font-bold text-right">Ações</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {filteredTitles.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">Nenhuma saída registrada para o período selecionado</td>
                      </tr>
                    ) : (
                      filteredTitles.map(title => (
                        <tr key={title.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-5 font-mono text-sm text-slate-600">
                             {new Date(title.dueDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                          </td>
                          <td className="px-6 py-5">
                             <div className="flex flex-col">
                                <span className="font-bold text-slate-800">{title.destination}</span>
                                <span className="text-xs text-slate-500">{title.description}</span>
                             </div>
                          </td>
                          <td className="px-6 py-5 text-sm text-slate-500 font-mono">
                             {title.identifier}
                          </td>
                          <td className="px-6 py-5">
                             <span className="font-mono font-bold text-red-600">- R$ {title.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </td>
                          <td className="px-6 py-5">
                             {title.status === 'paid' ? (
                               <div className="flex flex-col">
                                  <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase w-fit">Pago</span>
                                  <span className="text-[9px] text-slate-400 mt-0.5 tracking-tight">Em {new Date(title.paymentDate! + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                               </div>
                             ) : (
                               <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Aguardando</span>
                             )}
                          </td>
                          <td className="px-6 py-5 text-right">
                             {title.status === 'pending' && (
                               <button 
                                 onClick={() => handleOpenPayment(title)}
                                 className="bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-slate-900/10"
                               >
                                 Baixar
                               </button>
                             )}
                          </td>
                        </tr>
                      ))
                    )}
                 </tbody>
              </table>
           </div>
        </div>
      </div>

      {/* Vertical Calendar Sidebar */}
      <div className="w-80 bg-white border-l border-slate-200 p-6 overflow-y-auto hidden xl:block">
         <h3 className="font-serif text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <CalendarIcon size={20} className="text-clinic-600" />
            Progresso Mensal
         </h3>

         <div className="space-y-4">
            {calendarDays.map((date, idx) => {
               const dateStr = date.toISOString().split('T')[0];
               const hasTitles = payableTitles.filter(t => t.dueDate === dateStr);
               const isToday = dateStr === today.toISOString().split('T')[0];

               return (
                  <div key={idx} className={`relative pl-8 pb-4 border-l-2 ${isToday ? 'border-clinic-500' : 'border-slate-100'}`}>
                     <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 ${isToday ? 'bg-clinic-500 border-clinic-200' : 'bg-white border-slate-200'}`} />
                     <div className="flex flex-col">
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${isToday ? 'text-clinic-600' : 'text-slate-400'}`}>
                           {date.toLocaleDateString('pt-BR', { weekday: 'short' })}
                        </span>
                        <span className={`text-sm font-bold ${isToday ? 'text-clinic-900' : 'text-slate-700'}`}>
                           {date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                        </span>

                        {hasTitles.length > 0 && (
                          <div className="mt-2 space-y-1">
                             {hasTitles.map(t => (
                                <div key={t.id} className={`p-2 rounded-lg text-[10px] border ${t.status === 'paid' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                                   <p className="font-bold truncate">{t.description}</p>
                                   <p className="font-mono">R$ {t.value.toLocaleString('pt-BR')}</p>
                                </div>
                             ))}
                          </div>
                        )}
                     </div>
                  </div>
               );
            })}
         </div>
      </div>

      {/* New Title Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
               className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
               <div className="bg-red-600 p-8 text-white flex justify-between items-center">
                  <div>
                     <h3 className="font-serif text-2xl font-bold">Registrar Nova Saída</h3>
                     <p className="text-white/80">Preencha os dados do título para lançamento.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
               </div>

               <form onSubmit={handleAddTitle} className="p-8 space-y-5 overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Destino</label>
                        <select 
                           required
                           value={newTitle.destination}
                           onChange={(e) => setNewTitle({...newTitle, destination: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500 appearance-none"
                        >
                           <option value="">Selecione...</option>
                           {destinations.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                           CPF / CNPJ / Registro {newTitle.destination === 'Pagamento de Profissionais' && <span className="text-red-500">*</span>}
                        </label>
                        <input 
                           required
                           type="text"
                           placeholder={newTitle.destination === 'Pagamento de Profissionais' ? "Obrigatório para profissionais" : "Identificação do recebedor"}
                           value={newTitle.identifier}
                           onChange={(e) => setNewTitle({...newTitle, identifier: e.target.value})}
                           className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:ring-2 outline-hidden transition-all ${
                              newTitle.destination === 'Pagamento de Profissionais' && !newTitle.identifier 
                              ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                              : 'border-slate-200 focus:ring-red-500/20 focus:border-red-500'
                           }`}
                        />
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">Descrição</label>
                     <input 
                        required
                        type="text"
                        placeholder="Ex: Compra de materiais de escritório"
                        value={newTitle.description}
                        onChange={(e) => setNewTitle({...newTitle, description: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500"
                     />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Valor (R$)</label>
                        <input 
                           required
                           type="number"
                           step="0.01"
                           placeholder="0,00"
                           value={newTitle.value}
                           onChange={(e) => setNewTitle({...newTitle, value: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500 font-mono"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Vencimento</label>
                        <input 
                           required
                           type="date"
                           value={newTitle.dueDate}
                           onChange={(e) => setNewTitle({...newTitle, dueDate: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500 font-mono text-sm"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Pagamento (Opc.)</label>
                        <input 
                           type="date"
                           value={newTitle.paymentDate}
                           onChange={(e) => setNewTitle({...newTitle, paymentDate: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500 font-mono text-sm"
                        />
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">Observações</label>
                     <textarea 
                        rows={3}
                        value={newTitle.observations}
                        onChange={(e) => setNewTitle({...newTitle, observations: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500/20 outline-hidden focus:border-red-500 resize-none"
                     />
                  </div>

                  <button 
                     type="submit"
                     className="w-full py-4 bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all mt-4"
                  >
                     Lançar Título de Saída
                  </button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment (Baixa) Modal - Reusing logic from Financeiro */}
      <AnimatePresence>
        {isPayModalOpen && selectedTitle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsPayModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
               className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
               <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                  <div>
                     <h3 className="font-serif text-2xl font-bold">Baixar Título de Saída</h3>
                     <p className="text-white/80">Efetuar o pagamento do título lançado.</p>
                  </div>
                  <button onClick={() => setIsPayModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
               </div>

               <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Valor Total</p>
                      <p className="text-xl font-mono font-bold text-slate-700">R$ {selectedTitle.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 pl-1">Data do Pagamento</label>
                      <input 
                        type="date"
                        value={paymentData.paymentDate}
                        onChange={(e) => setPaymentData({...paymentData, paymentDate: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500/20 outline-hidden font-mono text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-slate-700">Formas de Pagamento</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          id="multiModePay"
                          checked={paymentData.multiMode}
                          onChange={(e) => setPaymentData({ ...paymentData, multiMode: e.target.checked, selectedMethods: [], methodValues: {} })}
                          className="w-4 h-4 text-slate-900 rounded"
                        />
                        <label htmlFor="multiModePay" className="text-xs font-bold text-slate-400">Seleção múltipla</label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {paymentMethods.map(method => {
                        const isSelected = paymentData.selectedMethods.includes(method);
                        return (
                          <div key={method} className="space-y-2">
                             <button 
                                onClick={() => handleMethodSelect(method)}
                                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                                  isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-100 bg-white hover:border-slate-200'
                                }`}
                             >
                                <span className={`text-sm font-bold ${isSelected ? 'text-slate-900' : 'text-slate-500'}`}>{method}</span>
                                {isSelected && <CheckCircle2 size={18} className="text-slate-900" />}
                             </button>
                             {paymentData.multiMode && isSelected && (
                               <div className="pl-4">
                                  <input 
                                    type="number"
                                    placeholder="Valor"
                                    value={paymentData.methodValues[method] || ''}
                                    onChange={(e) => setPaymentData({
                                      ...paymentData,
                                      methodValues: { ...paymentData.methodValues, [method]: e.target.value }
                                    })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-500/20 outline-hidden"
                                  />
                               </div>
                             )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button 
                    onClick={confirmPayment}
                    className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-lg hover:bg-black transition-all"
                  >
                    Confirmar Baixa de Saída
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
