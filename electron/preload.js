const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getProducts: () => ipcRenderer.invoke('db:getProducts'),
  addProduct: (product) => ipcRenderer.invoke('db:addProduct', product),
  updateProduct: (id, product) => ipcRenderer.invoke('db:updateProduct', id, product),
  deleteProduct: (id) => ipcRenderer.invoke('db:deleteProduct', id),
  
  getCategories: () => ipcRenderer.invoke('db:getCategories'),
  addCategory: (name) => ipcRenderer.invoke('db:addCategory', name),
  deleteCategory: (id) => ipcRenderer.invoke('db:deleteCategory', id),
  
  createSale: (sale) => ipcRenderer.invoke('db:createSale', sale),
  getSales: (startDate, endDate) => ipcRenderer.invoke('db:getSales', startDate, endDate),
  getTopProducts: (limit) => ipcRenderer.invoke('db:getTopProducts', limit),
  
  getOrders: () => ipcRenderer.invoke('db:getOrders'),
  createOrder: (order) => ipcRenderer.invoke('db:createOrder', order),
  updateOrderStatus: (id, status) => ipcRenderer.invoke('db:updateOrderStatus', id, status),
  
  getSettings: () => ipcRenderer.invoke('db:getSettings'),
  updateSetting: (key, value) => ipcRenderer.invoke('db:updateSetting', key, value),
  
  exportData: () => ipcRenderer.invoke('db:exportData'),
  importData: (data) => ipcRenderer.invoke('db:importData', data)
})