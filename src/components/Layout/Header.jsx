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
        <header className="sticky top-2 z-40 px-4 transition-all duration-300 pointer-events-none">
            <div className="pointer-events-auto">
                {/* Floating Glass Container */}
                <div className="relative mx-auto max-w-7xl">
                    <div className="absolute inset-0 bg-[var(--glass-bg)]/60 backdrop-blur-2xl rounded-2xl border border-[var(--glass-border)] shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] z-0" />

                    <div className="relative z-10 px-4 py-3">
                        {/* SEARCH OVERLAY */}
                        <AnimatePresence>
                            {(isSearchOpen || searchQuery) && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                    className="absolute inset-2 flex items-center justify-between gap-3 bg-[var(--bg-surface)]/95 backdrop-blur-md rounded-xl z-20 shadow-lg"
                                >
                                    <div className="flex-1 flex items-center bg-[var(--bg-subtle)] rounded-xl px-4 h-11 border border-[var(--primary)]/20 shadow-inner overflow-hidden">
                                        <Search size={20} className="text-[var(--primary)] ml-3 shrink-0" />
                                        <input
                                            ref={searchInputRef}
                                            type="text"
                                            value={searchQuery || ''}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="بحث..."
                                            className="flex-1 bg-transparent border-none outline-none text-base font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] h-full min-w-0"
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
                                        className="h-10 px-4 rounded-xl font-bold text-sm text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/5 transition-colors whitespace-nowrap"
                                    >
                                        إلغاء
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>


                        <div className={`flex justify-between items-center transition-opacity duration-200 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                            {/* Right Side: Logo & Text */}
                            <div className="flex items-center gap-3 group cursor-pointer select-none">
                                <div className="relative w-10 h-10 flex items-center justify-center">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-[var(--primary)]/20 to-[var(--secondary)]/20 blur-lg rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                                    <img src="/dananeer_logo_large.png" alt="Logo" className="w-9 h-9 object-contain relative z-10 drop-shadow-sm rounded-lg" />
                                </div>
                                <div className="flex flex-col justify-center">
                                    <motion.h1
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="text-2xl font-black tracking-tight leading-none text-[var(--text-main)]"
                                    >
                                        دنانير
                                    </motion.h1>
                                </div>
                            </div>

                            {/* Left Side: Actions */}
                            <div className="flex items-center gap-1.5">
                                {/* Search Button */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setIsSearchOpen(true)}
                                    className="w-9 h-9 rounded-full bg-[var(--bg-subtle)]/30 hover:bg-[var(--bg-subtle)] border border-transparent hover:border-[var(--primary)]/20 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] transition-all"
                                >
                                    <Search size={18} />
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05, rotate: 180 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={toggleTheme}
                                    className="w-9 h-9 rounded-full bg-[var(--bg-subtle)]/30 hover:bg-[var(--bg-subtle)] border border-transparent hover:border-[var(--primary)]/20 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] transition-all"
                                >
                                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                                </motion.button>

                                <div className="relative">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setShowNotifications(!showNotifications)}
                                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${showNotifications
                                            ? 'bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30'
                                            : 'bg-[var(--bg-subtle)]/30 hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--primary)]'
                                            }`}
                                    >
                                        <Bell size={18} />
                                        {notifications.length > 0 && (
                                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[var(--danger)] rounded-full border-2 border-[var(--bg-surface)]"></span>
                                        )}
                                    </motion.button>

                                    <AnimatePresence>
                                        {showNotifications && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95, clipPath: "circle(0% at 100% 0%)" }}
                                                animate={{ opacity: 1, y: 0, scale: 1, clipPath: "circle(150% at 100% 0%)" }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95, clipPath: "circle(0% at 100% 0%)" }}
                                                className="absolute top-12 left-0 w-80 bg-[var(--bg-surface)]/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-[var(--border-light)] z-[60] overflow-hidden origin-top-left"
                                            >
                                                <div className="flex justify-between items-center px-4 py-3 bg-[var(--bg-subtle)]/50 border-b border-[var(--border-light)]">
                                                    <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">التنبيهات ({notifications.length})</h3>
                                                    <button onClick={() => setShowNotifications(false)} className="text-[10px] font-bold text-[var(--primary)] hover:underline">إخفاء</button>
                                                </div>
                                                <div className="max-h-72 overflow-y-auto custom-scrollbar p-2">
                                                    {notifications.length === 0 ? (
                                                        <div className="flex flex-col items-center justify-center py-8 text-[var(--text-muted)] opacity-50">
                                                            <Bell size={32} strokeWidth={1.5} className="mb-2" />
                                                            <p className="text-xs font-medium">لا توجد تنبيهات جديدة</p>
                                                        </div>
                                                    ) : (
                                                        notifications.map(debt => (
                                                            <div key={debt.id} className="p-3 hover:bg-[var(--bg-subtle)] rounded-xl transition-colors cursor-pointer text-right group mb-1 border border-transparent hover:border-[var(--border-light)]">
                                                                <div className="flex justify-between items-center mb-1">
                                                                    <span className="font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--primary)] transition-colors">{debt.person}</span>
                                                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${new Date(debt.dueDate) < new Date().setHours(0, 0, 0, 0)
                                                                        ? 'bg-rose-500/10 text-rose-500'
                                                                        : 'bg-amber-500/10 text-amber-500'
                                                                        }`}>
                                                                        {new Date(debt.dueDate) < new Date().setHours(0, 0, 0, 0) ? 'متأخر' : 'اليوم'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-xs text-[var(--text-muted)] line-clamp-1 flex-1 ml-2">{debt.note || '...'}</span>
                                                                    <span className="font-black text-xs text-[var(--text-main)] whitespace-nowrap">{debt.amount}</span>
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
                </div>
            </div>
        </header >
    );
}
