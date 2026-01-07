
import React, { useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import ReceiptCard from './ReceiptCard';

export default function InvoiceTemplate({ data, officeName }) {
    const receiptRef = useRef(null);

    useEffect(() => {
        if (!data) return;

        const captureAndShare = async () => {
            // Wait briefly for layout
            await new Promise(resolve => setTimeout(resolve, 300));

            if (receiptRef.current) {
                try {
                    const canvas = await html2canvas(receiptRef.current, {
                        backgroundColor: '#ffffff',
                        scale: 2.5,
                        useCORS: true,
                        logging: false,
                        allowTaint: true,
                        scrollY: -window.scrollY,
                        onclone: (doc) => {
                            // Force font to be visible in clone if needed
                            // ReceiptCard uses system fonts which are safe
                        }
                    });

                    const imageBase64 = canvas.toDataURL("image/png").split(',')[1];
                    const fileName = `Dananeer_Receipt_${data.person}_${data.amount}.png`;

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
                            title: 'وصل عملية - تطبيق دنانير',
                            text: `وصل مبلغ ${data.amount} - ${data.person}`,
                            url: uriResult.uri,
                        });
                    } catch (err) {
                        console.error("Share failed", err);
                        alert("فشل المشاركة: " + err.message);
                    }
                } catch (err) {
                    console.error("Capture Error", err);
                }
            }
        };

        captureAndShare();

    }, [data]);

    if (!data) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, opacity: 0, zIndex: -100, pointerEvents: 'none' }}>
            <ReceiptCard
                ref={receiptRef}
                transaction={data}
                customerName={data.person}
                customerPhone="" // Phone might not be available in debt object directly, acceptable for now
                officeName={officeName}
            />
        </div>
    );
}
