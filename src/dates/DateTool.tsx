import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, Copy, FilePlus2, FileSpreadsheet, FolderOpen, Play, Settings, Square, Trash2, X } from 'lucide-react';
import { FileList } from '../components/FileList';
import { Modal, plainButton, primaryButton } from '../components/Modal';
import { SettingsDialog } from '../components/SettingsDialog';
import { SourceFile } from '../types';
import { describeError, isFatal } from './errors';
import { exportDates } from './excel';
import { formatDateRange, padNumber, transformData } from './formatters';
import { extractPdfData } from './geminiService';
import { RecordEdit, ResultTable } from './ResultTable';
import { DateFormatType, DateItem, ProcessedRecord } from './types';
import { celebrate } from '../themes/fireworks';

const FORMATS: [DateFormatType, string][] = [
  ['quoted', "'DD/MM/YYYY - DD/MM/YYYY (Excel)"],
  ['fullZero', "'DD/MM/YYYY - DD/MM/YYYY (Tháng 2 số)"],
  ['plain', 'DD/MM/YYYY - DD/MM/YYYY'],
  ['startOnly', 'DD/MM/YYYY (Chỉ ngày đầu)'],
  ['iso', 'YYYY-MM-DD - YYYY-MM-DD'],
];
const FORMAT_KEY = 'date_format';
const toolButton = 'inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 hover:bg-slate-100 disabled:opacity-40';

type Notice = { text: string; kind: 'info' | 'error'; path?: string };

export const DateTool: React.FC = () => {
  const [items, setItems] = useState<DateItem[]>([]);
  const [running, setRunning] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [settings, setSettings] = useState({ hasKey: false, model: '' });
  const [dialog, setDialog] = useState<'settings' | 'clear' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [format, setFormat] = useState<DateFormatType>(() => (localStorage.getItem(FORMAT_KEY) as DateFormatType) || 'quoted');

  // Vòng lặp xử lý chạy lâu nên đọc trạng thái mới nhất qua ref.
  const itemsRef = useRef<DateItem[]>([]);
  const formatRef = useRef(format);
  const stopRef = useRef(false);

  const showError = (err: any) => setNotice({ text: err?.message || String(err), kind: 'error' });
  const updateItems = (fn: (prev: DateItem[]) => DateItem[], save = true) => {
    itemsRef.current = fn(itemsRef.current);
    setItems(itemsRef.current);
    if (!save) return;
    const saved = itemsRef.current.map(i => (i.status === 'processing' ? { ...i, status: 'pending' as const, chunk: undefined } : i));
    window.desktop.saveDates(saved).catch(() => setNotice({ text: 'Không lưu được danh sách.', kind: 'error' }));
  };
  const patchItem = (path: string, patch: Partial<DateItem>, save = true) =>
    updateItems(prev => prev.map(i => (i.path === path ? { ...i, ...patch } : i)), save);
  const updateRecords = (fn: (records: ProcessedRecord[]) => ProcessedRecord[]) =>
    updateItems(prev => prev.map(i => ({ ...i, records: fn(i.records) })));

  const refreshSettings = async () => {
    const next = await window.desktop.getSettings();
    setSettings(next);
    return next;
  };

  useEffect(() => {
    refreshSettings().then(s => { if (!s.hasKey) setDialog('settings'); });
    window.desktop.loadDates().then(saved => {
      updateItems(() => saved, false);
      // Danh sách đã lưu có thể theo định dạng cũ hơn lựa chọn hiện tại.
      reformat(formatRef.current, false);
    }).catch(showError);
  }, []);

  const addFiles = async (load: Promise<SourceFile[] | null>) => {
    try {
      const files = await load;
      if (!files) return;
      const pdfs = files.filter(f => /\.pdf$/i.test(f.name));
      const known = new Set(itemsRef.current.map(i => i.path));
      const fresh = pdfs.filter(f => !known.has(f.path));
      if (!fresh.length) {
        setNotice({ text: pdfs.length ? 'Các file này đã có trong danh sách.' : 'Không tìm thấy file PDF nào. Công cụ này chỉ đọc PDF.', kind: 'info' });
        return;
      }
      updateItems(prev => [...prev, ...fresh.map(f => ({ ...f, status: 'pending' as const, records: [] }))]);
      setNotice(null);
    } catch (err) {
      showError(err);
    }
  };

  const start = async () => {
    if (!(await refreshSettings()).hasKey) { setDialog('settings'); return; }
    stopRef.current = false;
    setStopping(false);
    setRunning(true);
    setNotice(null);
    updateItems(prev => prev.map(i => (i.status === 'error' ? { ...i, status: 'pending', error: undefined } : i)));

    let fatal = '';
    while (!stopRef.current && !fatal) {
      const item = itemsRef.current.find(i => i.status === 'pending');
      if (!item) break;
      patchItem(item.path, { status: 'processing', chunk: undefined }, false);
      try {
        const bytes = await window.desktop.readFile(item.path);
        const file = new File([bytes], item.name, { type: 'application/pdf' });
        const raw = await extractPdfData(file, (done, total) => patchItem(item.path, { chunk: { done, total } }, false));
        patchItem(item.path, { status: 'done', records: raw.map(r => transformData(item.name, r, formatRef.current)), chunk: undefined });
      } catch (err: any) {
        const message = describeError(err);
        patchItem(item.path, { status: 'error', error: message, chunk: undefined });
        if (isFatal(err?.message || '')) fatal = message;
      }
    }

    setRunning(false);
    setStopping(false);
    const failed = itemsRef.current.filter(i => i.status === 'error').length;
    if (!fatal && !failed && !stopRef.current) celebrate();
    if (fatal) setNotice({ text: `Đã dừng. ${fatal}`, kind: 'error' });
    else if (failed) setNotice({ text: `${failed} file bị lỗi. Bấm Bắt đầu để chạy lại các file đó.`, kind: 'error' });
    else if (!stopRef.current) setNotice({ text: 'Đã trích xuất xong tất cả các file.', kind: 'info' });
  };

  const reformat = (next: DateFormatType, save = true) =>
    updateItems(prev => prev.map(i => ({
      ...i,
      records: i.records.map(r => ({ ...r, formattedDateRange: formatDateRange(r.rawDateStart, r.rawDateEnd, next) })),
    })), save);
  const changeFormat = (next: DateFormatType) => {
    formatRef.current = next;
    setFormat(next);
    localStorage.setItem(FORMAT_KEY, next);
    reformat(next);
  };

  const saveEdit = (id: string, edit: RecordEdit) => updateRecords(records => records.map(r => {
    if (r.id !== id) return r;
    const rawDateStart = edit.start.trim();
    const rawDateEnd = edit.end.trim() || rawDateStart;
    return {
      ...r,
      hoSoSo: edit.hoSoSo.trim() || 'N/A',
      rawDateStart,
      rawDateEnd,
      formattedDateRange: formatDateRange(rawDateStart, rawDateEnd, format),
      formattedPageCount: padNumber(edit.pages.trim()),
    };
  }));

  const moveItem = (path: string, step: -1 | 1) => updateItems(prev => {
    const next = [...prev];
    const from = next.findIndex(i => i.path === path);
    const [moved] = next.splice(from, 1);
    next.splice(from + step, 0, moved);
    return next;
  });

  const records = items.flatMap(i => i.records);
  const count = (status: DateItem['status']) => items.filter(i => i.status === status).length;
  const done = count('done');
  const failed = count('error');
  const current = items.find(i => i.status === 'processing');
  const part = current?.chunk ? current.chunk.done / current.chunk.total : 0;
  const percent = items.length ? Math.floor(((done + failed + part) / items.length) * 100) : 0;

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(records.map(r => `${r.hoSoSo}\t${r.formattedDateRange}\t${r.formattedPageCount}`).join('\n'));
      setNotice({ text: `Đã sao chép ${records.length} dòng.`, kind: 'info' });
    } catch (err) {
      showError(err);
    }
  };
  const exportExcel = async () => {
    try {
      const result = await exportDates(records);
      if (result.error) setNotice({ text: result.error, kind: 'error' });
      else if (result.saved) setNotice({ text: `Đã lưu ${result.filePath}`, kind: 'info', path: result.filePath });
    } catch (err) {
      showError(err);
    }
  };

  const stats: [string, number, string][] = [
    ['Tổng số file', items.length, ''],
    ['Đã xong', done, 'text-emerald-700'],
    ['Chờ xử lý', count('pending'), ''],
    ['Bị lỗi', failed, failed ? 'text-red-700' : ''],
    ['Hồ sơ tìm thấy', records.length, 'text-blue-700'],
  ];

  return (
    <div
      className="flex h-full flex-col"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); addFiles(window.desktop.describeDropped(Array.from(e.dataTransfer.files))); }}
    >
      <header className="flex shrink-0 items-center gap-1 border-b border-slate-300 px-3 py-2">
        <button onClick={() => addFiles(window.desktop.pickFolder())} className={toolButton}><FolderOpen size={18} /> Chọn thư mục</button>
        <button onClick={() => addFiles(window.desktop.pickFiles())} className={toolButton}><FilePlus2 size={18} /> Chọn file</button>
        <label className="flex min-w-0 items-center gap-2 px-3">
          <CalendarDays size={18} className="shrink-0" />
          <select aria-label="Định dạng ngày tháng" value={format} onChange={(e) => changeFormat(e.target.value as DateFormatType)} className="min-w-0 rounded-md border border-slate-300 bg-white px-2 py-1.5">
            {FORMATS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <button onClick={() => setDialog('settings')} disabled={running} className={toolButton}>
          <Settings size={18} /> Cấu hình
          <span className="text-slate-500">{!settings.hasKey ? 'Chưa có khóa API' : settings.model || 'Model tự động'}</span>
        </button>
        <div className="flex-1" />
        {running ? (
          <button onClick={() => { stopRef.current = true; setStopping(true); }} disabled={stopping} className={toolButton + ' border border-slate-300'}>
            <Square size={16} /> {stopping ? 'Đang dừng sau file này' : 'Dừng'}
          </button>
        ) : (
          <button onClick={start} disabled={!count('pending') && !failed} className={primaryButton + ' shrink-0'}><Play size={16} /> Bắt đầu</button>
        )}
      </header>

      {notice && (
        <div role="status" className={`flex shrink-0 items-center gap-3 px-4 py-2 ${notice.kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-900'}`}>
          <span className="min-w-0 flex-1 break-words select-text">{notice.text}</span>
          {notice.path && <button onClick={() => window.desktop.showInFolder(notice.path!)} className="shrink-0 font-medium underline">Mở thư mục</button>}
          <button onClick={() => setNotice(null)} aria-label="Đóng thông báo"><X size={16} /></button>
        </div>
      )}

      <section aria-label="Tiến độ xử lý" className="flex h-[38%] min-h-52 shrink-0 border-b-4 border-slate-200">
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 px-6 py-3">
          <div className="flex items-end justify-between gap-6">
            <div className="min-w-0">
              <h2 className="font-semibold">Tiến độ xử lý</h2>
              <p className="truncate text-slate-600">
                {current ? `Đang xử lý ${current.name}${current.chunk ? `, phần ${current.chunk.done + 1}/${current.chunk.total}` : ''}`
                  : !items.length ? 'Chọn thư mục, hoặc kéo thả file PDF vào đây.'
                  : done + failed === items.length ? 'Đã xử lý hết danh sách.' : 'Bấm Bắt đầu để trích xuất.'}
              </p>
            </div>
            <span data-percent className="text-5xl leading-none font-semibold text-blue-700 tabular-nums">{percent}%</span>
          </div>
          <div role="progressbar" aria-label="Phần trăm xử lý" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-3 overflow-hidden rounded bg-slate-200">
            <div className="h-full bg-blue-600 transition-[width]" style={{ width: `${percent}%` }} />
          </div>
          <dl className="grid grid-cols-5 border border-slate-300">
            {stats.map(([label, value, color], i) => (
              <div key={label} className={`px-3 py-2 ${i ? 'border-l border-slate-300' : ''}`}>
                <dt className="truncate text-xs text-slate-600">{label}</dt>
                <dd className={`text-xl font-semibold tabular-nums ${color}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="w-[32%] shrink-0 overflow-y-auto border-l border-slate-300">
          {items.length ? (
            <FileList
              items={items.map(i => ({ ...i, result: `${i.records.length} hồ sơ` }))}
              selected={selected}
              onSelect={setSelected}
              onMove={moveItem}
              onRemove={(path) => updateItems(prev => prev.filter(i => i.path !== path))}
            />
          ) : <p className="flex h-full items-center justify-center p-6 text-slate-500">Chưa có file nào.</p>}
        </div>
      </section>

      <section aria-label="Kết quả trích xuất" className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-slate-200 px-3">
          <h2 className="flex-1 truncate font-semibold">Kết quả trích xuất{records.length > 0 && ` (${records.length} hồ sơ)`}</h2>
          <button onClick={copyAll} disabled={!records.length} className={toolButton + ' py-1.5'}><Copy size={16} /> Sao chép</button>
          <button onClick={exportExcel} disabled={!records.length} className={toolButton + ' py-1.5'}><FileSpreadsheet size={16} className="text-emerald-700" /> Xuất Excel</button>
          <button onClick={() => (records.length ? setDialog('clear') : updateItems(() => []))} disabled={running || !items.length} className={toolButton + ' py-1.5'}><Trash2 size={16} /> Xóa tất cả</button>
        </div>
        {records.length ? (
          <div className="min-h-0 flex-1 overflow-auto px-3 pb-3">
            <ResultTable records={records} onUpdate={saveEdit} onRemove={(id) => updateRecords(rs => rs.filter(r => r.id !== id))} />
          </div>
        ) : <p className="flex flex-1 items-center justify-center p-8 text-slate-500">Kết quả hiện ở đây sau khi xử lý xong từng file.</p>}
      </section>

      {dialog === 'settings' && (
        <SettingsDialog {...settings} onClose={() => { setDialog(null); refreshSettings(); }} onSaved={() => { setDialog(null); refreshSettings(); }} />
      )}
      {dialog === 'clear' && (
        <Modal title="Xóa tất cả kết quả" onClose={() => setDialog(null)}>
          <p className="mb-5">Xóa {records.length} hồ sơ đã trích xuất và danh sách file? Việc này không thể hoàn tác. File PDF gốc không bị ảnh hưởng.</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setDialog(null)} className={plainButton}>Hủy</button>
            <button onClick={() => { updateItems(() => []); setNotice(null); setDialog(null); }} className="rounded-md bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700">Xóa tất cả</button>
          </div>
        </Modal>
      )}
    </div>
  );
};
