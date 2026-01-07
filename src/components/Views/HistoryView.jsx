import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Calendar, Trash2, Share2, ArrowUpRight, ArrowDownLeft, Printer, FileText } from 'lucide-react';

export default function HistoryView({ debts, onDelete, onShare, onPrint }) {
    const [displayCount, setDisplayCount] = React.useState(20);

    // Reset display count when debts change (e.g. search)
    React.useEffect(() => {
        setDisplayCount(20);
    }, [debts]);

    const [loadingAction, setLoadingAction] = React.useState(null); // { id, type }

    const handleShareAction = async (debt) => {
        setLoadingAction({ id: debt.id, type: 'share' });
        try {
            await onShare(debt);
            await new Promise(r => setTimeout(r, 800)); // Visible feedback
        } finally {
            setLoadingAction(null);
        }
    };

    const handlePrintAction = async (debt) => {
        setLoadingAction({ id: debt.id, type: 'print' });
        try {
            await onPrint(debt);
            await new Promise(r => setTimeout(r, 600));
        } finally {
            setLoadingAction(null);
        }
    };

    const handleDeleteAction = async (id) => {
        setLoadingAction({ id, type: 'delete' });
        await new Promise(r => setTimeout(r, 500));
        onDelete(id);
        setLoadingAction(null);
    };

    const visibleDebts = (debts || []).slice(0, displayCount);
    const hasMore = displayCount < debts.length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            <div className="flex justify-between items-end px-2">
                <h2 className="text-2xl font-black text-[var(--text-main)]">السجل الكامل</h2>
                <span className="text-xs font-bold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3 py-1 rounded-full">{debts.length} عملية</span>
            </div>

            <div className="space-y-3">
                {debts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
                        <div className="w-20 h-20 bg-[var(--bg-subtle)] rounded-full flex items-center justify-center text-[var(--text-muted)]">
                            <Calendar size={40} />
                        </div>
                        <p className="font-bold text-[var(--text-muted)]">لا توجد معاملات مسجلة</p>
                    </div>
                ) : (
                    <>
                        {visibleDebts.map((debt, idx) => (
                            <div
                                key={debt.id}
                                className="lux-card p-4 group"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex gap-4 items-center">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${debt.status === 'paid' ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--primary)]/5 text-[var(--primary)]'}`}>
                                            {debt.status === 'paid' ? <CheckCircle2 size={24} /> : (
                                                debt.type === 'owe' ? <ArrowUpRight size={24} className="text-[var(--danger)]" /> : <ArrowDownLeft size={24} />
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-[var(--text-main)] text-lg leading-tight">{debt.person}</h4>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-bold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2 py-0.5 rounded-md">{debt.category}</span>
                                                <span className="text-[10px] font-bold text-[var(--text-muted)] opacity-60">{debt.date}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-left">
                                        <div className={`text-xl font-black tracking-tight ${debt.type === 'owe' ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                                            {debt.type === 'owe' ? '-' : '+'}{Number(debt.amount).toLocaleString()}
                                        </div>
                                        {debt.status === 'paid' && <span className="text-[9px] font-black text-[var(--success)] uppercase tracking-widest block mt-1">مدفوع</span>}
                                    </div>
                                </div>

                                {/* Actions Slide */}
                                <div className="border-t border-[var(--border-light)] mt-3 pt-3 flex justify-end gap-3">

                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        disabled={loadingAction?.id === debt.id}
                                        onClick={(e) => { e.stopPropagation(); handleShareAction(debt); }}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[#00e676] transition-colors disabled:opacity-50"
                                        title="مشاركة"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'share' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Share2 size={16} />
                                        )}
                                        <span className="text-xs font-bold">مشاركة</span>
                                    </motion.button>
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        disabled={loadingAction?.id === debt.id}
                                        onClick={(e) => { e.stopPropagation(); handlePrintAction(debt); }}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors disabled:opacity-50"
                                        title="طباعة"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'print' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <FileText size={16} />
                                        )}
                                        <span className="text-xs font-bold">وصل</span>
                                    </motion.button>
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        disabled={loadingAction?.id === debt.id}
                                        onClick={(e) => { e.stopPropagation(); handleDeleteAction(debt.id); }}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors disabled:opacity-50"
                                        title="حذف"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'delete' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--danger)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Trash2 size={16} />
                                        )}
                                        <span className="text-xs font-bold">حذف</span>
                                    </motion.button>

                                </div>
                            </div>
                        ))}

                        {hasMore && (
                            <button
                                onClick={() => setDisplayCount(prev => prev + 20)}
                                className="w-full py-3 text-sm font-bold text-[var(--primary)] bg-[var(--bg-subtle)] rounded-xl hover:bg-[var(--primary)]/10 transition-colors"
                            >
                                عرض المزيد
                            </button>
                        )}
                    </>
                )}
            </div>
        </motion.div>
    );
}
