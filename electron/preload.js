const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('dogsafeDesktop', {
  platform: process.platform,
  isElectron: true,
});
