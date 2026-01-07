
import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Share as ShareIcon, CheckCircle2, ArrowUpRight, ArrowDownLeft, Trash2, Printer, Phone, Edit, Save, FileText, Image as ImageIcon } from 'lucide-react';
import { generateAccountStatement } from '../../utils/pdfGenerator';
import ReceiptCard from '../../components/Printing/ReceiptCard';
import html2canvas from 'html2canvas';
// Capacitor
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export default function CustomerDetailView({ customerName, debts, customerPhone, onUpdatePhone, onBack, onDeleteDebt, onPrint, officeName, onAddTransaction }) {
    // Filter debts for this customer
    const customerDebts = debts.filter(d => d.person === customerName);

    // Calculate stats
    const calculateStats = (currency) => {
        let owe = 0;
        let owed = 0;

        customerDebts.forEach(d => {
            // Check currency match
            if ((d.currency === currency) || (!d.currency && currency === 'IQD')) {
                const amount = Number(d.amount);
                const isPaid = d.status === 'paid';

                if (d.type === 'owe') {
                    // Defines "My Liability"
                    // If unpaid: I owe this much (+).
                    // If paid: I paid this back (-).
                    if (!isPaid) owe += amount;
                    else owe -= amount;
                } else {
                    // type === 'owed' -> "My Asset"
                    // If unpaid: They owe me (+).
                    // If paid: They paid me (-).
                    if (!isPaid) owed += amount;
                    else owed -= amount;
                }
            }
        });

        return { owe, owed };
    };

    const iqdStats = calculateStats('IQD');
    const usdStats = calculateStats('USD');

    const netBalanceIQD = iqdStats.owed - iqdStats.owe;
    const netBalanceUSD = usdStats.owed - usdStats.owe;

    const generateWhatsAppStatement = () => {
        const unpaidItems = customerDebts.filter(d => d.status === 'unpaid');
        const header = `* كشف حساب: ${customerName}*\n📅 ${new Date().toLocaleDateString('ar-EG')} \n------------------\n`;

        const itemsList = unpaidItems.map(d => {
            const symbol = d.type === 'owe' ? '🔴' : '🟢';
            const curr = d.currency === 'USD' ? '$' : 'د.ع';
            return `${symbol} ${Number(d.amount).toLocaleString()} ${curr} - ${d.category} (${d.date})`;
        }).join('\n');

        let footer = `\n------------------\n`;
        if (netBalanceIQD !== 0) footer += `* الصافي (دينار): ${netBalanceIQD.toLocaleString()} د.ع *\n`;
        if (netBalanceUSD !== 0) footer += `* الصافي (دولار): ${netBalanceUSD.toLocaleString()} $ *\n`;

        footer += `\nتم إرساله عبر تطبيق دنانير (Dananeer)`;

        const fullMessage = encodeURIComponent(header + itemsList + footer);

        const url = customerPhone
            ? `https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}?text=${fullMessage}`
            : `https://wa.me/?text=${fullMessage}`;

        window.open(url, '_blank');
    };

    const [isEditingPhone, setIsEditingPhone] = useState(false);
    const [tempPhone, setTempPhone] = useState(customerPhone);
    const [isGenerating, setIsGenerating] = useState(false);

    // Receipt States
    const [receiptData, setReceiptData] = useState(null);
    const [loadingAction, setLoadingAction] = useState(null); // { id: string, type: 'receipt'|'pdf'|'delete' }
    const receiptRef = useRef(null);

    const handleSavePhone = () => {
        onUpdatePhone(tempPhone);
        setIsEditingPhone(false);
    };

    const handleGeneratePDF = async () => {
        setIsGenerating(true);
        await generateAccountStatement(customerName, customerPhone, customerDebts, officeName);
        setIsGenerating(false);
    };

    // Generic receipt generator
    const handleGenerateReceipt = async (debt) => {
        setLoadingAction({ id: debt.id, type: 'receipt' });
        setReceiptData(debt);
        // Wait longer for render and fonts
        setTimeout(async () => {
            if (receiptRef.current) {
                try {
                    const canvas = await html2canvas(receiptRef.current, {
                        backgroundColor: '#ffffff',
                        scale: 2.5, // Higher scale for clarity
                        useCORS: true,
                        logging: false,
                        allowTaint: true,
                        scrollY: -window.scrollY,
                        onclone: (doc) => {
                            // Force font to be visible in clone
                            const element = doc.querySelector('div[style*="direction: rtl"]');
                            if (element) {
                                element.style.fontFamily = 'Arial, sans-serif';
                            }
                        }
                    });

                    // Convert to Blob for sharing
                    const imageBase64 = canvas.toDataURL("image/png").split(',')[1];
                    const fileName = `Dananeer_Receipt_${customerName}_${debt.amount}_${Math.floor(Math.random() * 10000)}.png`;

                    try {
                        await Filesystem.writeFile({
                            path: fileName,
                            data: imageBase64,
                            directory: Directory.Cache
                        });

                        const uriResult = await Filesystem.getUri({
                            directory: Directory.Cache,
                            path: fileName
                        });

                        await Share.share({
                            title: 'وصل دين - تطبيق دنانير',
                            text: `وصل مبلغ ${debt.amount} دينار - ${customerName}`,
                            url: uriResult.uri,
                        });
                        setReceiptData(null); // Cleanup
                    } catch (err) {
                        console.error("Share failed", err);
                        // Fallback to Web Share or Download if needed, but usually we just alert
                        alert("فشل المشاركة: " + err.message);
                        setReceiptData(null);
                    }
                } catch (err) {
                    console.error("Receipt Gen Error", err);
                    alert(`فشل إنشاء الوصل: ${err.message}`);
                    setReceiptData(null);
                } finally {
                    setLoadingAction(null);
                }
            }
        }, 500);
    };

    const handlePrintAction = async (debt) => {
        setLoadingAction({ id: debt.id, type: 'pdf' });
        try {
            await onPrint(debt);
            // Simulate short delay if onPrint is too fast
            await new Promise(r => setTimeout(r, 500));
        } finally {
            setLoadingAction(null);
        }
    };

    const handleDeleteAction = async (id) => {
        setLoadingAction({ id, type: 'delete' });
        // Delete is usually fast, but let's show spinner for a moment to prevent double click
        await new Promise(r => setTimeout(r, 500));
        onDeleteDebt(id);
        setLoadingAction(null);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
        >
            {/* Hidden Receipt Component - using opacity 0 instead of off-screen to prevent rendering issues */}
            <div style={{ position: 'fixed', top: 0, left: 0, opacity: 0, zIndex: -100, pointerEvents: 'none' }}>
                {receiptData && (
                    <ReceiptCard
                        ref={receiptRef}
                        transaction={receiptData}
                        customerName={customerName}
                        customerPhone={customerPhone}
                        officeName={officeName}
                    />
                )}
            </div>

            {/* Header / Nav */}
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    >
                        <ArrowRight size={20} />
                    </button>
                    <div>
                        <h2 className="text-xl font-black text-[var(--text-main)]">{customerName}</h2>

                        {/* Phone Number Section */}
                        <div className="flex items-center gap-2 mt-1">
                            {isEditingPhone ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="tel"
                                        value={tempPhone}
                                        onChange={(e) => setTempPhone(e.target.value)}
                                        placeholder="رقم الهاتف (مع الكود)"
                                        className="bg-[var(--bg-surface)] border border-[var(--primary)] rounded-lg px-2 py-0.5 text-xs w-32 outline-none"
                                        autoFocus
                                    />
                                    <button onClick={handleSavePhone} className="text-[var(--success)]"><Save size={14} /></button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingPhone(true)}>
                                    <Phone size={12} className="text-[var(--text-muted)]" />
                                    <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors">
                                        {customerPhone || 'إضافة رقم هاتف'}
                                    </span>
                                    <Edit size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--text-muted)]" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Stats Cards (Dual Currency) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-2">
                {/* IQD Card */}
                <div className={`lux-card p-6 text-center relative overflow-hidden ${netBalanceIQD > 0 ? 'bg-gradient-to-br from-[var(--bg-surface)] to-[var(--success)]/5 border-[var(--success)]/20' : netBalanceIQD < 0 ? 'bg-gradient-to-br from-[var(--bg-surface)] to-[var(--danger)]/5 border-[var(--danger)]/20' : 'bg-[var(--bg-surface)]'}`}>
                    <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">رصيد الدينار العراقي</p>
                    <h3 className={`text-3xl font-black mb-1 ${netBalanceIQD > 0 ? 'text-[var(--success)]' : netBalanceIQD < 0 ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'}`}>
                        {Math.abs(netBalanceIQD).toLocaleString()} <span className="text-sm font-normal opacity-60">د.ع</span>
                    </h3>
                    <div className="text-[10px] opacity-60 font-bold">
                        {netBalanceIQD > 0 ? 'مطلوب من العميل' : netBalanceIQD < 0 ? 'مطلوب منك' : '-'}
                    </div>
                </div>

                {/* USD Card */}
                <div className={`lux-card p-6 text-center relative overflow-hidden ${netBalanceUSD > 0 ? 'bg-gradient-to-br from-[var(--bg-surface)] to-emerald-500/5 border-emerald-500/20' : netBalanceUSD < 0 ? 'bg-gradient-to-br from-[var(--bg-surface)] to-rose-500/5 border-rose-500/20' : 'bg-[var(--bg-surface)]'}`}>
                    <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">رصيد الدولار</p>
                    <h3 className={`text-3xl font-black mb-1 ${netBalanceUSD > 0 ? 'text-emerald-500' : netBalanceUSD < 0 ? 'text-rose-500' : 'text-[var(--text-muted)]'}`}>
                        {Math.abs(netBalanceUSD).toLocaleString()} <span className="text-sm font-normal opacity-60">$</span>
                    </h3>
                    <div className="text-[10px] opacity-60 font-bold">
                        {netBalanceUSD > 0 ? 'مطلوب من العميل' : netBalanceUSD < 0 ? 'مطلوب منك' : '-'}
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 px-2">
                <button
                    onClick={generateWhatsAppStatement}
                    className="flex-1 py-3 bg-[#25D366] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-[1.02] transition-all"
                >
                    <ShareIcon size={18} />
                    <span className="text-xs sm:text-sm">واتساب</span>
                </button>
                <button
                    onClick={handleGeneratePDF}
                    disabled={isGenerating}
                    className="flex-1 py-3 bg-[var(--primary)] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-[var(--primary)]/20 hover:shadow-[var(--primary)]/40 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-wait"
                >
                    {isGenerating ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <FileText size={18} />
                    )}
                    <span className="text-xs sm:text-sm">{isGenerating ? 'جاري التحضير...' : 'تصدير تقرير للعميل PDF'}</span>
                </button>
            </div>

            {/* Quick Operations */}
            <div className="grid grid-cols-2 gap-4 px-2">
                <button
                    onClick={() => onAddTransaction('add', 'IQD')}
                    className="p-4 rounded-2xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] flex flex-col items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] transition-colors group"
                >
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ArrowDownLeft size={20} />
                    </div>
                    <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">إضافة دينار (د.ع)</span>
                </button>

                <button
                    onClick={() => onAddTransaction('add', 'USD')}
                    className="p-4 rounded-2xl bg-[var(--bg-subtle)]/50 border border-[var(--border-light)] flex flex-col items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] transition-colors group"
                >
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ArrowDownLeft size={20} />
                    </div>
                    <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">إضافة دولار ($)</span>
                </button>
            </div>

            {/* History List */}
            <div>
                <h3 className="text-lg font-bold mb-4 px-2">سجل العمليات</h3>
                <div className="space-y-3">
                    {customerDebts.length === 0 ? (
                        <p className="text-center text-[var(--text-muted)] py-8">لا توجد عمليات</p>
                    ) : (
                        customerDebts.map((debt, idx) => (
                            <motion.div
                                key={debt.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="lux-card p-4 group"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex gap-3 items-center">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${debt.status === 'paid' ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--primary)]/5 text-[var(--primary)]'}`}>
                                            {debt.status === 'paid' ? <CheckCircle2 size={20} /> : (
                                                debt.type === 'owe' ? <ArrowUpRight size={20} className="text-[var(--danger)]" /> : <ArrowDownLeft size={20} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-[var(--text-main)]">{debt.category || 'عام'}</span>
                                                <span className="text-[10px] text-[var(--text-muted)]">{debt.date}</span>
                                            </div>
                                            {debt.note && <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-[200px] truncate">{debt.note}</p>}
                                        </div>
                                    </div>
                                    <div className={`font-black ${debt.type === 'owe' ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                                        {Number(debt.amount).toLocaleString()}
                                    </div>
                                </div>

                                {/* Mini Actions */}
                                <div className="border-t border-[var(--border-light)] mt-2 pt-2 flex justify-end gap-3">
                                    <button
                                        onClick={() => handleGenerateReceipt(debt)}
                                        disabled={loadingAction?.id === debt.id}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[#00e676] transition-colors disabled:opacity-50"
                                        title="حفظ وصل"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'receipt' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <ImageIcon size={14} />
                                        )}
                                        <span className="text-xs font-bold">وصل</span>
                                    </button>
                                    <button
                                        onClick={() => handlePrintAction(debt)}
                                        disabled={loadingAction?.id === debt.id}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors disabled:opacity-50"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'pdf' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <FileText size={14} />
                                        )}
                                        <span className="text-xs font-bold">PDF</span>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteAction(debt.id)}
                                        disabled={loadingAction?.id === debt.id}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors disabled:opacity-50"
                                    >
                                        {loadingAction?.id === debt.id && loadingAction?.type === 'delete' ? (
                                            <div className="w-3 h-3 border-2 border-[var(--danger)] border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Trash2 size={14} />
                                        )}
                                        <span className="text-xs font-bold">حذف</span>
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </motion.div>
    );
}
