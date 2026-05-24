import { Santri, Transaction } from './types';

// Format number to Rupiah (IDR) currency
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format date to Indonesian style (e.g. 24 Mei 2026, 15:30)
export function formatDate(dateString: string, includeTime = false): string {
  if (!dateString) return '-';
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  let formatted = `${day} ${month} ${year}`;
  if (includeTime) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    formatted += ` ${hours}:${minutes} WIB`;
  }
  return formatted;
}

// Export array of object to CSV file
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  filename: string,
  headers: { key: keyof T; label: string }[]
): void {
  // Generate CSV Header line in semicolon delimited format
  const csvHeaders = headers.map(h => `"${String(h.label).replace(/"/g, '""')}"`).join(';');
  
  // Generate CSV Row lines in semicolon delimited format
  const csvRows = data.map(item => {
    return headers.map(h => {
      const val = item[h.key];
      const stringVal = val === undefined || val === null ? '' : String(val);
      return `"${stringVal.replace(/"/g, '""')}"`;
    }).join(';');
  });

  // Prepend \uFEFF BOM and sep=; for native Excel double-click auto-formatting on Windows and macOS
  const csvContent = '\uFEFFsep=;\r\n' + [csvHeaders, ...csvRows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Parse simple CSV text into structured row objects (handles both comma and semicolon separators)
export function parseCSV(csvText: string): string[][] {
  const result: string[][] = [];
  const lines = csvText.split(/\r?\n/);
  
  let startIdx = 0;
  if (lines[0] && lines[0].trim().toLowerCase().startsWith('sep=')) {
    startIdx = 1; // Skip the sep=; metadata line if present
  }
  
  for (let lIdx = startIdx; lIdx < lines.length; lIdx++) {
    const line = lines[lIdx];
    if (!line.trim()) continue;
    
    const row: string[] = [];
    let insideQuote = false;
    let entry = '';
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if ((char === ',' || char === ';') && !insideQuote) {
        row.push(entry.trim());
        entry = '';
      } else {
        entry += char;
      }
    }
    row.push(entry.trim());
    result.push(row.map(cell => cell.replace(/^"|"$/g, '').trim()));
  }
  
  return result;
}

// Calculate formulas on columns (SUM, AVERAGE, MIN, MAX)
export function calculateFormula(
  data: any[],
  key: string,
  type: 'SUM' | 'AVERAGE' | 'MIN' | 'MAX' | 'COUNT'
): number {
  if (data.length === 0) return 0;
  
  const values = data
    .map(item => item[key])
    .filter(val => typeof val === 'number' && !isNaN(val)) as number[];
    
  if (type === 'COUNT') return data.length;
  if (values.length === 0) return 0;

  switch (type) {
    case 'SUM':
      return values.reduce((sum, val) => sum + val, 0);
    case 'AVERAGE':
      return values.reduce((sum, val) => sum + val, 0) / values.length;
    case 'MIN':
      return Math.min(...values);
    case 'MAX':
      return Math.max(...values);
    default:
      return 0;
  }
}
