import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { SourceFile } from '../src/types';

export const EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'bmp', 'tiff'];
export const isSupported = (file: string) => EXTENSIONS.includes(path.extname(file).slice(1).toLowerCase());
const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });

export const describeFile = (file: string): SourceFile => ({
  path: file,
  name: path.basename(file),
  folder: path.dirname(file),
  url: pathToFileURL(file).href,
  size: fs.statSync(file).size,
});

// Gồm cả thư mục con; thứ tự tự nhiên: 2.pdf đứng trước 10.pdf.
export const scanFolder = (folder: string): SourceFile[] =>
  fs.readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && isSupported(e.name) && !e.name.startsWith('~$'))
    .map((e) => path.join(e.parentPath, e.name))
    .sort((a, b) => collator.compare(a, b))
    .map(describeFile);

export const expandPaths = (paths: string[]): SourceFile[] =>
  paths.flatMap((p) => (fs.statSync(p).isDirectory() ? scanFolder(p) : isSupported(p) ? [describeFile(p)] : []));
