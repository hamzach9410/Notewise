const { app, BrowserWindow, Notification } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    titleBarStyle: 'hiddenInset', // Premium macOS look
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    backgroundColor: '#ffffff',
  });

  const url = isDev 
    ? 'http://localhost:8081' 
    : `file://${path.join(__dirname, '../dist/index.html')}`;

  win.loadURL(url);

  if (isDev) {
    win.webContents.openDevTools();
  }

  // Handle system-level notifications for Windows/Linux
  win.webContents.on('ipc-message', (event, channel, ...args) => {
    if (channel === 'show-notification') {
      const { title, body } = args[0];
      new Notification({ title, body }).show();
    }
  });
}

/**
 * Lifecycle Handlers
 */
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
