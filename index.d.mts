export type LunarPhase = 'waxing' | 'waning'
export interface LunarMonth {
  index: number
  name: string
  isLeapMonth: boolean
  lengthDays: number
}
export interface LunarDay {
  date: string
  lunarDay: number
  phase: LunarPhase
  lunarMonth: LunarMonth
  khmerMonth: string
  isUposatha: boolean
  isFullMoon: boolean
  isNewMoon: boolean
  beYear: number
  isKorDay: boolean
  formatted: string
}
export interface FormatOptions {
  /** Default: khmr. This changes digits; Khmer wording remains unchanged. */
  numberingSystem?: 'khmr' | 'latn'
}
export interface TimeZoneOptions {
  /** Required, e.g. Asia/Phnom_Penh, UTC, or America/New_York. */
  timeZone: string
}
/** Gregorian civil dates in YYYY-MM-DD format, within 1900–2100. */
export function day(date: string): LunarDay
export function month(year: number, month: number): LunarDay[]
export function year(year: number): LunarDay[]
export function isSilDay(date: string): boolean
export function isKorDay(date: string): boolean
export function formatKhmer(date: string, options?: FormatOptions): string
export function formatKhmerGregorianDate(date: string, options?: FormatOptions): string
/** Convert an instant to a supported civil date in the explicit timezone. */
export function toISODate(value: Date | number, options: TimeZoneOptions): string
export function fromDate(value: Date | number, options: TimeZoneOptions): LunarDay

declare const api: { day: typeof day; month: typeof month; year: typeof year; isSilDay: typeof isSilDay; isKorDay: typeof isKorDay; formatKhmer: typeof formatKhmer; formatKhmerGregorianDate: typeof formatKhmerGregorianDate; toISODate: typeof toISODate; fromDate: typeof fromDate }
export default api
