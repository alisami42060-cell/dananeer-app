import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Users, Wallet, Plus, ArrowDownLeft } from 'lucide-react';

export default function DashboardView({ stats, onAction, debts = [] }) {
    // Get last 3 transactions for Recent Activity
    const recentDebts = [...debts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8"
        >
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4">
                {/* Total Receivables (Green) - Gradient */}
                <motion.div variants={item} className="lux-card px-5 py-6 bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 animate-gradient-xy text-white border-none shadow-lg shadow-emerald-500/20">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                            <TrendingUp size={20} className="text-white" />
                        </div>
                        <span className="text-[10px] font-bold bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg">مطلوب لي</span>
                    </div>

                    <div className="space-y-1">
                        <h3 className="text-2xl font-black">{stats.totalReceivableIQD.toLocaleString()} <span className="text-xs font-normal opacity-70">د.ع</span></h3>
                        <h3 className="text-lg font-bold opacity-90">{stats.totalReceivableUSD.toLocaleString()} <span className="text-xs font-normal opacity-70">$</span></h3>
                    </div>
                </motion.div>

                {/* Total Payables (Red) - Gradient */}
                <motion.div variants={item} className="lux-card px-5 py-6 bg-gradient-to-br from-rose-500 via-red-500 to-rose-600 animate-gradient-xy text-white border-none shadow-lg shadow-rose-500/20">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                            <TrendingDown size={20} className="text-white" />
                        </div>
                        <span className="text-[10px] font-bold bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg">مطلوب مني</span>
                    </div>

                    <div className="space-y-1">
                        <h3 className="text-2xl font-black">{stats.totalPayableIQD.toLocaleString()} <span className="text-xs font-normal opacity-70">د.ع</span></h3>
                        <h3 className="text-lg font-bold opacity-90">{stats.totalPayableUSD.toLocaleString()} <span className="text-xs font-normal opacity-70">$</span></h3>
                    </div>
                </motion.div>
            </div>

            {/* Secondary Stats (Activity) */}
            {/* Secondary Stats (Activity) - Clean Vibrant Design */}
            <motion.div variants={item} className="grid grid-cols-3 gap-3">
                {/* Customers - Vibrant Indigo */}
                <div className="bg-[var(--bg-surface)] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 shadow-sm border border-[var(--border-light)] group hover:shadow-md transition-all duration-300">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                        <Users size={20} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-[var(--text-muted)] mb-0.5">العملاء</span>
                        <span className="text-lg font-black text-[var(--text-main)]">{stats.totalCustomers}</span>
                    </div>
                </div>

                {/* Collected - Vibrant Emerald */}
                <div className="bg-[var(--bg-surface)] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 shadow-sm border border-[var(--border-light)] group hover:shadow-md transition-all duration-300">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <Wallet size={20} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col items-center w-full">
                        <span className="text-[10px] font-bold text-[var(--text-muted)] mb-0.5">حصلت (شهر)</span>
                        <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-[var(--text-main)]">{stats.collectedThisMonthIQD.toLocaleString()} <span className="text-[9px] font-normal opacity-50">د.ع</span></span>
                            {stats.collectedThisMonthUSD > 0 && (
                                <span className="text-xs font-bold text-[var(--text-muted)]">{stats.collectedThisMonthUSD.toLocaleString()} <span className="text-[8px] font-normal opacity-50">$</span></span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Added - Vibrant Blue */}
                <div className="bg-[var(--bg-surface)] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 shadow-sm border border-[var(--border-light)] group hover:shadow-md transition-all duration-300">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <Plus size={20} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col items-center w-full">
                        <span className="text-[10px] font-bold text-[var(--text-muted)] mb-0.5">أضفت (شهر)</span>
                        <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-[var(--text-main)]">{stats.addedThisMonthIQD.toLocaleString()} <span className="text-[9px] font-normal opacity-50">د.ع</span></span>
                            {stats.addedThisMonthUSD > 0 && (
                                <span className="text-xs font-bold text-[var(--text-muted)]">{stats.addedThisMonthUSD.toLocaleString()} <span className="text-[8px] font-normal opacity-50">$</span></span>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
                <h3 className="text-lg font-bold mb-4 text-[var(--text-main)] px-2">إجراء سريع</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => onAction('add')}
                        className="lux-card h-32 p-4 flex flex-col items-center justify-center gap-2 border-none relative overflow-hidden group shadow-lg shadow-indigo-500/30"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-600 animate-gradient-xy transition-transform duration-500 group-hover:scale-105" />
                        <div className="relative z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white mb-1 group-hover:bg-white group-hover:text-indigo-600 transition-colors">
                            <Plus size={24} strokeWidth={3} />
                        </div>
                        <span className="relative z-10 font-black text-white text-sm tracking-wide">إضافة دين</span>
                    </button>

                    <button
                        onClick={() => onAction('pay')}
                        className="lux-card h-32 p-4 flex flex-col items-center justify-center gap-2 border-none relative overflow-hidden group shadow-lg shadow-emerald-500/30"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-teal-600 animate-gradient-xy transition-transform duration-500 group-hover:scale-105" />
                        <div className="relative z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white mb-1 group-hover:bg-white group-hover:text-emerald-600 transition-colors">
                            <ArrowDownLeft size={24} strokeWidth={3} />
                        </div>
                        <span className="relative z-10 font-black text-white text-sm tracking-wide">استلام دفعة</span>
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}
