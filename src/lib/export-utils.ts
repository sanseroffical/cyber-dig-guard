import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

interface ScanRecord {
  id: string;
  scan_type: string;
  scan_target: string;
  status: string;
  result: Record<string, unknown>;
  created_at: string;
}

interface AuditLogEntry {
  id: string;
  event_type: string;
  event_description: string | null;
  user_agent: string | null;
  created_at: string;
  metadata: unknown;
}

interface ReportData {
  title: string;
  generatedAt: string;
  userEmail?: string;
  scanHistory?: ScanRecord[];
  auditLogs?: AuditLogEntry[];
  securitySummary?: {
    totalScans: number;
    threatsDetected: number;
    cleanScans: number;
    warningScans: number;
  };
}

// Export to JSON
export const exportToJSON = (data: unknown, filename: string) => {
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${format(new Date(), 'yyyy-MM-dd')}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

// Export to CSV
export const exportToCSV = (headers: string[], rows: string[][], filename: string) => {
  const csvContent = [
    headers.join(","),
    ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
  ].join("\n");
  
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// Export comprehensive security report to PDF
export const exportSecurityReportPDF = (data: ReportData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Header
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(0, 255, 136);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('CYBERSCAN', 14, 25);
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text('SECURITY REPORT', 14, 33);

  doc.setTextColor(128, 128, 128);
  doc.setFontSize(10);
  doc.text(`Generated: ${data.generatedAt}`, pageWidth - 14, 25, { align: 'right' });
  if (data.userEmail) {
    doc.text(`User: ${data.userEmail}`, pageWidth - 14, 33, { align: 'right' });
  }

  yPosition = 55;

  // Security Summary
  if (data.securitySummary) {
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECURITY SUMMARY', 14, yPosition);
    yPosition += 10;

    const summaryData = [
      ['Total Scans', String(data.securitySummary.totalScans)],
      ['Threats Detected', String(data.securitySummary.threatsDetected)],
      ['Clean Scans', String(data.securitySummary.cleanScans)],
      ['Warnings', String(data.securitySummary.warningScans)],
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [['Metric', 'Value']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [0, 255, 136], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { font: 'helvetica', fontSize: 10 },
      margin: { left: 14, right: 14 },
    });

    yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }

  // Scan History
  if (data.scanHistory && data.scanHistory.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SCAN HISTORY', 14, yPosition);
    yPosition += 10;

    const scanData = data.scanHistory.slice(0, 20).map(scan => [
      format(new Date(scan.created_at), 'MMM d, yyyy HH:mm'),
      scan.scan_type.toUpperCase(),
      scan.scan_target.substring(0, 30) + (scan.scan_target.length > 30 ? '...' : ''),
      scan.status.toUpperCase(),
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [['Date', 'Type', 'Target', 'Status']],
      body: scanData,
      theme: 'striped',
      headStyles: { fillColor: [0, 255, 136], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { font: 'helvetica', fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 30 },
        2: { cellWidth: 80 },
        3: { cellWidth: 25 },
      },
      margin: { left: 14, right: 14 },
    });

    yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }

  // Audit Logs
  if (data.auditLogs && data.auditLogs.length > 0) {
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECURITY AUDIT LOG', 14, yPosition);
    yPosition += 10;

    const auditData = data.auditLogs.slice(0, 15).map(log => [
      format(new Date(log.created_at), 'MMM d, yyyy HH:mm'),
      log.event_type.replace(/_/g, ' ').toUpperCase(),
      log.event_description || 'N/A',
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [['Date', 'Event', 'Description']],
      body: auditData,
      theme: 'striped',
      headStyles: { fillColor: [255, 193, 7], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { font: 'helvetica', fontSize: 9 },
      margin: { left: 14, right: 14 },
    });
  }

  // Footer on all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      'CyberScan Security Suite - Confidential Report',
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'right' }
    );
  }

  doc.save(`security-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};

// Export scan result detail to PDF
export const exportScanResultPDF = (scan: ScanRecord) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, pageWidth, 35, 'F');
  
  doc.setTextColor(0, 255, 136);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('SCAN RESULT', 14, 23);
  
  doc.setTextColor(128, 128, 128);
  doc.setFontSize(10);
  doc.text(format(new Date(scan.created_at), 'MMMM d, yyyy HH:mm:ss'), pageWidth - 14, 23, { align: 'right' });

  let yPosition = 50;

  // Scan Details
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Scan Details', 14, yPosition);
  yPosition += 8;

  const details = [
    ['Scan Type', scan.scan_type.toUpperCase()],
    ['Target', scan.scan_target],
    ['Status', scan.status.toUpperCase()],
    ['Scanned At', format(new Date(scan.created_at), 'MMMM d, yyyy HH:mm:ss')],
  ];

  autoTable(doc, {
    startY: yPosition,
    body: details,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 10 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 40 },
    },
    margin: { left: 14, right: 14 },
  });

  yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;

  // Result Details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Analysis Result', 14, yPosition);
  yPosition += 8;

  const resultEntries = Object.entries(scan.result).map(([key, value]) => [
    key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value),
  ]);

  autoTable(doc, {
    startY: yPosition,
    body: resultEntries,
    theme: 'striped',
    styles: { font: 'helvetica', fontSize: 9 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 50 },
      1: { cellWidth: 'auto' },
    },
    margin: { left: 14, right: 14 },
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(
    'CyberScan Security Suite - Confidential',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  );

  doc.save(`scan-result-${scan.scan_type}-${format(new Date(scan.created_at), 'yyyy-MM-dd-HHmm')}.pdf`);
};
