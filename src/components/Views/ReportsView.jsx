import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Users, FileText, Printer, Loader2, PieChart } from 'lucide-react';
import { generateManagementReportPDF } from '../../utils/pdfGenerator';

export default function ReportsView({ peopleData, totalDebtIQD, totalDebtUSD }) {
    const [isPrinting, setIsPrinting] = useState(false);

    // Filter people with non-zero balances
    const activePeople = peopleData.filter(p => p.totalIQD !== 0 || p.totalUSD !== 0);

    // Calculate Detailed Stats
    const stats = activePeople.reduce((acc, p) => {
        if (p.totalIQD > 0) acc.iqdReceivable += p.totalIQD;
        if (p.totalIQD < 0) acc.iqdPayable += p.totalIQD;
        if (p.totalUSD > 0) acc.usdReceivable += p.totalUSD;
        if (p.totalUSD < 0) acc.usdPayable += p.totalUSD;
        return acc;
    }, { iqdReceivable: 0, iqdPayable: 0, usdReceivable: 0, usdPayable: 0 });

    const handlePrintReport = async () => {
        setIsPrinting(true);
        const officeName = localStorage.getItem('office_name') || 'دنانير للإدارة';
        await generateManagementReportPDF(
            officeName,
            stats.iqdReceivable,
            stats.iqdPayable,
            stats.usdReceivable,
            stats.usdPayable,
            peopleData
        );
        setIsPrinting(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
        >
            <div className="flex items-center justify-between px-2 mb-4">
                <h2 className="text-2xl font-black text-[var(--text-main)]">التقارير والإدارة</h2>
                <button
                    onClick={handlePrintReport}
                    disabled={isPrinting}
                    className="flex items-center gap-2 bg-[var(--primary)] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[var(--primary)]/90 transition-colors disabled:opacity-50"
                >
                    {isPrinting ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
                    <span>تصدير تقرير شامل</span>
                </button>
            </div>

            {/* Grand Totals */}
            <div className="grid grid-cols-1 gap-4 px-1">
                {/* IQD Summary */}
                <div className="p-5 rounded-2xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <h4 className="text-lg font-black text-[var(--text-muted)]">الدينار العراقي (IQD)</h4>
                        <span className="text-xs font-bold bg-[var(--bg-surface)] px-2 py-1 rounded-lg">د.ع</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-[var(--bg-surface)] p-3 rounded-xl">
                            <span className="text-xs font-bold text-[var(--text-muted)] block mb-1">مطلوب من العملاء (لك)</span>
                            <div className="text-xl font-black text-[var(--success)]">
                                {stats.iqdReceivable.toLocaleString()}
                            </div>
                        </div>
                        <div className="bg-[var(--bg-surface)] p-3 rounded-xl">
                            <span className="text-xs font-bold text-[var(--text-muted)] block mb-1">مطلوب منك (عليك)</span>
                            <div className="text-xl font-black text-[var(--danger)]">
                                {Math.abs(stats.iqdPayable).toLocaleString()}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[var(--border-light)] flex justify-between items-center opacity-70">
                        <span className="text-xs font-bold">الصافي:</span>
                        <span className={`text-sm font-bold dir-ltr ${(stats.iqdReceivable + stats.iqdPayable) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                            {(stats.iqdReceivable + stats.iqdPayable).toLocaleString()} د.ع
                        </span>
                    </div>
                </div>

                {/* USD Summary */}
                <div className="p-5 rounded-2xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <h4 className="text-lg font-black text-[var(--text-muted)]">الدولار الأمريكي (USD)</h4>
                        <span className="text-xs font-bold bg-[var(--bg-surface)] px-2 py-1 rounded-lg">$</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-[var(--bg-surface)] p-3 rounded-xl">
                            <span className="text-xs font-bold text-[var(--text-muted)] block mb-1">مطلوب من العملاء (لك)</span>
                            <div className="text-xl font-black text-emerald-500">
                                {stats.usdReceivable.toLocaleString()}
                            </div>
                        </div>
                        <div className="bg-[var(--bg-surface)] p-3 rounded-xl">
                            <span className="text-xs font-bold text-[var(--text-muted)] block mb-1">مطلوب منك (عليك)</span>
                            <div className="text-xl font-black text-rose-500">
                                {Math.abs(stats.usdPayable).toLocaleString()}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[var(--border-light)] flex justify-between items-center opacity-70">
                        <span className="text-xs font-bold">الصافي:</span>
                        <span className={`text-sm font-bold dir-ltr ${(stats.usdReceivable + stats.usdPayable) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {(stats.usdReceivable + stats.usdPayable).toLocaleString()} $
                        </span>
                    </div>
                </div>
            </div>

            {/* Customers Table */}
            <div className="px-1">
                <div className="flex items-center gap-2 mb-4 px-2">
                    <Users size={18} className="text-[var(--text-muted)]" />
                    <h3 className="font-bold text-[var(--text-main)]">تفاصيل أرصدة العملاء ({activePeople.length})</h3>
                </div>

                <div className="lux-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-right">
                            <thead className="text-[var(--text-muted)] bg-[var(--bg-subtle)]/50">
                                <tr>
                                    <th className="px-4 py-3">العميل</th>
                                    <th className="px-4 py-3">رصيد (د.ع)</th>
                                    <th className="px-4 py-3">رصيد ($)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-light)]">
                                {activePeople.map(person => (
                                    <tr key={person.name} className="hover:bg-[var(--bg-subtle)]/30 transition-colors">
                                        <td className="px-4 py-3 font-bold text-[var(--text-main)] w-1/3">
                                            {person.name}
                                            <div className="text-[10px] text-[var(--text-muted)] font-normal mt-1">
                                                {person.totalIQD > 0 || person.totalUSD > 0 ? 'مطلوب منه (لك)' : (person.totalIQD < 0 || person.totalUSD < 0 ? 'مطلوب منك (له)' : '-')}
                                            </div>
                                        </td>
                                        <td className={`px-4 py-3 font-bold dir-ltr ${person.totalIQD > 0 ? 'text-[var(--success)]' : person.totalIQD < 0 ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'}`}>
                                            {person.totalIQD !== 0 ? person.totalIQD.toLocaleString() : '-'}
                                        </td>
                                        <td className={`px-4 py-3 font-bold dir-ltr ${person.totalUSD > 0 ? 'text-emerald-500' : person.totalUSD < 0 ? 'text-rose-500' : 'text-[var(--text-muted)]'}`}>
                                            {person.totalUSD !== 0 ? person.totalUSD.toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Future Reports Placeholder */}
                <div className="mt-8 px-2 opacity-50">
                    <div className="flex items-center gap-2 mb-2">
                        <PieChart size={18} />
                        <h3 className="font-bold text-sm">تقارير قادمة...</h3>
                    </div>
                    <p className="text-xs">سيتم إضافة المزيد من الرسوم البيانية والتحليلات هنا قريباً.</p>
                </div>
            </div>
        </motion.div>
    );
}
