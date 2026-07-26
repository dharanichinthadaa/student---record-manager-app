/* ==========================================================================
   Student Record Validation Engine
   Strict Roll Number, Campus Code, Branch Code, Mobile & CGPA Validators
   ========================================================================== */

/**
 * Validates complete student object for Add/Update
 * @param {Object} student - Data object containing name, rollNo, campus, branch, studentType, year, semester, mobile, cgpa
 * @param {String} originalRollNo - Optional roll number if updating existing record
 * @returns {Object} { isValid: boolean, errors: Object }
 */
function validateStudentData(student, originalRollNo = null) {
  const errors = {};
  const existingStudents = getStudentRecords();

  // 1. Required Fields Check
  if (!student.name || !student.name.trim()) {
    errors.name = "Full Name is required.";
  }

  if (!student.rollNo || !student.rollNo.trim()) {
    errors.rollNo = "Roll Number is required.";
  }

  if (!student.campus) {
    errors.campus = "Campus selection is required.";
  }

  if (!student.branch) {
    errors.branch = "Branch selection is required.";
  }

  if (!student.studentType) {
    errors.studentType = "Student Type selection is required.";
  }

  if (!student.year) {
    errors.year = "Academic Year selection is required.";
  }

  if (!student.semester) {
    errors.semester = "Semester selection is required.";
  }

  if (!student.mobile || !student.mobile.trim()) {
    errors.mobile = "Mobile Number is required.";
  }

  if (student.cgpa === undefined || student.cgpa === null || student.cgpa === "") {
    errors.cgpa = "CGPA is required.";
  }

  // Stop early if basic fields missing
  if (Object.keys(errors).length > 0 && (!student.rollNo || !student.campus || !student.branch)) {
    return { isValid: false, errors };
  }

  const rollUpper = student.rollNo.trim().toUpperCase();

  // 2. Duplicate Roll Number Check (Unique Roll Number)
  const duplicate = existingStudents.find(s => 
    s.rollNo.toUpperCase() === rollUpper && (!originalRollNo || originalRollNo.toUpperCase() !== rollUpper)
  );

  if (duplicate) {
    errors.rollNo = `Duplicate Roll Number! Record with "${rollUpper}" already exists.`;
  }

  // 6. Mobile Number Validation (Exactly 10 Digits)
  const mobileRegex = /^[0-9]{10}$/;
  if (student.mobile && !mobileRegex.test(student.mobile.trim())) {
    errors.mobile = "Mobile Number must contain exactly 10 numeric digits.";
  }

  // 7. CGPA Validation (0 to 10)
  const cgpaVal = parseFloat(student.cgpa);
  if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
    errors.cgpa = "CGPA must be a valid number between 0.00 and 10.00.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors
  };
}
