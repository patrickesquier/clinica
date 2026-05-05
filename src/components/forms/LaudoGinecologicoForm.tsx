import React, { useState } from 'react';
import { Printer, Save, X, User, FileText, CheckSquare, Square } from 'lucide-react';
import { useClinic } from '../../contexts/ClinicContext';
import { motion } from 'motion/react';

interface FormProps {
  onClose: () => void;
}

export default function LaudoGinecologicoForm({ onClose }: FormProps) {
  const { patients, addDocument } = useClinic();
  const [patientId, setPatientId] = useState('');
  const [linkAppointment, setLinkAppointment] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    leucorreia: [] as string[],
    resultadoPotassio: '',
    testeSchiller: '',
    captacaoLugol: '',
    coletaCitologia: {
      realizada: '', // Sim / Não
      motivo: '',
      outros: [] as string[]
    },
    orificioColo: {
      tipo: '',
      outroText: ''
    }
  });

  const leucorreiaOptions = [
    'Opaca', 'Esverdeada', 'Espessa',
    'Cristalina', 'Hemática', 'Bolhosa',
    'Esbranquiçada', 'Aquosa', 'Grumosa',
    'Acinzentada', 'Leitosa', 'Fétida',
    'Amarelada', 'Mucosa', 'Fisiológica'
  ];

  const toggleLeucorreia = (opt: string) => {
    setFormData(prev => ({
      ...prev,
      leucorreia: prev.leucorreia.includes(opt) 
        ? prev.leucorreia.filter(o => o !== opt)
        : [...prev.leucorreia, opt]
    }));
  };

  const toggleCitologiaOutros = (opt: string) => {
    setFormData(prev => ({
      ...prev,
      coletaCitologia: {
        ...prev.coletaCitologia,
        outros: prev.coletaCitologia.outros.includes(opt)
          ? prev.coletaCitologia.outros.filter(o => o !== opt)
          : [...prev.coletaCitologia.outros, opt]
      }
    }));
  };

  const currentPatient = patients.find(p => p.id === patientId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;

    addDocument({
      type: 'laudo-ginecologico',
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      professionalId: 'admin', // Demo fallback
      professionalName: 'Dr. Admin',
      data: formData,
      linkedToAppointment: linkAppointment
    });
    
    alert('Documento salvo com sucesso!');
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col print:shadow-none print:max-h-none print:w-full">
      {/* Header */}
      <div className="bg-clinic-600 p-6 text-white flex justify-between items-center print:bg-white print:text-black print:border-b print:p-4">
        <div>
          <h2 className="font-serif text-2xl font-bold">LAUDO GINECOLÓGICO</h2>
          <p className="text-white/80 text-sm print:hidden">Preenchimento de ficha clínica</p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <button 
            type="button"
            onClick={handlePrint}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          >
            <Printer size={20} />
          </button>
          <button 
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-8 space-y-10 print:overflow-visible print:p-4">
        
        {/* Clinica Info - Print Only */}
        <div className="hidden print:flex justify-between items-start border-b pb-4 mb-8">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-clinic-600 rounded-lg flex items-center justify-center text-white font-bold">MC</div>
             <div>
                <h1 className="font-serif text-xl font-bold">MedCenter</h1>
                <p className="text-xs text-slate-500">Clínica de Saúde Especializada</p>
             </div>
          </div>
          <div className="text-right text-[10px] text-slate-500">
            <p className="font-bold text-slate-800">Dra. Fabiana Lira dos Santos</p>
            <p>COREN-PE 643.316 ENF</p>
            <p>Especialista em Ginecologia e Obstetrícia</p>
          </div>
        </div>

        {/* Paciente Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-clinic-700 mb-2 print:hidden">
            <User size={18} />
            <h3 className="font-bold">Informações do Paciente</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-2">
            <div className="print:flex print:gap-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1 print:font-bold">Paciente:</label>
              <select 
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500/20 outline-hidden focus:border-clinic-500 transition-all appearance-none print:hidden"
              >
                <option value="">Selecione o paciente...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (CPF: {p.cpf})</option>
                ))}
              </select>
              <div className="hidden print:block border-b border-black flex-1 min-w-[200px] pb-1">
                {currentPatient?.name || '________________________________________________'}
              </div>
            </div>
            {currentPatient && (
              <div className="flex items-center gap-4 text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-100 print:hidden">
                <p><strong>CPF:</strong> {currentPatient.cpf}</p>
                <p><strong>Idade:</strong> {new Date().getFullYear() - new Date(currentPatient.birthDate).getFullYear()} anos</p>
              </div>
            )}
          </div>
        </section>

        {/* Teste das Aminas */}
        <section className="space-y-6 pt-4 border-t border-slate-100 print:border-none">
          <h3 className="font-serif text-xl font-bold text-clinic-900 text-center tracking-wide uppercase">Teste das Aminas</h3>
          
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">Leucorréia/Corrimento:</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4">
              {leucorreiaOptions.map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => toggleLeucorreia(opt)}
                  className="flex items-center gap-2 group text-left"
                >
                  {formData.leucorreia.includes(opt) ? (
                    <CheckSquare size={18} className="text-clinic-600" />
                  ) : (
                    <Square size={18} className="text-slate-300 group-hover:text-clinic-300" />
                  )}
                  <span className={`text-sm ${formData.leucorreia.includes(opt) ? 'text-clinic-900 font-medium' : 'text-slate-600'}`}>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <label className="block text-sm font-bold text-slate-800">Resultado após adição de Hidróxido de Potássio 10%:</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['Fétido tipo peixe pútrido', 'Positivo', 'Aminas aromáticas', 'Negativo'].map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setFormData({...formData, resultadoPotassio: opt})}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm ${
                    formData.resultadoPotassio === opt 
                      ? 'bg-clinic-50 border-clinic-500 text-clinic-700 font-bold' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                  {formData.resultadoPotassio === opt && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Teste de Schiller & Lugol */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-4 border-t border-slate-100 print:border-none">
          <section className="space-y-4 text-center">
            <h3 className="font-serif text-lg font-bold text-clinic-900 uppercase tracking-wider">Teste de Schiller</h3>
            <div className="flex flex-col gap-2 max-w-[200px] mx-auto text-left">
              {['Positivo', 'Negativo', 'Não realizado'].map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setFormData({...formData, testeSchiller: opt})}
                  className="flex items-center gap-2 group"
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    formData.testeSchiller === opt ? 'border-clinic-600' : 'border-slate-300 group-hover:border-clinic-300'
                  }`}>
                    {formData.testeSchiller === opt && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
                  </div>
                  <span className={`text-sm ${formData.testeSchiller === opt ? 'text-clinic-900 font-medium' : 'text-slate-600'}`}>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4 text-center">
            <h3 className="font-serif text-lg font-bold text-clinic-900 uppercase tracking-wider">Captação de Lugol</h3>
            <div className="flex flex-col gap-2 max-w-[280px] mx-auto text-left">
              {['Iodo Positivo / Corado', 'Iodo Negativo / Não corado', 'Fraca captação de Iodo', 'Iodo parcialmente positivo'].map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setFormData({...formData, captacaoLugol: opt})}
                  className="flex items-center gap-2 group"
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    formData.captacaoLugol === opt ? 'border-clinic-600' : 'border-slate-300 group-hover:border-clinic-300'
                  }`}>
                    {formData.captacaoLugol === opt && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
                  </div>
                  <span className={`text-sm ${formData.captacaoLugol === opt ? 'text-clinic-900 font-medium' : 'text-slate-600'}`}>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Coleta de Citologia */}
        <section className="space-y-6 pt-6 border-t border-slate-100 print:border-none">
          <h3 className="font-serif text-xl font-bold text-clinic-900 text-center tracking-wide uppercase">Coleta de Citologia</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-6">
                {['Sim', 'Não'].map(opt => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setFormData({...formData, coletaCitologia: {...formData.coletaCitologia, realizada: opt}})}
                    className="flex items-center gap-2 group"
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      formData.coletaCitologia.realizada === opt ? 'border-clinic-600' : 'border-slate-300 group-hover:border-clinic-300'
                    }`}>
                      {formData.coletaCitologia.realizada === opt && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
                    </div>
                    <span className="text-sm font-medium">{opt}</span>
                  </button>
                ))}
              </div>
              {formData.coletaCitologia.realizada === 'Não' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Se não, motivo:</label>
                  <input 
                    type="text"
                    value={formData.coletaCitologia.motivo}
                    onChange={(e) => setFormData({...formData, coletaCitologia: {...formData.coletaCitologia, motivo: e.target.value}})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    placeholder="Especifique o motivo..."
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {['Colpite', 'Atrofia', 'Sangramento', 'Pólipo endo/ecto', 'Cicatriz', 'Sugestivo de lesão'].map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => toggleCitologiaOutros(opt)}
                  className="flex items-center gap-2 group text-left"
                >
                  {formData.coletaCitologia.outros.includes(opt) ? (
                    <CheckSquare size={16} className="text-clinic-600" />
                  ) : (
                    <Square size={16} className="text-slate-300 group-hover:text-clinic-300" />
                  )}
                  <span className={`text-xs ${formData.coletaCitologia.outros.includes(opt) ? 'text-clinic-900 font-medium' : 'text-slate-600'}`}>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Orifício do Colo */}
        <section className="space-y-6 pt-6 border-t border-slate-100 print:border-none">
          <h3 className="font-serif text-xl font-bold text-clinic-900 text-center tracking-wide uppercase">Orifício do Colo Uterino</h3>
          
          <div className="flex flex-wrap justify-center gap-8">
            {['Puntiforme', 'Fenda', 'Circular'].map(opt => (
              <button
                type="button"
                key={opt}
                onClick={() => setFormData({...formData, orificioColo: {...formData.orificioColo, tipo: opt}})}
                className="flex items-center gap-2 group"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                  formData.orificioColo.tipo === opt ? 'border-clinic-600' : 'border-slate-300 group-hover:border-clinic-300'
                }`}>
                  {formData.orificioColo.tipo === opt && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
                </div>
                <span className="text-sm font-medium">{opt}</span>
              </button>
            ))}
            <div className="flex items-center gap-2 group">
               <button
                type="button"
                onClick={() => setFormData({...formData, orificioColo: {...formData.orificioColo, tipo: 'Outro'}})}
                className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                  formData.orificioColo.tipo === 'Outro' ? 'border-clinic-600' : 'border-slate-300 group-hover:border-clinic-300'
                }`}
              >
                {formData.orificioColo.tipo === 'Outro' && <div className="w-2 h-2 rounded-full bg-clinic-600" />}
              </button>
              <label className="text-sm font-medium">Outro:</label>
              <input 
                type="text"
                value={formData.orificioColo.outroText}
                onChange={(e) => setFormData({...formData, orificioColo: {tipo: 'Outro', outroText: e.target.value}})}
                className="border-b border-slate-200 outline-hidden focus:border-clinic-500 text-sm w-32 px-1"
              />
            </div>
          </div>
        </section>

        {/* Unidade de Rodape - Print Only */}
        <div className="hidden print:block pt-20 text-center">
            <div className="w-48 border-t border-black mx-auto mb-1">
              <p className="text-[10px] font-bold">Assinatura do Profissional</p>
            </div>
            <p className="text-[8px] text-slate-400">Documento gerado eletronicamente via MedCenter System - {new Date().toLocaleString('pt-BR')}</p>
        </div>

        {/* Submission Controls */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6 print:hidden">
          <div className="flex items-center gap-3">
             <button 
              type="button"
              onClick={() => setLinkAppointment(!linkAppointment)}
              className={`w-12 h-6 rounded-full transition-colors relative ${linkAppointment ? 'bg-clinic-600' : 'bg-slate-200'}`}
             >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${linkAppointment ? 'left-7' : 'left-1'}`} />
             </button>
             <span className="text-sm font-medium text-slate-600">Vincular o documento ao atendimento do paciente</span>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 md:flex-none px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              Descartar
            </button>
            <button 
              type="submit"
              className="flex-1 md:flex-none px-10 py-3 bg-clinic-600 text-white font-bold rounded-xl shadow-lg shadow-clinic-500/20 hover:bg-clinic-700 transition-all flex items-center justify-center gap-2"
            >
              <Save size={18} />
              Salvar Documento
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
