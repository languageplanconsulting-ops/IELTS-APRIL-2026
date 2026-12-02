// When the app re-checks a saved sign-in on page load, which answers really mean "signed out"?
//
// Only these: the token is bad or expired (400 / 401 / 403), or the account's course access has
// ended (the server sends that as a 500 with a known message). Anything else — no network, a
// cold start, a 502 — is temporary, and the saved sign-in must be kept so a reload works.

const ACCESS_ENDED = /access is inactive|access has expired|trial email has already been used|profile not found|does not have an app profile/i

export const isRejectedSignIn = (status: number, message = '') => {
  if (status === 400 || status === 401 || status === 403) return true
  return status >= 500 && ACCESS_ENDED.test(message)
}

/** Thai text for the sign-in screen when access has ended; empty for a plain expired token. */
export const accessEndedMessage = (message = '') => {
  if (/access has expired/i.test(message)) return 'สิทธิ์ใช้งานของบัญชีนี้หมดอายุแล้ว กรุณาติดต่อแอดมิน'
  if (/access is inactive/i.test(message)) return 'บัญชีนี้ยังไม่ได้เปิดสิทธิ์ใช้งาน กรุณาติดต่อแอดมิน'
  if (/trial email has already been used/i.test(message)) return 'อีเมลนี้ใช้ทดลองฟรีไปแล้ว'
  return ''
}
