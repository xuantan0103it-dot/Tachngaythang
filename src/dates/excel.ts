import XLSX from 'xlsx-js-style';
import { ProcessedRecord } from './types';

export const exportDates = (records: ProcessedRecord[]) => {
  // Map data to the exact columns requested for Excel
  const excelData = records.map((r, index) => ({
    "STT": index + 1,
    "Tên File": r.fileName,
    "Hồ sơ số": r.hoSoSo,
    "Ngày bắt đầu - Ngày kết thúc": r.formattedDateRange,
    "Số trang": r.formattedPageCount
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  const cellStyle = {
    font: {
      name: "Times New Roman",
      sz: 14,
      color: { rgb: "000000" }
    },
    alignment: {
      vertical: "center",
      wrapText: true
    },
    border: {
      top: { style: "thin", color: { rgb: "000000" } },
      bottom: { style: "thin", color: { rgb: "000000" } },
      left: { style: "thin", color: { rgb: "000000" } },
      right: { style: "thin", color: { rgb: "000000" } }
    }
  };

  const range = XLSX.utils.decode_range(worksheet['!ref'] || "A1");
  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      if (!worksheet[cellRef]) continue;
      worksheet[cellRef].s = cellStyle;
    }
  }
  
  const wscols = [
    { wch: 8 },  // STT
    { wch: 35 }, // FileName
    { wch: 22 }, // HoSoSo
    { wch: 42 }, // Date Range
    { wch: 12 }  // Page Count
  ];
  worksheet['!cols'] = wscols;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "DuLieuBocTach");

  const now = new Date();
  const timestamp = `${now.getDate()}${now.getMonth()+1}${now.getFullYear()}_${now.getHours()}${now.getMinutes()}`;
  const bytes = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  return window.desktop.saveExcel(`BocTachPDF_${timestamp}.xlsx`, new Uint8Array(bytes));
};
