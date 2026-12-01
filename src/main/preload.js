'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// All the page can ask the app for, so far: the list of themes.
contextBridge.exposeInMainWorld('calc', {
  themes: () => ipcRenderer.invoke('themes'),
});
