// src/lib/leads/phone.js
// A phone number as people type it, in international form, or null. Egyptian mobiles in any common writing
// (010…, +20 10…, 0020 10…, +20 010…, Arabic digits), and any other country's number with its code, for
// buyers abroad. The browser and the server use this same check. Pure.
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const EGYPT_MOBILE = /^1[0125]\d{8}$/

export function normalizePhone(value) {
  let digits = String(value ?? '')
    .replace(/[٠-٩]/g, (digit) => ARABIC_DIGITS.indexOf(digit))
    .replace(/[۰-۹]/g, (digit) => PERSIAN_DIGITS.indexOf(digit))
    // Spaces, dashes, dots, brackets and the invisible direction marks a paste can carry
    .replace(/[\s().\-​-‏‪-‮⁦-⁩]/g, '')
  if (digits.startsWith('00')) digits = `+${digits.slice(2)}`
  // الفورم بيعرض +20 جنب الحقل، فممكن الزائر يكتب رقمه من غير الصفر
  if (EGYPT_MOBILE.test(digits)) digits = `+20${digits}`
  if (/^0\d+$/.test(digits)) digits = `+20${digits.slice(1)}`
  if (/^20\d{10}$/.test(digits)) digits = `+${digits}`

  if (digits.startsWith('+20')) {
    // "+20 010…": the local leading zero kept after the country code
    const national = digits.slice(3).replace(/^0/, '')
    return EGYPT_MOBILE.test(national) ? `+20${national}` : null
  }
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null
}
