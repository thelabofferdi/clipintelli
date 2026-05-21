const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('clip', {
  getItems: () => ipcRenderer.invoke('get-items'),
  getFrequent: () => ipcRenderer.invoke('get-frequent'),
  getTemporary: () => ipcRenderer.invoke('get-temporary'),
  delete: id => ipcRenderer.invoke('delete', id),
  pin: id => ipcRenderer.invoke('pin', id),
  copy: text => ipcRenderer.invoke('copy', text),
  openUrl: url => ipcRenderer.invoke('open-url', url),
  openWhatsApp: phone => ipcRenderer.invoke('open-whatsapp', phone),
  openEmail: email => ipcRenderer.invoke('open-email', email),
  hide: () => ipcRenderer.invoke('hide'),
  clearAll: () => ipcRenderer.invoke('clear-all'),
  saveImage: (dataUrl, filename) => ipcRenderer.invoke('save-image', dataUrl, filename),
  copyImage: dataUrl => ipcRenderer.invoke('copy-image', dataUrl),

  // Settings
  getSetting: key => ipcRenderer.invoke('get-setting', key),
  setSetting: (key, value) => ipcRenderer.invoke('set-setting', key, value),
  openExternal: url => ipcRenderer.invoke('open-external', url),

  onNewItem: cb => ipcRenderer.on('new-item', (_, item) => cb(item)),
  onItemsUpdated: cb => ipcRenderer.on('items-updated', () => cb()),
  onWindowShown: cb => ipcRenderer.on('window-shown', () => cb()),
  onExplainStream: cb => ipcRenderer.on('explain-stream', (_, data) => cb(data)),
  explainCommand: id => ipcRenderer.invoke('explain-command', id)
});