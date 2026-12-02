import assert from 'node:assert/strict'
import { accessEndedMessage, isRejectedSignIn } from '../src/authRestore'

// Real sign-outs: the server rejected the token, or the course access ended.
assert.equal(isRejectedSignIn(400, 'Invalid Refresh Token: Refresh Token Not Found'), true)
assert.equal(isRejectedSignIn(401), true)
assert.equal(isRejectedSignIn(403), true)
assert.equal(isRejectedSignIn(500, 'Your access has expired. Please contact your course admin.'), true)
assert.equal(isRejectedSignIn(500, 'Your access is inactive. Please contact your course admin.'), true)
assert.equal(isRejectedSignIn(500, 'This account does not have an app profile yet.'), true)

// Temporary trouble: keep the saved sign-in.
assert.equal(isRejectedSignIn(500, 'Could not reach Supabase.'), false)
assert.equal(isRejectedSignIn(502), false)
assert.equal(isRejectedSignIn(504, ''), false)
assert.equal(isRejectedSignIn(404), false, 'A missing route during a deploy is not a sign-out.')
assert.equal(isRejectedSignIn(429), false)

assert.equal(accessEndedMessage('Your access has expired. Please contact your course admin.'), 'สิทธิ์ใช้งานของบัญชีนี้หมดอายุแล้ว กรุณาติดต่อแอดมิน')
assert.equal(accessEndedMessage('Invalid Refresh Token'), '', 'A plain expired token just shows the sign-in form.')

console.log('auth restore checks passed')
