import test from 'node:test'
import assert from 'node:assert/strict'
import { studentCourseView } from '../src/utils/studentCourses.js'

const student = 'student-one'
const maths = { subject_id: 'alevel-maths', subjects: { name_en: 'A-Level Mathematics', name_zh: 'A-Level 数学' } }
const econ = { subject_id: 'alevel-econ', subjects: { name_en: 'A-Level Economics', name_zh: 'A-Level 经济学' } }
const homework = { id: 'maths-hw', subject_id: maths.subject_id, student_id: null }
const economicsNotes = { id: 'econ-notes', subject_id: econ.subject_id, student_id: null }

test('a single enrolment shows the exact subject even if a sibling subject has materials', () => {
  const { courses } = studentCourseView([maths], [economicsNotes, homework], student)
  assert.deepEqual(courses, [{ ...maths.subjects, id: maths.subject_id, materials: [homework] }])
})

test('two A-Level subjects stay separate, including a subject with no materials', () => {
  const { courses } = studentCourseView([maths, econ], [homework], student)
  assert.deepEqual(courses.map((s) => [s.id, s.materials]), [[econ.subject_id, []], [maths.subject_id, [homework]]])
})

test('direct shares outside enrolments do not create courses or expose other students’ work', () => {
  const personal = { ...economicsNotes, student_id: student }
  const unassignedSubject = { id: 'personal-note', student_id: student, subject_id: null }
  const someoneElses = { ...homework, student_id: 'another-student' }
  const { courses, personalMaterials } = studentCourseView([], [homework, personal, someoneElses, unassignedSubject], student)
  assert.deepEqual(courses, [])
  assert.deepEqual(personalMaterials, [personal, unassignedSubject])
  const enrolled = studentCourseView([econ], [personal, { ...personal, student_id: 'another-student' }], student)
  assert.deepEqual(enrolled.courses[0].materials, [personal])
  assert.deepEqual(enrolled.personalMaterials, [])
})
