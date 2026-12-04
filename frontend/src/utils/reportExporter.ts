import { jsPDF } from 'jspdf';
import { Employee, VerificationSummary } from '../types';

export function exportVerificationReportPdf(employee: Employee) {
  const doc = new jsPDF();
  const summary: VerificationSummary | undefined = employee.verificationSummary;

  // Header Banner
  doc.setFillColor(30, 41, 59); // Slate 800
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('SmartVerify | AI Verification Report', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Automated Employee Document Extraction & Cross-Verification', 14, 26);

  // Report Metadata
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(10);
  let y = 42;

  doc.setFont('helvetica', 'bold');
  doc.text('CANDIDATE INFORMATION', 14, y);
  y += 6;
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.text(`Employee Name: ${employee.name}`, 14, y);
  doc.text(`Employee ID: ${employee.id}`, 115, y);
  y += 6;
  doc.text(`Email Address: ${employee.email}`, 14, y);
  doc.text(`Department: ${employee.department}`, 115, y);
  y += 6;
  doc.text(`Designation: ${employee.designation}`, 14, y);
  doc.text(`Joining Date: ${employee.joiningDate}`, 115, y);
  y += 10;

  // Verification Score & Status Box
  doc.setFillColor(245, 247, 250);
  doc.roundedRect(14, y, 182, 22, 3, 3, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 30, 60);
  const statusText = employee.status.replace(/_/g, ' ');
  doc.text(`Onboarding Status: ${statusText}`, 20, y + 13);

  const rec = summary?.recommendation || 'REVIEW_REQUIRED';
  doc.text(`Recommendation: ${rec}`, 115, y + 13);
  y += 30;

  // Executive AI Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  doc.text('AI VERIFICATION SUMMARY & AUDIT', 14, y);
  y += 6;
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const summaryParagraph = summary?.aiSummary || 'Document verification analysis completed.';
  const splitSummary = doc.splitTextToSize(summaryParagraph, 182);
  doc.text(splitSummary, 14, y);
  y += splitSummary.length * 5 + 6;

  // Cross Verification Matrix
  if (summary?.crossChecks && summary.crossChecks.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('CROSS-DOCUMENT CONSISTENCY CHECKS', 14, y);
    y += 6;
    doc.line(14, y, 196, y);
    y += 7;

    doc.setFontSize(8.5);
    summary.crossChecks.forEach((cc) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`• ${cc.field} [${cc.status}]`, 14, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const details = doc.splitTextToSize(cc.details, 178);
      doc.text(details, 18, y);
      y += details.length * 4.5 + 3;
    });
    y += 4;
  }

  // Submitted Documents Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('SUBMITTED DOCUMENTS INVENTORY', 14, y);
  y += 6;
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  employee.documents.forEach((d) => {
    const verifiedStatus = d.status;
    doc.text(`- ${d.title}: ${verifiedStatus} (${d.fileName || 'Pending'})`, 14, y);
    y += 4.5;
  });

  // Footer & Timestamp
  y = 280;
  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  doc.text(
    `SmartVerify Intelligent Verification Report | Generated on: ${new Date().toUTCString()} | REST API Verified | Encrypted Storage`,
    14,
    y
  );

  doc.save(`SmartVerify_Report_${employee.id}.pdf`);
}
