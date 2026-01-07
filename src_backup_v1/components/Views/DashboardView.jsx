import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Users, Wallet, Plus, ArrowDownLeft } from 'lucide-react';

export default function DashboardView({ stats, onAction }) {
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
                <motion.div variants={item} className="lux-card px-5 py-6 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white border-none shadow-lg shadow-emerald-500/20">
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
                <motion.div variants={item} className="lux-card px-5 py-6 bg-gradient-to-br from-rose-500 to-red-600 text-white border-none shadow-lg shadow-rose-500/20">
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
            <motion.div variants={item} className="lux-card p-6 flex justify-around items-center divide-x divide-x-reverse divide-[var(--border-light)]">
                <div className="flex flex-col items-center px-4 w-1/3">
                    <span className="text-[10px] text-[var(--text-muted)] font-bold mb-1">العملاء</span>
                    <span className="text-lg font-black">{stats.totalCustomers}</span>
                </div>
                <div className="flex flex-col items-center px-4 w-1/3">
                    <span className="text-[10px] text-[var(--text-muted)] font-bold mb-1">حصلت (شهر)</span>
                    <span className="text-lg font-black text-[var(--success)]">{stats.collectedThisMonth.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-center px-4 w-1/3">
                    <span className="text-[10px] text-[var(--text-muted)] font-bold mb-1">أضفت (شهر)</span>
                    <span className="text-lg font-black text-[var(--info)]">{stats.addedThisMonth.toLocaleString()}</span>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
                <h3 className="text-lg font-bold mb-4 text-[var(--text-main)] px-2">إجراء سريع</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => onAction('add')}
                        className="lux-card p-6 flex flex-col items-center justify-center gap-3 hover:border-[var(--primary)] group transition-all duration-300 hover:shadow-lg hover:shadow-[var(--primary)]/20 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-14 h-14 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform duration-300 shadow-sm group-hover:shadow-md">
                            <Plus size={28} strokeWidth={2.5} />
                        </div>
                        <span className="font-bold relative z-10 group-hover:text-[var(--primary)] transition-colors">إضافة دين جديد</span>
                    </button>

                    <button
                        onClick={() => onAction('pay')}
                        className="lux-card p-6 flex flex-col items-center justify-center gap-3 hover:border-[var(--success)] group transition-all duration-300 hover:shadow-lg hover:shadow-[var(--success)]/20 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-[var(--success)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-14 h-14 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--success)] group-hover:scale-110 transition-transform duration-300 shadow-sm group-hover:shadow-md">
                            <ArrowDownLeft size={28} strokeWidth={2.5} />
                        </div>
                        <span className="font-bold relative z-10 group-hover:text-[var(--success)] transition-colors">استلام دفعة</span>
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}
