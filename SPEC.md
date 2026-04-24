# Kiosko App - SPEC.md

## 1. Overview

- **Nombre**: Kiosko App
- **Tipo**: Aplicación de escritorio para gestión de kiosko/minorista
- **Usuario objetivo**: Dueño de kiosko/almacén de barrio
- **Stack**: Electron + React + SQLite

## 2. UI/UX Specification

### 2.1 Layout Principal

- **Ventana**: Una sola ventana principal (no maximized por defecto)
- **Tamaño mínimo**: 1024x768
- **Barra de título**: Nativa de Windows

```
┌─────────────────────────────────────────────────┐
│ [Icono] Kiosko App                    [_][□][X] │
├─────────────────────────────────────────────────┤
│ ┌─────────┐ ┌───────────────────────────────┐   │
│ │ MENÚ    │ │ CONTENIDO PRINCIPAL           │   │
│ │         │ │                               │   │
│ │Ventas   │ │                               │   │
│ │Inventario│ │                               │   │
│ │Pedidos  │ │                               │   │
│ │Reportes │ │                               │   │
│ │Ajustes │ │                               │   │
│ └─────────┘ └───────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### 2.2 Diseño Visual

- **Paleta de colores**:
  - Primary: `#2563EB` (azul)
  - Secondary: `#1E293B` (gris oscuro)
  - Accent: `#10B981` (verde success)
  - Warning: `#F59E0B` (naranja)
  - Danger: `#EF4444` (rojo)
  - Background: `#F8FAFC`
  - Card: `#FFFFFF`
  - Text: `#1E293B`

- **Tipografía**:
  - Familia: `'Segoe UI', system-ui, sans-serif`
  - Headings: 24px (h1), 20px (h2), 16px (h3)
  - Body: 14px

- **Espaciado**: 8px base (múltiplos de 8)

- **Sombras**: `0 1px 3px rgba(0,0,0,0.1)`

### 2.3 Componentes UI

| Componente | Estados | Descripción |
|------------|---------|------------|
| Button | default, hover, active, disabled | Primary/Secondary/Danger |
| Input | default, focus, error, disabled | Campos de texto |
| Select | default, open, disabled | Dropdowns |
| Table | default, hover row | Listas de datos |
| Card | default | Contenedores |
| Modal | open, closed | Popups |
| Alert | success, warning, error, info | Notificaciones |

## 3. Funcionalidades Specification

### 3.1 Módulo: Ventas

**Pantalla**: Punto de venta

```
┌─────────────────────────────────────────────────────────┐
│ VENTAS                                                  │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────────────┐ ┌─────────────────────────┐ │
│ │ BÚSQUEDA: [____________]│ │                        │ │
│ ├─────────────────────────┤ │ [Producto]  $XXX      │ │
│ │ [Producto A] $100      │ │ [Producto B]  $XXX     │ │
│ │ [Producto B] $50       │ │ [Producto C]  $XXX     │ │
│ │ [Producto C] $80      │ │                        ��� │
│ │ ...                   │ │                        │ │
│ └─────────────────────────┘ └─────────────────────────┘ │
│                                                         │
│ TOTAL: $XXX          métod: (○)Efect  (○)Transfer      │
│ [COBRAR]                                                 │
└─────────────────────────────────────────────────────────┘
```

- Buscar productos por nombre/código
- Click para agregar al carrito
- Mostrar total en tiempo real
- Seleccionar método pago: Efectivo / Transferencia
- Al cobrar: registrar venta, descontar stock, limpiar carrito

### 3.2 Módulo: Inventario

**Pantalla**: Lista de productos

- Tabla con columnas: Código, Nombre, Categoría, Precio venta, Stock, Stock mínimo, Acciones
- Buscar por nombre/código
- Ordenar por columnas
- Agregar nuevo producto (botón)
- Editar producto (click fila)
- Eliminar producto (confirmar)
- Alerta visual cuando stock < stock mínimo

**Formulario producto**:
- Código (auto-generado o manual)
- Nombre (requerido)
- Categoría (seleccionar de lista)
- Precio costo
- Precio venta
- Stock actual
- Stock mínimo (para alertas)

**Categorías**:
- Gestión de categorías (agregar/editar/eliminar)
- Lista: Bebidas, Galletas, Chocolates, Limpieza, Etc.

### 3.3 Módulo: Pedidos

**Pantalla**: Gestión de pedidos a proveedores

```
┌─────────────────────────────────────────────────┐
│ PEDIDOS                              [+ Nuevo] │
├─────────────────────────────────────────────────┤
│ Proveedor: [Todos ▼]  Estado: [Todos ▼]        │
├─────────────────────────────────────────────────┤
│ #001 | Proveedor A | 10 productos | Pendiente  │
│ #002 | Proveedor B | 5 productos  | Recibido   │
└─────────────────────────────────────────────────┘
```

- Agregar nuevo pedido
- Seleccionar proveedor
- Agregar productos (código, cantidad)
- Guardar como pendiente
- Marcar como recibido (actualiza stock)
- Historial de pedidos

### 3.4 Módulo: Reportes

**Pantalla**: Reportes y estadísticas

- **Ventas por día**: Tabla fecha, cantidad ventas, total
- **Ventas por mes**: Resumen mensual
- **Productos más vendidos**: Top 10
- **Ganancias**: Ingreso - costo
- **Exportar**: Botón para descargar Excel (.csv)

### 3.5 Módulo: Ajustes

**Pantalla**: Configuración

- Nombre del kiosko
- Alerta stock mínimo (activar/desactivar)
- Backup: Exportar base de datos
- Backup: Importar base de datos

## 4. Base de Datos

### Esquema SQLite

```sql
-- Productos
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE,
  name TEXT NOT NULL,
  category_id INTEGER,
  cost_price REAL DEFAULT 0,
  sale_price REAL DEFAULT 0,
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 5,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Categorías
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

-- Ventas
CREATE TABLE sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  total REAL NOT NULL,
  payment_method TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Detalle de venta
CREATE TABLE sale_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id INTEGER,
  product_id INTEGER,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);

-- Pedidos
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  supplier TEXT NOT NULL,
  status TEXT DEFAULT 'pendiente',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Detalle de pedido
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER,
  product_id INTEGER,
  quantity INTEGER NOT NULL
);

-- Ajustes
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
```

## 5. Casos Edge

- **Stock 0**: No permitir venta, mostrar mensaje
- **Producto sin código**: Auto-generar
- **Eliminar categoría con productos**: Advertir
- **Fecha para reportes**: Rango configurable

## 6. Distribución

- **Output**: .exe instalable para Windows
- **Peso estimado**: ~150MB