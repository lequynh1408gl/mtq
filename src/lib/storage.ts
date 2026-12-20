import type { ArchiveRecord } from "../types";

const ARCHIVE_KEY = "mtq_thu_tich_records_v1";

export function loadArchiveRecords(): ArchiveRecord[] {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArchiveRecord(record: ArchiveRecord): ArchiveRecord[] {
  const current = loadArchiveRecords();
  const updated = [record, ...current].slice(0, 50);
  try {
    window.localStorage.setItem(ARCHIVE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function deleteArchiveRecord(id: string): ArchiveRecord[] {
  const updated = loadArchiveRecords().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(ARCHIVE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllArchiveRecords(): void {
  try {
    window.localStorage.removeItem(ARCHIVE_KEY);
  } catch {
    // Ignore
  }
}
