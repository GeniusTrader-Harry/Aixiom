// Enrolments create course cards; a material alone must never create one.
export function studentCourseView(enrollments, materials, studentId) {
  const bySubject = new Map()
  const personalMaterials = []
  for (const { subject_id, subjects } of enrollments) {
    if (subjects) bySubject.set(subject_id, { ...subjects, id: subject_id, materials: [] })
  }
  for (const material of materials) {
    if (material.student_id != null && material.student_id !== studentId) continue
    const course = bySubject.get(material.subject_id)
    if (course) course.materials.push(material)
    else if (material.student_id === studentId) personalMaterials.push(material)
  }
  const courses = [...bySubject.values()].sort((a, b) => a.name_en.localeCompare(b.name_en))
  return { courses, personalMaterials }
}
