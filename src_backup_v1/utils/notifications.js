import { LocalNotifications } from '@capacitor/local-notifications';

/**
 * Android notifications require a 32-bit integer ID.
 * Our debt IDs are Date.now() (timestamps), which are too large.
 * We'll take the last 9 digits to fit safely.
 */
const toNotificationId = (debtId) => {
    if (!debtId) return 0;
    const idStr = debtId.toString();
    // Take last 9 digits to ensure it fits in Java int (2,147,483,647)
    const safePart = idStr.slice(-9);
    return parseInt(safePart, 10);
};

export async function requestNotificationPermissions() {
    try {
        const result = await LocalNotifications.requestPermissions();
        return result.display === 'granted';
    } catch (error) {
        console.error('Error requesting permissions:', error);
        return false;
    }
}

export async function scheduleDebtNotification(debt) {
    if (!debt || !debt.dueDate || debt.status === 'paid') return;

    try {
        const notifId = toNotificationId(debt.id);
        const dateObj = new Date(debt.dueDate);

        // Schedule for 9:00 AM on the due date
        dateObj.setHours(9, 0, 0, 0);

        // If date is in the past, do not schedule
        if (dateObj.getTime() < Date.now()) {
            console.log('Date is in past, skipping notification');
            return;
        }

        await LocalNotifications.schedule({
            notifications: [
                {
                    title: "موعد استحقاق دين 📅",
                    body: `تذكير: حان موعد استحقاق مبلغ ${debt.amount} من ${debt.person}`,
                    id: notifId,
                    schedule: { at: dateObj },
                    sound: null,
                    smallIcon: "ic_stat_notification", // We'll rely on default for now if this doesn't exist
                    actionTypeId: "",
                    extra: null
                }
            ]
        });
        console.log(`Scheduled notification ${notifId} for ${dateObj.toLocaleString()}`);

    } catch (error) {
        console.error('Failed to schedule notification:', error);
    }
}

export async function cancelDebtNotification(debtId) {
    try {
        const notifId = toNotificationId(debtId);
        await LocalNotifications.cancel({ notifications: [{ id: notifId }] });
    } catch (error) {
        console.error('Failed to cancel notification:', error);
    }
}
