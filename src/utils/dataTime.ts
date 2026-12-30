import { YouBikeStation } from '../types';

/** 官方資料超過這個分鐘數沒有更新，就提醒使用者 */
export const STALE_MINUTES = 15;

/**
 * 各縣市時間格式不同，皆為台灣時間：
 * 台北 "2026-12-30 17:56:02"、新北 "20261230T165904"、桃園 "20261230175602"
 */
export function parseStationTime(raw: string): Date | null {
  const d = (raw || '').replace(/\D/g, '');
  if (d.length < 14) return null;
  const date = new Date(
    `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(8, 10)}:${d.slice(10, 12)}:${d.slice(12, 14)}+08:00`
  );
  return isNaN(date.getTime()) ? null : date;
}

export function formatStationTime(raw: string): string {
  const date = parseStationTime(raw);
  return date ? date.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false }) : raw || '未提供';
}

export interface DataFreshness {
  /** 官方資料時間，例如 "18:24" */
  timeText: string;
  minutesAgo: number;
  isStale: boolean;
}

/** 以整批站點中最新的時間，判斷官方資料多久沒更新 */
export function getDataFreshness(stations: YouBikeStation[] | undefined, now: number): DataFreshness | null {
  let newest = 0;
  for (const station of stations ?? []) {
    newest = Math.max(newest, parseStationTime(station.mday)?.getTime() ?? 0);
  }
  if (!newest) return null;
  const minutesAgo = Math.max(0, Math.floor((now - newest) / 60000));
  const sameDay = (t: number) => new Date(t).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
  const timeText = new Date(newest).toLocaleString('zh-TW', {
    timeZone: 'Asia/Taipei',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    ...(sameDay(newest) === sameDay(now) ? {} : { month: 'numeric', day: 'numeric' }),
  });
  return { timeText, minutesAgo, isStale: minutesAgo > STALE_MINUTES };
}
