import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Helper to convert buffer to base64
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// Helper to print PDF Blob using invisible iframe (Works best on Android WebView)
const printPdfBlob = (blob) => {
    const blobUrl = URL.createObjectURL(blob);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = blobUrl;
    document.body.appendChild(iframe);

    iframe.onload = () => {
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        }, 100);
    };
};

// Helper to handle native printing flow (Printer -> FileOpener -> Share)
const handleNativePrint = async (doc, fileName, shareTitle, shareText) => {
    try {
        const { Filesystem, Directory } = await import('@capacitor/filesystem');

        // Ensure unique filename
        const uniqueFileName = `${fileName.replace('.pdf', '')}_${Math.floor(Math.random() * 10000)}.pdf`;

        // 1. Save to Cache
        const base64Data = doc.output('datauristring').split(',')[1];
        const savedFile = await Filesystem.writeFile({
            path: uniqueFileName,
            data: base64Data,
            directory: Directory.Cache
        });

        // 2. Open in System Viewer (Export/View PDF)
        try {
            const { FileOpener } = await import('@capacitor-community/file-opener');
            await FileOpener.open({
                filePath: savedFile.uri,
                contentType: 'application/pdf'
            });
            return true;
        } catch (openerErr) {
            console.warn('FileOpener failed, trying Share...', openerErr);
        }

        // 3. Fallback to Share Sheet
        const { Share } = await import('@capacitor/share');
        await Share.share({
            title: shareTitle,
            text: shareText,
            url: savedFile.uri,
            dialogTitle: 'طباعة/مشاركة PDF'
        });
        return true;

    } catch (error) {
        console.error("Native Print/Share Error:", error);
        // Web Fallback
        try {
            const blob = doc.output('blob');
            const blobUrl = URL.createObjectURL(blob);
            window.open(blobUrl, '_blank');
        } catch (e) {
            alert("تعذر فتح ملف PDF");
        }
        return true;
    }
};

export const generateAccountStatement = async (customerName, customerPhone, debts, officeName) => {
    try {
        // 1. Fetch Arabic Font (Amiri)
        const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf';
        const response = await fetch(fontUrl);
        if (!response.ok) throw new Error('فشل تحميل الخط العربي');

        const fontBuffer = await response.arrayBuffer();
        const fontBase64 = arrayBufferToBase64(fontBuffer);

        // 2. Initialize PDF
        const doc = new jsPDF('p', 'mm', 'a4');

        // 3. Add Font to VFS
        doc.addFileToVFS('Amiri-Regular.ttf', fontBase64);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.setFont('Amiri'); // Set default font

        const pageWidth = doc.internal.pageSize.width;

        // --- HEADER ---
        doc.setFontSize(22);
        doc.setTextColor(79, 70, 229); // Primary Color
        doc.text("دنانير - كشف حساب", pageWidth / 2, 20, { align: 'center' });

        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text(officeName || "إدارة الديون", pageWidth / 2, 28, { align: 'center' });

        doc.setDrawColor(200);
        doc.line(10, 35, pageWidth - 10, 35);

        // --- CUSTOMER INFO (RTL Layout) ---
        doc.setFontSize(12);
        doc.setTextColor(0);

        // Right side (Customer Name)
        doc.text(`العميل: ${customerName}`, pageWidth - 14, 45, { align: 'right', isInputVisual: true });

        // Phone
        doc.text(`الهاتف: ${customerPhone || '-'}`, pageWidth - 14, 52, { align: 'right', isInputVisual: true });

        // Left side (Date)
        const today = new Date();
        const dateStr = `${today.getFullYear()}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getDate().toString().padStart(2, '0')}`;
        doc.text(`التاريخ: ${dateStr}`, 14, 45, { align: 'left' });

        // --- TABLE DATA ---
        const tableHead = [['التاريخ', 'الملاحظات', 'التصنيف', 'العملة', 'المبلغ', 'النوع']];
        const tableRows = [];

        let totalReceivableIQD = 0;
        let totalPayableIQD = 0;
        let totalReceivableUSD = 0;
        let totalPayableUSD = 0;

        debts.forEach(debt => {
            const amount = Number(debt.amount);
            const isUSD = debt.currency === 'USD';
            const isPaid = debt.status === 'paid';
            const typeLabel = debt.status === 'paid' ? 'مدفوع' : (debt.type === 'owe' ? 'مطلوب منك' : 'مطلوب من العميل');

            if (isUSD) {
                if (debt.type === 'owed') {
                    // Receivable
                    totalReceivableUSD += isPaid ? -amount : amount;
                } else {
                    // Payable
                    totalPayableUSD += isPaid ? -amount : amount;
                }
            } else {
                // IQD
                if (debt.type === 'owed') {
                    totalReceivableIQD += isPaid ? -amount : amount;
                } else {
                    totalPayableIQD += isPaid ? -amount : amount;
                }
            }

            // ... date ...
            const d = new Date(debt.createdAt);
            const date = `${d.getFullYear()}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}`;

            // ... row ...
            const rowData = [
                date,
                debt.note || '-',
                debt.category || 'عام',
                isUSD ? '$' : 'د.ع',
                Number(debt.amount).toLocaleString('en-US'),
                typeLabel
            ];
            tableRows.push(rowData);
        });

        // ... autoTable ...
        autoTable(doc, {
            head: tableHead,
            body: tableRows,
            startY: 60,
            theme: 'grid',
            styles: { font: 'Amiri', fontSize: 10, halign: 'right', cellPadding: 3 },
            headStyles: { fillColor: [79, 70, 229], halign: 'right', fontStyle: 'normal' },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 'auto' },
                2: { cellWidth: 20 },
                3: { cellWidth: 15 },
                4: { cellWidth: 25, font: 'Amiri' },
                5: { cellWidth: 25 }
            }
        });

        // --- SUMMARY ---
        let finalY = doc.lastAutoTable.finalY + 10;
        doc.setFontSize(14);

        const drawSection = (currencyName, currencySymbol, receivable, payable, y) => {
            // Title
            doc.setFontSize(12);
            doc.setTextColor(0);
            doc.text(`ملخص ${currencyName}:`, pageWidth - 14, y, { align: 'right', isInputVisual: true });

            // Receivable (Green)
            doc.setTextColor(16, 185, 129);
            doc.text(`مطلوب من العميل (لك): ${receivable.toLocaleString('en-US')} ${currencySymbol}`, pageWidth - 14, y + 7, { align: 'right', isInputVisual: true });

            // Payable (Red)
            doc.setTextColor(239, 68, 68);
            doc.text(`مطلوب منك (له): ${Math.abs(payable).toLocaleString('en-US')} ${currencySymbol}`, pageWidth - 14, y + 14, { align: 'right', isInputVisual: true });

            // Net
            const net = receivable - payable;
            const netColor = net >= 0 ? [16, 185, 129] : [239, 68, 68];
            doc.setTextColor(netColor[0], netColor[1], netColor[2]);
            doc.setFontSize(14);
            doc.text(`الصافي: ${Math.abs(net).toLocaleString('en-US')} ${currencySymbol}  ${net >= 0 ? '(لك)' : '(عليك)'}`, pageWidth - 14, y + 22, { align: 'right', isInputVisual: true });

            return y + 35;
        };

        if (totalReceivableIQD !== 0 || totalPayableIQD !== 0) {
            finalY = drawSection("الدينار العراقي", "د.ع", totalReceivableIQD, totalPayableIQD, finalY);
        }

        if (totalReceivableUSD !== 0 || totalPayableUSD !== 0) {
            finalY = drawSection("الدولار الأمريكي", "$", totalReceivableUSD, totalPayableUSD, finalY);
        }

        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("تم الإصدار بواسطة تطبيق دنانير", pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });

        // Robust Native Print Implementation
        // Robust Native Print Implementation
        const fileName = `Dananeer_Statement_${Date.now()}.pdf`;
        return await handleNativePrint(
            doc,
            fileName,
            'كشف حساب',
            `كشف حساب - ${customerName}`
        );

    } catch (error) {
        console.error("PDF Generation Error:", error);
        alert(`خطأ في إنشاء ملف PDF: ${error.message}\nتأكد من اتصال الإنترنت لتحميل الخط العربي.`);
        return false;
    }
};



export const generateManagementReportPDF = async (officeName, iqdRec, iqdPay, usdRec, usdPay, peopleData) => {
    try {
        // 1. Fetch Arabic Font (Amiri)
        const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf';
        const response = await fetch(fontUrl);
        if (!response.ok) throw new Error('فشل تحميل الخط العربي');

        const fontBuffer = await response.arrayBuffer();
        const fontBase64 = arrayBufferToBase64(fontBuffer);

        // 2. Initialize PDF
        const doc = new jsPDF('p', 'mm', 'a4');

        // 3. Add Font to VFS
        doc.addFileToVFS('Amiri-Regular.ttf', fontBase64);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.setFont('Amiri');

        const pageWidth = doc.internal.pageSize.width;

        // --- HEADER ---
        doc.setFontSize(22);
        doc.setTextColor(79, 70, 229);
        doc.text("تقرير الإدارة الشامل", pageWidth / 2, 20, { align: 'center' });

        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text(officeName || "إدارة الديون", pageWidth / 2, 28, { align: 'center' });

        doc.setFontSize(10);
        const today = new Date();
        const dateStr = `${today.getFullYear()}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getDate().toString().padStart(2, '0')}`;
        doc.text(`تاريخ التقرير: ${dateStr}`, pageWidth / 2, 34, { align: 'center' });

        doc.setDrawColor(200);
        doc.line(10, 40, pageWidth - 10, 40);

        // --- SUMMARY SECTION ---
        let yPos = 50;
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text("ملخص الأرصدة", pageWidth - 14, yPos, { align: 'right', isInputVisual: true });
        yPos += 10;

        const drawSummaryBox = (label, subLabel, amount, currency, color, x, y) => {
            doc.setDrawColor(220);
            doc.setFillColor(250);
            doc.roundedRect(x, y, 85, 25, 3, 3, 'F');

            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(label, x + 80, y + 8, { align: 'right', isInputVisual: true });

            doc.setFontSize(8);
            doc.text(subLabel, x + 80, y + 13, { align: 'right', isInputVisual: true });

            doc.setFontSize(14);
            doc.setTextColor(color[0], color[1], color[2]);
            doc.text(`${amount.toLocaleString('en-US')} ${currency}`, x + 80, y + 20, { align: 'right', isInputVisual: true });
        };

        // IQD Row
        const iqdRecColor = [16, 185, 129];
        const iqdPayColor = [239, 68, 68];

        // Right: Receivables (For Me), Left: Payables (On Me)
        // PDF coords: x=0 is left. width ~210mm.
        // Box width 85. 
        // Right box x = 210 - 14 - 85 = 111
        // Left box x = 14

        drawSummaryBox("مطلوب من العملاء (دينار)", "(لك)", iqdRec, "د.ع", iqdRecColor, 111, yPos);
        drawSummaryBox("مطلوب منك (دينار)", "(عليك)", Math.abs(iqdPay), "د.ع", iqdPayColor, 14, yPos);
        yPos += 30;

        // USD Row
        const usdRecColor = [16, 185, 129]; // Emerald
        const usdPayColor = [225, 29, 72]; // Rose

        drawSummaryBox("مطلوب من العملاء (دولار)", "(لك)", usdRec, "$", usdRecColor, 111, yPos);
        drawSummaryBox("مطلوب منك (دولار)", "(عليك)", Math.abs(usdPay), "$", usdPayColor, 14, yPos);
        yPos += 35; // Extra spacing before table


        // --- DETAILS TABLE ---
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text("تفاصيل أرصدة العملاء", pageWidth - 14, yPos, { align: 'right', isInputVisual: true });
        yPos += 5;

        // Prepare Table Data (Expanded for details)
        const tableHead = [['العميل', 'لك (د.ع)', 'عليك (د.ع)', 'لك ($)', 'عليك ($)', 'الصافي']];
        const tableRows = peopleData
            .filter(p => p.totalIQD !== 0 || p.totalUSD !== 0 || p.owedIQD !== 0 || p.oweIQD !== 0) // Show if any movement
            .map(p => {
                const netIQD = p.owedIQD - p.oweIQD;
                // Determine main status
                let status = '-';
                if (netIQD > 0) status = 'لك';
                else if (netIQD < 0) status = 'عليك';
                else if ((p.owedUSD - p.oweUSD) !== 0) status = (p.owedUSD - p.oweUSD) > 0 ? 'لك' : 'عليك';

                return [
                    p.name,
                    p.owedIQD.toLocaleString('en-US'),           // Receivable IQD
                    p.oweIQD.toLocaleString('en-US'),            // Payable IQD
                    p.owedUSD.toLocaleString('en-US'),           // Receivable USD
                    p.oweUSD.toLocaleString('en-US'),            // Payable USD
                    status
                ];
            });

        autoTable(doc, {
            head: tableHead,
            body: tableRows,
            startY: yPos,
            theme: 'grid',
            styles: { font: 'Amiri', fontSize: 9, halign: 'center', cellPadding: 2 }, // Explicit font
            headStyles: { font: 'Amiri', fillColor: [63, 81, 181], halign: 'center' }, // Explicit font for Header
            columnStyles: {
                0: { cellWidth: 35, font: 'Amiri', halign: 'right' }, // Name
                1: { cellWidth: 25, textColor: [16, 185, 129] }, // Rec IQD (Green)
                2: { cellWidth: 25, textColor: [239, 68, 68] },  // Pay IQD (Red)
                3: { cellWidth: 25, textColor: [16, 185, 129] }, // Rec USD
                4: { cellWidth: 25, textColor: [239, 68, 68] },  // Pay USD
                5: { cellWidth: 'auto', font: 'Amiri' } // Status
            }
        });

        // --- FOOTER ---
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(`صفحة ${i} من ${pageCount}`, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });
        }


        // Native File Opener Implementation
        // Native File Opener Implementation
        const fileName = `Dananeer_Report_${Date.now()}.pdf`;
        return await handleNativePrint(
            doc,
            fileName,
            'تقرير الإدارة',
            `تقرير - ${officeName}`
        );

    } catch (error) {
        console.error("PDF Generation Error:", error);
        alert(`خطأ في إنشاء التقرير: ${error.message}`);
        return false;
    }
};
export const generateTransactionReceipt = async (debt, officeName) => {
    try {
        // 1. Fetch Arabic Font (Amiri)
        const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf';
        const response = await fetch(fontUrl);
        if (!response.ok) throw new Error('فشل تحميل الخط العربي');

        const fontBuffer = await response.arrayBuffer();
        const fontBase64 = arrayBufferToBase64(fontBuffer);

        // 2. Initialize PDF (A6 is good for receipts, but A4 is safer for printers)
        const doc = new jsPDF('p', 'mm', 'a5'); // Using A5 for a compact receipt look

        // 3. Add Font to VFS
        doc.addFileToVFS('Amiri-Regular.ttf', fontBase64);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.setFont('Amiri');

        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;

        // --- Border ---
        doc.setLineWidth(1);
        doc.setDrawColor(79, 70, 229);
        doc.rect(5, 5, pageWidth - 10, pageHeight - 10);

        // --- HEADER ---
        let yPos = 20;
        doc.setFontSize(18);
        doc.setTextColor(79, 70, 229);
        doc.text(officeName || "دنانير لإدارة الديون", pageWidth / 2, yPos, { align: 'center' });

        yPos += 10;
        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text("إيصال معاملة", pageWidth / 2, yPos, { align: 'center' });

        yPos += 5;
        doc.setDrawColor(200);
        doc.line(20, yPos, pageWidth - 20, yPos);

        // --- CONTENT ---
        yPos += 15;

        // Date
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`التاريخ: ${debt.date}`, pageWidth - 20, yPos, { align: 'right', isInputVisual: true });

        yPos += 20;

        // Amount (Center & Big)
        const isUSD = debt.currency === 'USD';
        const currencyLabel = isUSD ? "$" : "د.ع";
        const amountColor = debt.type === 'owed' ? [16, 185, 129] : [239, 68, 68]; // Green if Owed To Me, Red if Owed By Me

        doc.setFontSize(30);
        doc.setTextColor(amountColor[0], amountColor[1], amountColor[2]);
        doc.text(`${Number(debt.amount).toLocaleString('en-US')} ${currencyLabel}`, pageWidth / 2, yPos, { align: 'center' });

        yPos += 10;
        doc.setFontSize(12);
        const typeLabel = debt.status === 'paid'
            ? 'تم الاستلام من العميل'
            : (debt.type === 'owe' ? 'مطلوب منك (عليك)' : 'مطلوب من العميل (لك)');
        doc.text(typeLabel, pageWidth / 2, yPos, { align: 'center' });

        yPos += 20;

        // Details Box
        doc.setFillColor(245, 247, 250);
        doc.roundedRect(15, yPos, pageWidth - 30, 40, 3, 3, 'F');

        let boxY = yPos + 10;

        // Customer
        doc.setFontSize(12);
        doc.setTextColor(50);
        doc.text(`العميل: ${debt.person}`, pageWidth - 20, boxY, { align: 'right', isInputVisual: true });

        // Note
        if (debt.note) {
            boxY += 10;
            doc.text(`ملاحظات: ${debt.note}`, pageWidth - 20, boxY, { align: 'right', isInputVisual: true });
        }

        // --- FOOTER ---
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("تم الإصدار بواسطة تطبيق دنانير", pageWidth / 2, pageHeight - 15, { align: 'center' });


        // --- NATIVE PRINT ---
        const fileName = `Dananeer_Receipt_${Date.now()}`;
        return await handleNativePrint(
            doc,
            fileName,
            'إيصال معاملة',
            `إيصال - ${debt.person} - ${debt.amount}`
        );

    } catch (error) {
        console.error("Receipt Generation Error:", error);
        alert(`خطأ في إنشاء الإيصال: ${error.message}`);
        return false;
    }
};
