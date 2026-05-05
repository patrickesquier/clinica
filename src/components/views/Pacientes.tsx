import React, { useState } from 'react';
import { UserPlus, Search, Filter, MoreVertical, Mail, Phone, Calendar as CalendarIcon, CreditCard, Pencil, Clock, History, FileText, ChevronRight, X, User, DollarSign } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';
import { Patient, Appointment, ClinicalDocument, FinanceTitle } from '../../types';

export default function Pacientes() {
  const { patients, appointments, documents, financeTitles, addPatient, updatePatient } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null);
  const [historyPatientId, setHistoryPatientId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    phone: '',
    email: '',
    cpf: '',
    motherName: '',
    fatherName: ''
  });

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.cpf.includes(searchTerm)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPatientId) {
      updatePatient(editingPatientId, formData);
    } else {
      addPatient(formData);
    }
    closeModal();
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatientId(patient.id);
    setFormData({
      name: patient.name,
      birthDate: patient.birthDate,
      phone: patient.phone,
      email: patient.email,
      cpf: patient.cpf,
      motherName: patient.motherName || '',
      fatherName: patient.fatherName || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPatientId(null);
    setFormData({ name: '', birthDate: '', phone: '', email: '', cpf: '', motherName: '', fatherName: '' });
  };

  const getPatientHistory = (ptId: string) => {
    const ptAppointments = appointments
      .filter(a => a.patientId === ptId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const ptDocuments = documents.filter(d => d.patientId === ptId);
    const ptFinance = financeTitles.filter(f => f.patientId === ptId && f.status === 'paid');

    return ptAppointments.map(app => ({
      ...app,
      docs: ptDocuments.filter(d => d.linkedToAppointment && d.date.startsWith(app.date)),
      paymentDetails: ptFinance.find(f => f.appointmentId === app.id)
    }));
  };

  const historyPatient = patients.find(p => p.id === historyPatientId);
  const historyData = historyPatientId ? getPatientHistory(historyPatientId) : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Cadastro de Pacientes</h1>
          <p className="text-slate-500 font-medium">Gerencie o banco de dados de pacientes da clínica</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-clinic-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por nome ou CPF..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 transition-all w-64 shadow-xs"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-clinic-600 hover:bg-clinic-700 text-white px-5 py-2 rounded-xl transition-all font-medium shadow-md shadow-clinic-500/20 active:scale-95"
          >
            <UserPlus size={20} />
            <span>Novo Paciente</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Nome</th>
                <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">CPF</th>
                <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Contato</th>
                <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Data de Nasc.</th>
                <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Nenhum paciente encontrado</td>
                </tr>
              ) : (
                filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-clinic-100 flex items-center justify-center text-clinic-700 font-bold font-serif">
                          {patient.name.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-700">{patient.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{patient.cpf}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Phone size={12} className="text-slate-400" />
                          {patient.phone}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Mail size={12} className="text-slate-400" />
                          {patient.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(patient.birthDate).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(patient)}
                          className="p-2 text-slate-400 hover:text-clinic-600 rounded-lg hover:bg-clinic-50 transition-colors"
                          title="Editar Cadastro"
                        >
                          <Pencil size={18} />
                        </button>
                        <button 
                          onClick={() => setHistoryPatientId(patient.id)}
                          className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"
                          title="Histórico de Atendimentos"
                        >
                          <History size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-clinic-600 p-8 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-2xl font-bold">
                    {editingPatientId ? 'Editar Cadastro de Paciente' : 'Novo Cadastro de Paciente'}
                  </h3>
                  <p className="text-white/80">Preencha os dados abaixo para registrar os dados do paciente.</p>
                </div>
                <button onClick={closeModal} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-6 custom-scrollbar">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Nome Completo</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><User size={18} /></span>
                        <input 
                          required
                          type="text" 
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="Nome do Paciente"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">CPF</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><CreditCard size={18} /></span>
                          <input 
                            required
                            type="text" 
                            value={formData.cpf}
                            onChange={(e) => setFormData({...formData, cpf: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                            placeholder="000.000.000-00"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Data de Nascimento</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><CalendarIcon size={18} /></span>
                          <input 
                            required
                            type="date" 
                            value={formData.birthDate}
                            onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Nome da Mãe *</label>
                        <input 
                          required
                          type="text" 
                          value={formData.motherName}
                          onChange={(e) => setFormData({...formData, motherName: e.target.value})}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="Nome da Mãe"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Nome do Pai (Opcional)</label>
                        <input 
                          type="text" 
                          value={formData.fatherName}
                          onChange={(e) => setFormData({...formData, fatherName: e.target.value})}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                          placeholder="Nome do Pai"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Telefone (Opcional)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Clock size={16} /></span>
                          <input 
                            type="tel" 
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                            placeholder="(11) 00000-0000"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">E-mail (Opcional)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={18} /></span>
                          <input 
                            type="email" 
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 focus:border-clinic-500 outline-hidden transition-all"
                            placeholder="exemplo@email.com"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={closeModal}
                    className="flex-1 py-3 px-4 border border-slate-200 font-bold rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 px-4 bg-clinic-600 font-bold rounded-xl text-white hover:bg-clinic-700 transition-all shadow-lg shadow-clinic-500/20"
                  >
                    {editingPatientId ? 'Salvar Alterações' : 'Cadastrar Paciente'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {historyPatientId && (
          <div className="fixed inset-0 z-50 flex items-center justify-end p-0 md:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryPatientId(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative bg-white w-full max-w-xl h-full md:h-[calc(100vh-2rem)] md:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="bg-emerald-600 p-8 text-white">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-serif font-bold">
                    {historyPatient?.name.charAt(0)}
                  </div>
                  <button 
                    onClick={() => setHistoryPatientId(null)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
                <h3 className="font-serif text-2xl font-bold">{historyPatient?.name}</h3>
                <p className="text-white/80">Histórico Completo de Atendimentos</p>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {historyData.length === 0 ? (
                  <div className="text-center py-20">
                    <History size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-medium">Nenhum atendimento registrado para este paciente.</p>
                  </div>
                ) : (
                  <div className="space-y-6 relative before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100">
                    {historyData.map((item, idx) => (
                      <div key={item.id} className="relative pl-10 group">
                        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center group-hover:border-emerald-500 transition-colors z-10">
                          <div className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-emerald-500 transition-colors" />
                        </div>
                        
                        <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl group-hover:bg-white group-hover:border-slate-200 group-hover:shadow-lg transition-all">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                                <h4 className="font-serif text-lg font-bold text-slate-800">Atendimento Clínico</h4>
                            </div>
                            <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{item.time}</span>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                               <div className="w-6 h-6 rounded-full bg-clinic-50 flex items-center justify-center text-clinic-600">
                                 <User size={12} />
                               </div>
                               <span className="font-medium">{item.professionalName}</span>
                            </div>

                            {item.paymentDetails && (
                              <div className="pt-4 mt-4 border-t border-slate-100">
                                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                                   <div className="flex items-center gap-2 mb-2">
                                      <DollarSign size={14} className="text-emerald-600" />
                                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Informações de Pagamento</span>
                                   </div>
                                   <div className="grid grid-cols-2 gap-2">
                                      <div>
                                         <p className="text-[9px] text-slate-400 font-bold uppercase">Data/Hora</p>
                                         <p className="text-xs font-medium text-slate-700">
                                            {new Date(item.paymentDetails.paidAt!).toLocaleDateString('pt-BR')} {new Date(item.paymentDetails.paidAt!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                         </p>
                                      </div>
                                      <div>
                                         <p className="text-[9px] text-slate-400 font-bold uppercase">Valor Pago</p>
                                         <p className="text-xs font-bold text-emerald-600">R$ {item.paymentDetails.totalPaid?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                      </div>
                                   </div>
                                   <div className="mt-2">
                                      <p className="text-[9px] text-slate-400 font-bold uppercase">Formas</p>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                         {item.paymentDetails.paymentMethods?.map((m, idx) => (
                                            <span key={idx} className="bg-white border border-emerald-200 text-emerald-700 text-[9px] px-1.5 py-0.5 rounded font-medium">
                                               {m.method}: R$ {m.amount.toLocaleString('pt-BR')}
                                            </span>
                                         ))}
                                      </div>
                                   </div>
                                </div>
                              </div>
                            )}

                            {item.docs.length > 0 && (
                              <div className="pt-4 border-t border-slate-100 mt-4 space-y-2">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Documentos Vinculados</p>
                                <div className="space-y-1.5">
                                  {item.docs.map(doc => (
                                    <div key={doc.id} className="flex items-center justify-between p-2.5 bg-white border border-slate-100 rounded-xl hover:border-clinic-200 transition-all cursor-pointer">
                                       <div className="flex items-center gap-2">
                                          <FileText size={14} className="text-clinic-500" />
                                          <span className="text-xs font-medium text-slate-700 capitalize">{doc.type.replace('-', ' ')}</span>
                                       </div>
                                       <ChevronRight size={14} className="text-slate-300" />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
