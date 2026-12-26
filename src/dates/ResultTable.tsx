import React, { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { ProcessedRecord } from './types';

export interface RecordEdit { hoSoSo: string; start: string; end: string; pages: string }

interface Props {
  records: ProcessedRecord[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, edit: RecordEdit) => void;
}

const cell = 'border border-slate-300 px-3 py-2';
const input = 'w-full rounded border border-blue-400 bg-white px-2 py-1';
const iconButton = 'rounded p-1.5 text-slate-600 hover:bg-slate-200';

export const ResultTable: React.FC<Props> = ({ records, onRemove, onUpdate }) => {
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState<RecordEdit>({ hoSoSo: '', start: '', end: '', pages: '' });

  const begin = (r: ProcessedRecord) => {
    setEditing(r.id);
    setEdit({ hoSoSo: r.hoSoSo, start: r.rawDateStart, end: r.rawDateEnd || r.rawDateStart, pages: r.formattedPageCount.replace(/'/g, '') });
  };
  const save = () => { onUpdate(editing!, edit); setEditing(null); };
  const field = (key: keyof RecordEdit, label: string) => (
    <input
      aria-label={label}
      placeholder={label}
      value={edit[key]}
      onChange={(e) => setEdit({ ...edit, [key]: e.target.value })}
      onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(null); }}
      className={input}
    />
  );

  return (
    <table className="w-full border-separate border-spacing-0">
      <thead className="sticky top-0 bg-slate-200">
        <tr>
          <th className={`${cell} w-14`}>STT</th>
          <th className={`${cell} text-left`}>Tên file</th>
          <th className={`${cell} text-left`}>Hồ sơ số</th>
          <th className={cell}>Ngày bắt đầu - Ngày kết thúc</th>
          <th className={`${cell} w-28`}>Số trang</th>
          <th className={`${cell} w-24`}><span className="sr-only">Thao tác</span></th>
        </tr>
      </thead>
      <tbody>
        {records.map((r, i) => (
          <tr key={r.id} className="even:bg-slate-50 hover:bg-blue-50">
            <td className={`${cell} text-center tabular-nums`}>{i + 1}</td>
            <td className={`${cell} break-all`}>{r.fileName}</td>
            {editing === r.id ? (
              <>
                <td className={cell}>{field('hoSoSo', 'Hồ sơ số')}</td>
                <td className={cell}><div className="flex gap-2">{field('start', 'Ngày bắt đầu')}{field('end', 'Ngày kết thúc')}</div></td>
                <td className={cell}>{field('pages', 'Số trang')}</td>
                <td className={`${cell} text-center whitespace-nowrap`}>
                  <button onClick={save} aria-label="Lưu" className={iconButton}><Check size={16} /></button>
                  <button onClick={() => setEditing(null)} aria-label="Hủy sửa" className={iconButton}><X size={16} /></button>
                </td>
              </>
            ) : (
              <>
                <td className={`${cell} select-text break-words`}>{r.hoSoSo}</td>
                <td className={`${cell} select-text text-center tabular-nums`}>{r.formattedDateRange}</td>
                <td className={`${cell} select-text text-center tabular-nums`}>{r.formattedPageCount}</td>
                <td className={`${cell} text-center whitespace-nowrap`}>
                  <button onClick={() => begin(r)} aria-label={`Sửa dòng ${i + 1}`} title="Sửa" className={iconButton}><Pencil size={16} /></button>
                  <button onClick={() => onRemove(r.id)} aria-label={`Xóa dòng ${i + 1}`} title="Xóa" className={iconButton}><Trash2 size={16} /></button>
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
