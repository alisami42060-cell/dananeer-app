import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const WheelColumn = ({ items, selectedValue, onSelect, label }) => {
    const scrollerRef = useRef(null);
    const timerRef = useRef(null);
    const itemHeight = 40; // Height of each item in pixels
    const isScrollingRef = useRef(false);

    // Scroll to selected item on mount or change
    useEffect(() => {
        if (scrollerRef.current) {
            const index = items.findIndex(item => item.value === selectedValue);
            if (index !== -1) {
                const targetScroll = index * itemHeight;
                // Only programmatically scroll if we are not currently scrolling manually
                // or if the difference is significant (e.g. initial load or external change)
                if (!isScrollingRef.current && Math.abs(scrollerRef.current.scrollTop - targetScroll) > 1) {
                    scrollerRef.current.scrollTop = targetScroll;
                }
            }
        }
    }, [selectedValue, items]);

    const handleScroll = () => {
        isScrollingRef.current = true;

        // Clear existing timer
        if (timerRef.current) clearTimeout(timerRef.current);

        // Set debounce timer to detect "Scroll Stop"
        timerRef.current = setTimeout(() => {
            isScrollingRef.current = false;

            if (scrollerRef.current) {
                const scrollTop = scrollerRef.current.scrollTop;
                const index = Math.round(scrollTop / itemHeight);
                if (items[index]) {
                    onSelect(items[index].value);
                }
            }
        }, 150); // 150ms wait time implies scrolling has stopped/snapped
    };

    return (
        <div className="flex-1 relative h-[200px] overflow-hidden group">
            <div className="absolute inset-x-0 top-[80px] h-[40px] bg-[var(--primary)]/10 border-y border-[var(--primary)]/30 pointer-events-none z-10" />

            <ul
                ref={scrollerRef}
                className="h-full overflow-y-auto no-scrollbar snap-y snap-mandatory py-[80px]"
                onScroll={handleScroll}
            >
                {items.map((item) => (
                    <li
                        key={item.value}
                        className={`h-[40px] flex items-center justify-center snap-center transition-all duration-200 ${item.value === selectedValue ? 'text-[var(--primary)] font-black scale-110' : 'text-[var(--text-muted)] scale-95 opacity-50'}`}
                        onClick={() => {
                            // Allow click to select
                            onSelect(item.value)
                        }}
                    >
                        {item.label}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default function WheelDatePicker({ isOpen, onClose, value, onChange, title = "اختر التاريخ" }) {
    if (!isOpen) return null;

    const date = value ? new Date(value) : new Date();

    // State to manage selection inside modal before confirming
    const [selectedYear, setSelectedYear] = useState(date.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(date.getMonth());
    const [selectedDay, setSelectedDay] = useState(date.getDate());

    // Generate Arrays
    const years = Array.from({ length: 11 }, (_, i) => {
        const y = new Date().getFullYear() - 5 + i; // 5 years back, 5 forward
        return { value: y, label: y };
    });

    const months = [
        "كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران",
        "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"
    ].map((m, i) => ({ value: i, label: m }));

    const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
    const days = Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }, (_, i) => ({
        value: i + 1,
        label: i + 1
    }));

    // Auto-correct day if month changes and day is out of range
    useEffect(() => {
        const maxDays = getDaysInMonth(selectedYear, selectedMonth);
        if (selectedDay > maxDays) setSelectedDay(maxDays);
    }, [selectedYear, selectedMonth]);


    const handleConfirm = () => {
        // Construct ISO String: YYYY-MM-DD
        const d = new Date(selectedYear, selectedMonth, selectedDay);
        // Adjust for timezone offset so it doesn't shift when taking substring
        // Or simpler: Manually format
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        onChange(`${y}-${m}-${day}`);
        onClose();
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-end justify-center pointer-events-none">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
                    onClick={onClose}
                />

                {/* Picker Sheet */}
                <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="w-full bg-[var(--bg-surface)] rounded-t-[2rem] p-6 pointer-events-auto relative z-10 border-t border-[var(--border-light)] shadow-2xl"
                >
                    <div className="flex justify-between items-center mb-6">
                        <button onClick={onClose} className="text-[var(--text-muted)] text-sm font-bold">إلغاء</button>
                        <h3 className="text-lg font-black text-[var(--text-main)]">{title}</h3>
                        <button onClick={handleConfirm} className="text-[var(--primary)] text-sm font-bold">تم</button>
                    </div>

                    <div className="flex justify-center items-center gap-2 dir-ltr" style={{ direction: 'ltr' }}>
                        {/* Day */}
                        <WheelColumn
                            label="Day"
                            items={days}
                            selectedValue={selectedDay}
                            onSelect={setSelectedDay}
                        />
                        {/* Month */}
                        <WheelColumn
                            label="Month"
                            items={months}
                            selectedValue={selectedMonth}
                            onSelect={setSelectedMonth}
                        />
                        {/* Year */}
                        <WheelColumn
                            label="Year"
                            items={years}
                            selectedValue={selectedYear}
                            onSelect={setSelectedYear}
                        />
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
