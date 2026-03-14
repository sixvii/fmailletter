import { useEffect } from "react";
import { useAuth } from "./use-auth";
import { apiRequest } from "@/lib/api";

const ACCENT_KEY = "app_accent_color";
const DEFAULT_ACCENT = "#131313";

function normalizeAccentColor(value?: string | null): string {
  if (!value) return DEFAULT_ACCENT;
  const color = value.trim();

  // Supports saved hex values like #5C1A2A
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return color;
  }

  // Backward compatibility for legacy values like "27 76% 60%"
  if (/^\d{1,3}\s+\d{1,3}%\s+\d{1,3}%$/.test(color)) {
    return `hsl(${color})`;
  }

  // Keep valid CSS color strings if they were stored in the profile
  if (/^(hsl\(|rgb\(|var\(|[a-zA-Z]+$)/.test(color)) {
    return color;
  }

  return DEFAULT_ACCENT;
}

export function getAccentColor(): string {
  return normalizeAccentColor(localStorage.getItem(ACCENT_KEY));
}

export function applyAccentColor(colorValue: string) {
  const color = normalizeAccentColor(colorValue);
  const root = document.documentElement;
  root.style.setProperty("--letter-accent", color);
  localStorage.setItem(ACCENT_KEY, color);
}

export async function saveAccentColor(colorValue: string, userId?: string) {
  const color = normalizeAccentColor(colorValue);
  applyAccentColor(color);
  if (userId) {
    await apiRequest("/profiles/me", {
      method: "PUT",
      auth: true,
      body: JSON.stringify({ accent_color: color }),
    });
  }
}

export function useAccentColor() {
  const { profile } = useAuth();

  useEffect(() => {
    const color = profile?.accent_color || getAccentColor();
    applyAccentColor(color);
  }, [profile?.accent_color]);
}

// Preset colors for quick selection
export const ACCENT_PRESETS = [
  { name: "Charcoal", hex: "#131313" },
  { name: "Burgundy", hex: "#5C1A2A" },
  { name: "Navy", hex: "#1A3A5D" },
  { name: "Forest", hex: "#195C3A" },
  { name: "Olive", hex: "#4A4520" },
  { name: "Burnt Orange", hex: "#5C3A1A" },
  { name: "Clay", hex: "#C86831" },
  { name: "Mahogany", hex: "#5C2A1A" },
  { name: "Tan", hex: "#5C4A1A" },
];
