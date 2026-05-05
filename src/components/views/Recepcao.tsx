import React, { useState } from 'react';
import { Clock, User, Stethoscope, Search, Plus, Filter, MoreVertical, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Appointment } from '../../types';
import { useClinic } from '../../contexts/ClinicContext';

export default function Recepcao() {
  const { appointments, patients, professionals, activeSchedule, updateAppointmentStatus, addAppointment } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    professionalId: '',
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    date: new Date().toISOString().split('T')[0],
    description: '',
    specialty: '',
    amount: '',
    isReturn: false
  });

  const filteredAppointments = appointments.filter(a => 
    a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.professionalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const inProgress = filteredAppointments.filter(a => a.status === 'in-progress');
  const waiting = filteredAppointments.filter(a => 
    a.status === 'waiting' && (a.paymentStatus === 'paid' || a.paymentStatus === 'exempt')
  );

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newAppointment.patientId);
    const professional = professionals.find(p => p.id === newAppointment.professionalId);

    if (patient && professional) {
      const financeInfo = !newAppointment.isReturn ? {
        amount: Number(newAppointment.amount),
        description: newAppointment.description
      } : undefined;

      addAppointment({
        patientId: newAppointment.patientId,
        professionalId: newAppointment.professionalId,
        patientName: patient.name,
        professionalName: professional.name,
        time: newAppointment.time,
        date: newAppointment.date,
        isReturn: newAppointment.isReturn,
        specialty: newAppointment.specialty || professional.specialty
      }, financeInfo);

      setIsModalOpen(false);
      setNewAppointment({
        patientId: '',
        professionalId: '',
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toISOString().split('T')[0],
        description: '',
        specialty: '',
        amount: '',
        isReturn: false
      });
    }
  };

  // Get professionals actually scheduled for today
  const today = new Date().toISOString().split('T')[0];
  const scheduledToday = activeSchedule.filter(s => s.date === today && s.status === 'active');
  
  // Specialties from professionals list
  const specialties = Array.from(new Set(professionals.map(p => p.specialty)));

  return (
    <div className="space-y-8">
      {/* ... header and cards ... */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Painel de Recepção</h1>
          <p className="text-slate-500 font-medium">Controle de fluxo de pacientes em tempo real</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-clinic-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Buscar paciente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 transition-all w-64 shadow-xs"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-clinic-600 hover:bg-clinic-700 text-white px-5 py-2 rounded-xl transition-all font-medium shadow-md shadow-clinic-500/20 active:scale-95"
          >
            <Plus size={20} />
            <span>Novo Atendimento</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-clinic-600">
            <div className="w-10 h-10 bg-clinic-50 rounded-lg flex items-center justify-center">
              <Clock size={22} />
            </div>
            <p className="font-semibold">Tempo de Espera Médio</p>
          </div>
          <p className="text-3xl font-serif font-bold text-clinic-900 tracking-tight">12 <span className="text-lg font-sans font-medium text-slate-400">min</span></p>
        </div>
        
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-emerald-600">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <CheckCircle2 size={22} />
            </div>
            <p className="font-semibold">Atendimentos Hoje</p>
          </div>
          <p className="text-3xl font-serif font-bold text-clinic-900 tracking-tight">24 <span className="text-lg font-sans font-medium text-slate-400">pacientes</span></p>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 text-amber-600">
            <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
              <User size={22} />
            </div>
            <p className="font-semibold">Em Espera</p>
          </div>
          <p className="text-3xl font-serif font-bold text-clinic-900 tracking-tight">{waiting.length} <span className="text-lg font-sans font-medium text-slate-400">aguardando</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Appointments */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="font-serif text-xl font-bold text-clinic-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Em Atendimento
          </h2>
          
          <div className="space-y-4">
            {inProgress.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm italic">Nenhum atendimento em curso</p>
              </div>
            ) : (
              inProgress.map(app => (
                <motion.div 
                  layoutId={app.id}
                  key={app.id}
                  className="bg-clinic-600 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden"
                >
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">Consultório 04</span>
                      <button className="text-white/60 hover:text-white"><MoreVertical size={18} /></button>
                    </div>
                    <h3 className="font-serif font-bold text-lg mb-1">{app.patientName}</h3>
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-4">
                      <Stethoscope size={14} />
                      <span>{app.professionalName}</span>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <div className="flex items-center gap-2 text-xs">
                        <Clock size={12} />
                        <span>Iniciado às {app.time}</span>
                      </div>
                      <button 
                        onClick={() => updateAppointmentStatus(app.id, 'completed')}
                        className="bg-white text-clinic-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-clinic-50 transition-colors"
                      >
                        Finalizar
                      </button>
                    </div>
                  </div>
                  {/* Decorative element */}
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Waiting List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-clinic-900">Lista de Espera</h2>
            <button className="text-xs text-clinic-600 font-bold hover:underline flex items-center gap-1">
              <Filter size={14} />
              Reordenar Fila
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 italic">
                    <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Ordem</th>
                    <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Paciente</th>
                    <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Profissional</th>
                    <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Horário</th>
                    <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {waiting.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Lista de espera vazia</td>
                    </tr>
                  ) : (
                    waiting.map((app, index) => (
                      <tr key={app.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4 font-mono text-sm text-slate-400">0{index + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                              <User size={16} />
                            </div>
                            <span className="font-medium text-slate-700">{app.patientName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-700">{app.professionalName}</span>
                            <span className="text-xs text-slate-400">Cardiologia</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-slate-600 text-sm font-medium">
                            <Clock size={14} className="text-slate-400" />
                            {app.time}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => updateAppointmentStatus(app.id, 'in-progress')}
                              className="bg-clinic-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-clinic-600 transition-colors shadow-sm active:scale-95"
                            >
                              Chamar
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"><MoreVertical size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-clinic-600 p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-xl font-bold">Novo Atendimento</h3>
                  <p className="text-white/70 text-sm">Vincule um paciente a um profissional agora.</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleAddAppointment} className="p-8 space-y-4">
                <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-5 custom-scrollbar">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Paciente</label>
                    <select 
                      required
                      value={newAppointment.patientId}
                      onChange={(e) => setNewAppointment({...newAppointment, patientId: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 border-clinic-300 outline-hidden focus:border-clinic-500 transition-all appearance-none"
                    >
                      <option value="">Selecione o paciente...</option>
                      {patients.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (CPF: {p.cpf})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Profissional / Especialidade</label>
                    <select 
                      required
                      value={newAppointment.professionalId}
                      onChange={(e) => {
                        const prof = professionals.find(p => p.id === e.target.value);
                        setNewAppointment({
                          ...newAppointment, 
                          professionalId: e.target.value,
                          specialty: prof ? prof.specialty : ''
                        });
                      }}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 border-clinic-300 outline-hidden focus:border-clinic-500 transition-all appearance-none"
                    >
                      <option value="">Selecione o profissional disponível...</option>
                      {scheduledToday.map(s => (
                        <option key={s.id} value={s.professionalId}>{s.professionalName} - {s.specialty} ({s.roomName})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Data</label>
                      <input 
                        required
                        type="date"
                        value={newAppointment.date}
                        onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 transition-all font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Horário</label>
                      <input 
                        required
                        type="time"
                        value={newAppointment.time}
                        onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 transition-all font-mono text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 mb-4">
                      <input 
                        type="checkbox" 
                        id="retorno"
                        checked={newAppointment.isReturn}
                        onChange={(e) => setNewAppointment({...newAppointment, isReturn: e.target.checked})}
                        className="w-4 h-4 text-clinic-600 border-slate-300 rounded focus:ring-clinic-500"
                      />
                      <label htmlFor="retorno" className="text-sm font-bold text-clinic-700">Retorno de Paciente (Isento de Custo)</label>
                    </div>

                    {!newAppointment.isReturn && (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">Especialidade</label>
                              <select 
                                required={!newAppointment.isReturn}
                                value={newAppointment.specialty}
                                onChange={(e) => setNewAppointment({...newAppointment, specialty: e.target.value})}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 border-clinic-300 outline-hidden focus:border-clinic-500 transition-all appearance-none"
                              >
                                <option value="">Selecione...</option>
                                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">Valor (R$)</label>
                              <input 
                                required={!newAppointment.isReturn}
                                type="number"
                                step="0.01"
                                placeholder="0,00"
                                value={newAppointment.amount}
                                onChange={(e) => setNewAppointment({...newAppointment, amount: e.target.value})}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 transition-all font-mono text-sm"
                              />
                           </div>
                        </div>
                        <div>
                           <label className="block text-sm font-semibold text-slate-700 mb-2">Descrição do Título</label>
                           <input 
                             required={!newAppointment.isReturn}
                             type="text"
                             placeholder="Ex: Consulta de Rotina"
                             value={newAppointment.description}
                             onChange={(e) => setNewAppointment({...newAppointment, description: e.target.value})}
                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 transition-all text-sm"
                           />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-clinic-600 text-white font-bold rounded-xl shadow-lg shadow-clinic-500/20 hover:bg-clinic-700 active:scale-[0.98] transition-all"
                  >
                    Confirmar e Gerar Título
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
