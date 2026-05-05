import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users2, 
  FileText, 
  UserPlus, 
  Stethoscope, 
  Wallet, 
  ArrowDownCircle, 
  TrendingUp, 
  UserCog,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuId } from '../types';

interface SidebarProps {
  activeMenu: MenuId;
  onMenuChange: (id: MenuId) => void;
}

const menuItems = [
  { id: 'recepcao', label: 'Recepção', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'equipe', label: 'Equipe', icon: Users2 },
  { id: 'documentos', label: 'Documentos', icon: FileText },
  { id: 'pacientes', label: 'Cadastro de Pacientes', icon: UserPlus },
  { id: 'profissionais', label: 'Cadastro de Profissionais', icon: Stethoscope },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet },
  { id: 'contas-pagar', label: 'Contas a Pagar', icon: ArrowDownCircle },
  { id: 'fluxo-caixa', label: 'Fluxo de Caixa', icon: TrendingUp },
  { id: 'usuarios', label: 'Usuários', icon: UserCog },
] as const;


export default function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  return (
    <div className="w-72 bg-white border-r border-slate-200 h-screen flex flex-col sticky top-0 overflow-y-auto shrink-0">
      <div className="p-8">
        <h1 className="font-serif text-2xl font-bold text-clinic-900 tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 bg-clinic-600 rounded-lg flex items-center justify-center text-white shrink-0">
            <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45" />
          </div>
          MedCenter
        </h1>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-2">Sistema de Gestão</p>
      </div>

      <nav className="flex-1 px-4 pb-8">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onMenuChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative group ${
                  isActive 
                    ? 'bg-clinic-50 text-clinic-700 font-medium' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-clinic-600'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute left-0 w-1 h-6 bg-clinic-600 rounded-r-full"
                  />
                )}
                <Icon size={20} className={isActive ? 'text-clinic-600' : 'text-slate-400 group-hover:text-clinic-500 transition-colors'} />
                <span className="text-sm">{item.label}</span>
                {isActive && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-auto"
                  >
                    <ChevronRight size={14} className="text-clinic-400" />
                  </motion.div>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="p-6 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-clinic-200 flex items-center justify-center text-clinic-700 font-bold font-serif shadow-sm">
            ED
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-slate-900 truncate">Dr. Admin</p>
            <p className="text-xs text-slate-500 truncate">Administrador</p>
          </div>
        </div>
      </div>
    </div>
  );
}
