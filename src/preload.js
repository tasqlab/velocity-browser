const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('velocityAPI', {
  minimize: () => ipcRenderer.invoke('minimize-window'),
  maximize: () => ipcRenderer.invoke('maximize-window'),
  close: () => ipcRenderer.invoke('close-window'),
  isMaximized: () => ipcRenderer.invoke('check-maximized'),
  onMaximizeChange: (callback) => ipcRenderer.on('window-maximized', callback),
  onUnmaximizeChange: (callback) => ipcRenderer.on('window-unmaximized', callback)
});
