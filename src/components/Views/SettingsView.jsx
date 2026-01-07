import React from 'react';
import { motion } from 'framer-motion';
import { Download, Upload, ChevronLeft, Store, Cloud, UploadCloud, DownloadCloud, Lock, FileText, Share2 } from 'lucide-react';

// Update 77: Added onShowManagementReport
export default function SettingsView({ officeName, setOfficeName, onExport, onImport, onConnectGoogle, isGoogleConnected, onGoogleBackup, onGoogleRestore, loading, onSetupPin, onDisablePin, hasPin, onShareApp }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
        >
            <h2 className="text-2xl font-black text-[var(--text-main)] px-2">الإعدادات</h2>

            <div className="space-y-6">
                {/* Office Settings */}
                <div className="lux-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-[var(--primary)]/10 text-[var(--primary)] rounded-xl">
                            <Store size={20} />
                        </div>
                        <h3 className="font-bold text-lg text-[var(--text-main)]">بيانات المكتب</h3>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[var(--text-muted)] pr-1">اسم المتجر / المكتب</label>
                        <input
                            type="text"
                            className="lux-input"
                            value={officeName}
                            onChange={(e) => setOfficeName(e.target.value)}
                            placeholder="مثال: أسواق النور"
                        />
                    </div>
                </div>

                {/* Security Settings */}
                <div className="lux-card p-6 border border-[var(--primary)]/20">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-[var(--primary)]/10 text-[var(--primary)] rounded-xl">
                            <Lock size={20} />
                        </div>
                        <h3 className="font-bold text-lg text-[var(--text-main)]">الأمان والخصوصية</h3>
                    </div>

                    <button
                        onClick={hasPin ? onDisablePin : onSetupPin}
                        className="w-full flex items-center justify-between p-4 bg-[var(--bg-subtle)] rounded-2xl border border-transparent hover:border-[var(--primary)]/30 hover:bg-[var(--bg-surface)] transition-all group"
                    >
                        <div className="text-right">
                            <div className="font-bold text-sm text-[var(--text-main)]">
                                {hasPin ? 'تعطيل رمز المرور' : 'تعيين رمز مرور'}
                            </div>
                            <div className="text-[10px] text-[var(--text-muted)]">
                                {hasPin ? 'اضغط للتعطيل' : 'حماية التطبيق برمز سري'}
                            </div>
                        </div>
                        <div className={`w-10 h-6 rounded-full relative transition-colors ${hasPin ? 'bg-[var(--success)]' : 'bg-gray-300'}`}>
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${hasPin ? 'left-1' : 'right-1'}`} />
                        </div>
                    </button>
                </div>

                {/* Data Management */}
                <div className="lux-card p-6">
                    <h3 className="font-bold text-lg text-[var(--text-main)] mb-6">إدارة البيانات</h3>
                    <div className="space-y-3">
                        <button
                            onClick={onExport}
                            className="w-full flex items-center justify-between p-4 bg-[var(--bg-subtle)] rounded-2xl border border-transparent hover:border-[var(--primary)]/30 hover:bg-[var(--bg-surface)] transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[var(--bg-main)] flex items-center justify-center text-[var(--info)] group-hover:scale-110 transition-transform">
                                    <Download size={18} />
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-sm text-[var(--text-main)]">تصدير نسخة احتياطية</div>
                                    <div className="text-[10px] text-[var(--text-muted)]">حفظ جميع البيانات في ملف</div>
                                </div>
                            </div>
                            <ChevronLeft size={18} className="text-[var(--text-muted)]" />
                        </button>

                        <label className="w-full flex items-center justify-between p-4 bg-[var(--bg-subtle)] rounded-2xl border border-transparent hover:border-[var(--success)]/30 hover:bg-[var(--bg-surface)] transition-all group cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[var(--bg-main)] flex items-center justify-center text-[var(--success)] group-hover:scale-110 transition-transform">
                                    <Upload size={18} />
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-sm text-[var(--text-main)]">استيراد بيانات</div>
                                    <div className="text-[10px] text-[var(--text-muted)]">استرجاع نسخة محفوظة مسبقاً</div>
                                </div>
                            </div>
                            <ChevronLeft size={18} className="text-[var(--text-muted)]" />
                            <input type="file" onChange={onImport} className="hidden" accept=".json" />
                        </label>
                    </div>
                </div>


            </div>

            {/* Google Drive Backup */}
            <div className="lux-card p-6 border border-[var(--info)]/20 shadow-lg shadow-[var(--info)]/5">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                        <Cloud size={20} />
                    </div>
                    <h3 className="font-bold text-lg text-[var(--text-main)]">النسخ الاحتياطي السحابي (Google Drive)</h3>
                </div>

                {!isGoogleConnected ? (
                    <button
                        onClick={onConnectGoogle}
                        className="w-full py-3 bg-white hover:bg-gray-50 text-gray-700 font-bold rounded-xl flex items-center justify-center gap-2 border border-gray-200 transition-all shadow-sm"
                    >
                        <img src="https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png" alt="Google" className="w-5 h-5" />
                        <span>ربط حساب Google</span>
                    </button>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between bg-[var(--bg-subtle)] p-3 rounded-xl border border-[var(--success)]/20">
                            <span className="text-xs font-bold text-[var(--success)] flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse"></span>
                                متصل بحساب Google
                            </span>
                            <button onClick={onConnectGoogle} className="text-[10px] text-[var(--danger)] font-bold hover:underline">
                                تسجيل خروج
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={onGoogleBackup}
                                disabled={loading}
                                className="p-4 bg-[var(--primary)] text-white rounded-xl flex flex-col items-center gap-2 hover:bg-[var(--primary)]/90 transition-all disabled:opacity-50"
                            >
                                <UploadCloud size={24} />
                                <span className="font-bold text-xs">رفع نسخة الآن</span>
                            </button>

                            <button
                                onClick={onGoogleRestore}
                                disabled={loading}
                                className="p-4 bg-[var(--bg-subtle)] text-[var(--text-main)] rounded-xl flex flex-col items-center gap-2 hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--primary)]/30 transition-all disabled:opacity-50"
                            >
                                <DownloadCloud size={24} />
                                <span className="font-bold text-xs">استعادة نسخة</span>
                            </button>
                        </div>

                        {loading && <p className="text-center text-xs text-[var(--text-muted)] animate-pulse">جاري العمل...</p>}
                    </div>
                )}
            </div>
            {/* Developer Info */}
            <div className="lux-card p-6 bg-gradient-to-br from-[var(--bg-surface)] to-[var(--primary)]/5 border-[var(--primary)]/20">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center font-bold">ع</div>
                    <div>
                        <h3 className="font-bold text-lg text-[var(--text-main)]">Developed by :</h3>
                        <p className="text-xs text-[var(--text-muted)]">علي سامي الحسيني</p>
                    </div>
                </div>
                <div className="flex items-center justify-between text-sm font-bold bg-[var(--bg-subtle)] p-3 rounded-xl mb-3">
                    <div className="flex items-center gap-2 text-[var(--text-main)]">
                        <Share2 size={18} className="text-[var(--primary)]" />
                        <span>مشاركة التطبيق</span>
                    </div>
                    <button
                        onClick={onShareApp}
                        className="text-[var(--primary)] hover:underline flex items-center gap-1 bg-white px-3 py-1.5 rounded-lg shadow-sm"
                    >
                        <span>مشاركة</span>
                    </button>
                </div>

                <div className="flex items-center justify-between text-sm font-bold bg-[var(--bg-subtle)] p-3 rounded-xl">
                    <span className="text-[var(--text-muted)]">فيسبوك</span>
                    <a
                        href="https://www.facebook.com/share/17XwHZe4SW/?mibextid=wwXIfr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--primary)] hover:underline flex items-center gap-1"
                    >
                        <span>تواصل معي</span>
                    </a>
                </div>
            </div>

            <div className="text-center pt-8 opacity-50">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2">DANANEER APP v2.1</p>
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-[var(--text-muted)]">
                    <span>صنع بحب في النجف الأشرف</span>
                    <span className="text-red-500 animate-pulse">❤️</span>
                </div>
            </div>
        </motion.div >
    );
}
