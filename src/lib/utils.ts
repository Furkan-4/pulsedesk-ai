import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Prevents CSV Formula Injection (CWE-1236) when opened in Excel/Sheets
 * by prefixing cells starting with =, +, -, @, tab, or carriage return.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeFilename;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatRelativeTime(isoDate: string, locale: "en" | "tr"): string {
  const date = new Date(isoDate);
  const diffMin = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
  if (diffMin < 60) {
    return locale === "tr" ? `${diffMin} dk önce` : `${diffMin}m ago`;
  }
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) {
    return locale === "tr" ? `${diffHours} sa önce` : `${diffHours}h ago`;
  }
  const diffDays = Math.round(diffHours / 24);
  return locale === "tr" ? `${diffDays} gün önce` : `${diffDays}d ago`;
}
