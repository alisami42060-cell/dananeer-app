import React from 'react';
import { motion } from 'framer-motion';

export default function PeopleView({ people, onSelect }) {
    const [displayCount, setDisplayCount] = React.useState(20);

    // Reset display count when people list changes (e.g. search)
    React.useEffect(() => {
        setDisplayCount(20);
    }, [people]);

    const visiblePeople = (people || []).slice(0, displayCount);
    const hasMore = displayCount < people.length;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            <div className="flex justify-between items-end px-2">
                <h2 className="text-2xl font-black text-[var(--text-main)]">العملاء</h2>
                <span className="text-xs font-bold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3 py-1 rounded-full">{people.length} عميل</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {people.length === 0 ? (
                    <div className="text-center py-20 text-[var(--text-muted)] font-bold">لا يوجد عملاء بعد</div>
                ) : (
                    <>
                        {visiblePeople.map((person, idx) => (
                            <div
                                key={person.name}
                                onClick={() => onSelect(person.name)}
                                className="lux-card p-5 group hover:border-[var(--primary)]/30 cursor-pointer active:scale-95 transition-transform"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-gradient-to-br from-[var(--bg-subtle)] to-[var(--bg-surface)] border border-[var(--border-light)] rounded-2xl flex items-center justify-center text-[var(--primary)] font-black text-2xl shadow-inner">
                                            {person.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg text-[var(--text-main)]">{person.name}</h4>
                                            <span className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-active)] px-2 py-0.5 rounded font-bold">
                                                {person.totalUSD !== 0 && person.totalIQD !== 0 ? 'عملات متعددة' : person.totalUSD !== 0 ? 'حساب دولار' : 'حساب دينار'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1 text-left bg-[var(--bg-subtle)]/50 px-3 py-2 rounded-xl min-w-[100px]">
                                        {/* IQD Display */}
                                        {person.totalIQD !== 0 && (
                                            <div className={`text-sm font-black ${person.totalIQD < 0 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                                                <span className="text-[10px] opacity-70 mr-1">د.ع</span>
                                                {Math.abs(person.totalIQD).toLocaleString()}
                                            </div>
                                        )}
                                        {/* USD Display */}
                                        {person.totalUSD !== 0 && (
                                            <div className={`text-sm font-black ${person.totalUSD < 0 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                                                <span className="text-[10px] opacity-70 mr-1">$</span>
                                                {Math.abs(person.totalUSD).toLocaleString()}
                                            </div>
                                        )}
                                        {/* Zero State */}
                                        {person.totalIQD === 0 && person.totalUSD === 0 && (
                                            <div className="text-sm font-black text-[var(--text-muted)]">0</div>
                                        )}
                                    </div>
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
