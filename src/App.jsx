import React, { useState, useEffect, useMemo } from 'react';
import { Tag, User, TrendingUp, Wallet, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Layout & Components
import Navbar from './components/Layout/Navbar';
import Header from './components/Layout/Header';
import AddDebtModal from './components/Transactions/AddDebtModal';
import PinScreen from './components/Auth/PinScreen';
import IntroScreen from './components/Layout/IntroScreen';

// Views
import DashboardView from './components/Views/DashboardView';
import HistoryView from './components/Views/HistoryView';
import PeopleView from './components/Views/PeopleView';
import CustomerDetailView from './components/Views/CustomerDetailView';
import StatsView from './components/Views/StatsView';
import SettingsView from './components/Views/SettingsView';
import ReportsView from './components/Views/ReportsView';

// Printing
const InvoiceTemplate = React.lazy(() => import('./components/Printing/InvoiceTemplate'));
// Capacitor
import { App as CapApp } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import html2canvas from 'html2canvas';

import './index.css';

// Utils
import { initGoogleDrive, handleLogin, isTokenValid, uploadBackup, listBackups, downloadBackup } from './utils/googleDrive';
import { requestNotificationPermissions, scheduleDebtNotification, cancelDebtNotification } from './utils/notifications';
import { generateTransactionReceipt } from './utils/pdfGenerator';

const CATEGORIES = [
  { name: 'عام', icon: <Tag size={16} />, color: '#a0a0a5' },
  { name: 'منزلي', icon: <User size={16} />, color: '#4d88ff' },
  { name: 'عمل', icon: <TrendingUp size={16} />, color: '#d4af37' },
  { name: 'أصدقاء', icon: <User size={16} />, color: '#00e676' },
  { name: 'تسوق', icon: <Wallet size={16} />, color: '#ff4d4d' },
  { name: 'أخرى', icon: <Plus size={16} />, color: '#888' },
];

function App() {
  // --- State Management ---
  const [debts, setDebts] = useState(() => {
    const saved = localStorage.getItem('deyouni_debts_v2');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showIntro, setShowIntro] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [officeName, setOfficeName] = useState(() => localStorage.getItem('office_name') || 'دنانير لإدارة الديون');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [printingDebt, setPrintingDebt] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Refs for Back Button Handling (to avoid stale state)
  const stateRef = React.useRef({
    showAddModal,
    activeTab,
    selectedCustomer
  });

  // Update refs whenever state changes
  useEffect(() => {
    stateRef.current = { showAddModal, activeTab, selectedCustomer };
  }, [showAddModal, activeTab, selectedCustomer]);

  // --- Security State ---
  const [pinCode, setPinCode] = useState(() => localStorage.getItem('dananeer_pin'));
  const [isLocked, setIsLocked] = useState(() => !!localStorage.getItem('dananeer_pin'));
  const [showPinSetup, setShowPinSetup] = useState(false);

  const handleUnlock = (input) => {
    if (input === pinCode) {
      setIsLocked(false);
    } else {
      alert('رمز خاطئ! ❌');
    }
  };

  const handleSetPin = (newPin) => {
    localStorage.setItem('dananeer_pin', newPin);
    setPinCode(newPin);
    setShowPinSetup(false);
    alert('تم تعيين الرمز بنجاح! 🔒');
  };

  const handleDisablePin = () => {
    if (window.confirm('هل أنت متأكد من تعطيل قفل التطبيق؟ ⚠️')) {
      localStorage.removeItem('dananeer_pin');
      setPinCode(null);
      setIsLocked(false);
      alert('تم تعطيل الرمز بنجاح.');
    }
  };

  // Name -> { phone: string }
  const [customerMetadata, setCustomerMetadata] = useState(() => {
    return JSON.parse(localStorage.getItem('deyouni_customers')) || {};
  });

  // Save metadata
  useEffect(() => {
    localStorage.setItem('deyouni_customers', JSON.stringify(customerMetadata));
  }, [customerMetadata]);

  const updateCustomerPhone = (name, phone) => {
    setCustomerMetadata(prev => ({
      ...prev,
      [name]: { ...prev[name], phone }
    }));
  };

  const [newDebt, setNewDebt] = useState({
    person: '',
    amount: '',
    type: 'owed', // Default to "I Request" (Credit)
    category: 'عام',
    currency: 'IQD',
    dueDate: '',
    note: ''
  });

  const [searchQuery, setSearchQuery] = useState('');


  // --- Logic & Calculations ---
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const uniquePeople = new Set(debts.map(d => d.person));

    // Gross Totals Calculation (No Netting between people)
    let totalReceivableIQD = 0;
    let totalPayableIQD = 0;
    let totalReceivableUSD = 0;
    let totalPayableUSD = 0;

    debts.forEach(d => {
      const amount = Number(d.amount);
      const isPaid = d.status === 'paid';
      const isReceivable = d.type === 'owed'; // "Li" (My Asset)
      const isPayable = d.type === 'owe';     // "Ali" (My Liability)

      if (d.currency === 'USD') {
        if (isReceivable) {
          // Add to Receivables
          totalReceivableUSD += isPaid ? -amount : amount;
        } else if (isPayable) {
          // Add to Payables
          totalPayableUSD += isPaid ? -amount : amount;
        }
      } else {
        // IQD
        if (isReceivable) {
          totalReceivableIQD += isPaid ? -amount : amount;
        } else if (isPayable) {
          totalPayableIQD += isPaid ? -amount : amount;
        }
      }
    });

    // --- Added This Month (Split) ---
    const addedDebts = debts.filter(d => {
      const dDate = new Date(d.createdAt);
      return dDate.getMonth() === currentMonth && dDate.getFullYear() === currentYear && d.type === 'owed' && d.status === 'unpaid';
    });
    const addedThisMonthIQD = addedDebts.filter(d => d.currency !== 'USD').reduce((acc, d) => acc + Number(d.amount), 0);
    const addedThisMonthUSD = addedDebts.filter(d => d.currency === 'USD').reduce((acc, d) => acc + Number(d.amount), 0);

    // --- Collected This Month (Split) ---
    const collectedDebts = debts.filter(d => {
      const dDate = new Date(d.createdAt);
      return dDate.getMonth() === currentMonth && dDate.getFullYear() === currentYear && d.status === 'paid' && d.type === 'owed';
    });
    const collectedThisMonthIQD = collectedDebts.filter(d => d.currency !== 'USD').reduce((acc, d) => acc + Number(d.amount), 0);
    const collectedThisMonthUSD = collectedDebts.filter(d => d.currency === 'USD').reduce((acc, d) => acc + Number(d.amount), 0);

    return {
      totalCustomers: uniquePeople.size,
      totalReceivableIQD,
      totalPayableIQD,
      totalReceivableUSD,
      totalPayableUSD,
      addedThisMonthIQD,
      addedThisMonthUSD,
      collectedThisMonthIQD,
      collectedThisMonthUSD
    };
  }, [debts]);

  const peopleData = useMemo(() => {
    const peopleMap = {};
    debts.forEach(debt => {
      if (!peopleMap[debt.person]) {
        peopleMap[debt.person] = {
          name: debt.person,
          oweIQD: 0, owedIQD: 0, totalIQD: 0,
          oweUSD: 0, owedUSD: 0, totalUSD: 0
        };
      }

      const amount = Number(debt.amount);
      const isUSD = debt.currency === 'USD';
      const isPaid = debt.status === 'paid';

      // Accumulate GROSS amounts for each person, accounting for payments
      // owe = What I owe them (my liability)
      // owed = What they owe me (my asset)

      if (debt.type === 'owe') {
        if (isUSD) {
          peopleMap[debt.person].oweUSD += isPaid ? -amount : amount;
        } else {
          peopleMap[debt.person].oweIQD += isPaid ? -amount : amount;
        }
      } else { // debt.type === 'owed'
        if (isUSD) {
          peopleMap[debt.person].owedUSD += isPaid ? -amount : amount;
        } else {
          peopleMap[debt.person].owedIQD += isPaid ? -amount : amount;
        }
      }
    });

    // Net Calculation only for sorting or specific "Net" displays
    Object.values(peopleMap).forEach(person => {
      person.totalIQD = person.owedIQD - person.oweIQD;
      person.totalUSD = person.owedUSD - person.oweUSD;
    });

    return Object.values(peopleMap)
      .sort((a, b) => Math.abs(b.totalIQD) - Math.abs(a.totalIQD));
  }, [debts]);

  // pieData removed - calculated in StatsView

  // --- Filtering Logic ---
  const filteredDebts = useMemo(() => {
    const safeDebts = Array.isArray(debts) ? debts : [];
    if (!searchQuery) return safeDebts;
    const lowerQuery = searchQuery.toLowerCase();
    return safeDebts.filter(d =>
      d.person.toLowerCase().includes(lowerQuery) ||
      d.amount.toString().includes(lowerQuery) ||
      (d.note && d.note.toLowerCase().includes(lowerQuery)) ||
      (d.category && d.category.toLowerCase().includes(lowerQuery))
    );
  }, [debts, searchQuery]);

  const filteredPeople = useMemo(() => {
    const safePeople = Array.isArray(peopleData) ? peopleData : [];
    if (!searchQuery) return safePeople;
    const lowerQuery = searchQuery.toLowerCase();
    return safePeople.filter(p =>
      p.name.toLowerCase().includes(lowerQuery)
    );
  }, [peopleData, searchQuery]);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('deyouni_debts_v2', JSON.stringify(debts));
  }, [debts]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('office_name', officeName);
  }, [officeName]);



  // --- Google Drive State ---
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [driveLoading, setDriveLoading] = useState(false);

  useEffect(() => {
    initGoogleDrive((token) => {
      if (token) setIsGoogleConnected(true);
    });

    // Request Notification Permissions
    requestNotificationPermissions();

    // Back Button Handling with Ref to ensure fresh state
    const backButtonListener = CapApp.addListener('backButton', ({ canGoBack }) => {
      const state = stateRef.current;

      if (state.showAddModal) {
        setShowAddModal(false);
      } else if (state.selectedCustomer) {
        setSelectedCustomer(null);
      } else if (state.activeTab !== 'dashboard') {
        setActiveTab('dashboard');
      } else {
        CapApp.exitApp();
      }
    });

    return () => {
      backButtonListener.then(listener => listener.remove());
    };
  }, []); // Empty dependency array - runs once

  const handleConnectGoogle = () => {
    handleLogin();
  };

  const handleGoogleBackup = async () => {
    setDriveLoading(true);
    try {
      const backupData = {
        debts,
        customerMetadata,
        settings: { officeName, theme },
        backupDate: new Date().toISOString(),
        version: '2.1'
      };
      await uploadBackup(backupData);
      alert('تم حفظ النسخة الاحتياطية بنجاح في Google Drive! ✅');
    } catch (error) {
      console.error(error);
      alert('فشل رفع النسخة الاحتياطية ❌');
      alert(error.message);
    } finally {
      setDriveLoading(false);
    }
  };

  const handleGoogleRestore = async () => {
    setDriveLoading(true);
    try {
      const files = await listBackups();
      if (!files || files.length === 0) {
        alert('لا توجد نسخ احتياطية محفوظة (dananeer_backup.json) 📂');
        setDriveLoading(false);
        return;
      }

      const fileId = files[0].id;
      if (window.confirm(`هل أنت متأكد من استعادة النسخة: ${files[0].name}؟\nتاريخ: ${new Date(files[0].modifiedTime).toLocaleString('ar-EG')}\nسيتم استبدال البيانات الحالية.`)) {
        const data = await downloadBackup(fileId);
        if (data.debts) setDebts(data.debts);
        if (data.customerMetadata) setCustomerMetadata(data.customerMetadata);
        if (data.settings?.officeName) setOfficeName(data.settings.officeName);
        if (data.settings?.theme) setTheme(data.settings.theme);
        alert('تم استعادة البيانات بنجاح! 🔄');
      }
    } catch (error) {
      console.error(error);
      alert('فشل استعادة النسخة ❌');
    } finally {
      setDriveLoading(false);
    }
  };



  // --- Actions ---
  const handleAddDebt = () => {
    if (!newDebt.person || !newDebt.amount) return;

    const dateObj = newDebt.dueDate ? new Date(newDebt.dueDate) : new Date();

    const debt = {
      ...newDebt,
      id: Date.now(),
      createdAt: dateObj.toISOString(),
      date: dateObj.toLocaleDateString('ar-EG'),
      status: modalType === 'pay' ? 'paid' : 'unpaid',
      type: newDebt.type // Respect the type selected in modal (owed/owe) even for payments
    };
    setDebts([debt, ...debts]);

    // Schedule Notification if due date is set
    scheduleDebtNotification(debt);

    // Reset - keep defaulting to 'owed' (Credit)
    setNewDebt({ person: '', amount: '', type: 'owed', category: 'عام', currency: 'IQD', dueDate: '', note: '' });
    setShowAddModal(false);
  };

  const deleteDebt = (id) => {
    cancelDebtNotification(id);
    setDebts(debts.filter(d => d.id !== id));
  };

  const handleShare = async (debt) => {
    const typeLabel = debt.status === 'paid'
      ? 'تم استلام دفعة'
      : (debt.type === 'owe' ? 'مطلوب منّي' : 'مستحق لي');
    const message = `تذكير: ${debt.amount} د.ع\nالاسم: ${debt.person}\nالحالة: ${typeLabel}\nالتاريخ: ${debt.date}`;

    try {
      await Share.share({
        title: 'تفاصيل الدين',
        text: message,
        dialogTitle: 'مشاركة التفاصيل عبر'
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handlePrint = async (debt) => {
    // Trigger the InvoiceTemplate component to render and capture
    setPrintingDebt(debt);
  };

  // Old print effect removed



  const exportData = async () => {
    try {
      const dataStr = JSON.stringify(debts);
      const fileName = 'dananeer_backup.json';

      // Use Cache directory for Android compatibility when sharing without explicit permissions
      await Filesystem.writeFile({
        path: fileName,
        data: dataStr,
        directory: Directory.Cache,
        encoding: Encoding.UTF8
      });

      const uriResult = await Filesystem.getUri({
        directory: Directory.Cache,
        path: fileName
      });

      await Share.share({
        title: 'نسخة احتياطية',
        url: uriResult.uri,
      });

    } catch (error) {
      console.error('Export failed', error);
      // Fallback for web
      const dataStr = JSON.stringify(debts);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', 'dananeer_backup.json');
      linkElement.click();
    }
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          setDebts(imported);
          alert('تم استعادة النسخة الاحتياطية بنجاح! ✅');
        } catch (err) {
          alert('خطأ في الملف');
        }
      };
      reader.readAsText(file);
    }
  };

  // --- Notifications Logic ---
  const notifications = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return debts.filter(d => {
      if (!d.dueDate || d.status === 'paid') return false;
      const due = new Date(d.dueDate);
      due.setHours(0, 0, 0, 0);
      return due <= today;
    });
  }, [debts]);

  const handleShareApp = async () => {
    try {
      await Share.share({
        title: 'مشاركة تطبيق دنانير',
        text: 'جرب تطبيق "دنانير" لإدارة الديون والمصاريف! تطبيق رائع وسهل الاستخدام، يحفظ حقوقك المالية.',
        dialogTitle: 'مشاركة التطبيق عبر'
      });
    } catch (error) {
      console.error('Share App failed:', error);
    }
  };

  // --- Render ---
  return (
    <div className="h-screen w-screen bg-[var(--bg-main)] text-[var(--text-main)] font-sans overflow-hidden flex flex-col relative selection:bg-[var(--primary)] selection:text-white">
      <AnimatePresence>
        {showIntro && <IntroScreen onComplete={() => setShowIntro(false)} theme={theme} />}
      </AnimatePresence>
      {isLocked && (
        <PinScreen
          onUnlock={handleUnlock}
          isSetting={false}
        />
      )}

      {showPinSetup && (
        <PinScreen
          onUnlock={() => { }}
          onSetPin={handleSetPin}
          isSetting={true}
          onCancelSet={() => setShowPinSetup(false)}
        />
      )}
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        activeTab={activeTab}
        notifications={notifications}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-28 max-w-lg mx-auto w-full flex flex-col justify-start">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardView
                stats={stats}
                debts={debts}
                onAction={(type) => { setModalType(type); setShowAddModal(true); }}
              />
            </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <HistoryView
                debts={filteredDebts}
                onDelete={deleteDebt}
                onShare={handleShare}
                onPrint={handlePrint}
              />
            </motion.div>
          )}
          {activeTab === 'people' && (
            <motion.div
              key="people"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {selectedCustomer ? (
                <CustomerDetailView
                  customerName={selectedCustomer}
                  debts={debts}
                  customerPhone={customerMetadata[selectedCustomer]?.phone || ''}
                  onUpdatePhone={(phone) => updateCustomerPhone(selectedCustomer, phone)}
                  onBack={() => setSelectedCustomer(null)}
                  onDeleteDebt={deleteDebt}
                  onPrint={handlePrint}
                  officeName={officeName}
                  onAddTransaction={(type, currency) => {
                    setModalType(type);
                    setNewDebt(prev => ({ ...prev, person: selectedCustomer, currency: currency || 'IQD', amount: '' }));
                    setShowAddModal(true);
                  }}
                />
              ) : (
                <PeopleView
                  people={filteredPeople}
                  onSelect={setSelectedCustomer}
                />
              )}
            </motion.div>
          )}
          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <ReportsView
                peopleData={peopleData}
                // We could pass the stats calculation here to avoid re-calc inside ReportsView,
                // but ReportsView currently ignores these props and calculates its own.
                // Let's pass them just in case purely for correctness of data flow, 
                // or remove them if ReportsView doesn't list them in PropTypes (it uses internal calculation).
                // Existing code passed totalDebtIQD, which is now gone. 
                // To prevent breaking if I ever update ReportsView to use them:
                totalReceivableIQD={stats.totalReceivableIQD}
                totalPayableIQD={stats.totalPayableIQD}
                totalReceivableUSD={stats.totalReceivableUSD}
                totalPayableUSD={stats.totalPayableUSD}
              />
            </motion.div>
          )}
          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <StatsView
                CATEGORIES={CATEGORIES}
                debts={debts}
              />
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <SettingsView
                officeName={officeName}
                setOfficeName={setOfficeName}
                onExport={exportData}
                onImport={importData}
                onConnectGoogle={handleConnectGoogle}
                isGoogleConnected={isGoogleConnected}
                onGoogleBackup={handleGoogleBackup}
                onGoogleRestore={handleGoogleRestore}
                loading={driveLoading}
                onSetupPin={() => setShowPinSetup(true)}
                onDisablePin={handleDisablePin}
                hasPin={!!pinCode}
                onShareApp={handleShareApp}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <AddDebtModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        modalType={modalType}
        newDebt={newDebt}
        setNewDebt={setNewDebt}
        onSubmit={handleAddDebt}
        existingCustomers={peopleData.map(p => p.name)}
        categories={CATEGORIES}
      />



      <React.Suspense fallback={null}>
        <InvoiceTemplate data={printingDebt} officeName={officeName} />
      </React.Suspense>
    </div>
  );
}

export default App;
