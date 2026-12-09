import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createStudentProfile,
  initialData,
  isApplicationData,
  isStudentProfile,
  studentProfileImages,
  updateStudentProfile,
} from '../src/data.js'

test('creates student profile defaults from stored account data and image arrays', () => {
  const students = initialData.users.filter((user) => user.role === 'student')
  const profiles = students.map((student) => createStudentProfile(student, initialData.users, initialData.classes))

  assert.equal(profiles[0].email, 'saneha.sharma@example.edu')
  assert.deepEqual(profiles.map((profile) => profile.image), [
    studentProfileImages[0],
    studentProfileImages[1],
    studentProfileImages[2],
    studentProfileImages[0],
    studentProfileImages[1],
    studentProfileImages[2],
  ])
})

test('updates profile fields in application data without changing attendance', () => {
  const original = structuredClone(initialData)
  const updatedProfile = {
    ...createStudentProfile(original.users[1], original.users, original.classes),
    email: 'new.address@example.edu',
    semester: '4',
  }
  const updated = updateStudentProfile(original, 'Sanehasharma', updatedProfile)

  assert.equal(updated.users[1].email, 'new.address@example.edu')
  assert.equal(updated.users[1].semester, '4')
  assert.deepEqual(updated.attendanceRecords, original.attendanceRecords)
  assert.equal(original.users[1].email, 'saneha.sharma@example.edu')
  assert.equal(isApplicationData(updated), true)
})

test('rejects invalid profiles and non-student accounts', () => {
  const student = initialData.users[1]
  const profile = createStudentProfile(student, initialData.users, initialData.classes)

  assert.equal(isStudentProfile({ ...profile, email: 'invalid' }), false)
  assert.equal(isStudentProfile({ ...profile, semester: '13' }), false)
  assert.throws(() => updateStudentProfile(initialData, 'admin', profile), /student account could not be found/i)
  assert.throws(() => updateStudentProfile(initialData, student.username, { ...profile, email: 'invalid' }), /valid roll number/i)
})

test('continues to accept older local data without profile fields', () => {
  const legacyData = structuredClone(initialData)
  for (const student of legacyData.users.filter((user) => user.role === 'student')) {
    delete student.rollNo
    delete student.email
    delete student.department
    delete student.semester
    delete student.image
  }

  assert.equal(isApplicationData(legacyData), true)
  const profile = createStudentProfile(legacyData.users[1], legacyData.users, legacyData.classes)
  assert.equal(profile.department, 'CSE AI/ML 3')
  assert.ok(studentProfileImages.includes(profile.image))
})
