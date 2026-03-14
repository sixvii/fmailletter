// Push notification utilities for letter delivery

const NOTIFICATIONS_ENABLED_KEY = "notifications_enabled";

function getStoredNotificationPreference(): boolean {
  const raw = localStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
  // Default to enabled unless user explicitly turns notifications off.
  if (raw === null) return true;
  return raw === "true";
}

export function setNotificationEnabled(enabled: boolean) {
  localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, String(enabled));
}

export function isNotificationPreferenceEnabled(): boolean {
  return getStoredNotificationPreference();
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications.");
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  } catch (err) {
    console.error("Failed to request notification permission:", err);
    return false;
  }
}

export function isNotificationEnabled(): boolean {
  if (!("Notification" in window)) return false;
  return Notification.permission === "granted" && getStoredNotificationPreference();
}

export function sendLetterDeliveryNotification(title: string, recipientName?: string) {
  if (!isNotificationEnabled()) {
    console.log("Notifications not enabled, skipping delivery notification for:", title);
    return;
  }

  const body = recipientName
    ? `Your letter "${title}" has been delivered to ${recipientName}!`
    : `Your letter "${title}" has been delivered!`;

  try {
    new Notification("📬 Letter Delivered!", {
      body,
      icon: "/favicon.ico",
      tag: `letter-${title}`,
    });
  } catch (err) {
    console.error("Failed to send notification:", err);
  }
}

export function scheduleLetterNotification(title: string, deliveryDate: string, recipientName?: string) {
  if (!isNotificationEnabled()) {
    console.log("Notifications not enabled, skipping schedule for:", title);
    return;
  }

  const delay = new Date(deliveryDate).getTime() - Date.now();
  if (delay <= 0) {
    sendLetterDeliveryNotification(title, recipientName);
    return;
  }

  setTimeout(() => {
    sendLetterDeliveryNotification(title, recipientName);
  }, delay);
}
