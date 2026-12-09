import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createStudentProfile,
  getStudentProfileImageUrl,
  initialData,
  isApplicationData,
  isStudentProfile,
  isStudentProfileImage,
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

test('resolves built-in profile images against the app base path without changing uploads', () => {
  const uploadedImage = 'data:image/png;base64,aGVsbG8='

  assert.equal(getStudentProfileImageUrl(studentProfileImages[0]), '/avatars/student-blue.svg')
  assert.equal(getStudentProfileImageUrl(uploadedImage), uploadedImage)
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

test('allows one supported profile image upload and prevents changing it afterward', () => {
  const original = structuredClone(initialData)
  const student = original.users[1]
  const profile = createStudentProfile(student, original.users, original.classes)
  const uploadedImage = 'data:image/png;base64,aGVsbG8='
  const uploadedData = updateStudentProfile(original, student.username, {
    ...profile,
    image: uploadedImage,
  })

  assert.equal(isStudentProfileImage(uploadedImage), true)
  assert.equal(uploadedData.users[1].image, uploadedImage)
  assert.equal(uploadedData.users[1].imageUploaded, true)
  assert.throws(
    () => updateStudentProfile(uploadedData, student.username, {
      ...createStudentProfile(uploadedData.users[1], uploadedData.users, uploadedData.classes),
      image: studentProfileImages[1],
    }),
    /can only be uploaded once/i,
  )
})

test('accepts only limited-size PNG, JPEG, and WebP data images', () => {
  assert.equal(isStudentProfileImage('data:image/jpeg;base64,aGVsbG8='), true)
  assert.equal(isStudentProfileImage('data:image/webp;base64,aGVsbG8='), true)
  assert.equal(isStudentProfileImage('data:image/svg+xml;base64,PHN2Zz4='), false)
  assert.equal(isStudentProfileImage(`data:image/png;base64,${'a'.repeat(1_400_000)}`), false)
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
