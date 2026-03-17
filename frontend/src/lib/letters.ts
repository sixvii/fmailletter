import { apiRequest } from "./api";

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
  senderName?: string;
  senderAvatarUrl?: string;
  recipientPhone?: string;
  recipientName?: string;
  status: "sent" | "delivered";
  attachments?: LetterAttachment[];
  isSender?: boolean;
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

export async function fetchSentLetters(): Promise<Letter[]> {
  const data = await apiRequest<{ letters: Letter[] }>("/letters/sent", { auth: true });
  return data.letters;
}

export async function fetchReceivedLetters(): Promise<Letter[]> {
  const data = await apiRequest<{ letters: Letter[] }>("/letters/received", { auth: true });
  return data.letters;
}

export async function fetchLetter(id: string): Promise<Letter> {
  const data = await apiRequest<{ letter: Letter }>(`/letters/${id}`, { auth: true });
  return data.letter;
}

export async function fetchReplies(letterId: string): Promise<Letter[]> {
  const data = await apiRequest<{ replies: Letter[] }>(`/letters/${letterId}/replies`, { auth: true });
  return data.replies;
}

export interface CreateLetterInput {
  title: string;
  body: string;
  deliveryDate: string;
  isLocked: boolean;
  recipientName: string;
  recipientPhone?: string;
  attachments?: LetterAttachment[];
  replyTo?: string;
}

export async function createLetter(input: CreateLetterInput): Promise<Letter> {
  const data = await apiRequest<{ letter: Letter }>("/letters", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return data.letter;
}

export async function deleteLetter(id: string): Promise<void> {
  await apiRequest(`/letters/${id}`, { method: "DELETE", auth: true });
}

export async function markLetterRead(id: string): Promise<void> {
  try {
    await apiRequest(`/letters/${id}/read`, { method: "PATCH", auth: true });
  } catch {
    // non-critical — ignore errors
  }
}

export async function fetchUnreadCount(): Promise<number> {
  try {
    const data = await apiRequest<{ count: number }>("/letters/received/unread-count", { auth: true });
    return data.count;
  } catch {
    return 0;
  }
}


