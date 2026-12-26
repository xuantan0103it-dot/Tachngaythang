import React, { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { Modal, plainButton, primaryButton } from './Modal';

interface Props {
  hasKey: boolean;
  model: string;
  onClose: () => void;
  onSaved: () => void;
}

export const SettingsDialog: React.FC<Props> = ({ hasKey, model, onClose, onSaved }) => {
  const [key, setKey] = useState('');
  const [selected, setSelected] = useState(model);
  const [models, setModels] = useState<{ id: string; label: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadModels = async () => {
    setLoading(true);
    setError('');
    const result = await window.desktop.listModels();
    setLoading(false);
    if (result.models) setModels(result.models);
    else setError(result.error || 'Không tải được danh sách model.');
  };
  useEffect(() => { if (hasKey) loadModels(); }, []);

  const saveKeyThenLoad = async () => {
    try {
      if (key.trim()) await window.desktop.setApiKey(key);
      await loadModels();
    } catch (err: any) {
      setError(err?.message || 'Không lưu được khóa API.');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (key.trim()) await window.desktop.setApiKey(key);
      await window.desktop.setModel(selected);
      onSaved();
    } catch (err: any) {
      setError(err?.message || 'Không lưu được cấu hình.');
    }
  };

  return (
    <Modal title="Cấu hình" onClose={onClose}>
      <form onSubmit={save} className="space-y-5 text-sm">
        <div>
          <label htmlFor="api-key" className="mb-1 block font-medium">Khóa Gemini API</label>
          <input
            id="api-key"
            type="password"
            autoFocus
            autoComplete="off"
            placeholder={hasKey ? 'Đã lưu. Nhập khóa mới nếu muốn thay' : 'Dán khóa API vào đây'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
          <div className="mt-2 flex items-center justify-between gap-4 text-slate-500">
            <span>Khóa được Windows mã hóa và chỉ lưu trên máy này.</span>
            <button type="button" onClick={() => window.desktop.openApiKeyPage()} className="inline-flex shrink-0 items-center gap-1 text-blue-700 hover:underline">
              Lấy khóa <ExternalLink size={14} />
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="model" className="mb-1 block font-medium">Model Gemini</label>
          <div className="flex gap-2">
            <select id="model" value={selected} onChange={(e) => setSelected(e.target.value)} className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2">
              <option value="">Tự động (thử lần lượt các model như bản gốc)</option>
              {selected && !models.some(m => m.id === selected) && <option value={selected}>{selected}</option>}
              {models.map(m => <option key={m.id} value={m.id}>{m.label === m.id ? m.id : `${m.label} (${m.id})`}</option>)}
            </select>
            <button type="button" onClick={saveKeyThenLoad} disabled={loading || (!hasKey && !key.trim())} className={plainButton}>
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Tải danh sách
            </button>
          </div>
          <p className="mt-2 text-slate-500">
            {models.length > 0 ? `Khóa này dùng được ${models.length} model Gemini.` : 'Danh sách lấy trực tiếp từ Google theo khóa của bạn.'}
          </p>
        </div>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={plainButton}>Hủy</button>
          <button type="submit" disabled={!hasKey && !key.trim()} className={primaryButton}>Lưu cấu hình</button>
        </div>
      </form>
    </Modal>
  );
};
