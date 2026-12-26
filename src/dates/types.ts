import type { FileStatus, SourceFile } from '../types';


export interface ExtractedData {
  hoSoSo: string;
  ngayBatDau: string; // Expected DD/MM/YYYY
  ngayKetThuc: string; // Expected DD/MM/YYYY (Always present)
  soTrang: string | number;
}

export type DateFormatType = 'quoted' | 'fullZero' | 'plain' | 'startOnly' | 'iso';

export interface ProcessedRecord {
  id: string;
  fileName: string;
  hoSoSo: string;
  rawDateStart: string;
  rawDateEnd: string;
  formattedDateRange: string; // Format: "DD/MM/YYYY - DD/MM/YYYY"
  formattedPageCount: string; // 2 digits: 01, 05, 10
}

export interface DateItem extends SourceFile {
  status: FileStatus;
  records: ProcessedRecord[];
  error?: string;
  chunk?: { done: number; total: number };
}
