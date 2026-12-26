import type { SourceFile } from './types';
import type { DateItem } from './dates/types';

type SaveResult = { saved: boolean; filePath?: string; error?: string };

declare global {
  interface Window {
    desktop: {
      extractDates(body: unknown): Promise<{ status: number; body: any }>;
      loadDates(): Promise<DateItem[]>;
      saveDates(items: DateItem[]): Promise<void>;
      getSettings(): Promise<{ hasKey: boolean; model: string }>;
      setApiKey(key: string): Promise<void>;
      setModel(model: string): Promise<void>;
      listModels(): Promise<{ models?: { id: string; label: string }[]; error?: string }>;
      openApiKeyPage(): Promise<void>;
      pickFolder(): Promise<SourceFile[] | null>;
      pickFiles(): Promise<SourceFile[] | null>;
      describeDropped(files: File[]): Promise<SourceFile[]>;
      readFile(path: string): Promise<Uint8Array<ArrayBuffer>>;
      saveExcel(fileName: string, data: Uint8Array): Promise<SaveResult>;
      showInFolder(path: string): Promise<void>;
    };
  }
}
