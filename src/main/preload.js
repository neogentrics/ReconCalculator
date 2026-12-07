'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// All the page can ask the app for: the list of themes, its own two saved files, and putting text on the clipboard.
contextBridge.exposeInMainWorld('calc', {
  themes: () => ipcRenderer.invoke('themes'),
  load: () => ipcRenderer.invoke('load'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  saveHistory: (sums) => ipcRenderer.invoke('save-history', sums),
  copy: (text) => ipcRenderer.invoke('copy', text),
});
