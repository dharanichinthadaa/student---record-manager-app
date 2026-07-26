/* ==========================================================================
   Academic PDF Report Generator & Print Module
   Generates clean official academic PDFs using jsPDF + autoTable
   ========================================================================== */

/**
 * Generates and downloads a styled PDF report
 * @param {Array} records - Student records array to print in report
 * @param {String} reportTitle - Title of the report
 */
function generatePDFReport(records, reportTitle = "Complete Student Academic Report") {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast("jsPDF library loading... Please try again in a moment.", "warning");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('landscape', 'mm', 'a4');

  // Header Banner
  doc.setFillColor(15, 23, 42); // Navy Blue #0f172a
  doc.rect(0, 0, 297, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text("KIET GROUP OF INSTITUTIONS", 14, 12);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text("Smart Student Record Manager • Academic Report Portal", 14, 20);

  // Subtitle & Date
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(reportTitle.toUpperCase(), 14, 38);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated Date: ${dateStr} | Total Records: ${records.length} | Team 15`, 14, 44);

  // Prepare autoTable columns & data
  const headers = [["#", "Roll Number", "Full Name", "Campus", "Branch", "Type", "Year", "Sem", "Mobile", "CGPA"]];

  const tableData = records.map((s, idx) => [
    idx + 1,
    s.rollNo,
    s.name,
    s.campus,
    s.branch,
    s.studentType,
    s.year,
    s.semester,
    s.mobile,
    parseFloat(s.cgpa).toFixed(2)
  ]);

  doc.autoTable({
    startY: 48,
    head: headers,
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235], // Primary Blue
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [15, 23, 42]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 28, fontStyle: 'bold' },
      2: { cellWidth: 40 },
      3: { cellWidth: 20 },
      4: { cellWidth: 45 },
      5: { cellWidth: 25 },
      6: { cellWidth: 20 },
      7: { cellWidth: 15, halign: 'center' },
      8: { cellWidth: 25 },
      9: { cellWidth: 18, halign: 'right', fontStyle: 'bold' }
    },
    margin: { top: 48, left: 14, right: 14 }
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${pageCount} • KIET Group of Institutions - Smart Student Record Manager`, 14, 200);
  }

  // Save PDF
  const filename = `${reportTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}.pdf`;
  doc.save(filename);
  showToast(`PDF Report downloaded: ${filename}`, 'success');
}

/**
 * Triggers standard browser print dialog
 */
function printReportView() {
  window.print();
}
