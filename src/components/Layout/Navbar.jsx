import React from 'react';
import { LayoutGrid, Clock, UsersRound, BarChart3, PieChart, Sliders } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutGrid },
    { id: 'history', label: 'السجل', icon: Clock },
    { id: 'people', label: 'العملاء', icon: UsersRound },
    { id: 'reports', label: 'التقارير', icon: BarChart3 },
    { id: 'stats', label: 'المحاسبة', icon: PieChart },
    { id: 'settings', label: 'الإعدادات', icon: Sliders },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 pointer-events-none pb-[calc(1rem+var(--safe-bottom))] px-4">
      {/* Floating Island Container */}
      <motion.nav
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="pointer-events-auto w-full max-w-lg mx-auto relative group"
      >
        {/* Glass Background Layer - Separate from content to ensure correct rendering */}
        <div className="absolute inset-0 bg-[var(--glass-bg)]/60 backdrop-blur-2xl border border-[var(--glass-border)] rounded-[2rem] shadow-[0_8px_32px_-4px_rgba(31,38,135,0.07)] z-0" />

        {/* Content Layer */}
        <div className="relative z-10 flex items-center justify-between px-1 py-1.5 overflow-hidden rounded-[2rem]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative flex-1 flex flex-col items-center justify-center h-14 outline-none group/btn"
              >
                {/* Active Circle Background */}
                {isActive && (
                  <motion.div
                    layoutId="activeCircle"
                    className="absolute w-10 h-10 bg-[var(--primary)] rounded-full shadow-lg shadow-[var(--primary)]/30"
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  />
                )}

                <div className={`relative z-10 transition-colors duration-200 ${isActive ? 'text-white' : 'text-[var(--text-muted)] group-hover/btn:text-[var(--text-main)]'}`}>
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 2}
                    className="transition-transform duration-200"
                    fill={isActive ? "currentColor" : "none"}
                  />
                </div>

                {!isActive && (
                  <span className="text-[9px] font-bold mt-1 text-[var(--text-muted)] group-hover/btn:text-[var(--primary)] transition-colors">
                    {tab.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
}
