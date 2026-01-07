
import React, { forwardRef } from 'react';
import { BadgeCheck, Store } from 'lucide-react';

const ReceiptCard = forwardRef(({ transaction, customerName, officeName, customerPhone }, ref) => {
    if (!transaction) return null;

    const title = transaction.status === 'paid' ? 'وصل استلام دفعة' : (transaction.type === 'owed' ? 'وصل عملية (لك)' : 'وصل استلام (منك)');
    const color = transaction.type === 'owed' ? '#10b981' : '#ef4444'; // Green / Red

    // Styles object to strictly enforce HEX colors and font
    const styles = {
        container: {
            backgroundColor: '#ffffff',
            padding: '32px',
            width: '400px',
            fontFamily: 'Arial, "Segoe UI", Tahoma, Geneva, Verdana, sans-serif', // System fonts for reliable rendering
            color: '#1f2937', // text-gray-800
            direction: 'rtl' // Explicit RTL
        },
        headerBorder: {
            borderBottom: '2px dashed #e5e7eb', // border-gray-200
            paddingBottom: '24px',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
        },
        officeName: {
            fontSize: '24px',
            fontWeight: '900',
            color: '#111827', // text-gray-900
            marginBottom: '4px'
        },
        subtitle: {
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            color: '#6b7280', // text-gray-500
            fontWeight: '700'
        },
        logoBox: {
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: '#f9fafb', // bg-gray-50
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#111827',
            fontWeight: '900',
            fontSize: '20px',
            border: '1px solid #f3f4f6' // border-gray-100
        },
        amountBox: {
            textAlign: 'center',
            padding: '16px',
            backgroundColor: '#f9fafb',
            borderRadius: '16px',
            marginBottom: '24px',
            border: '1px solid #f3f4f6'
        },
        amountTitle: {
            fontSize: '14px',
            fontWeight: '700',
            color: '#9ca3af', // text-gray-400
            marginBottom: '4px'
        },
        amountValue: {
            fontSize: '48px',
            fontWeight: '900',
            letterSpacing: '-0.025em',
            color: color
        },
        amountSuffix: {
            fontSize: '14px',
            fontWeight: '700',
            color: '#9ca3af',
            marginTop: '4px'
        },
        row: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f9fafb', // border-gray-50
            paddingBottom: '8px',
            marginBottom: '16px'
        },
        label: {
            fontSize: '12px',
            fontWeight: '700',
            color: '#9ca3af'
        },
        value: {
            fontSize: '14px',
            fontWeight: '700',
            color: '#111827'
        },
        footer: {
            textAlign: 'center',
            opacity: 0.6,
            marginTop: '32px'
        },
        footerIcon: {
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '8px',
            color: '#d1d5db' // text-gray-300
        },
        footerText: {
            fontSize: '10px',
            fontWeight: '700',
            color: '#9ca3af'
        },
        footerTime: {
            fontSize: '8px',
            color: '#d1d5db',
            marginTop: '4px'
        }
    };

    return (
        <div ref={ref} style={styles.container}>
            {/* Top Decoration */}
            <div style={styles.headerBorder}>
                <div>
                    <h2 style={styles.officeName}>{officeName}</h2>
                    <div style={styles.subtitle}>
                        <Store size={12} color="#6b7280" />
                        <span>إدارة الديون والمبيعات</span>
                    </div>
                </div>
                <div style={styles.logoBox}>
                    د
                </div>
            </div>

            {/* Amount Section */}
            <div style={styles.amountBox}>
                <p style={styles.amountTitle}>{title}</p>
                <h1 style={styles.amountValue}>
                    {Number(transaction.amount).toLocaleString()}
                </h1>
                <p style={styles.amountSuffix}>دينار عراقي</p>
            </div>

            {/* Details Grid */}
            <div>
                <div style={styles.row}>
                    <span style={styles.label}>العميل</span>
                    <span style={styles.value}>{customerName}</span>
                </div>
                <div style={styles.row}>
                    <span style={styles.label}>التاريخ</span>
                    <div style={{ textAlign: 'right' }}>
                        <span style={{ ...styles.value, display: 'block' }}>{new Date(transaction.createdAt).toLocaleDateString('en-GB')}</span>
                        <span style={{ display: 'block', fontSize: '10px', color: '#9ca3af' }}>{new Date(transaction.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                </div>
                <div style={styles.row}>
                    <span style={styles.label}>التصنيف</span>
                    <span style={styles.value}>
                        {transaction.category || 'عام'}
                    </span>
                </div>
                {transaction.note && (
                    <div style={{ ...styles.row, alignItems: 'flex-start' }}>
                        <span style={{ ...styles.label, marginLeft: '16px', whiteSpace: 'nowrap' }}>ملاحظات</span>
                        <span style={{ fontSize: '14px', fontWeight: '500', color: '#4b5563', textAlign: 'right' }}>{transaction.note}</span>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div style={styles.footer}>
                <div style={styles.footerIcon}>
                    <BadgeCheck size={32} color="#d1d5db" />
                </div>
                <p style={styles.footerText}>تم الاصدار آلياً بواسطة تطبيق دنانير</p>
                <p style={styles.footerTime}>{new Date().toISOString()}</p>
            </div>

            {/* Simple footer stripe */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '8px', backgroundColor: '#f3f4f6' }}></div>
        </div>
    );
});

export default ReceiptCard;
