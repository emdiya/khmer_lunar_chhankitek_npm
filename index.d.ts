export interface LunarDay {
  date:string
  lunarDay:number
  phase:'waxing'|'waning'
  lunarMonth:{index:number,name:string,isLeapMonth:boolean,lengthDays:number}
  khmerMonth:string
  isUposatha:boolean
  isFullMoon:boolean
  isNewMoon:boolean
  beYear:number
  isKorDay:boolean
  formatted:string
}
export function day(date:string):LunarDay
export function month(year:number,month:number):LunarDay[]
export function year(year:number):LunarDay[]
export function isSilDay(date:string):boolean
export function isKorDay(date:string):boolean
export function formatKhmer(date:string):string
export function formatKhmerGregorianDate(date:string):string
