// Zone Finder desktop shell. Opens ONE address only; everything else is blocked.
// Electron 22 is the last line that runs on Windows 7 / 8 / 8.1 / 10 / 11.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const APP_URL = 'https://basemelsayed540.github.io/zone/';
const APP_ORIGIN = new URL(APP_URL).origin;

const sameOrigin = (u) => { try { return new URL(u).origin === APP_ORIGIN; } catch (e) { return false; } };

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function create() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1400, height: 850, minWidth: 900, minHeight: 600,
    title: 'Zone Finder', autoHideMenuBar: true, backgroundColor: '#f7f8fc',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.maximize();

  // Never open another site inside or outside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    // allow only blob/data downloads and same-site popups (e.g. Excel export); block the rest
    if (sameOrigin(url) || url.startsWith('blob:')) return { action: 'allow' };
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (ev, url) => {
    if (sameOrigin(url) || url.startsWith('file:') && url.endsWith('offline.html')) return;
    ev.preventDefault();
  });

  const offline = () => win.loadFile(path.join(__dirname, 'offline.html'));
  win.webContents.on('did-fail-load', (ev, code, desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3) offline(); // -3 = aborted (normal during navigation)
  });
  win.loadURL(APP_URL);
  win.on('closed', () => { win = null; });
}

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
