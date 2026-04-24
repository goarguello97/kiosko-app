const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')
const log = require('electron-log')

log.transports.file.level = 'info'
log.info('App starting...')

process.on('uncaughtException', (error) => {
  log.error(error)
  app.exit(1)
})

let mainWindow = null
let db = null
let SQL = null
let dbPath = ''

function getDbPath() {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'kiosko.db')
}

async function initDb() {
  const initSqlJs = require('sql.js')
  dbPath = getDbPath()
  log.info('Initializing database at:', dbPath)
  
  SQL = await initSqlJs()
  
  let data = null
  if (fs.existsSync(dbPath)) {
    data = fs.readFileSync(dbPath)
    db = new SQL.Database(data)
  } else {
    db = new SQL.Database()
  }
  
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );
    
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE,
      name TEXT NOT NULL,
      category_id INTEGER,
      cost_price REAL DEFAULT 0,
      sale_price REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
    
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_id INTEGER,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
    
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier TEXT NOT NULL,
      status TEXT DEFAULT 'pendiente',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
    
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `)
  
  const defaultCategories = [
    'Bebidas', 'Galletas', 'Chocolates', 'Limpieza', 
    'Cigarrillos', 'Golosinas', 'Panadería', 'Varios'
  ]
  
  defaultCategories.forEach(name => {
    db.run('INSERT OR IGNORE INTO categories (name) VALUES (?)', [name])
  })
  
  const defaultSettings = [
    ['shop_name', 'Mi Kiosko'],
    ['min_stock_alert', 'true']
  ]
  
  defaultSettings.forEach(([key, value]) => {
    db.run('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', [key, value])
  })
  
  saveDb()
  log.info('Database initialized successfully')
}

function saveDb() {
  if (db && dbPath) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length) stmt.bind(params)
  const results = []
  while (stmt.step()) {
    results.push(stmt.getAsObject())
  }
  stmt.free()
  return results
}

function queryOne(sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length) stmt.bind(params)
  let result = null
  if (stmt.step()) {
    result = stmt.getAsObject()
  }
  stmt.free()
  return result
}

function runSql(sql, params = []) {
  db.run(sql, params)
  saveDb()
}

function getLastInsertId() {
  const result = queryOne('SELECT last_insert_rowid() as id')
  return result?.id
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(async () => {
  log.info('Initializing database...')
  await initDb()
  log.info('Database ready, creating window...')
  await createWindow()
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('db:getProducts', async () => {
  return queryAll(`
    SELECT p.*, c.name as category_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    ORDER BY p.name
  `)
})

ipcMain.handle('db:addProduct', async (event, product) => {
  let code = product.code
  if (!code) {
    const lastProduct = queryOne('SELECT code FROM products ORDER BY id DESC LIMIT 1')
    const num = lastProduct && lastProduct.code ? parseInt(lastProduct.code.replace('PROD-', '') || '0') + 1 : 1
    code = `PROD-${String(num).padStart(4, '0')}`
  }
  
  runSql(`
    INSERT INTO products (code, name, category_id, cost_price, sale_price, stock, min_stock)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    code,
    product.name,
    product.category_id || null,
    product.cost_price || 0,
    product.sale_price || 0,
    product.stock || 0,
    product.min_stock || 5
  ])
  
  return { id: getLastInsertId(), code }
})

ipcMain.handle('db:updateProduct', async (event, id, product) => {
  runSql(`
    UPDATE products 
    SET code = ?, name = ?, category_id = ?, cost_price = ?, sale_price = ?, stock = ?, min_stock = ?
    WHERE id = ?
  `, [
    product.code,
    product.name,
    product.category_id || null,
    product.cost_price,
    product.sale_price,
    product.stock,
    product.min_stock,
    id
  ])
})

ipcMain.handle('db:deleteProduct', async (event, id) => {
  runSql('DELETE FROM products WHERE id = ?', [id])
})

ipcMain.handle('db:getCategories', async () => {
  return queryAll('SELECT * FROM categories ORDER BY name')
})

ipcMain.handle('db:addCategory', async (event, name) => {
  runSql('INSERT INTO categories (name) VALUES (?)', [name])
  return { id: getLastInsertId(), name }
})

ipcMain.handle('db:deleteCategory', async (event, id) => {
  runSql('DELETE FROM categories WHERE id = ?', [id])
})

ipcMain.handle('db:createSale', async (event, sale) => {
  runSql(`
    INSERT INTO sales (total, payment_method) VALUES (?, ?)
  `, [sale.total, sale.payment_method])
  
  const saleId = getLastInsertId()
  
  sale.items.forEach(item => {
    runSql(`
      INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)
    `, [saleId, item.product_id, item.quantity, item.unit_price])
    
    runSql('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id])
  })
})

ipcMain.handle('db:getSales', async (event, startDate, endDate) => {
  return queryAll(`
    SELECT s.*, 
      GROUP_CONCAT(p.name || ' x' || si.quantity) as items
    FROM sales s
    LEFT JOIN sale_items si ON s.id = si.sale_id
    LEFT JOIN products p ON si.product_id = p.id
    WHERE s.created_at BETWEEN ? AND ?
    GROUP BY s.id
    ORDER BY s.created_at DESC
  `, [startDate, endDate])
})

ipcMain.handle('db:getTopProducts', async (event, limit) => {
  return queryAll(`
    SELECT p.name, SUM(si.quantity) as total_sold
    FROM sale_items si
    JOIN products p ON si.product_id = p.id
    GROUP BY p.id
    ORDER BY total_sold DESC
    LIMIT ?
  `, [limit])
})

ipcMain.handle('db:getOrders', async () => {
  return queryAll(`
    SELECT o.*, 
      GROUP_CONCAT(p.name || ' x' || oi.quantity) as items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `)
})

ipcMain.handle('db:createOrder', async (event, order) => {
  runSql(`
    INSERT INTO orders (supplier, status) VALUES (?, 'pendiente')
  `, [order.supplier])
  
  const orderId = getLastInsertId()
  
  order.items.forEach(item => {
    runSql(`
      INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)
    `, [orderId, item.product_id, item.quantity])
  })
})

ipcMain.handle('db:updateOrderStatus', async (event, id, status) => {
  const order = queryOne('SELECT * FROM orders WHERE id = ?', [id])
  
  if (status === 'recibido' && order.status === 'pendiente') {
    const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [id])
    items.forEach(item => {
      runSql('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id])
    })
  }
  
  runSql('UPDATE orders SET status = ? WHERE id = ?', [status, id])
})

ipcMain.handle('db:getSettings', async () => {
  const rows = queryAll('SELECT * FROM settings')
  return rows.reduce((acc, row) => {
    acc[row.key] = row.value
    return acc
  }, {})
})

ipcMain.handle('db:updateSetting', async (event, key, value) => {
  runSql('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value])
})

ipcMain.handle('db:exportData', async () => {
  return {
    products: queryAll('SELECT * FROM products'),
    categories: queryAll('SELECT * FROM categories'),
    sales: queryAll('SELECT * FROM sales'),
    sale_items: queryAll('SELECT * FROM sale_items'),
    orders: queryAll('SELECT * FROM orders'),
    order_items: queryAll('SELECT * FROM order_items'),
    settings: queryAll('SELECT * FROM settings')
  }
})

ipcMain.handle('db:importData', async (event, data) => {
  db.run('DELETE FROM sale_items')
  db.run('DELETE FROM sales')
  db.run('DELETE FROM order_items')
  db.run('DELETE FROM orders')
  db.run('DELETE FROM products')
  db.run('DELETE FROM categories')
  
  data.categories.forEach(c => {
    db.run('INSERT INTO categories (id, name) VALUES (?, ?)', [c.id, c.name])
  })
  
  data.products.forEach(p => {
    db.run(`
      INSERT INTO products (id, code, name, category_id, cost_price, sale_price, stock, min_stock, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [p.id, p.code, p.name, p.category_id, p.cost_price, p.sale_price, p.stock, p.min_stock, p.created_at])
  })
  
  data.sales.forEach(s => {
    db.run('INSERT INTO sales (id, total, payment_method, created_at) VALUES (?, ?, ?, ?)',
      [s.id, s.total, s.payment_method, s.created_at])
  })
  
  data.sale_items.forEach(si => {
    db.run('INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)',
      [si.id, si.sale_id, si.product_id, si.quantity, si.unit_price])
  })
  
  data.orders.forEach(o => {
    db.run('INSERT INTO orders (id, supplier, status, created_at) VALUES (?, ?, ?, ?)',
      [o.id, o.supplier, o.status, o.created_at])
  })
  
  data.order_items.forEach(oi => {
    db.run('INSERT INTO order_items (id, order_id, product_id, quantity) VALUES (?, ?, ?, ?)',
      [oi.id, oi.order_id, oi.product_id, oi.quantity])
  })
  
  saveDb()
})