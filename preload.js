const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  scanDisk: (path) => ipcRenderer.invoke('scan-disk', path),
  deleteFiles: (paths) => ipcRenderer.invoke('delete-files', paths),
  selectDirectory: () => ipcRenderer.invoke('select-directory')
});

// Add error handling for the renderer process
window.addEventListener('DOMContentLoaded', () => {
  console.log('DipBin renderer process loaded');
});