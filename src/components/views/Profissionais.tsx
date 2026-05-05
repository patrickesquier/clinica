import React, { useState } from 'react';
import { Stethoscope, Search, UserPlus, FileText, Phone, Mail, Award, MoreVertical, Calendar as CalendarIcon, X, Ban, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';
import { Professional } from '../../types';

export default function Profissionais() {
  const { professionals, activeSchedule, addProfessional, updateProfessionalScheduleStatus } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProf, setSelectedProf] = useState<Professional | null>(null);
  const [isAgendaModalOpen, setIsAgendaModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    crm: '',
    phone: '',
    email: ''
  });

  const filteredProfessionals = professionals.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProfessional(formData);
    setFormData({ name: '', specialty: '', crm: '', phone: '', email: '' });
    setIsModalOpen(false);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const openAgenda = (prof: Professional) => {
    setSelectedProf(prof);
    setIsAgendaModalOpen(true);
  };

  const profSchedule = selectedProf 
    ? activeSchedule.filter(s => s.professionalId === selectedProf.id)
    : [];

  const getNextDates = () => {
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return d.toISOString().split('T')[0];
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Cadastro de Profissionais</h1>
          <p className="text-slate-500 font-medium">Equipe médica e corpo clínico</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-clinic-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por nome ou especialidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 transition-all w-64 shadow-xs"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-clinic-600 hover:bg-clinic-700 text-white px-5 py-2 rounded-xl transition-all font-medium shadow-md shadow-clinic-500/20 active:scale-95"
          >
            <Stethoscope size={20} />
            <span>Novo Profissional</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProfessionals.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic">
            Nenhum profissional cadastrado
          </div>
        ) : (
          filteredProfessionals.map((prof) => (
            <motion.div 
              layoutId={prof.id}
              key={prof.id}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 rounded-2xl bg-clinic-50 flex items-center justify-center text-clinic-600 font-bold text-2xl font-serif border border-clinic-100 group-hover:scale-110 transition-transform">
                  {prof.name.split(' ').pop()?.charAt(0)}
                </div>
                <button className="text-slate-300 hover:text-slate-600"><MoreVertical size={20} /></button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-clinic-900">{prof.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-clinic-100 text-clinic-700 text-xs font-bold px-2 py-0.5 rounded-full uppercase">{prof.specialty}</span>
                    <span className="text-xs text-slate-400 font-medium">{prof.crm}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                      <Phone size={14} />
                    </div>
                    {prof.phone}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                      <Mail size={14} />
                    </div>
                    {prof.email}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                <button 
                  onClick={() => openAgenda(prof)}
                  className="text-clinic-600 font-bold text-xs hover:underline uppercase tracking-wider"
                >
                  Ver Agenda
                </button>
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />
                  ))}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal Cadastro */}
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
              className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-clinic-800 p-8 text-white">
                <h3 className="font-serif text-2xl font-bold">Novo Profissional</h3>
                <p className="text-white/80">Registre um novo profissional de saúde na clínica.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Nome Completo</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><UserPlus size={18} /></span>
                      <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                        placeholder="Ex: Dr. Roberto Santos"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Especialidade</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Award size={18} /></span>
                        <select 
                          required
                          value={formData.specialty}
                          onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all appearance-none"
                        >
                          <option value="">Selecione...</option>
                          <option value="Enfermagem">Enfermagem</option>
                          <option value="Ginecologia">Ginecologia</option>
                          <option value="Nutrição">Nutrição</option>
                          <option value="Obstetrícia">Obstetrícia</option>
                          <option value="Podologia">Podologia</option>
                          <option value="Psicologia">Psicologia</option>
                          <option value="Urologia">Urologia</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">nº de Registro</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><FileText size={18} /></span>
                        <input 
                          required
                          type="text" 
                          value={formData.crm}
                          onChange={(e) => setFormData({...formData, crm: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="Ex: 12345/SP"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Telefone</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Phone size={18} /></span>
                        <input 
                          required
                          type="tel" 
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">E-mail</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={18} /></span>
                        <input 
                          required
                          type="email" 
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="roberto@medcenter.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 px-4 border border-slate-200 font-bold rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 px-4 bg-clinic-800 font-bold rounded-xl text-white hover:bg-clinic-900 transition-all shadow-lg shadow-clinic-500/20"
                  >
                    Salvar Registro
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Modal Agenda */}
      <AnimatePresence>
        {isAgendaModalOpen && selectedProf && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAgendaModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="bg-clinic-600 p-8 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-2xl font-bold">Agenda: {selectedProf.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded-lg transition-colors"><ChevronLeft size={20} /></button>
                    <span className="font-bold text-lg min-w-[140px] text-center">{monthNames[currentMonth]} {currentYear}</span>
                    <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded-lg transition-colors"><ChevronRight size={20} /></button>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAgendaModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto bg-slate-50">
                <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                    <div key={day} className="bg-white py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {day}
                    </div>
                  ))}
                  {calendarDays.map((day, idx) => {
                    if (day === null) return <div key={`empty-${idx}`} className="bg-white/50 min-h-[100px]" />;
                    
                    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const daySchedule = profSchedule.find(s => s.date === dateStr);
                    
                    return (
                      <div key={day} className={`bg-white min-h-[100px] p-2 relative group transition-all ${daySchedule?.status === 'active' ? 'bg-emerald-50/30' : ''}`}>
                        <span className={`text-xs font-bold ${daySchedule ? 'text-clinic-600' : 'text-slate-400'}`}>{day}</span>
                        
                        {daySchedule && (
                          <div className={`mt-1 p-1.5 rounded-lg border text-[9px] leading-tight space-y-1 ${
                            daySchedule.status === 'active' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}>
                            <p className="font-bold truncate">{daySchedule.roomName}</p>
                            <div className="flex gap-2">
                               {daySchedule.status === 'active' ? (
                                 <button 
                                  onClick={() => updateProfessionalScheduleStatus(daySchedule.id, 'cancelled')}
                                  className="text-red-500 hover:scale-105 transition-transform font-bold"
                                 >
                                    Cancelar
                                 </button>
                               ) : (
                                  <button 
                                    onClick={() => updateProfessionalScheduleStatus(daySchedule.id, 'active')}
                                    className="text-emerald-600 hover:scale-105 transition-transform font-bold"
                                  >
                                    Ativar
                                  </button>
                               )}
                             </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="p-6 bg-white border-t border-slate-100 flex justify-end">
                <button 
                   onClick={() => setIsAgendaModalOpen(false)}
                  className="px-8 py-2.5 bg-clinic-600 text-white font-bold rounded-xl shadow-lg hover:bg-clinic-700 transition-all"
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