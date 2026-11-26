'use strict';

const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const { register: registerLocalInference } = require('./lib/localInference');
const { register: registerWan2gp } = require('./lib/wan2gpProvider');

let mainWindow = null;
let fatalErrorShown = false;

function reportFatalError(title, err) {
    const message = err && err.stack ? err.stack : String(err);
    console.error(title, err);
    if (!fatalErrorShown && app.isReady()) {
        fatalErrorShown = true;
        dialog.showErrorBox(title, message);
    }
}

process.on('uncaughtException', (err) => {
    reportFatalError('Open Generative AI — Unexpected Error', err);
    // A process with an uncaught exception may be in an unsafe state; exit rather than continue.
    app.exit(1);
});

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
});

if (process.platform === 'linux') {
    app.commandLine.appendSwitch('disable-dev-shm-usage');
}

function isAllowedExternalUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
        return false;
    }
}

function createWindow() {
    const isMac = process.platform === 'darwin';
    const win = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1024,
        minHeight: 640,
        webPreferences: {
            webSecurity: true,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            preload: path.join(__dirname, 'preload.js'),
        },
        ...(isMac ? { titleBarStyle: 'hiddenInset' } : {}),
        backgroundColor: '#0d0d0d',
        show: false,
        title: 'Open Generative AI',
    });

    mainWindow = win;
    const indexPath = path.join(__dirname, '../dist/index.html');

    win.loadFile(indexPath).catch((err) => {
        console.error('Failed to load index.html:', err);
        if (!win.isDestroyed()) win.show();
        reportFatalError('Open Generative AI — Startup Error', err);
    });

    win.webContents.on('did-fail-load', (_event, code, description, _url, isMainFrame) => {
        if (isMainFrame) console.error('did-fail-load:', code, description);
    });

    win.webContents.setWindowOpenHandler(({ url }) => {
        if (isAllowedExternalUrl(url)) {
            shell.openExternal(url).catch((err) => console.error('External open failed:', err));
        } else {
            console.warn('Blocked external URL with unsupported protocol:', url);
        }
        return { action: 'deny' };
    });

    win.webContents.on('will-navigate', (event, url) => {
        // Keep navigation within the bundled app; allow external URLs only through the validated handler.
        if (!url.startsWith('file://')) event.preventDefault();
    });

    win.once('ready-to-show', () => {
        if (!win.isDestroyed()) win.show();
    });

    win.on('closed', () => {
        if (mainWindow === win) mainWindow = null;
    });
}

app.whenReady().then(() => {
    // Register IPC handlers before loading the UI to avoid startup races.
    try {
        registerLocalInference();
        registerWan2gp();
    } catch (err) {
        reportFatalError('Local AI features unavailable', err);
    }

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
}).catch((err) => {
    reportFatalError('Open Generative AI — Startup Error', err);
    app.exit(1);
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
