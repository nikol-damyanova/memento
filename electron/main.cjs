const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')
let window
app.whenReady().then(() => {
  window = new BrowserWindow({
    width: 1350, height: 920, minWidth: 360, minHeight: 480,
    title: 'memento',
    backgroundColor: '#eeecf2',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  window.setMenuBarVisibility(false)
  window.loadFile(path.join(__dirname, '../dist/index.html'))
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  let fullBounds
  ipcMain.on('widget-mode', (event, enabled) => {
    if (event.sender !== window.webContents || typeof enabled !== 'boolean') return
    if (enabled) {
      fullBounds = window.getBounds()
      window.setMinimumSize(360, 480)
      window.setSize(420, 620)
      window.setAlwaysOnTop(true)
    } else {
      window.setAlwaysOnTop(false)
      if (fullBounds) window.setBounds(fullBounds)
    }
  })
})
app.on('window-all-closed', () => app.quit())
