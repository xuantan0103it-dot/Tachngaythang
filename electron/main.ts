import { app, BrowserWindow, dialog, ipcMain, Menu, safeStorage, shell } from 'electron';
import type { IpcMainInvokeEvent } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { extractDates } from './dateExtractor';
import { describeFile, EXTENSIONS, expandPaths, isSupported, scanFolder } from './files';
import { listModels } from './models';

const API_KEY_PAGE = 'https://aistudio.google.com/apikey';
const userFile = (name: string) => path.join(app.getPath('userData'), name);
let mainWindow: BrowserWindow | null = null;

// Khóa API được Windows mã hóa theo tài khoản người dùng và không bao giờ gửi lại cho giao diện.
const readApiKey = (): string => {
  try {
    return safeStorage.decryptString(fs.readFileSync(userFile('api-key.bin')));
  } catch {
    return process.env.GEMINI_API_KEY || '';
  }
};

const readModel = (): string => {
  try {
    return JSON.parse(fs.readFileSync(userFile('settings.json'), 'utf8')).model || '';
  } catch {
    return '';
  }
};

const writeAtomic = (file: string, data: string | Buffer) => {
  fs.writeFileSync(`${file}.tmp`, data);
  fs.renameSync(`${file}.tmp`, file);
};

const handle = (channel: string, fn: (...args: any[]) => unknown) => {
  ipcMain.handle(channel, (event: IpcMainInvokeEvent, ...args) => {
    if (event.sender !== mainWindow?.webContents) throw new Error('Yêu cầu không hợp lệ');
    return fn(...args);
  });
};

handle('extract-dates', (body) => extractDates(body, readApiKey(), readModel()));
handle('settings:get', () => ({ hasKey: readApiKey() !== '', model: readModel() }));
handle('settings:model', (model: string) => writeAtomic(userFile('settings.json'), JSON.stringify({ model })));
handle('models:list', async () => {
  try {
    return { models: await listModels(readApiKey()) };
  } catch (err: any) {
    return { error: err?.message };
  }
});
handle('api-key:set', (key: string) => {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('Windows không hỗ trợ mã hóa khóa API trên máy này.');
  writeAtomic(userFile('api-key.bin'), safeStorage.encryptString(String(key).trim()));
});
handle('api-key:page', () => shell.openExternal(API_KEY_PAGE));

const loadList = (name: string) => {
  const file = userFile(`${name}.json`);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    // Giữ lại tệp hỏng để có thể khôi phục, thay vì ghi đè lên nó.
    fs.renameSync(file, userFile(`${name}-loi-${Date.now()}.json`));
    return [];
  }
};
handle('dates:load', () => loadList('dates'));
handle('dates:save', (items) => writeAtomic(userFile('dates.json'), JSON.stringify(items)));

handle('files:pick-folder', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow!, { title: 'Chọn thư mục cần xử lý', properties: ['openDirectory'] });
  return canceled ? null : scanFolder(filePaths[0]);
});
handle('files:pick', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow!, {
    title: 'Chọn file cần xử lý',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'PDF và hình ảnh', extensions: EXTENSIONS }],
  });
  return canceled ? null : filePaths.map(describeFile);
});
handle('files:describe', (paths: string[]) => expandPaths(paths));
handle('files:read', (file: string) => {
  if (!isSupported(file)) throw new Error('Định dạng không được hỗ trợ');
  return fs.promises.readFile(file);
});
handle('files:show', (file: string) => shell.showItemInFolder(file));

const saveFile = (filePath: string, data: Uint8Array) => {
  try {
    fs.writeFileSync(filePath, data);
    return { saved: true, filePath };
  } catch (err: any) {
    const busy = err?.code === 'EBUSY' || err?.code === 'EPERM';
    return {
      saved: false,
      error: busy
        ? `Không ghi được "${path.basename(filePath)}". Hãy đóng file này trong Excel rồi bấm Xuất Excel.`
        : `Không ghi được file: ${err?.message}`,
    };
  }
};

const askAndSave = async (fileName: string, data: Uint8Array) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow!, {
    title: 'Lưu file Excel',
    defaultPath: path.join(app.getPath('documents'), fileName.replace(/[<>:"/\\|?*]/g, '_')),
    filters: [{ name: 'Excel', extensions: ['xlsx'] }],
  });
  return canceled || !filePath ? { saved: false } : saveFile(filePath, data);
};
handle('excel:save', askAndSave);

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    show: false,
    backgroundColor: '#f1f5f9',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      plugins: true, // trình xem PDF có sẵn của Chromium
    },
  });
  const { webContents } = mainWindow;
  mainWindow.once('ready-to-show', () => { mainWindow?.maximize(); });
  mainWindow.on('closed', () => { mainWindow = null; });
  // Thả nhầm tệp ra ngoài vùng tải lên không được làm cửa sổ chuyển trang.
  webContents.on('will-navigate', (event) => event.preventDefault());
  webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  webContents.on('context-menu', (_event, params) => {
    if (params.isEditable) {
      Menu.buildFromTemplate([{ role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Sao chép' }, { role: 'paste', label: 'Dán' }]).popup();
    } else if (params.selectionText) {
      Menu.buildFromTemplate([{ role: 'copy', label: 'Sao chép' }]).popup();
    }
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
};

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow?.isMinimized()) mainWindow.restore();
    mainWindow?.focus();
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
