import React, { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, LayoutDashboard, User, Zap, Settings, ShieldCheck, ChevronRight } from 'lucide-react';
import { Toaster } from 'sonner';
import BioModule from './components/BioModule';
import PlanEditorModule from './components/PlanEditorModule';
import ExecutionModule from './components/ExecutionModule';

type TabType = 'dashboard' | 'bio' | 'plans' | 'workout';

type MenuOptionProps = {
  label: string;
  desc: string;
  icon: ReactNode;
  color: 'neon-cyan' | 'neon-violet' | 'zinc-400';
  onClick: () => void;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  return (
    <div className="min-h-screen pb-32">
      <Toaster position="top-center" theme="dark" />
      
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-neon-cyan/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] bg-neon-violet/10 rounded-full blur-[150px]"></div>
      </div>

      <main className="max-w-xl mx-auto px-6 pt-12 relative z-10">
        {/* Navigation Router-like Layout */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              <header className="flex justify-between items-end mb-12">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-neon-cyan rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                    <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-neon-cyan/80">Aura System Active</span>
                  </div>
                  <h1 className="text-4xl font-light tracking-tight text-zinc-400 leading-none">
                    Performance <span className="font-bold text-white uppercase italic tracking-tighter">Engine</span>
                  </h1>
                </div>
                <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center border-white/10 ring-2 ring-neon-cyan/20">
                  <ShieldCheck size={24} className="text-neon-cyan" />
                </div>
              </header>

              <section className="grid grid-cols-1 gap-6">
                <MenuOption 
                  label="Iniciar Sessão" 
                  desc="Executar log diário de treino" 
                  icon={<Zap size={24} fill="currentColor" />} 
                  color="neon-cyan"
                  onClick={() => setActiveTab('workout')}
                />
                <MenuOption 
                  label="Perfil Biométrico" 
                  desc="Peso, altura e evolução física" 
                  icon={<User size={24} />} 
                  color="neon-violet"
                  onClick={() => setActiveTab('bio')}
                />
                <MenuOption 
                  label="Configurar Ficha" 
                  desc="Definir exercícios A, B, C, D, E" 
                  icon={<Settings size={24} />} 
                  color="zinc-400"
                  onClick={() => setActiveTab('plans')}
                />
              </section>
            </motion.div>
          )}

          {activeTab === 'bio' && <BioModule key="bio" />}
          {activeTab === 'plans' && <PlanEditorModule key="plans" />}
          {activeTab === 'workout' && <ExecutionModule key="workout" />}
        </AnimatePresence>
      </main>

      {/* Floating Navigation Dock */}
      <footer className="fixed bottom-6 left-6 right-6 z-50">
        <div className="max-w-xl mx-auto flex justify-between items-center bg-black/60 backdrop-blur-xl border border-white/10 p-3 rounded-[32px] shadow-2xl ring-1 ring-white/5">
          <NavIcon active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20} strokeWidth={1.5} />} />
          <NavIcon active={activeTab === 'workout'} onClick={() => setActiveTab('workout')} icon={<Activity size={20} strokeWidth={1.5} />} />
          <NavIcon active={activeTab === 'bio'} onClick={() => setActiveTab('bio')} icon={<User size={20} strokeWidth={1.5} />} />
          <NavIcon active={activeTab === 'plans'} onClick={() => setActiveTab('plans')} icon={<Settings size={20} strokeWidth={1.5} />} />
        </div>
      </footer>
    </div>
  );
}

function MenuOption({ label, desc, icon, color, onClick }: MenuOptionProps) {
  const colors: Record<MenuOptionProps['color'], string> = {
    'neon-cyan': 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20',
    'neon-violet': 'text-neon-violet bg-neon-violet/10 border-neon-violet/20',
    'zinc-400': 'text-zinc-400 bg-zinc-400/10 border-zinc-400/20',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full glass rounded-[32px] p-6 text-left flex items-center gap-6 group hover:border-white/20 transition-all"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${colors[color]}`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-lg font-bold text-white group-hover:text-neon-cyan transition-colors">{label}</div>
        <div className="text-xs text-zinc-500 font-medium uppercase tracking-wider mt-0.5">{desc}</div>
      </div>
      <div className="text-zinc-700 group-hover:text-zinc-400 transition-colors">
        <ChevronRight size={20} />
      </div>
    </motion.button>
  );
}

function NavIcon({ active, icon, onClick }: { active?: boolean; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex justify-center p-3 rounded-2xl transition-all ${active ? 'bg-white/10 text-neon-cyan shadow-inner ring-1 ring-white/10' : 'text-zinc-600 hover:text-zinc-400'}`}
    >
      {icon}
    </button>
  );
}
