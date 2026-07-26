/* ==========================================================================
   Intelligent Search & Sorting Algorithms Engine
   Linear Search O(N) & Binary Search O(log N) with visual execution traces
   ========================================================================== */

/**
 * Linear Search Implementation - O(N) Time Complexity
 * @param {Array} records - Student records array
 * @param {String} query - Term to search (Roll No, Name, Branch, Campus, Mobile, Student Type)
 * @returns {Object} { foundRecord, comparisons, timeTaken, steps }
 */
function performLinearSearch(records, query) {
  const startTime = performance.now();
  const q = query.trim().toLowerCase();
  let comparisons = 0;
  const steps = [];
  let foundRecord = null;

  steps.push(`Initiating Linear Search O(N) across ${records.length} records for term: "${query}"`);

  for (let i = 0; i < records.length; i++) {
    comparisons++;
    const s = records[i];
    steps.push(`[Step ${comparisons}] Checking Index ${i}: Roll ${s.rollNo} | Name "${s.name}" | Campus ${s.campus}`);

    const matchRoll = s.rollNo.toLowerCase().includes(q);
    const matchName = s.name.toLowerCase().includes(q);
    const matchBranch = s.branch.toLowerCase().includes(q);
    const matchCampus = s.campus.toLowerCase().includes(q);
    const matchType = s.studentType.toLowerCase().includes(q);
    const matchMobile = s.mobile.includes(q);

    if (matchRoll || matchName || matchBranch || matchCampus || matchType || matchMobile) {
      foundRecord = s;
      steps.push(`✔ MATCH FOUND at Index ${i}! Total Comparisons: ${comparisons}`);
      break;
    }
  }

  if (!foundRecord) {
    steps.push(`✖ Record not found after scanning all ${records.length} items. Total Comparisons: ${comparisons}`);
  }

  const endTime = performance.now();
  const timeTaken = (endTime - startTime).toFixed(3);

  return {
    foundRecord,
    comparisons,
    timeTaken,
    steps,
    algorithm: 'Linear Search O(N)'
  };
}

/**
 * Binary Search Implementation - O(log N) Time Complexity
 * Note: Operates on array sorted by Roll Number!
 * @param {Array} records - Student records array
 * @param {String} rollNoQuery - Roll number to search
 * @returns {Object} { foundRecord, comparisons, timeTaken, steps }
 */
function performBinarySearch(records, rollNoQuery) {
  const startTime = performance.now();
  const q = rollNoQuery.trim().toUpperCase();
  let comparisons = 0;
  const steps = [];
  let foundRecord = null;

  // Clone and sort records by Roll Number
  const sortedRecords = [...records].sort((a, b) => a.rollNo.localeCompare(b.rollNo));

  steps.push(`Initiating Binary Search O(log N). Array pre-sorted by Roll Number (${sortedRecords.length} records). Target: "${q}"`);

  let low = 0;
  let high = sortedRecords.length - 1;

  while (low <= high) {
    comparisons++;
    const mid = Math.floor((low + high) / 2);
    const midRoll = sortedRecords[mid].rollNo.toUpperCase();

    steps.push(`[Step ${comparisons}] Search Range [Low: ${low}, High: ${high}] -> Mid Index ${mid} (Roll: ${midRoll})`);

    if (midRoll === q || midRoll.includes(q)) {
      foundRecord = sortedRecords[mid];
      steps.push(`✔ MATCH FOUND at Mid Index ${mid} (Roll: ${midRoll})! Total Comparisons: ${comparisons}`);
      break;
    } else if (midRoll < q) {
      steps.push(`  ↳ Target "${q}" > Mid "${midRoll}". Adjusting Low = Mid + 1 (${mid + 1})`);
      low = mid + 1;
    } else {
      steps.push(`  ↳ Target "${q}" < Mid "${midRoll}". Adjusting High = Mid - 1 (${mid - 1})`);
      high = mid - 1;
    }
  }

  if (!foundRecord) {
    steps.push(`✖ Target "${q}" not found in sorted record array. Total Comparisons: ${comparisons}`);
  }

  const endTime = performance.now();
  const timeTaken = (endTime - startTime).toFixed(3);

  return {
    foundRecord,
    comparisons,
    timeTaken,
    steps,
    algorithm: 'Binary Search O(log N)'
  };
}

/**
 * Sort Records Array by Criteria
 * @param {Array} records - Array of students
 * @param {String} sortKey - 'roll-asc', 'roll-desc', 'name-asc', 'cgpa-desc', 'cgpa-asc'
 */
function sortStudentRecords(records, sortKey) {
  const copy = [...records];
  switch (sortKey) {
    case 'roll-asc':
      return copy.sort((a, b) => a.rollNo.localeCompare(b.rollNo));
    case 'roll-desc':
      return copy.sort((a, b) => b.rollNo.localeCompare(a.rollNo));
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'cgpa-desc':
      return copy.sort((a, b) => parseFloat(b.cgpa) - parseFloat(a.cgpa));
    case 'cgpa-asc':
      return copy.sort((a, b) => parseFloat(a.cgpa) - parseFloat(b.cgpa));
    default:
      return copy;
  }
}
