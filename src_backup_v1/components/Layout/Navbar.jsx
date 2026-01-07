import React from 'react';
import { Wallet, History, Users, Calculator, Settings, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'dashboard', label: 'الرئيسية', icon: Wallet },
    { id: 'history', label: 'السجل', icon: History },
    { id: 'people', label: 'العملاء', icon: Users },
    { id: 'reports', label: 'التقارير', icon: FileText },
    { id: 'stats', label: 'المحاسبة', icon: Calculator },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-[var(--bg-surface)] border-t border-[var(--border-light)] pb-[var(--safe-bottom)] shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.1)]">
      <div className="w-full max-w-md mx-auto flex items-center justify-between px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex-1 flex flex-col items-center justify-center gap-1 py-3 outline-none group"
            >
              {isActive && (
                <span className="absolute top-0 inset-x-0 mx-auto w-8 h-1 bg-[var(--primary)] rounded-b-lg shadow-[0_2px_10px_var(--primary-glow)]"></span>
              )}

              <div className={`relative z-10 transition-all duration-300 ${isActive ? 'text-[var(--primary)] -translate-y-1' : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>

              <span className={`text-[10px] font-bold transition-all duration-300 ${isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)] scale-0 h-0 opacity-0'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
