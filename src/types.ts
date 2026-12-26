export type FileStatus = 'pending' | 'processing' | 'done' | 'error';

export interface SourceFile {
  path: string;
  name: string;
  folder: string;
  url: string;
  size: number;
}
