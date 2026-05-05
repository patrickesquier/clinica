import React, { useState } from 'react';
import { Users2, Plus, Home, MoreVertical, Trash2, MapPin, Award, UserPlus, CheckCircle2, LayoutGrid } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Equipe() {
  const { 
    professionals, 
    rooms, 
    activeSchedule, 
    addRoom, 
    enableProfessional, 
    disableProfessional 
  } = useClinic();

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isActiveModalOpen, setIsActiveModalOpen] = useState(false);

  const [roomFormData, setRoomFormData] = useState({
    name: '',
    specialty: '',
    location: ''
  });

  const [activeFormData, setActiveFormData] = useState({
    professionalId: '',
    roomId: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addRoom(roomFormData);
    setRoomFormData({ name: '', specialty: '', location: '' });
    setIsRoomModalOpen(false);
  };

  const handleActiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    enableProfessional(activeFormData.professionalId, activeFormData.roomId, activeFormData.date);
    setActiveFormData({ 
      professionalId: '', 
      roomId: '', 
      date: new Date().toISOString().split('T')[0] 
    });
    setIsActiveModalOpen(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const activeToday = activeSchedule.filter(item => item.date === today && item.status === 'active');

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Gestão da Equipe</h1>
          <p className="text-slate-500 font-medium">Controle de profissionais ativos e organização de consultórios</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsRoomModalOpen(true)}
            className="flex items-center gap-2 border border-clinic-200 bg-white text-clinic-700 px-5 py-2.5 rounded-xl transition-all font-medium hover:bg-clinic-50 shadow-sm"
          >
            <Home size={18} />
            <span>Novo Consultório</span>
          </button>
          
          <button 
            onClick={() => setIsActiveModalOpen(true)}
            className="flex items-center gap-2 bg-clinic-600 hover:bg-clinic-700 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-md shadow-clinic-500/20 active:scale-95"
          >
            <UserPlus size={18} />
            <span>Habilitar Atendimentos</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Active Today Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-clinic-900 flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500" size={24} />
              Profissionais em Atendimento Hoje
            </h2>
            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              {activeToday.length} ativos
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Profissional</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Especialidade</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Consultório</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeToday.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      Nenhum profissional habilitado para hoje
                    </td>
                  </tr>
                ) : (
                  activeToday.map((active) => (
                    <tr key={active.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-clinic-100 flex items-center justify-center text-clinic-700 font-bold font-serif shadow-xs">
                            {active.professionalName.split(' ').pop()?.charAt(0)}
                          </div>
                          <span className="font-semibold text-slate-800">{active.professionalName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                          {active.specialty}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                          <div className="w-6 h-6 bg-clinic-50 rounded flex items-center justify-center text-clinic-600">
                            <Home size={12} />
                          </div>
                          {active.roomName}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => disableProfessional(active.id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Remover Atendimento"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Consultories Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-clinic-900 flex items-center gap-2">
              <LayoutGrid className="text-clinic-600" size={24} />
              Consultórios
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {rooms.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-3xl p-8 text-center">
                <p className="text-slate-400 text-sm">Nenhum consultório cadastrado</p>
              </div>
            ) : (
              rooms.map((room) => (
                <div key={room.id} className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm hover:border-clinic-300 group transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-clinic-50 rounded-2xl flex items-center justify-center text-clinic-600 group-hover:scale-110 transition-transform">
                      <Home size={20} />
                    </div>
                    <button className="text-slate-300 hover:text-slate-600"><MoreVertical size={18} /></button>
                  </div>
                  <h3 className="font-serif font-bold text-lg text-clinic-950 mb-1">{room.name}</h3>
                  <div className="space-y-1.5">
                    {room.specialty && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Award size={12} />
                        <span>{room.specialty}</span>
                      </div>
                    )}
                    {room.location && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <MapPin size={12} />
                        <span>{room.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal Novo Consultório */}
      <AnimatePresence>
        {isRoomModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRoomModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-clinic-700 p-8 text-white">
                <h3 className="font-serif text-2xl font-bold">Novo Consultório</h3>
                <p className="text-white/80">Configure um novo local de atendimento.</p>
              </div>
              
              <form onSubmit={handleRoomSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Nome do Consultório *</label>
                    <input 
                      required
                      type="text" 
                      value={roomFormData.name}
                      onChange={(e) => setRoomFormData({...roomFormData, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                      placeholder="Ex: Consultório A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Especialidade (Opcional)</label>
                    <input 
                      type="text" 
                      value={roomFormData.specialty}
                      onChange={(e) => setRoomFormData({...roomFormData, specialty: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                      placeholder="Ex: Cardiologia"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Localização (Opcional)</label>
                    <input 
                      type="text" 
                      value={roomFormData.location}
                      onChange={(e) => setRoomFormData({...roomFormData, location: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                      placeholder="Ex: Sala 10, Bloco B"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsRoomModalOpen(false)}
                    className="flex-1 py-3 px-4 border border-slate-200 font-bold rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 px-4 bg-clinic-700 font-bold rounded-xl text-white hover:bg-clinic-800 transition-all shadow-lg"
                  >
                    Salvar Consultório
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Habilitar Atendimento */}
      <AnimatePresence>
        {isActiveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsActiveModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-clinic-600 p-8 text-white">
                <h3 className="font-serif text-2xl font-bold">Habilitar Atendimento</h3>
                <p className="text-white/80">Vincule um profissional a um consultório para hoje.</p>
              </div>
              
              <form onSubmit={handleActiveSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Profissional</label>
                    <select 
                      required
                      value={activeFormData.professionalId}
                      onChange={(e) => setActiveFormData({...activeFormData, professionalId: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all appearance-none"
                    >
                      <option value="">Selecione o profissional...</option>
                      {professionals.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.specialty})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Consultório</label>
                    <select 
                      required
                      value={activeFormData.roomId}
                      onChange={(e) => setActiveFormData({...activeFormData, roomId: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all appearance-none"
                    >
                      <option value="">Selecione o consultório...</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.id}>{r.name} - {r.location || 'Sem localização'}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Data da Habilitação</label>
                    <input 
                      required
                      type="date"
                      value={activeFormData.date}
                      onChange={(e) => setActiveFormData({...activeFormData, date: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsActiveModalOpen(false)}
                    className="flex-1 py-3 px-4 border border-slate-200 font-bold rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 px-4 bg-clinic-600 font-bold rounded-xl text-white hover:bg-clinic-700 transition-all shadow-lg"
                  >
                    Confirmar Ativação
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
