import React from 'react';
import { X, User, DollarSign, Calendar, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import WheelDatePicker from '../UI/WheelDatePicker';

export default function AddDebtModal({ isOpen, onClose, modalType, newDebt, setNewDebt, onSubmit, existingCustomers = [], categories = [] }) {
    const [suggestions, setSuggestions] = React.useState([]);
    const [showSuggestions, setShowSuggestions] = React.useState(false);
    const [showDatePicker, setShowDatePicker] = React.useState(false);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto no-scrollbar">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm will-change-[opacity]"
                />
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300, mass: 0.5 }}
                    className="w-full max-w-md relative z-10 bg-[var(--bg-surface)] rounded-[2rem] p-8 shadow-2xl border border-[var(--border-light)] max-h-[90vh] overflow-y-auto custom-scrollbar my-auto will-change-transform"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-black text-[var(--text-main)]">
                                {modalType === 'add' ? 'إضافة معاملة' : 'تسجيل دفعة'}
                            </h2>

                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-[var(--bg-subtle)] rounded-full transition-colors text-[var(--text-muted)]">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Payment Direction Selector */}
                        {modalType === 'pay' && (
                            <div className="flex bg-[var(--bg-subtle)] p-1.5 rounded-2xl mb-4">
                                <button
                                    onClick={() => setNewDebt({ ...newDebt, type: 'owed' })}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${newDebt.type === 'owed' ? 'bg-[var(--success)] text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
                                >
                                    استلام (قبض)
                                </button>
                                <button
                                    onClick={() => setNewDebt({ ...newDebt, type: 'owe' })}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${newDebt.type === 'owe' ? 'bg-[var(--danger)] text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
                                >
                                    دفع (صرف)
                                </button>
                            </div>
                        )}

                        {/* Debt Type Selector (Add Mode) */}
                        {modalType === 'add' && (
                            <div className="flex bg-[var(--bg-subtle)] p-1.5 rounded-2xl">
                                <button
                                    onClick={() => setNewDebt({ ...newDebt, type: 'owe' })}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${newDebt.type === 'owe' ? 'bg-[var(--danger)] text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
                                >
                                    عليّ (أدين)
                                </button>
                                <button
                                    onClick={() => setNewDebt({ ...newDebt, type: 'owed' })}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${newDebt.type === 'owed' ? 'bg-[var(--success)] text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`}
                                >
                                    لي (أطلب)
                                </button>
                            </div>
                        )}

                        {/* Inputs */}
                        <div className="space-y-4">
                            <div className="relative group">
                                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="اسم الشخص / العميل"
                                    className="lux-input pr-12 font-bold"
                                    value={newDebt.person}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setNewDebt({ ...newDebt, person: val });
                                        if (val.trim()) {
                                            const matches = existingCustomers.filter(c => c.toLowerCase().includes(val.toLowerCase()) && c !== val);
                                            setSuggestions(matches);
                                            setShowSuggestions(true);
                                        } else {
                                            setShowSuggestions(false);
                                        }
                                    }}
                                    onFocus={() => {
                                        if (newDebt.person.trim()) {
                                            setSuggestions(existingCustomers.filter(c => c.toLowerCase().includes(newDebt.person.toLowerCase()) && c !== newDebt.person));
                                            setShowSuggestions(true);
                                        }
                                    }}
                                    // Delay hiding to allow click
                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                />
                                {/* Suggestions Dropdown */}
                                <AnimatePresence>
                                    {showSuggestions && suggestions.length > 0 && (
                                        <motion.ul
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute w-full mt-2 bg-[var(--bg-surface)] border border-[var(--border-light)] rounded-xl shadow-xl z-50 overflow-hidden"
                                        >
                                            <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] px-4 py-2 bg-[var(--bg-subtle)]">مقترحات من سجلاتك</div>
                                            {suggestions.map(name => (
                                                <li
                                                    key={name}
                                                    onClick={() => {
                                                        setNewDebt({ ...newDebt, person: name });
                                                        setShowSuggestions(false);
                                                    }}
                                                    className="px-4 py-3 hover:bg-[var(--primary)]/10 cursor-pointer text-sm font-bold text-[var(--text-main)] transition-colors flex items-center justify-between"
                                                >
                                                    {name}
                                                    <span className="text-[10px] bg-[var(--bg-subtle)] px-2 py-0.5 rounded text-[var(--text-muted)]">عميل سابق</span>
                                                </li>
                                            ))}
                                        </motion.ul>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="relative group flex gap-2">
                                <div className="relative flex-1">
                                    <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors" size={20} />
                                    <input
                                        type="number"
                                        placeholder="المبلغ"
                                        className="lux-input pr-12 font-black text-xl tracking-wide text-[var(--primary)]"
                                        value={newDebt.amount}
                                        onChange={(e) => setNewDebt({ ...newDebt, amount: e.target.value })}
                                    />
                                </div>
                                <div className="flex bg-[var(--bg-subtle)] p-1 rounded-xl shrink-0 h-[50px]">
                                    <button
                                        onClick={() => setNewDebt({ ...newDebt, currency: 'IQD' })}
                                        className={`px-3 rounded-lg text-xs font-bold transition-all ${newDebt.currency === 'IQD' ? 'bg-white text-black shadow-sm' : 'text-[var(--text-muted)]'}`}
                                    >
                                        د.ع
                                    </button>
                                    <button
                                        onClick={() => setNewDebt({ ...newDebt, currency: 'USD' })}
                                        className={`px-3 rounded-lg text-xs font-bold transition-all ${newDebt.currency === 'USD' ? 'bg-white text-green-600 shadow-sm' : 'text-[var(--text-muted)]'}`}
                                    >
                                        $
                                    </button>
                                </div>
                            </div>

                            {/* Date Input */}
                            <div>
                                <label className="text-xs font-bold text-[var(--text-muted)] mb-1.5 block pr-1">
                                    {modalType === 'pay' ? 'تاريخ الاستلام' : 'تاريخ الاستحقاق (اختياري)'}
                                </label>
                                <div className="relative group">
                                    <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors" size={20} />
                                    <div
                                        onClick={() => setShowDatePicker(true)}
                                        className="lux-input pr-12 font-bold text-[var(--text-main)] w-full flex items-center h-[50px] cursor-pointer"
                                    >
                                        {newDebt.dueDate ? newDebt.dueDate : <span className="text-gray-400 font-normal">اضغط لتحديد التاريخ</span>}
                                    </div>
                                </div>
                            </div>

                            {/* Note Input */}
                            <div className="relative group">
                                <FileText className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors" size={20} />
                                <textarea
                                    placeholder="ملاحظات (اختياري)"
                                    className="lux-input pr-12 py-3 font-medium min-h-[80px] text-sm resize-none"
                                    value={newDebt.note || ''}
                                    onChange={(e) => setNewDebt({ ...newDebt, note: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Categories */}
                        {modalType === 'add' && (
                            <div>
                                <label className="text-xs font-bold text-[var(--text-muted)] mb-3 block">التصنيف</label>
                                <div className="flex gap-3 flex-wrap pb-2">
                                    {categories.map(cat => (
                                        <button
                                            key={cat.name}
                                            onClick={() => {
                                                setNewDebt({ ...newDebt, category: cat.name });
                                                // We can use a ref or check if category exists in list to toggle custom input, 
                                                // but since we are inside the component, let's just assume if it's not one of the pre-defined ones OR we can add a specific state.
                                                // However, since 'categories' is passed as prop, we don't have easy access to set a "isCustom" state unless we add it.
                                                // Let's use a simple approach: If the user types in the custom input, we assume it's custom.
                                                // But to show the input, we need a trigger.
                                                // Let's add the button.
                                            }}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all flex items-center gap-2 ${newDebt.category === cat.name ? 'bg-[var(--primary)] text-white border-transparent shadow-lg shadow-[var(--primary)]/30' : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:border-[var(--border-light)]'}`}
                                        >
                                            <span style={{ color: newDebt.category === cat.name ? 'white' : cat.color }}>{cat.icon}</span>
                                            {cat.name}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setNewDebt({ ...newDebt, category: 'مخصص' })}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all flex items-center gap-2 ${newDebt.category === 'مخصص' || !categories.find(c => c.name === newDebt.category) && newDebt.category ? 'bg-[var(--primary)] text-white border-transparent shadow-lg shadow-[var(--primary)]/30' : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:border-[var(--border-light)]'}`}
                                    >
                                        <span>✨</span>
                                        مخصص
                                    </button>
                                </div>

                                {/* Custom Category Input */}
                                {(newDebt.category === 'مخصص' || (!categories.find(c => c.name === newDebt.category) && newDebt.category)) && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="mt-3"
                                    >
                                        <input
                                            type="text"
                                            placeholder="اكتب اسم التصنيف..."
                                            className="lux-input w-full font-bold text-sm"
                                            value={newDebt.category === 'مخصص' ? '' : newDebt.category}
                                            onChange={(e) => setNewDebt({ ...newDebt, category: e.target.value })}
                                            autoFocus
                                        />
                                    </motion.div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={onSubmit}
                            className="lux-button w-full py-4 text-lg mt-4"
                        >
                            {modalType === 'add' ? 'حفظ المعاملة' : 'تأكيد الاستلام'}
                        </button>
                        <div className="h-4 sm:hidden"></div> {/* Spacer for mobile safe area */}
                    </div>
                </motion.div>
            </div>

            <WheelDatePicker
                isOpen={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                value={newDebt.dueDate}
                onChange={(date) => setNewDebt({ ...newDebt, dueDate: date })}
                title={modalType === 'pay' ? "تاريخ الاستلام" : "تاريخ الاستحقاق"}
            />
        </AnimatePresence>
    );
}
