import React from 'react';
import { Search, Sun, Moon, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header({ theme, toggleTheme, activeTab, notifications = [], searchQuery, setSearchQuery }) {
    const [showNotifications, setShowNotifications] = React.useState(false);
    const [isSearchOpen, setIsSearchOpen] = React.useState(false);
    const searchInputRef = React.useRef(null);

    // Auto-focus when search opens
    React.useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isSearchOpen]);

    // Handle initial search state
    React.useEffect(() => {
        if (searchQuery) setIsSearchOpen(true);
    }, [searchQuery]);

    return (
        <header className="sticky top-0 z-40 transition-all duration-300 pt-[calc(0.5rem+var(--safe-top))] pb-3 px-4">
            {/* Glassmorphism Background Layer */}
            <div className="absolute inset-0 bg-[var(--bg-surface)]/80 backdrop-blur-xl border-b border-[var(--border-light)] shadow-sm z-0" />

            <div className="relative z-10">
                {/* SEARCH OVERLAY */}
                <AnimatePresence>
                    {(isSearchOpen || searchQuery) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="absolute inset-0 flex items-start justify-between gap-3 bg-[var(--bg-surface)] rounded-xl z-20"
                        >
                            <div className="flex-1 flex items-center bg-[var(--bg-subtle)] rounded-xl px-4 h-11 border border-[var(--primary)]/20 shadow-inner">
                                <Search size={20} className="text-[var(--primary)] ml-3" />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={searchQuery || ''}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="بحث عن عميل، مبلغ، أو ملاحظة..."
                                    className="flex-1 bg-transparent border-none outline-none text-base font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] h-full"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="p-1 rounded-full hover:bg-[var(--text-muted)]/10 text-[var(--text-muted)] transition-colors"
                                    >
                                        <span className="text-[10px] font-black uppercase tracking-wider">مسح</span>
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setIsSearchOpen(false);
                                }}
                                className="h-11 px-4 rounded-xl font-bold text-sm text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/5 transition-colors"
                            >
                                إلغاء
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>


                <div className={`flex justify-between items-center transition-opacity duration-200 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                    {/* Right Side: Logo & Text */}
                    <div className="flex items-center gap-3 group cursor-pointer">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[var(--primary)]/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <img src="/dananeer_logo_large.png" alt="Logo" className="w-10 h-10 object-contain relative z-10 drop-shadow-sm rounded-xl" />
                        </div>
                        <div className="flex flex-col">
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-xl font-black tracking-tighter leading-none text-black dark:text-white"
                            >
                                دنانير
                            </motion.h1>
                            <span className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase opacity-80">
                                النظام المالي الذكي
                            </span>
                        </div>
                    </div>

                    {/* Left Side: Actions */}
                    <div className="flex items-center gap-2">
                        {/* Search Button */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsSearchOpen(true)}
                            className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5 transition-all shadow-sm"
                        >
                            <Search size={20} />
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleTheme}
                            className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5 transition-all shadow-sm"
                        >
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={theme}
                                    initial={{ y: -10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 10, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                                </motion.div>
                            </AnimatePresence>
                        </motion.button>

                        <div className="relative">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowNotifications(!showNotifications)}
                                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all shadow-sm ${showNotifications
                                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/20'
                                    : 'bg-[var(--bg-subtle)]/50 border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5'
                                    }`}
                            >
                                <Bell size={20} />
                                {notifications.length > 0 && (
                                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[var(--danger)] rounded-full border-2 border-[var(--bg-surface)]"></span>
                                )}
                            </motion.button>

                            <AnimatePresence>
                                {showNotifications && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute top-12 left-0 w-72 bg-[var(--bg-surface)]/95 backdrop-blur-md rounded-2xl shadow-2xl border border-[var(--border-light)] p-1 z-[60] overflow-hidden"
                                    >
                                        <div className="flex justify-between items-center px-4 py-3 bg-[var(--bg-subtle)]/50 border-b border-[var(--border-light)]">
                                            <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">التنبيهات ({notifications.length})</h3>
                                            <button onClick={() => setShowNotifications(false)} className="text-[10px] font-bold text-[var(--primary)] hover:underline">إخفاء</button>
                                        </div>
                                        <div className="max-h-64 overflow-y-auto custom-scrollbar p-2">
                                            {notifications.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-8 text-[var(--text-muted)] opacity-50">
                                                    <Bell size={24} className="mb-2" />
                                                    <p className="text-xs font-medium">كل شيء هادئ الآن</p>
                                                </div>
                                            ) : (
                                                notifications.map(debt => (
                                                    <div key={debt.id} className="p-3 hover:bg-[var(--bg-subtle)] rounded-xl transition-colors cursor-pointer text-right group mb-1">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <span className="font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--primary)] transition-colors">{debt.person}</span>
                                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${new Date(debt.dueDate) < new Date().setHours(0, 0, 0, 0)
                                                                ? 'bg-rose-500/10 text-rose-500'
                                                                : 'bg-amber-500/10 text-amber-500'
                                                                }`}>
                                                                {new Date(debt.dueDate) < new Date().setHours(0, 0, 0, 0) ? 'متأخر' : 'اليوم'}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-xs text-[var(--text-muted)]">{debt.note || 'لا توجد ملاحظات'}</span>
                                                            <span className="font-black text-xs text-[var(--text-main)]">{debt.amount}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </header >
    );
}
