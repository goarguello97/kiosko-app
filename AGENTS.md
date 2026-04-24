# AGENTS.md - Kiosko App Development Guide

## Overview
- **Project**: Kiosko App - Desktop inventory/sales management for kiosko/minorista
- **Stack**: Electron + React + SQLite (sql.js)
- **Platform**: Windows desktop app (.exe)

---

## Build & Run Commands

### Development
```bash
cd kiosko-app
npm run dev              # Start Vite dev server with hot reload
```

### Production Build
```bash
npm run build           # Build React app + package with electron-builder
npm run preview         # Preview production build locally
```

### Output
- Executable: `release/win-unpacked/Kiosko App.exe` (portable, ~182MB)
- No installer required

### Code Quality
```bash
npm run build           # Validates React/Vite build
```

---

## Code Style Guidelines

### General Principles
- Keep components small and focused (single responsibility)
- Use functional components with hooks in React
- Prefer explicit over implicit

### Naming Conventions
| Element | Convention | Example |
|---------|------------|---------|
| Files | kebab-case | `main.jsx`, `product-modal.jsx` |
| Components | PascalCase | `Ventas`, `Inventario`, `ProductModal` |
| Functions | camelCase | `handleSave()`, `addToCart()` |
| CSS Classes | kebab-case | `.nav-item`, `.product-card` |
| Constants | UPPER_SNAKE_CASE | `DEFAULT_CATEGORIES` |

### File Organization
```
src/
├── main.jsx          # Entry point
├── App.jsx           # Main app component
└── index.css        # Global styles

electron/
├── main.js          # Electron main process
├── preload.js       # Preload script
└── database.js    # SQLite database logic
```

### Import Order
```javascript
// 1. React/External
import React, { useState, useEffect } from 'react'
import { BrowserWindow, ipcMain } from 'electron'

// 2. Internal modules
import { database } from './electron/database'

// 3. Components
import Ventas from './src/Ventas'

// 4. Styles
import './src/index.css'
```

### React Patterns
```javascript
// Preferred: Functional component with hooks
function Inventario() {
  const [products, setProducts] = useState([])
  
  useEffect(() => {
    loadData()
  }, [])
  
  const handleSave = async (product) => {
    await window.electronAPI?.addProduct(product)
  }
  
  return (/* JSX */)
}
```

### Error Handling
```javascript
// Database operations
try {
  await window.electronAPI?.createSale(sale)
} catch (error) {
  console.error('Sale failed:', error)
  alert('Error al procesar venta')
}

// IPC handlers - always async
ipcMain.handle('db:createSale', async (event, sale) => {
  try {
    return database.createSale(sale)
  } catch (error) {
    log.error(error)
    throw error
  }
})
```

### Type Handling
- Use JavaScript with prop validation
- Database uses SQLite (sql.js) - no runtime types
- Component props: document with comments or use JSDoc

### CSS Guidelines
- Use CSS variables for theming (in `:root`)
- Keep one global CSS file for consistency
- Use flexbox/grid for layout
- Avoid absolute positioning

```css
:root {
  --primary: #2563EB;
  --secondary: #1E293B;
  --accent: #10B981;
}

.nav-item {
  color: #e2e8f0;
  font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
}
```

### Database Patterns
- Always save after write operations
- Use transactions for multi-table operations
- Keep IDs as auto-increment integers

```javascript
// CRUD Examples
const products = queryAll('SELECT * FROM products')
const result = runSql('INSERT INTO products (name, stock) VALUES (?, ?)', [name, stock])
saveDb() // Always call after write
```

---

## Common Tasks

### Adding a New Feature
1. Add to SPEC.md first
2. Create React component in `src/`
3. Add IPC handler in `electron/main.js`
4. Add database functions in `electron/main.js` (or separate file)
5. Test with `npm run dev`
6. Build with `npm run build`

### Modifying Styles
- Edit `src/index.css`
- Test changes locally before commit

### Building Release
```bash
npm run build
# Output in release/win-unpacked/
```

---

## Notes
- App runs offline (SQLite local)
- Data stored in `%APPDATA%/kiosko-app/kiosko.db`
- No tests currently configured
- Windows only for now