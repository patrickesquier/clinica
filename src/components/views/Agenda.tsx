import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, User, Home, Ban, CheckCircle2, Clock } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Agenda() {
  const { activeSchedule, updateProfessionalScheduleStatus } = useClinic();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const scheduledForDate = activeSchedule.filter(item => item.date === selectedDate);

  const getStatusBadge = (status: 'active' | 'cancelled') => {
    if (status === 'active') {
      return <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Ativo</span>;
    }
    return <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Cancelado</span>;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Agenda de Disponibilidade</h1>
          <p className="text-slate-500 font-medium">Visualize e gerencie a presença dos profissionais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Date Selector Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CalendarIcon size={18} className="text-clinic-600" />
              Próximos Dias
            </h3>
            <div className="space-y-2">
              {dates.map(date => {
                const isSelected = selectedDate === date;
                const count = activeSchedule.filter(item => item.date === date && item.status === 'active').length;
                const dateObj = new Date(date + 'T00:00:00');
                
                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between border ${
                      isSelected 
                        ? 'bg-clinic-600 border-clinic-600 text-white shadow-md' 
                        : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-white/70' : 'text-slate-400'}`}>
                        {dateObj.toLocaleDateString('pt-BR', { weekday: 'short' })}
                      </p>
                      <p className="font-bold">{dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</p>
                    </div>
                    {count > 0 && !isSelected && (
                      <span className="w-5 h-5 rounded-full bg-clinic-100 text-clinic-700 text-[10px] font-bold flex items-center justify-center">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Schedule View */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-clinic-900">
              Profissionais Escalados: {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheduledForDate.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl">
                <Clock size={40} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium">Nenhum profissional habilitado para esta data.</p>
                <p className="text-slate-400 text-sm mt-1">Vá em "Equipe" para habilitar atendimentos.</p>
              </div>
            ) : (
              scheduledForDate.map((item) => (
                <div 
                  key={item.id} 
                  className={`bg-white border rounded-3xl p-6 shadow-sm hover:shadow-md transition-all ${
                    item.status === 'cancelled' ? 'border-slate-200 opacity-75' : 'border-clinic-100'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-serif font-bold ${
                        item.status === 'cancelled' ? 'bg-slate-100 text-slate-400' : 'bg-clinic-50 text-clinic-600'
                      }`}>
                        {item.professionalName.charAt(0)}
                      </div>
                      <div>
                        <h4 className={`font-serif font-bold text-lg ${item.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                          {item.professionalName}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium">{item.specialty}</p>
                      </div>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Home size={14} className="text-slate-400" />
                      <span>{item.roomName}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    {item.status === 'active' ? (
                      <button 
                        onClick={() => updateProfessionalScheduleStatus(item.id, 'cancelled')}
                        className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Ban size={16} />
                        Cancelar Disponibilidade
                      </button>
                    ) : (
                      <button 
                         onClick={() => updateProfessionalScheduleStatus(item.id, 'active')}
                        className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                      >
                        <CheckCircle2 size={16} />
                        Reativar Disponibilidade
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
