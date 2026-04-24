# Kiosko App

Aplicación de escritorio para gestión de kiosko/minorista.

## Características

- **Inventario**: Productos, categorías, control de stock, alertas de stock bajo
- **Ventas**: Punto de venta con carrito, método de pago (efectivo/transferencia)
- **Pedidos**: Gestión de pedidos a proveedores
- **Reportes**: Ventas por período, productos más vendidos, exportación CSV
- **Offline**: Funciona sin internet

## Requisitos

- Windows 10/11

## Instalación

1. Descargar el ejecutable de `release/win-unpacked/Kiosko App.exe`
2. Ejecutar y confirmar cuando Windows pregunte

O hacer doble click en el executable.

## Desarrollo

```bash
cd kiosko-app
npm install
npm run dev      # Desarrollo
npm run build   # Construir .exe
```

## Tech Stack

- Electron + React
- SQLite (sql.js)
- Vite

## Datos

Se almacenan en: `%APPDATA%/kiosko-app/kiosko.db`

## Licencia

MIT