const lunar = require('..')

// Set the date once here, or run: npm run demo -- 2026-01-03
const date = process.argv[2] || '2026-04-16'
const result = lunar.day(date)
const [year, month] = date.split('-').map(Number)
const monthDays = lunar.month(year, month)
const gregorianDate = lunar.formatKhmerGregorianDate(date)
const isSil = lunar.isSilDay(date)
const isKor = lunar.isKorDay(date)

console.log(lunar.formatKhmer(date))
console.log(gregorianDate)
console.log(`Uposatha: ${result.isUposatha}`)
console.log(`Days this month: ${monthDays.length}`)
console.log(`ថ្ងៃសីល: ${isSil}`)
console.log(`ថ្ងៃកោរ: ${isKor}`)
console.log(`${gregorianDate} ជា${isSil ? 'ថ្ងៃសីល' : isKor ? 'ថ្ងៃកោរ' : 'ថ្ងៃធម្មតា'}`)
