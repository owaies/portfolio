import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isEmailWithinByteLimit } from './contact-validation.mjs'

test('accepts an ASCII email within the byte limit', () => {
  assert.equal(isEmailWithinByteLimit('person@example.com'), true)
})

test('accepts an address at exactly 254 UTF-8 bytes', () => {
  const email = `a@${'é'.repeat(124)}.com`
  assert.equal(new TextEncoder().encode(email).byteLength, 254)
  assert.equal(isEmailWithinByteLimit(email), true)
})

test('rejects an address at 255 UTF-8 bytes', () => {
  const email = `a@${'é'.repeat(124)}.comx`
  assert.equal(new TextEncoder().encode(email).byteLength, 255)
  assert.equal(isEmailWithinByteLimit(email), false)
})

test('rejects non-string email values', () => {
  for (const value of [null, undefined, 123, {}, ['person@example.com']]) {
    assert.equal(isEmailWithinByteLimit(value), false)
  }
})
