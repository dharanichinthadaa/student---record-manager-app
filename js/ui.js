/* ==========================================================================
   UI Controller & Rendering Engine
   Theme Toggling, Toast System, Page Routing, Chart Rendering, & Concepts Section
   ========================================================================== */

// Page Title Mapping
const PAGE_TITLES = {
  'dashboard': { title: 'Dashboard', subtitle: 'Overview of student academic records & analytics' },
  'add-student': { title: 'Add Student Record', subtitle: 'Register a new student with strict validation' },
  'view-students': { title: 'View Student Directory', subtitle: 'Search, filter, sort, and manage all student records' },
  'search-student': { title: 'Intelligent Search Engine', subtitle: 'Compare Linear Search O(N) vs Binary Search O(log N)' },
  'update-student': { title: 'Update Student Details', subtitle: 'Modify existing student record parameters' },
  'delete-student': { title: 'Delete Student Record', subtitle: 'Remove student record (Simulates C File Truncate)' },
  'statistics': { title: 'Statistics & Analytics', subtitle: 'Detailed academic data visualization & charts' },
  'reports': { title: 'Academic Reports Portal', subtitle: 'Generate, print, and export official PDF reports' },
  'about': { title: 'About Project', subtitle: 'Project objectives, C programming concepts, and team info' }
};

// "Technologies & Concepts Used" Explainer Data per Page
const PAGE_CONCEPTS_DATA = {
  'dashboard': {
    purpose: 'Provides an executive real-time overview of key metrics (Highest CGPA, Average CGPA, Branch Counts, Campus & Type Ratios).',
    tech: 'HTML5, CSS3 Glassmorphism, JavaScript ES6, Chart.js, LocalStorage API.',
    concepts: 'Array Aggregation & Traversal, Struct Summarization, Mean Calculation, Min/Max Peak Algorithms in C.',
    algorithms: 'O(N) Sequential Array Reduction to calculate Average, Min, and Max CGPA.',
    outcomes: 'Understood how to aggregate structured data in memory and render dynamic statistical widgets.'
  },
  'add-student': {
    purpose: 'Captures new student records with campus, branch, year, semester, student type, and strict roll number format validation.',
    tech: 'HTML5 Forms, Regex Engine, Dynamic DOM Manipulation, Custom CSS Tooltips.',
    concepts: 'C Structures (`struct Student`), Memory Allocation (`malloc`), Input Validation, Record Insertion.',
    algorithms: 'Duplicate Check O(N), Structural Regex Pattern Matching, Campus/Branch Code Verification.',
    outcomes: 'Mastered strict data validation before persisting records into structured storage.'
  },
  'view-students': {
    purpose: 'Displays all student records in an interactive paginated data table with sorting and multi-criteria filtering.',
    tech: 'JavaScript Data Table Component, CSS Custom Badges, Dynamic Pagination Controls.',
    concepts: 'Array Traversal, Sorting (`qsort`), Struct Field Access, Pagination Buffer Management.',
    algorithms: 'QuickSort / MergeSort for multi-column sorting (CGPA, Roll No, Name), Multi-field Filter Predicates.',
    outcomes: 'Learned how to efficiently render, filter, and paginate large arrays of struct objects.'
  },
  'search-student': {
    purpose: 'Allows searching for student records while demonstrating Linear Search O(N) vs Binary Search O(log N).',
    tech: 'Performance API (`performance.now()`), Step-by-Step Visualization Console, High-contrast Badges.',
    concepts: 'Linear Search, Binary Search, Time Complexity ($O(N)$ vs $O(\log N)$), Array Sorting in C.',
    algorithms: 'Linear Search ($O(N)$), Binary Search ($O(\log N)$) using Divide and Conquer strategy.',
    outcomes: 'Gained empirical understanding of algorithmic efficiency and search space reduction.'
  },
  'update-student': {
    purpose: 'Fetches existing record by Roll Number and allows parameter modification with confirmation popup.',
    tech: 'Modal Dialogs, Controlled Input Pre-filling, Event Delegation.',
    concepts: 'Struct Pointer Dereferencing, File Update (`fseek` / `fwrite` in C), In-place Array Mutation.',
    algorithms: 'Linear Search O(N) for record lookup, In-place array mutation at target index.',
    outcomes: 'Understood state management and updating specific struct attributes in C files.'
  },
  'delete-student': {
    purpose: 'Removes student records permanently from storage and explains C File Handling Rewrite principles.',
    tech: 'Glassmorphism Danger Modal, Syntax-highlighted Code Block, Dynamic DOM Removal.',
    concepts: 'C File Handling (`fopen`, `fread`, `fwrite`, `remove`, `rename`), Memory Deallocation (`free`).',
    algorithms: 'Filter-and-Rewrite algorithm for file record removal.',
    outcomes: 'Gained insight into how binary files are rewritten to delete specific records in C.'
  },
  'statistics': {
    purpose: 'Renders comprehensive bar charts, pie charts, and progress cards for Campus, Student Type, Branch, and Semester metrics.',
    tech: 'Chart.js Canvas Library, CSS Grid Layouts, Responsive Canvas Scaling.',
    concepts: 'Frequency Distribution Maps, Categorical Data Grouping in C.',
    algorithms: 'Frequency Counter Algorithm O(N) across multi-attribute structs.',
    outcomes: 'Visualized multi-dimensional academic statistics using canvas rendering engines.'
  },
  'reports': {
    purpose: 'Generates exportable PDF academic reports and offers print preview with Campus and Student Type columns.',
    tech: 'jsPDF Library, autoTable Plugin, CSS `@media print` Stylesheets.',
    concepts: 'Formatted Data Export, Buffer Generation, File I/O Streams.',
    algorithms: 'Table Layout Auto-calculation & Row Formatting Algorithms.',
    outcomes: 'Mastered client-side PDF document generation and academic report formatting.'
  },
  'about': {
    purpose: 'Presents project architecture, problem statement, team details, academic credentials, and C concepts sitemap.',
    tech: 'CSS Flow Diagram Layout, FontAwesome Vector Icons, Semantic HTML5.',
    concepts: 'Software Architecture, Modular Programming in C, Modular File Separation.',
    algorithms: 'System Workflow & Layered Architecture.',
    outcomes: 'Understood full-stack project design and documentation standards.'
  }
};

// Toast System
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let iconClass = 'fa-circle-info';
  if (type === 'success') iconClass = 'fa-circle-check';
  if (type === 'danger') iconClass = 'fa-triangle-exclamation';
  if (type === 'warning') iconClass = 'fa-triangle-exclamation';

  toast.innerHTML = `
    <i class="fa-solid ${iconClass}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Theme Switcher (Dark / Light)
function toggleDarkMode() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem(STORAGE_KEYS.THEME, newTheme);

  // Update Button Icon & Text
  const icon = document.getElementById('theme-icon');
  const text = document.getElementById('theme-text');

  if (newTheme === 'dark') {
    icon.className = 'fa-solid fa-sun';
    text.textContent = 'Light Mode';
  } else {
    icon.className = 'fa-solid fa-moon';
    text.textContent = 'Dark Mode';
  }

  // Re-render active charts if any to update colors
  renderDashboardCharts();
  renderStatisticsCharts();
}

function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  const icon = document.getElementById('theme-icon');
  const text = document.getElementById('theme-text');
  if (savedTheme === 'dark') {
    icon.className = 'fa-solid fa-sun';
    text.textContent = 'Light Mode';
  } else {
    icon.className = 'fa-solid fa-moon';
    text.textContent = 'Dark Mode';
  }
}

// Mobile Sidebar Toggle
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

// Roll Number Help Card Accordion Toggle
function toggleHelpCard() {
  const content = document.getElementById('help-card-content');
  const chevron = document.getElementById('help-card-chevron');
  if (content.style.display === 'none') {
    content.style.display = 'flex';
    chevron.classList.remove('rotated');
  } else {
    content.style.display = 'none';
    chevron.classList.add('rotated');
  }
}

// Render "Technologies & Concepts Used" Card
function renderConceptsFooter(pageId) {
  const section = document.getElementById(`page-${pageId}`);
  if (!section) return;

  const cardContainer = section.querySelector('.concepts-footer-card');
  if (!cardContainer) return;

  const data = PAGE_CONCEPTS_DATA[pageId] || PAGE_CONCEPTS_DATA['dashboard'];

  cardContainer.innerHTML = `
    <div class="concepts-header">
      <i class="fa-solid fa-graduation-cap"></i>
      <h3>Technologies & Concepts Used</h3>
    </div>
    <div class="concepts-grid">
      <div class="concept-box">
        <h4><i class="fa-solid fa-bullseye"></i> Purpose of Page</h4>
        <p>${data.purpose}</p>
      </div>
      <div class="concept-box">
        <h4><i class="fa-solid fa-laptop-code"></i> Technologies Used</h4>
        <p>${data.tech}</p>
      </div>
      <div class="concept-box">
        <h4><i class="fa-solid fa-microchip"></i> Programming Concepts (C)</h4>
        <p>${data.concepts}</p>
      </div>
      <div class="concept-box">
        <h4><i class="fa-solid fa-diagram-project"></i> Algorithms Used</h4>
        <p>${data.algorithms}</p>
      </div>
      <div class="concept-box">
        <h4><i class="fa-solid fa-gears"></i> Implementation</h4>
        <p>Modular ES6 logic, LocalStorage persistence, DOM event routing, strict validation engine.</p>
      </div>
      <div class="concept-box">
        <h4><i class="fa-solid fa-lightbulb"></i> Learning Outcomes</h4>
        <p>${data.outcomes}</p>
      </div>
    </div>
  `;
}

// Navigation Router
function navigateTo(pageId) {
  if (!enforceAuthGuard()) return;

  // Hide all sections
  const sections = document.querySelectorAll('.page-section');
  sections.forEach(s => s.classList.add('hidden'));

  // Show selected page
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) {
    targetPage.classList.remove('hidden');
  }

  // Update active link in sidebar
  const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
  navLinks.forEach(l => {
    if (l.getAttribute('data-page') === pageId) {
      l.classList.add('active');
    } else {
      l.classList.remove('active');
    }
  });

  // Update Header Title
  const headerInfo = PAGE_TITLES[pageId] || { title: 'Student Manager', subtitle: 'Academic Portal' };
  document.getElementById('current-page-title').textContent = headerInfo.title;
  document.getElementById('current-page-subtitle').textContent = headerInfo.subtitle;

  // Render Concepts Card for Page
  renderConceptsFooter(pageId);

  // Close mobile sidebar if open
  document.getElementById('sidebar').classList.remove('open');

  // Trigger page-specific update hooks
  if (pageId === 'dashboard') {
    updateDashboardUI();
  } else if (pageId === 'view-students') {
    renderStudentsTable();
  } else if (pageId === 'statistics') {
    updateStatisticsUI();
  } else if (pageId === 'reports') {
    generateReportTable();
  }
}

// Modal System
function openModal(title, bodyHTML, footerHTML) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  document.getElementById('modal-footer').innerHTML = footerHTML;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

/* --------------------------------------------------------------------------
   CHART.JS RENDERERS FOR DASHBOARD & STATISTICS
   -------------------------------------------------------------------------- */
let chartBranchObj = null;
let chartCampusTypeObj = null;
let chartStatCampusObj = null;
let chartStatTypeObj = null;
let chartStatCGPAObj = null;
let chartStatSemObj = null;

function renderDashboardCharts() {
  const stats = calculateDashboardStats();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  // 1. Branch Chart
  const ctxBranch = document.getElementById('chart-branch');
  if (ctxBranch) {
    if (chartBranchObj) chartBranchObj.destroy();
    
    const branchLabels = ['AID (45)', 'AIML (42)', 'AI (43)', 'DS (44)', 'Cyber (46)'];
    const branchCounts = [
      stats.branchDistribution['Artificial Intelligence and Data Science'] || 0,
      stats.branchDistribution['Artificial Intelligence and Machine Learning'] || 0,
      stats.branchDistribution['Artificial Intelligence'] || 0,
      stats.branchDistribution['Data Science'] || 0,
      stats.branchDistribution['Cyber Security'] || 0
    ];

    chartBranchObj = new Chart(ctxBranch, {
      type: 'bar',
      data: {
        labels: branchLabels,
        datasets: [{
          label: 'Students Count',
          data: branchCounts,
          backgroundColor: ['#2563eb', '#14b8a6', '#8b5cf6', '#f97316', '#ef4444'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor }, beginAtZero: true }
        }
      }
    });
  }

  // 2. Campus & Type Doughnut
  const ctxCampusType = document.getElementById('chart-campus-type');
  if (ctxCampusType) {
    if (chartCampusTypeObj) chartCampusTypeObj.destroy();

    chartCampusTypeObj = new Chart(ctxCampusType, {
      type: 'doughnut',
      data: {
        labels: ['KIET Campus', 'KIET+ Campus', 'Day Scholar', 'Hosteller'],
        datasets: [{
          data: [
            stats.campusDistribution.KIET || 0,
            stats.campusDistribution['KIET+'] || 0,
            stats.typeDistribution['Day Scholar'] || 0,
            stats.typeDistribution.Hosteller || 0
          ],
          backgroundColor: ['#2563eb', '#0d9488', '#8b5cf6', '#f97316']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, font: { size: 12 } } }
        }
      }
    });
  }
}

function renderStatisticsCharts() {
  const stats = calculateDashboardStats();
  const students = getStudentRecords();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  // 1. Campus Stats
  const ctxCampus = document.getElementById('chart-stat-campus');
  if (ctxCampus) {
    if (chartStatCampusObj) chartStatCampusObj.destroy();
    chartStatCampusObj = new Chart(ctxCampus, {
      type: 'bar',
      data: {
        labels: ['KIET Main (B2)', 'KIET+ Campus (6Q)'],
        datasets: [{
          label: 'Total Enrolled Students',
          data: [stats.campusDistribution.KIET || 0, stats.campusDistribution['KIET+'] || 0],
          backgroundColor: ['#2563eb', '#14b8a6'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor }, beginAtZero: true }
        }
      }
    });
  }

  // 2. Student Type Stats
  const ctxType = document.getElementById('chart-stat-type');
  if (ctxType) {
    if (chartStatTypeObj) chartStatTypeObj.destroy();
    chartStatTypeObj = new Chart(ctxType, {
      type: 'pie',
      data: {
        labels: ['Day Scholar', 'Hosteller'],
        datasets: [{
          data: [stats.typeDistribution['Day Scholar'] || 0, stats.typeDistribution.Hosteller || 0],
          backgroundColor: ['#8b5cf6', '#ea580c']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
      }
    });
  }

  // 3. CGPA Performance Bands
  const ctxCGPA = document.getElementById('chart-stat-cgpa');
  if (ctxCGPA) {
    if (chartStatCGPAObj) chartStatCGPAObj.destroy();

    let bandOutstanding = 0; // 9.0 - 10.0
    let bandExcellent = 0;   // 8.0 - 8.99
    let bandGood = 0;        // 7.0 - 7.99
    let bandAverage = 0;     // < 7.0

    students.forEach(s => {
      const val = parseFloat(s.cgpa) || 0;
      if (val >= 9.0) bandOutstanding++;
      else if (val >= 8.0) bandExcellent++;
      else if (val >= 7.0) bandGood++;
      else bandAverage++;
    });

    chartStatCGPAObj = new Chart(ctxCGPA, {
      type: 'bar',
      data: {
        labels: ['Outstanding (9-10)', 'Excellent (8-8.9)', 'Good (7-7.9)', 'Needs Focus (<7)'],
        datasets: [{
          label: 'Students Count',
          data: [bandOutstanding, bandExcellent, bandGood, bandAverage],
          backgroundColor: ['#10b981', '#2563eb', '#8b5cf6', '#f97316'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor }, beginAtZero: true }
        }
      }
    });
  }

  // 4. Semester Breakdown
  const ctxSem = document.getElementById('chart-stat-sem');
  if (ctxSem) {
    if (chartStatSemObj) chartStatSemObj.destroy();

    const sems = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2'];
    const semCounts = sems.map(sem => stats.semDistribution[sem] || 0);

    chartStatSemObj = new Chart(ctxSem, {
      type: 'line',
      data: {
        labels: sems,
        datasets: [{
          label: 'Semester Enrollees',
          data: semCounts,
          borderColor: '#14b8a6',
          backgroundColor: 'rgba(20, 184, 166, 0.15)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#0d9488'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor }, beginAtZero: true }
        }
      }
    });
  }
}
