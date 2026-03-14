export interface LetterAttachment {
  url: string;
  type: "image" | "video" | "audio" | "document";
  name: string;
}

export interface Letter {
  id: string;
  title: string;
  body: string;
  sentDate: string;
  deliveryDate: string;
  isLocked: boolean;
  isRead?: boolean;
  senderUsername?: string;
  recipientPhone?: string;
  recipientName?: string;
  status: "sent" | "delivered";
  attachments?: LetterAttachment[];
}

export function calculateProgress(sentDate: string, deliveryDate: string): number {
  const now = new Date();
  const sent = new Date(sentDate);
  const delivery = new Date(deliveryDate);
  const total = delivery.getTime() - sent.getTime();
  const elapsed = now.getTime() - sent.getTime();
  if (total <= 0) return 1;
  return Math.min(Math.max(elapsed / total, 0), 1);
}

export function isDelivered(deliveryDate: string): boolean {
  return new Date() >= new Date(deliveryDate);
}

export function getCountdownText(deliveryDate: string): string {
  const now = new Date();
  const delivery = new Date(deliveryDate);
  const diffMs = delivery.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Delivering today";
  if (days === 1) return "Delivers tomorrow";
  return `Delivers in ${days} days`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const SENT_KEY = "sent_letters";
const UNREAD_KEY = "unread_received_ids";
const CURRENT_USER_ID_KEY = "auth_user_id";
const CURRENT_USERNAME_KEY = "auth_username";
const INBOX_BY_USERNAME_KEY = "letters_inbox_by_username";

function getScopedKey(baseKey: string): string {
  const userId = localStorage.getItem(CURRENT_USER_ID_KEY) || "guest";
  return `${baseKey}:${userId}`;
}

function normalizeUsername(value: string | null | undefined): string | null {
  if (!value) return null;
  const normalized = value.trim().replace(/^@+/, "").toLowerCase();
  return normalized || null;
}

function getCurrentUsername(): string | null {
  return normalizeUsername(localStorage.getItem(CURRENT_USERNAME_KEY));
}

function readInboxByUsername(): Record<string, Letter[]> {
  const raw = localStorage.getItem(INBOX_BY_USERNAME_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, Letter[]>;
  } catch {
    return {};
  }
}

function writeInboxByUsername(inbox: Record<string, Letter[]>) {
  localStorage.setItem(INBOX_BY_USERNAME_KEY, JSON.stringify(inbox));
}

function saveReceivedForUsername(username: string, letter: Letter): boolean {
  const inbox = readInboxByUsername();
  const existing = inbox[username] || [];
  if (existing.some((l) => l.id === letter.id)) {
    return false;
  }
  inbox[username] = [letter, ...existing];
  writeInboxByUsername(inbox);
  return true;
}

export function getSentLetters(): Letter[] {
  const raw = localStorage.getItem(getScopedKey(SENT_KEY));
  return raw ? JSON.parse(raw) : [];
}

export function saveSentLetter(letter: Letter) {
  const letters = getSentLetters();
  letters.unshift(letter);
  localStorage.setItem(getScopedKey(SENT_KEY), JSON.stringify(letters));
}

export function deleteSentLetter(id: string) {
  const letters = getSentLetters().filter((l) => l.id !== id);
  localStorage.setItem(getScopedKey(SENT_KEY), JSON.stringify(letters));
}

export function deleteReceivedLetter(id: string) {
  const username = getCurrentUsername();
  if (!username) return;
  const inbox = readInboxByUsername();
  const letters = (inbox[username] || []).filter((l) => l.id !== id);
  inbox[username] = letters;
  writeInboxByUsername(inbox);
}
export function getReceivedLetters(): Letter[] {
  const username = getCurrentUsername();
  if (!username) return [];
  const inbox = readInboxByUsername();
  return inbox[username] || [];
}

export function saveReceivedLetter(letter: Letter) {
  const username = getCurrentUsername();
  if (!username) return;
  saveReceivedForUsername(username, letter);
}

export function getUnreadCount(): number {
  const raw = localStorage.getItem(getScopedKey(UNREAD_KEY));
  const ids: string[] = raw ? JSON.parse(raw) : [];
  return ids.length;
}

export function addUnreadId(id: string) {
  const raw = localStorage.getItem(getScopedKey(UNREAD_KEY));
  const ids: string[] = raw ? JSON.parse(raw) : [];
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(getScopedKey(UNREAD_KEY), JSON.stringify(ids));
  }
}

export function clearUnread() {
  localStorage.setItem(getScopedKey(UNREAD_KEY), JSON.stringify([]));
}

export function clearAllLetters() {
  localStorage.removeItem(getScopedKey(SENT_KEY));
  localStorage.removeItem(getScopedKey(UNREAD_KEY));

  const username = getCurrentUsername();
  if (!username) return;
  const inbox = readInboxByUsername();
  delete inbox[username];
  writeInboxByUsername(inbox);
}

export function markLetterAsRead(letterId: string) {
  const username = getCurrentUsername();
  if (!username) return;

  // Mark as read in received letters
  const inbox = readInboxByUsername();
  const letters = inbox[username] || [];
  const updated = letters.map((l) =>
    l.id === letterId ? { ...l, isRead: true } : l
  );
  inbox[username] = updated;
  writeInboxByUsername(inbox);

  // Also update in sent letters to reflect read status
  const sent = getSentLetters();
  const sentUpdated = sent.map((l) =>
    l.id === letterId ? { ...l, isRead: true } : l
  );
  localStorage.setItem(getScopedKey(SENT_KEY), JSON.stringify(sentUpdated));
}

// Check sent letters and move delivered ones to received
export function processDeliveries(): Letter[] {
  const sent = getSentLetters();
  const newlyDelivered: Letter[] = [];
  const currentUsername = getCurrentUsername();

  // Deliver letters to recipient inbox, keep all letters in sender's sent list.
  const updatedSent: Letter[] = [];
  for (const letter of sent) {
    const nowDelivered = letter.status === "delivered" || isDelivered(letter.deliveryDate);
    
    const delivered = { ...letter, status: nowDelivered ? ("delivered" as const) : letter.status, isLocked: nowDelivered ? false : letter.isLocked };
    updatedSent.push(delivered);

    if (nowDelivered) {
      const recipientUsername = normalizeUsername(letter.recipientName) || currentUsername;
      if (recipientUsername && saveReceivedForUsername(recipientUsername, delivered)) {
        newlyDelivered.push(delivered);
        if (recipientUsername === currentUsername) {
          addUnreadId(delivered.id);
        }
      }
    }
  }

  localStorage.setItem(getScopedKey(SENT_KEY), JSON.stringify(updatedSent));

  return newlyDelivered;
}
