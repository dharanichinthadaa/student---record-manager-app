/* ==========================================================================
   Main Application Controller & Event Handler Pipeline
   ========================================================================== */

let currentPageNum = 1;
const RECORDS_PER_PAGE = 10;
let currentDeleteRollNo = null;

// Application Bootstrapping
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  
  // Hide splash screen smoothly after load animation
  setTimeout(() => {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.style.opacity = '0';
      splash.style.visibility = 'hidden';
    }
  }, 1600);

  // Check auth session
  if (isAuthenticated()) {
    navigateTo('dashboard');
  } else {
    document.getElementById('login-view').classList.remove('hidden');
  }
});

// Update Roll Validation Hint on Form Changes
function updateRollValidationHint() {
  // Can be expanded to highlight expected prefixes
}

// Clear Add Form Error Messages
function clearAddFormErrors() {
  const errorElements = document.querySelectorAll('#add-student-form .error-msg');
  errorElements.forEach(el => {
    el.textContent = '';
    el.classList.remove('visible');
  });
  const inputs = document.querySelectorAll('#add-student-form input, #add-student-form select');
  inputs.forEach(i => i.classList.remove('input-invalid'));
}

// Clear Update Form Error Messages
function clearUpdateFormErrors() {
  const errorElements = document.querySelectorAll('#update-student-form .error-msg');
  errorElements.forEach(el => {
    el.textContent = '';
    el.classList.remove('visible');
  });
  const inputs = document.querySelectorAll('#update-student-form input, #update-student-form select');
  inputs.forEach(i => i.classList.remove('input-invalid'));
}

// Display Form Field Errors
function displayFormErrors(formId, errors) {
  Object.keys(errors).forEach(key => {
    const errEl = document.getElementById(`err-${formId}-${key}`);
    const inputEl = document.getElementById(`${formId}-${key}`);
    if (errEl) {
      errEl.textContent = errors[key];
      errEl.classList.add('visible');
    }
    if (inputEl) {
      inputEl.classList.add('input-invalid');
    }
  });
}

// Add Student Handler
function handleAddStudent(event) {
  event.preventDefault();
  clearAddFormErrors();

  const student = {
    name: document.getElementById('add-name').value.trim(),
    rollNo: document.getElementById('add-roll').value.trim().toUpperCase(),
    campus: document.getElementById('add-campus').value,
    branch: document.getElementById('add-branch').value,
    studentType: document.getElementById('add-type').value,
    year: document.getElementById('add-year').value,
    semester: document.getElementById('add-semester').value,
    mobile: document.getElementById('add-mobile').value.trim(),
    cgpa: document.getElementById('add-cgpa').value.trim()
  };

  const validation = validateStudentData(student);

  if (!validation.isValid) {
    displayFormErrors('add', validation.errors);
    showToast('Validation failed. Please correct highlighted errors.', 'danger');
    return;
  }

  // Save Student
  const records = getStudentRecords();
  records.push(student);
  saveStudentRecords(records);

  logActivity('Student Created', `Added new student record: ${student.name} (${student.rollNo}) - ${student.campus}`);

  showToast(`Student record for ${student.name} (${student.rollNo}) saved successfully!`, 'success');

  // Reset form
  document.getElementById('add-student-form').reset();

  // Navigate to View Students
  navigateTo('view-students');
}

// Dashboard UI Refresher
function updateDashboardUI() {
  const stats = calculateDashboardStats();
  
  document.getElementById('dash-total-students').textContent = stats.totalStudents;
  document.getElementById('dash-highest-cgpa').textContent = stats.highestCGPA;
  document.getElementById('dash-lowest-cgpa').textContent = stats.lowestCGPA;
  document.getElementById('dash-avg-cgpa').textContent = stats.averageCGPA;
  document.getElementById('dash-total-branches').textContent = `${stats.activeBranches} Specializations`;
  document.getElementById('dash-campus-stat').textContent = `KIET: ${stats.campusDistribution.KIET || 0} | KIET+: ${stats.campusDistribution['KIET+'] || 0}`;
  document.getElementById('dash-type-stat').textContent = `Day Scholar: ${stats.typeDistribution['Day Scholar'] || 0} | Hosteller: ${stats.typeDistribution.Hosteller || 0}`;

  // Recent Activity Log Rendering
  const logs = getActivityLogs();
  const activityContainer = document.getElementById('recent-activity-list');
  if (logs.length === 0) {
    activityContainer.innerHTML = `
      <div class="empty-state-card padding-md">
        <i class="fa-solid fa-clock-rotate-left text-muted"></i>
        <p class="margin-top-sm">No recent activity recorded.</p>
      </div>
    `;
  } else {
    activityContainer.innerHTML = logs.map(l => `
      <div class="activity-item">
        <i class="fa-solid fa-circle-check"></i>
        <div>
          <strong>${l.action}</strong>
          <p>${l.details}</p>
        </div>
        <span class="activity-time">${l.timestamp}</span>
      </div>
    `).join('');
  }

  renderDashboardCharts();
}

function clearActivityLogs() {
  clearActivityLogsStorage();
  updateDashboardUI();
  showToast('Activity logs cleared.', 'info');
}

// View Students Directory Handler (Filtering, Sorting, Pagination)
function renderStudentsTable() {
  const allRecords = getStudentRecords();
  const searchQuery = document.getElementById('view-search-input').value.trim().toLowerCase();
  const filterCampus = document.getElementById('filter-campus').value;
  const filterBranch = document.getElementById('filter-branch').value;
  const filterType = document.getElementById('filter-type').value;
  const filterYear = document.getElementById('filter-year').value;
  const filterSemester = document.getElementById('filter-semester').value;
  const sortKey = document.getElementById('filter-sort').value;

  // Filter Pipeline
  let filtered = allRecords.filter(s => {
    const matchSearch = !searchQuery || 
      s.name.toLowerCase().includes(searchQuery) || 
      s.rollNo.toLowerCase().includes(searchQuery) || 
      s.mobile.includes(searchQuery);

    const matchCampus = !filterCampus || s.campus === filterCampus;
    const matchBranch = !filterBranch || s.branch === filterBranch;
    const matchType = !filterType || s.studentType === filterType;
    const matchYear = !filterYear || s.year === filterYear;
    const matchSem = !filterSemester || s.semester === filterSemester;

    return matchSearch && matchCampus && matchBranch && matchType && matchYear && matchSem;
  });

  // Sort Pipeline
  filtered = sortStudentRecords(filtered, sortKey);

  const tbody = document.getElementById('students-table-body');
  const emptyState = document.getElementById('table-empty-state');
  const paginationBar = document.getElementById('table-pagination');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    paginationBar.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  paginationBar.classList.remove('hidden');

  // Pagination Logic
  const totalRecords = filtered.length;
  const totalPages = Math.ceil(totalRecords / RECORDS_PER_PAGE) || 1;
  if (currentPageNum > totalPages) currentPageNum = totalPages;
  if (currentPageNum < 1) currentPageNum = 1;

  const startIndex = (currentPageNum - 1) * RECORDS_PER_PAGE;
  const endIndex = Math.min(startIndex + RECORDS_PER_PAGE, totalRecords);
  const pageRecords = filtered.slice(startIndex, endIndex);

  document.getElementById('pag-start').textContent = startIndex + 1;
  document.getElementById('pag-end').textContent = endIndex;
  document.getElementById('pag-total').textContent = totalRecords;
  document.getElementById('page-num-display').textContent = `Page ${currentPageNum} of ${totalPages}`;

  document.getElementById('btn-prev-page').disabled = currentPageNum === 1;
  document.getElementById('btn-next-page').disabled = currentPageNum === totalPages;

  // Build Table Rows
  tbody.innerHTML = pageRecords.map(s => {
    const cgpaVal = parseFloat(s.cgpa);
    let cgpaBadgeClass = 'badge-success';
    if (cgpaVal < 7.0) cgpaBadgeClass = 'badge-orange';
    else if (cgpaVal < 8.5) cgpaBadgeClass = 'badge-blue';

    const branchObj = getBranchByName(s.branch);
    const branchShort = branchObj ? branchObj.shortName : s.branch;

    return `
      <tr>
        <td><strong class="text-blue">${s.rollNo}</strong></td>
        <td><strong>${s.name}</strong></td>
        <td><span class="badge badge-teal"><i class="fa-solid fa-building-columns"></i> ${s.campus}</span></td>
        <td><span class="badge badge-secondary" title="${s.branch}">${branchShort}</span></td>
        <td><span class="badge badge-purple">${s.studentType}</span></td>
        <td>${s.year}</td>
        <td><span class="badge badge-secondary">${s.semester}</span></td>
        <td><i class="fa-solid fa-phone text-muted"></i> ${s.mobile}</td>
        <td><span class="badge ${cgpaBadgeClass}">${cgpaVal.toFixed(2)}</span></td>
        <td class="text-center">
          <div class="flex-gap justify-center">
            <button class="btn btn-sm btn-outline-secondary" onclick="viewStudentModal('${s.rollNo}')" title="View Details">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="btn btn-sm btn-outline-secondary" onclick="prepareUpdate('${s.rollNo}')" title="Edit Student">
              <i class="fa-solid fa-user-pen text-blue"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="prepareDelete('${s.rollNo}')" title="Delete Student">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function handleViewFilterChange() {
  currentPageNum = 1;
  renderStudentsTable();
}

function changePage(delta) {
  currentPageNum += delta;
  renderStudentsTable();
}

// View Student Modal Detail Dialog
function viewStudentModal(rollNo) {
  const records = getStudentRecords();
  const student = records.find(s => s.rollNo.toUpperCase() === rollNo.toUpperCase());
  if (!student) return;

  const cgpaVal = parseFloat(student.cgpa).toFixed(2);

  const bodyHTML = `
    <div class="profile-card-header">
      <div class="profile-avatar">${student.name.charAt(0).toUpperCase()}</div>
      <div class="profile-info">
        <h3>${student.name}</h3>
        <p class="text-blue"><strong>Roll No:</strong> ${student.rollNo}</p>
      </div>
    </div>

    <div class="profile-details-grid">
      <div class="detail-item">
        <span>Campus</span>
        <strong><i class="fa-solid fa-building-columns text-teal"></i> ${student.campus}</strong>
      </div>

      <div class="detail-item">
        <span>Branch</span>
        <strong><i class="fa-solid fa-code-branch text-blue"></i> ${student.branch}</strong>
      </div>

      <div class="detail-item">
        <span>Student Type</span>
        <strong><i class="fa-solid fa-house-user text-purple"></i> ${student.studentType}</strong>
      </div>

      <div class="detail-item">
        <span>Academic Year</span>
        <strong>${student.year}</strong>
      </div>

      <div class="detail-item">
        <span>Semester</span>
        <strong>${student.semester}</strong>
      </div>

      <div class="detail-item">
        <span>Mobile Number</span>
        <strong>${student.mobile}</strong>
      </div>

      <div class="detail-item">
        <span>CGPA Score</span>
        <strong class="text-blue">${cgpaVal} / 10.00</strong>
      </div>
    </div>
  `;

  const footerHTML = `
    <button class="btn btn-primary" onclick="closeModal()">Close Profile</button>
  `;

  openModal(`Student Profile: ${student.rollNo}`, bodyHTML, footerHTML);
}

// Intelligent Search Execution Handler
function executeSearch() {
  const query = document.getElementById('search-query-input').value;
  if (!query || !query.trim()) {
    showToast('Please enter a query to search.', 'warning');
    return;
  }

  const selectedAlgo = document.querySelector('input[name="search-algo"]:checked').value;
  const records = getStudentRecords();

  let searchResult = null;
  if (selectedAlgo === 'binary') {
    searchResult = performBinarySearch(records, query);
  } else {
    searchResult = performLinearSearch(records, query);
  }

  // Display Metrics Card
  const metricsCard = document.getElementById('search-metrics-card');
  metricsCard.classList.remove('hidden');

  document.getElementById('search-algo-tag').textContent = searchResult.algorithm;
  document.getElementById('search-comparisons-count').textContent = searchResult.comparisons;
  document.getElementById('search-time-taken').textContent = `${searchResult.timeTaken} ms`;
  document.getElementById('search-result-status').textContent = searchResult.foundRecord ? 'Found' : 'Not Found';

  document.getElementById('search-step-log').innerHTML = searchResult.steps.map(s => `<div>${s}</div>`).join('');

  // Display Result Profile
  const container = document.getElementById('search-result-container');
  if (searchResult.foundRecord) {
    const s = searchResult.foundRecord;
    container.innerHTML = `
      <div class="glass-card border-blue margin-top-lg">
        <div class="profile-card-header">
          <div class="profile-avatar">${s.name.charAt(0)}</div>
          <div class="profile-info">
            <h3>${s.name}</h3>
            <span class="badge badge-blue">Roll No: ${s.rollNo}</span>
          </div>
        </div>

        <div class="profile-details-grid">
          <div class="detail-item"><span>Campus</span><strong>${s.campus}</strong></div>
          <div class="detail-item"><span>Branch</span><strong>${s.branch}</strong></div>
          <div class="detail-item"><span>Student Type</span><strong>${s.studentType}</strong></div>
          <div class="detail-item"><span>Year</span><strong>${s.year}</strong></div>
          <div class="detail-item"><span>Semester</span><strong>${s.semester}</strong></div>
          <div class="detail-item"><span>Mobile</span><strong>${s.mobile}</strong></div>
          <div class="detail-item"><span>CGPA</span><strong class="text-teal">${parseFloat(s.cgpa).toFixed(2)}</strong></div>
        </div>

        <div class="margin-top-md flex-end gap-md">
          <button class="btn btn-outline-secondary" onclick="prepareUpdate('${s.rollNo}')">Edit Record</button>
          <button class="btn btn-outline-danger" onclick="prepareDelete('${s.rollNo}')">Delete Record</button>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="empty-state-card glass-card margin-top-lg">
        <div class="empty-icon"><i class="fa-solid fa-user-slash"></i></div>
        <h3>No matching record found.</h3>
        <p>No student record matches query "${query}" using ${searchResult.algorithm}.</p>
      </div>
    `;
  }
}

// Update Page Helpers
function prepareUpdate(rollNo) {
  navigateTo('update-student');
  document.getElementById('update-search-roll').value = rollNo;
  loadStudentForUpdate();
}

function loadStudentForUpdate() {
  clearUpdateFormErrors();
  const rollNo = document.getElementById('update-search-roll').value.trim();
  if (!rollNo) {
    showToast('Enter Roll Number to search.', 'warning');
    return;
  }

  const records = getStudentRecords();
  const student = records.find(s => s.rollNo.toUpperCase() === rollNo.toUpperCase());

  if (!student) {
    showToast(`No student record found with Roll Number: ${rollNo}`, 'danger');
    document.getElementById('update-form-container').classList.add('hidden');
    return;
  }

  // Pre-fill Update Form
  document.getElementById('update-original-roll').value = student.rollNo;
  document.getElementById('update-target-roll').textContent = `${student.name} (${student.rollNo})`;

  document.getElementById('update-name').value = student.name;
  document.getElementById('update-roll').value = student.rollNo;
  document.getElementById('update-campus').value = student.campus;
  document.getElementById('update-branch').value = student.branch;
  document.getElementById('update-type').value = student.studentType;
  document.getElementById('update-year').value = student.year;
  document.getElementById('update-semester').value = student.semester;
  document.getElementById('update-mobile').value = student.mobile;
  document.getElementById('update-cgpa').value = student.cgpa;

  document.getElementById('update-form-container').classList.remove('hidden');
}

function hideUpdateForm() {
  document.getElementById('update-form-container').classList.add('hidden');
}

function handleUpdateStudent(event) {
  event.preventDefault();
  clearUpdateFormErrors();

  const originalRoll = document.getElementById('update-original-roll').value;

  const updatedData = {
    name: document.getElementById('update-name').value.trim(),
    rollNo: document.getElementById('update-roll').value.trim().toUpperCase(),
    campus: document.getElementById('update-campus').value,
    branch: document.getElementById('update-branch').value,
    studentType: document.getElementById('update-type').value,
    year: document.getElementById('update-year').value,
    semester: document.getElementById('update-semester').value,
    mobile: document.getElementById('update-mobile').value.trim(),
    cgpa: document.getElementById('update-cgpa').value.trim()
  };

  const validation = validateStudentData(updatedData, originalRoll);

  if (!validation.isValid) {
    displayFormErrors('update', validation.errors);
    showToast('Validation failed. Fix highlighted fields.', 'danger');
    return;
  }

  // Confirmation Dialog Modal
  const bodyHTML = `
    <p>Are you sure you want to update student record for <strong>${updatedData.name}</strong> (${updatedData.rollNo})?</p>
  `;
  const footerHTML = `
    <button class="btn btn-outline-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn btn-teal" onclick="commitStudentUpdate()">Confirm Update</button>
  `;
  openModal('Confirm Student Record Update', bodyHTML, footerHTML);

  // Store transient update object
  window.pendingUpdateData = { originalRoll, updatedData };
}

function commitStudentUpdate() {
  closeModal();
  if (!window.pendingUpdateData) return;

  const { originalRoll, updatedData } = window.pendingUpdateData;
  const records = getStudentRecords();
  const index = records.findIndex(s => s.rollNo.toUpperCase() === originalRoll.toUpperCase());

  if (index !== -1) {
    records[index] = updatedData;
    saveStudentRecords(records);

    logActivity('Student Updated', `Updated parameters for: ${updatedData.name} (${updatedData.rollNo})`);
    showToast(`Student record for ${updatedData.name} updated successfully!`, 'success');

    hideUpdateForm();
    navigateTo('view-students');
  }
}

// Delete Page Helpers
function prepareDelete(rollNo) {
  navigateTo('delete-student');
  document.getElementById('delete-search-roll').value = rollNo;
  loadStudentForDelete();
}

function loadStudentForDelete() {
  const rollNo = document.getElementById('delete-search-roll').value.trim();
  if (!rollNo) {
    showToast('Enter Roll Number to delete.', 'warning');
    return;
  }

  const records = getStudentRecords();
  const student = records.find(s => s.rollNo.toUpperCase() === rollNo.toUpperCase());

  if (!student) {
    showToast(`No student found with Roll Number: ${rollNo}`, 'danger');
    document.getElementById('delete-profile-container').classList.add('hidden');
    return;
  }

  currentDeleteRollNo = student.rollNo;

  const detailsContainer = document.getElementById('delete-student-details');
  detailsContainer.innerHTML = `
    <div class="profile-card-header">
      <div class="profile-avatar bg-orange">${student.name.charAt(0)}</div>
      <div class="profile-info">
        <h3>${student.name}</h3>
        <p class="text-danger"><strong>Roll Number:</strong> ${student.rollNo}</p>
      </div>
    </div>
    <div class="profile-details-grid">
      <div class="detail-item"><span>Campus</span><strong>${student.campus}</strong></div>
      <div class="detail-item"><span>Branch</span><strong>${student.branch}</strong></div>
      <div class="detail-item"><span>Student Type</span><strong>${student.studentType}</strong></div>
      <div class="detail-item"><span>Year</span><strong>${student.year}</strong></div>
      <div class="detail-item"><span>Semester</span><strong>${student.semester}</strong></div>
      <div class="detail-item"><span>CGPA</span><strong>${parseFloat(student.cgpa).toFixed(2)}</strong></div>
    </div>
  `;

  document.getElementById('delete-profile-container').classList.remove('hidden');
}

function hideDeleteProfile() {
  document.getElementById('delete-profile-container').classList.add('hidden');
}

function confirmDeleteStudent() {
  if (!currentDeleteRollNo) return;

  const records = getStudentRecords();
  const targetIndex = records.findIndex(s => s.rollNo.toUpperCase() === currentDeleteRollNo.toUpperCase());

  if (targetIndex !== -1) {
    const deletedName = records[targetIndex].name;
    records.splice(targetIndex, 1);
    saveStudentRecords(records);

    logActivity('Student Deleted', `Deleted record for ${deletedName} (${currentDeleteRollNo}) - Simulated C file rewrite`);
    showToast(`Student record ${currentDeleteRollNo} permanently deleted.`, 'success');

    hideDeleteProfile();
    navigateTo('view-students');
  }
}

// Statistics UI Refresher
function updateStatisticsUI() {
  const stats = calculateDashboardStats();
  document.getElementById('stat-total-students').textContent = stats.totalStudents;
  renderStatisticsCharts();
}

// Reports Page Table Generator
function generateReportTable() {
  const reportType = document.getElementById('report-type-select').value;
  const branchFilter = document.getElementById('report-branch-select').value;
  const records = getStudentRecords();

  let filtered = [...records];

  // Report Type Filter
  let reportTitle = "Complete Student Academic Report";
  if (reportType === 'top-performers') {
    filtered = filtered.filter(s => parseFloat(s.cgpa) >= 8.5);
    reportTitle = "Top Performers Academic Report (CGPA >= 8.5)";
  } else if (reportType === 'campus-kiet') {
    filtered = filtered.filter(s => s.campus === 'KIET');
    reportTitle = "KIET Main Campus Student Report";
  } else if (reportType === 'campus-kietplus') {
    filtered = filtered.filter(s => s.campus === 'KIET+');
    reportTitle = "KIET+ Campus Student Report";
  } else if (reportType === 'type-dayscholar') {
    filtered = filtered.filter(s => s.studentType === 'Day Scholar');
    reportTitle = "Day Scholar Student Report";
  } else if (reportType === 'type-hosteller') {
    filtered = filtered.filter(s => s.studentType === 'Hosteller');
    reportTitle = "Hosteller Student Report";
  }

  // Branch Filter
  if (branchFilter) {
    filtered = filtered.filter(s => s.branch === branchFilter);
    reportTitle += ` - ${branchFilter}`;
  }

  document.getElementById('report-title-label').textContent = reportTitle;
  document.getElementById('report-date-label').textContent = new Date().toLocaleDateString();

  const tbody = document.getElementById('report-table-body');
  const emptyState = document.getElementById('report-empty-state');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  tbody.innerHTML = filtered.map((s, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${s.rollNo}</strong></td>
      <td>${s.name}</td>
      <td><span class="badge badge-teal">${s.campus}</span></td>
      <td>${s.branch}</td>
      <td><span class="badge badge-purple">${s.studentType}</span></td>
      <td>${s.year}</td>
      <td>${s.semester}</td>
      <td>${s.mobile}</td>
      <td><strong>${parseFloat(s.cgpa).toFixed(2)}</strong></td>
    </tr>
  `).join('');

  // Cache current report view for PDF export
  window.currentReportRecords = filtered;
  window.currentReportTitle = reportTitle;
}

function exportPDFReport() {
  const records = window.currentReportRecords || getStudentRecords();
  const title = window.currentReportTitle || "Complete Student Report";
  generatePDFReport(records, title);
}

function printReport() {
  printReportView();
}
