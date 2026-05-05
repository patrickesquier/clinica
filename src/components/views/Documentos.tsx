import React, { useState } from 'react';
import { Search, FileText, Plus, Filter, MoreVertical, Eye, Printer, Trash2, Calendar, User } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion, AnimatePresence } from 'motion/react';
import LaudoGinecologicoForm from '../forms/LaudoGinecologicoForm';

export default function Documentos() {
  const { documents, patients } = useClinic();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'saved'>('templates');

  const filteredDocuments = documents.filter(doc => 
    doc.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-clinic-950">Documentos e Laudos</h1>
          <p className="text-slate-500 font-medium">Gestão de registros clínicos e formulários</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por paciente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm w-64 focus:ring-2 focus:ring-clinic-500/20 outline-hidden transition-all shadow-xs"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('templates')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'templates' ? 'bg-white text-clinic-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Modelos (Templates)
        </button>
        <button 
          onClick={() => setActiveTab('saved')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'saved' ? 'bg-white text-clinic-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Documentos Salvos
        </button>
      </div>

      {activeTab === 'templates' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Template Card: Laudo Ginecologico */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all group border-l-4 border-l-clinic-500">
            <div className="w-12 h-12 bg-clinic-50 rounded-2xl flex items-center justify-center text-clinic-600 mb-4 group-hover:scale-110 transition-transform">
              <FileText size={24} />
            </div>
            <h3 className="font-serif text-xl font-bold text-clinic-900 mb-2">Laudo Ginecológico</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Formulário padronizado para exames ginecológicos, incluindo Teste das Aminas, Schiller e Lugol.
            </p>
            <button 
              onClick={() => setIsFormOpen(true)}
              className="w-full py-3 bg-clinic-600 text-white font-bold rounded-xl shadow-md shadow-clinic-500/20 hover:bg-clinic-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Preenchimento
            </button>
          </div>

          {/* Placeholder Templates */}
          {['Receituário Padrão', 'Atestado Médico', 'Encaminhamento'].map(name => (
            <div key={name} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs opacity-60">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
                <FileText size={24} />
              </div>
              <h3 className="font-serif text-xl font-bold text-slate-600 mb-2">{name}</h3>
              <p className="text-sm text-slate-400 mb-6">Modelo disponível em breve no sistema.</p>
              <button disabled className="w-full py-3 bg-slate-100 text-slate-400 font-bold rounded-xl cursor-not-allowed">
                Em breve
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Documento</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Paciente</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Data / Hora</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium">Profissional</th>
                  <th className="px-6 py-4 font-serif text-slate-500 text-sm font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Nenhum documento salvo encontrado</td>
                  </tr>
                ) : (
                  filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-clinic-50 flex items-center justify-center text-clinic-600">
                            <FileText size={16} />
                          </div>
                          <span className="font-bold text-slate-700 capitalize">{doc.type.replace('-', ' ')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-800">{doc.patientName}</span>
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Vínculo: {doc.linkedToAppointment ? 'Sim' : 'Não'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex flex-col text-sm text-slate-500">
                           <div className="flex items-center gap-1.5"><Calendar size={12} /> {new Date(doc.date).toLocaleDateString('pt-BR')}</div>
                           <div className="flex items-center gap-1.5"><Eye size={12} /> {new Date(doc.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                         </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{doc.professionalName}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <button className="p-2 text-slate-400 hover:text-clinic-600 transition-colors"><Printer size={18} /></button>
                           <button className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsFormOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full flex justify-center"
            >
              <LaudoGinecologicoForm onClose={() => setIsFormOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
