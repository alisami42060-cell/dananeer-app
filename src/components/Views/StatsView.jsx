import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function StatsView({ CATEGORIES, debts }) {
    const [currency, setCurrency] = React.useState('IQD');

    // Filter debts by currency
    const filteredDebts = React.useMemo(() => {
        return debts.filter(d => d.currency === currency);
    }, [debts, currency]);

    // Calculate Pie Data internally
    const pieData = React.useMemo(() => {
        const owe = filteredDebts.filter(d => d.type === 'owe' && d.status === 'unpaid').reduce((a, b) => a + Number(b.amount), 0);
        const owed = filteredDebts.filter(d => d.type === 'owed' && d.status === 'unpaid').reduce((a, b) => a + Number(b.amount), 0);
        return [
            { name: 'عليّ', value: Math.abs(owe), color: '#ef4444' },
            { name: 'لي', value: owed, color: '#10b981' },
        ];
    }, [filteredDebts]);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
        >
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black text-[var(--text-main)]">الإحصائيات المالية</h2>

                {/* Currency Toggle */}
                <div className="flex bg-[var(--bg-subtle)] p-1 rounded-xl">
                    <button
                        onClick={() => setCurrency('IQD')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${currency === 'IQD' ? 'bg-[var(--bg-surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}
                    >
                        د.ع
                    </button>
                    <button
                        onClick={() => setCurrency('USD')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${currency === 'USD' ? 'bg-[var(--bg-surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}
                    >
                        $
                    </button>
                </div>
            </div>

            {/* Pie Chart Card */}
            <div className="lux-card h-[400px] flex flex-col items-center justify-center relative bg-gradient-to-tr from-[var(--bg-surface)] to-[var(--bg-subtle)]">
                <div className="absolute inset-0 bg-[var(--primary)]/5 blur-3xl rounded-full" />

                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            innerRadius={80}
                            outerRadius={110}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                            cornerRadius={8}
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: '1rem', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}
                            itemStyle={{ color: 'var(--text-main)', fontWeight: 'bold' }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                <div className="absolute flex flex-col items-center pointer-events-none">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-widest mb-1">صافي الالتزام</span>
                    <span className="text-3xl font-black text-[var(--text-main)]">
                        {(pieData.reduce((a, b) => b.name === 'لي' ? a + b.value : a - b.value, 0)).toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)] mt-1">{currency === 'USD' ? '$' : 'د.ع'}</span>
                </div>
            </div>

            {/* Categories Grid */}
            <div>
                <h3 className="text-lg font-bold mb-4 text-[var(--text-main)] px-2">التصنيفات ({currency === 'USD' ? 'دولار' : 'دينار'})</h3>
                <div className="grid grid-cols-2 gap-3">
                    {Object.entries(filteredDebts.reduce((acc, curr) => {
                        const cat = curr.category || 'عام';
                        acc[cat] = (acc[cat] || 0) + Number(curr.amount);
                        return acc;
                    }, {})).sort((a, b) => b[1] - a[1]).map(([name, value]) => {
                        const predefined = CATEGORIES.find(c => c.name === name);
                        const color = predefined ? predefined.color : '#64748b'; // Default gray for custom

                        if (value === 0) return null;

                        return (
                            <motion.div
                                key={name}
                                whileHover={{ scale: 1.02 }}
                                className="lux-card p-4 flex flex-col justify-between h-24 bg-[var(--bg-surface)] hover:border-[var(--primary)]/30 group"
                            >
                                <div className="flex justify-between items-start">
                                    <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors">{name}</span>
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                                </div>
                                <div className="font-black text-lg text-[var(--text-main)]">
                                    {value.toLocaleString()} <span className="text-[10px] opacity-40 font-normal">{currency === 'USD' ? '$' : 'د.ع'}</span>
                                </div>
                            </motion.div>
                        );
                    })}
                    {filteredDebts.length === 0 && (
                        <div className="col-span-2 text-center text-[var(--text-muted)] text-sm py-8 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-light)] border-dashed">
                            لا توجد بيانات لهذا التصنيف
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
