/* ==========================================================================
   Storage Manager & Initial State Configuration
   Handles persistence via localStorage and initial zero-record state.
   ========================================================================== */

const STORAGE_KEYS = {
  STUDENTS: 'ssrm_students_records_v2',
  ACTIVITY: 'ssrm_recent_activity_v2',
  SESSION: 'ssrm_auth_session_v2',
  THEME: 'ssrm_app_theme_v2'
};

// Extensible Campus Registry Architecture
const CAMPUSES = [
  { name: 'KIET', code: 'B2', label: 'KIET Main Campus' },
  { name: 'KIET+', code: '6Q', label: 'KIET+ Campus' }
];

// Branch Mapping
const BRANCHES = [
  { name: 'Artificial Intelligence and Data Science', shortName: 'AID', code: '45' },
  { name: 'Artificial Intelligence and Machine Learning', shortName: 'AIML', code: '42' },
  { name: 'Artificial Intelligence', shortName: 'AI', code: '43' },
  { name: 'Data Science', shortName: 'DS', code: '44' },
  { name: 'Cyber Security', shortName: 'Cyber Security', code: '46' }
];

// Helper to retrieve Campus by name or code
function getCampusByCode(code) {
  return CAMPUSES.find(c => c.code.toUpperCase() === code.toUpperCase());
}

function getCampusByName(name) {
  return CAMPUSES.find(c => c.name.toUpperCase() === name.toUpperCase());
}

// Helper to retrieve Branch by name or code
function getBranchByCode(code) {
  return BRANCHES.find(b => b.code === code);
}

function getBranchByName(name) {
  return BRANCHES.find(b => b.name.toUpperCase() === name.toUpperCase());
}

// Get All Student Records (Initial state = Empty array [])
function getStudentRecords() {
  const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse student storage:", e);
    return [];
  }
}

// Save Student Records
function saveStudentRecords(records) {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(records));
}

// Recent Activity Log Manager
function getActivityLogs() {
  const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function logActivity(action, details) {
  const logs = getActivityLogs();
  const newEntry = {
    id: Date.now(),
    action: action,
    details: details,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };
  logs.unshift(newEntry);
  // Keep last 25 logs
  if (logs.length > 25) logs.pop();
  localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(logs));
}

function clearActivityLogsStorage() {
  localStorage.removeItem(STORAGE_KEYS.ACTIVITY);
}

// Metric Statistics Computation
function calculateDashboardStats() {
  const students = getStudentRecords();
  if (students.length === 0) {
    return {
      totalStudents: 0,
      highestCGPA: '0.00',
      lowestCGPA: '0.00',
      averageCGPA: '0.00',
      activeBranches: 0,
      campusDistribution: { KIET: 0, 'KIET+': 0 },
      typeDistribution: { 'Day Scholar': 0, Hosteller: 0 },
      branchDistribution: {},
      semDistribution: {}
    };
  }

  let totalCGPA = 0;
  let highest = 0;
  let lowest = 10;

  const campusDist = { KIET: 0, 'KIET+': 0 };
  const typeDist = { 'Day Scholar': 0, Hosteller: 0 };
  const branchDist = {};
  const semDist = {};

  students.forEach(s => {
    const cgpa = parseFloat(s.cgpa) || 0;
    totalCGPA += cgpa;
    if (cgpa > highest) highest = cgpa;
    if (cgpa < lowest) lowest = cgpa;

    // Campus
    if (campusDist[s.campus] !== undefined) campusDist[s.campus]++;
    else campusDist[s.campus] = 1;

    // Type
    if (typeDist[s.studentType] !== undefined) typeDist[s.studentType]++;
    else typeDist[s.studentType] = 1;

    // Branch
    branchDist[s.branch] = (branchDist[s.branch] || 0) + 1;

    // Sem
    semDist[s.semester] = (semDist[s.semester] || 0) + 1;
  });

  const avg = totalCGPA / students.length;

  return {
    totalStudents: students.length,
    highestCGPA: highest.toFixed(2),
    lowestCGPA: lowest.toFixed(2),
    averageCGPA: avg.toFixed(2),
    activeBranches: Object.keys(branchDist).length,
    campusDistribution: campusDist,
    typeDistribution: typeDist,
    branchDistribution: branchDist,
    semDistribution: semDist
  };
}
