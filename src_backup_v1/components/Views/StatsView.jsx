import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function StatsView({ pieData, CATEGORIES, debts }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
        >
            <h2 className="text-2xl font-black text-[var(--text-main)] px-2">الإحصائيات المالية</h2>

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
                        {(pieData.reduce((a, b) => a + b.value, 0)).toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)] mt-1">د.ع</span>
                </div>
            </div>

            {/* Categories Grid */}
            <div>
                <h3 className="text-lg font-bold mb-4 text-[var(--text-main)] px-2">التصنيفات</h3>
                <div className="grid grid-cols-2 gap-3">
                    {Object.entries(debts.reduce((acc, curr) => {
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
                                    {value.toLocaleString()} <span className="text-[10px] opacity-40 font-normal">د.ع</span>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
}
