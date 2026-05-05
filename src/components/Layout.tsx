import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { MenuId } from '../types';
import Recepcao from './views/Recepcao';
import Pacientes from './views/Pacientes';
import Profissionais from './views/Profissionais';
import Equipe from './views/Equipe';
import Documentos from './views/Documentos';
import Agenda from './views/Agenda';
import Financeiro from './views/Financeiro';
import ContasAPagar from './views/ContasAPagar';
import { motion, AnimatePresence } from 'motion/react';

export default function Layout() {
  const [activeMenu, setActiveMenu] = useState<MenuId>('recepcao');

  const renderView = () => {
    switch (activeMenu) {
      case 'recepcao':
        return <Recepcao />;
      case 'agenda':
        return <Agenda />;
      case 'pacientes':
        return <Pacientes />;
      case 'profissionais':
        return <Profissionais />;
      case 'financeiro':
        return <Financeiro />;
      case 'fluxo-caixa':
        return <Financeiro initialTab="cashflow" />;
      case 'contas-pagar':
        return <ContasAPagar />;
      case 'equipe':
        return <Equipe />;
      case 'documentos':
        return <Documentos />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-4">
            <div className="p-4 bg-slate-100 rounded-full">
              <span className="text-4xl">🏗️</span>
            </div>
            <h2 className="font-serif text-2xl font-medium text-slate-600">Em Desenvolvimento</h2>
            <p>A funcionalidade do menu "{activeMenu}" será implementada em breve.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} />
      
      <main className="flex-1 overflow-x-hidden pt-8 pb-16 px-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMenu}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
