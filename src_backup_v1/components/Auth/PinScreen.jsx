import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Delete } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PinScreen({ onUnlock, onSetPin, isSetting = false, onCancelSet }) {
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [step, setStep] = useState(isSetting ? 'create' : 'enter'); // create, confirm, enter
    const [error, setError] = useState('');

    const handleNumberClick = (num) => {
        if (pin.length < 4) {
            setPin(prev => prev + num);
            setError('');
        }
    };

    const handleDelete = () => {
        setPin(prev => prev.slice(0, -1));
    };

    useEffect(() => {
        if (pin.length === 4) {
            handleComplete(pin);
        }
    }, [pin]);

    const handleComplete = (inputPin) => {
        if (step === 'enter') {
            onUnlock(inputPin);
            setPin('');
        } else if (step === 'create') {
            setConfirmPin(inputPin);
            setPin('');
            setStep('confirm');
            setError('');
        } else if (step === 'confirm') {
            if (inputPin === confirmPin) {
                onSetPin(inputPin);
                setPin('');
            } else {
                setError('الرمز غير متطابق ❌');
                setPin('');
                setStep('create'); // Restart
            }
        }
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[var(--bg-main)] flex flex-col items-center justify-center p-6 text-center">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-8"
            >
                <div className="w-20 h-20 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-2xl mb-4 mx-auto">
                    {step === 'enter' ? <Lock size={32} /> : <Unlock size={32} />}
                </div>
                <h2 className="text-2xl font-bold mb-2">
                    {step === 'enter' && 'أدخل رمز المرور'}
                    {step === 'create' && 'إنشاء رمز جديد'}
                    {step === 'confirm' && 'تأكيد الرمز الجديد'}
                </h2>
                <p className="text-[var(--text-muted)] text-sm">
                    {error || 'أدخل الرمز المكون من 4 أرقام'}
                </p>
            </motion.div>

            {/* Dots */}
            <div className="flex gap-4 mb-12">
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className={`w-4 h-4 rounded-full transition-all duration-300 ${i < pin.length ? 'bg-[var(--primary)] scale-110' : 'bg-[var(--bg-subtle)] border border-[var(--border-light)]'
                            }`}
                    />
                ))}
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-6 w-full max-w-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button
                        key={num}
                        onClick={() => handleNumberClick(num)}
                        className="w-16 h-16 rounded-full bg-[var(--bg-surface)] text-xl font-bold shadow-sm border border-[var(--border-light)] flex items-center justify-center active:bg-[var(--primary)] active:text-white transition-colors"
                    >
                        {num}
                    </button>
                ))}

                <div className="flex items-center justify-center">
                    {isSetting && (
                        <button onClick={onCancelSet} className="text-sm text-[var(--text-muted)]">إلغاء</button>
                    )}
                </div>

                <button
                    onClick={() => handleNumberClick(0)}
                    className="w-16 h-16 rounded-full bg-[var(--bg-surface)] text-xl font-bold shadow-sm border border-[var(--border-light)] flex items-center justify-center active:bg-[var(--primary)] active:text-white transition-colors"
                >
                    0
                </button>

                <button
                    onClick={handleDelete}
                    className="w-16 h-16 flex items-center justify-center text-[var(--danger)] active:bg-[var(--danger)] active:text-white rounded-full transition-colors"
                >
                    <Delete size={24} />
                </button>
            </div>

            <p className="fixed bottom-8 text-[10px] text-[var(--text-muted)] opacity-50">
                🔒 Secured by Dananeer
            </p>
        </div>
    );
}
