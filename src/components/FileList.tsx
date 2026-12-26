import React from 'react';
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Circle, Loader2, X } from 'lucide-react';
import { FileStatus } from '../types';

export interface ListItem {
  path: string;
  name: string;
  status: FileStatus;
  result: string;
  error?: string;
  busyText?: string;
  chunk?: { done: number; total: number };
}

interface Props {
  items: ListItem[];
  selected: string | null;
  onSelect: (path: string) => void;
  onMove: (path: string, step: -1 | 1) => void;
  onRemove: (path: string) => void;
}

const StatusIcon: React.FC<{ item: ListItem }> = ({ item }) => {
  if (item.status === 'processing') return <Loader2 size={18} className="animate-spin text-blue-600" />;
  if (item.status === 'done') return <CheckCircle2 size={18} className="text-emerald-600" />;
  if (item.status === 'error') return <AlertCircle size={18} className="text-red-600" />;
  return <Circle size={18} className="text-slate-300" />;
};

const statusText = (item: ListItem) => {
  if (item.status === 'processing') return item.chunk ? `Đang bóc tách phần ${item.chunk.done + 1}/${item.chunk.total}` : item.busyText || 'Đang bóc tách';
  if (item.status === 'done') return item.result;
  if (item.status === 'error') return item.error || 'Lỗi';
  return 'Chờ xử lý';
};

export const FileList: React.FC<Props> = ({ items, selected, onSelect, onMove, onRemove }) => (
  <ol>
    {items.map((item, i) => {
      const active = item.path === selected;
      return (
        <li key={item.path} className={`group flex items-start border-b border-slate-100 ${active ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
          <button onClick={() => onSelect(item.path)} aria-current={active} title={item.path} className="flex min-w-0 flex-1 items-start gap-2 px-3 py-2 text-left">
            <span className="w-7 shrink-0 text-right text-slate-400 tabular-nums">{i + 1}</span>
            <span className="mt-px shrink-0"><StatusIcon item={item} /></span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate ${active ? 'font-semibold' : ''}`}>{item.name}</span>
              <span className={`block text-xs ${item.status === 'error' ? 'text-red-700' : 'text-slate-500'}`}>{statusText(item)}</span>
            </span>
          </button>
          {item.status !== 'processing' && (
            <span className="flex shrink-0 py-2 pr-1 text-slate-500 opacity-0 focus-within:opacity-100 group-hover:opacity-100">
              <button onClick={() => onMove(item.path, -1)} disabled={i === 0} aria-label={`Chuyển ${item.name} lên`} className="rounded p-1 hover:bg-slate-200 disabled:opacity-30"><ArrowUp size={14} /></button>
              <button onClick={() => onMove(item.path, 1)} disabled={i === items.length - 1} aria-label={`Chuyển ${item.name} xuống`} className="rounded p-1 hover:bg-slate-200 disabled:opacity-30"><ArrowDown size={14} /></button>
              <button onClick={() => onRemove(item.path)} aria-label={`Bỏ ${item.name} khỏi danh sách`} className="rounded p-1 hover:bg-slate-200"><X size={14} /></button>
            </span>
          )}
        </li>
      );
    })}
  </ol>
);
