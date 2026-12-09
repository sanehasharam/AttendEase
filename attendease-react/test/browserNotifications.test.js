import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  getAttendanceAlertCategory,
  getAttendanceAlertTransitions,
  isBrowserNotificationStateMap,
} from '../src/browserNotifications.js'

test('classifies low, approaching, and safe attendance at the 75% threshold', () => {
  assert.equal(getAttendanceAlertCategory(74.99), 'below')
  assert.equal(getAttendanceAlertCategory(75), 'approaching')
  assert.equal(getAttendanceAlertCategory(79), 'approaching')
  assert.equal(getAttendanceAlertCategory(80), 'safe')
})

test('emits only new low or approaching states, not repeated or safe states', () => {
  const previous = {
    java: { category: 'safe' },
    stats: { category: 'below' },
    dbms: { category: 'approaching' },
  }
  const current = {
    java: { category: 'approaching', percentage: 78, subjectName: 'Java' },
    stats: { category: 'below', percentage: 60, subjectName: 'Statistics' },
    dbms: { category: 'safe', percentage: 82, subjectName: 'DBMS' },
    newSubject: { category: 'below', percentage: 50, subjectName: 'New subject' },
  }

  assert.deepEqual(getAttendanceAlertTransitions(previous, current), [
    { subjectId: 'java', category: 'approaching', percentage: 78, subjectName: 'Java' },
    { subjectId: 'newSubject', category: 'below', percentage: 50, subjectName: 'New subject' },
  ])
})

test('validates persisted notification state maps', () => {
  assert.equal(isBrowserNotificationStateMap({ student1: { java: { category: 'below' } } }), true)
  assert.equal(isBrowserNotificationStateMap({ student1: { java: { category: 'unknown' } } }), false)
  assert.equal(isBrowserNotificationStateMap([]), false)
})
