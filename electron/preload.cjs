const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('desktop', {
  widget: value => ipcRenderer.send('widget-mode', value),
})
