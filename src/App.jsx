import { useState, useEffect } from 'react'

function App() {
  const [currentPage, setCurrentPage] = useState('ventas')
  const [shopName, setShopName] = useState('Mi Kiosko')

  useEffect(() => {
    window.electronAPI?.getSettings().then(settings => {
      if (settings?.shop_name) setShopName(settings.shop_name)
    })
  }, [])

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9,22 9,12 15,12 15,22" />
            </svg>
            {shopName}
          </div>
        </div>
        <nav className="nav-menu">
          <button className={`nav-item ${currentPage === 'ventas' ? 'active' : ''}`} onClick={() => setCurrentPage('ventas')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
            </svg>
            Ventas
          </button>
          <button className={`nav-item ${currentPage === 'inventario' ? 'active' : ''}`} onClick={() => setCurrentPage('inventario')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            Inventario
          </button>
          <button className={`nav-item ${currentPage === 'pedidos' ? 'active' : ''}`} onClick={() => setCurrentPage('pedidos')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14,2 14,8 20,8" /><line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" /><polyline points="10,9 9,9 8,9" />
            </svg>
            Pedidos
          </button>
          <button className={`nav-item ${currentPage === 'reportes' ? 'active' : ''}`} onClick={() => setCurrentPage('reportes')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            Reportes
          </button>
          <button className={`nav-item ${currentPage === 'ajustes' ? 'active' : ''}`} onClick={() => setCurrentPage('ajustes')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
            Ajustes
          </button>
        </nav>
      </aside>
      <main className="main-content">
        {currentPage === 'ventas' && <Ventas />}
        {currentPage === 'inventario' && <Inventario />}
        {currentPage === 'pedidos' && <Pedidos />}
        {currentPage === 'reportes' && <Reportes />}
        {currentPage === 'ajustes' && <Ajustes onShopNameChange={setShopName} />}
      </main>
    </div>
  )
}

function Ventas() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('efectivo')

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    const data = await window.electronAPI?.getProducts()
    setProducts(data || [])
  }

  const addToCart = (product) => {
    if (product.stock <= 0) return
    const existing = cart.find(item => item.product_id === product.id)
    if (existing) {
      if (existing.quantity >= product.stock) return
      setCart(cart.map(item =>
        item.product_id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        price: product.sale_price,
        quantity: 1,
        maxStock: product.stock
      }])
    }
  }

  const removeFromCart = (productId) => {
    const item = cart.find(i => i.product_id === productId)
    if (item && item.quantity > 1) {
      setCart(cart.map(i =>
        i.product_id === productId
          ? { ...i, quantity: i.quantity - 1 }
          : i
      ))
    } else {
      setCart(cart.filter(i => i.product_id !== productId))
    }
  }

  const clearCart = () => setCart([])

  const processSale = async () => {
    if (cart.length === 0) return
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    
    await window.electronAPI?.createSale({
      total,
      payment_method: paymentMethod,
      items: cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price
      }))
    })
    
    setCart([])
    loadProducts()
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.code?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Punto de Venta</h1>
      </div>
      <div className="pos-layout">
        <div>
          <div className="search-bar">
            <input
              type="text"
              className="input"
              placeholder="Buscar producto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="product-grid">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className={`product-card ${product.stock <= 0 ? 'disabled' : ''}`}
                onClick={() => addToCart(product)}
                style={{ opacity: product.stock <= 0 ? 0.5 : 1 }}
              >
                <div className="product-card-name">{product.name}</div>
                <div className="product-card-price">${product.sale_price?.toFixed(2)}</div>
                <div className="product-card-stock">
                  Stock: {product.stock}
                  {product.stock <= product.min_stock && (
                    <span className="low-stock-badge"> (!)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="cart-panel">
          <div className="cart-header">Carrito ({cart.length})</div>
          <div className="cart-items">
            {cart.map(item => (
              <div key={item.product_id} className="cart-item">
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-qty">x{item.quantity}</div>
                </div>
                <div className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</div>
                <button className="cart-item-remove" onClick={() => removeFromCart(item.product_id)}>×</button>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="empty-state">Agregue productos</div>
            )}
          </div>
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="cart-payment">
              <label className={`payment-option ${paymentMethod === 'efectivo' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'efectivo'}
                  onChange={() => setPaymentMethod('efectivo')}
                />
                Efectivo
              </label>
              <label className={`payment-option ${paymentMethod === 'transferencia' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'transferencia'}
                  onChange={() => setPaymentMethod('transferencia')}
                />
                Transferencia
              </label>
            </div>
            <button className="btn btn-success" style={{ width: '100%' }} onClick={processSale} disabled={cart.length === 0}>
              COBRAR
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Inventario() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [productsData, categoriesData] = await Promise.all([
      window.electronAPI?.getProducts(),
      window.electronAPI?.getCategories()
    ])
    setProducts(productsData || [])
    setCategories(categoriesData || [])
  }

  const handleSave = async (product) => {
    if (editingProduct) {
      await window.electronAPI?.updateProduct(editingProduct.id, product)
    } else {
      await window.electronAPI?.addProduct(product)
    }
    setShowModal(false)
    setEditingProduct(null)
    loadData()
  }

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar producto?')) {
      await window.electronAPI?.deleteProduct(id)
      loadData()
    }
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.code?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventario</h1>
        <button className="btn btn-primary" onClick={() => { setEditingProduct(null); setShowModal(true) }}>
          + Agregar
        </button>
      </div>
      <div className="search-bar">
        <input
          type="text"
          className="input"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => (
              <tr key={product.id} className={product.stock <= product.min_stock ? 'low-stock' : ''}>
                <td>{product.code}</td>
                <td>{product.name}</td>
                <td>{product.category_name}</td>
                <td>${product.sale_price?.toFixed(2)}</td>
                <td>
                  {product.stock}
                  {product.stock <= product.min_stock && (
                    <span className="badge badge-danger" style={{ marginLeft: 8 }}>Bajo</span>
                  )}
                </td>
                <td className="table-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEditingProduct(product); setShowModal(true) }}>
                    Editar
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredProducts.length === 0 && (
          <div className="empty-state">No hay productos</div>
        )}
      </div>
      {showModal && (
        <ProductModal
          product={editingProduct}
          categories={categories}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingProduct(null) }}
        />
      )}
    </div>
  )
}

function ProductModal({ product, categories, onSave, onClose }) {
  const [formData, setFormData] = useState({
    code: product?.code || '',
    name: product?.name || '',
    category_id: product?.category_id || '',
    cost_price: product?.cost_price || 0,
    sale_price: product?.sale_price || 0,
    stock: product?.stock || 0,
    min_stock: product?.min_stock || 5
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{product ? 'Editar' : 'Nuevo'} Producto</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Código</label>
              <input
                type="text"
                className="input"
                value={formData.code}
                onChange={e => setFormData({ ...formData, code: e.target.value })}
                placeholder="Auto-generado si está vacío"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nombre *</label>
              <input
                type="text"
                className="input"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Categoría</label>
              <select
                className="select"
                value={formData.category_id}
                onChange={e => setFormData({ ...formData, category_id: e.target.value })}
              >
                <option value="">Seleccionar...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Precio costo</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={formData.cost_price}
                  onChange={e => setFormData({ ...formData, cost_price: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Precio venta</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={formData.sale_price}
                  onChange={e => setFormData({ ...formData, sale_price: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Stock</label>
                <input
                  type="number"
                  className="input"
                  value={formData.stock}
                  onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stock mínimo</label>
                <input
                  type="number"
                  className="input"
                  value={formData.min_stock}
                  onChange={e => setFormData({ ...formData, min_stock: parseInt(e.target.value) || 5 })}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Pedidos() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('todos')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [ordersData, productsData] = await Promise.all([
      window.electronAPI?.getOrders(),
      window.electronAPI?.getProducts()
    ])
    setOrders(ordersData || [])
    setProducts(productsData || [])
  }

  const handleCreateOrder = async (order) => {
    await window.electronAPI?.createOrder(order)
    setShowModal(false)
    loadData()
  }

  const handleUpdateStatus = async (id, status) => {
    await window.electronAPI?.updateOrderStatus(id, status)
    loadData()
  }

  const filteredOrders = orders.filter(o => filterStatus === 'todos' || o.status === filterStatus)

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pedidos</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Nuevo Pedido
        </button>
      </div>
      <div className="filter-row">
        <select className="select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="pendiente">Pendiente</option>
          <option value="recibido">Recibido</option>
        </select>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Proveedor</th>
              <th>Items</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{order.supplier}</td>
                <td>{order.items || '-'}</td>
                <td>
                  <span className={`badge ${order.status === 'pendiente' ? 'badge-warning' : 'badge-success'}`}>
                    {order.status}
                  </span>
                </td>
                <td>{new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                  {order.status === 'pendiente' && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleUpdateStatus(order.id, 'recibido')}
                    >
                      Recibir
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <div className="empty-state">No hay pedidos</div>
        )}
      </div>
      {showModal && (
        <OrderModal products={products} onSave={handleCreateOrder} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}

function OrderModal({ products, onSave, onClose }) {
  const [supplier, setSupplier] = useState('')
  const [items, setItems] = useState([])

  const addItem = () => {
    setItems([...items, { product_id: '', quantity: 1 }])
  }

  const updateItem = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ supplier, items: items.filter(i => i.product_id && i.quantity) })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Nuevo Pedido</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Proveedor</label>
              <input
                type="text"
                className="input"
                value={supplier}
                onChange={e => setSupplier(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Productos</label>
              {items.map((item, index) => (
                <div key={index} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <select
                    className="select"
                    style={{ flex: 2 }}
                    value={item.product_id}
                    onChange={e => updateItem(index, 'product_id', e.target.value)}
                  >
                    <option value="">Seleccionar...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    className="input"
                    style={{ flex: 1 }}
                    value={item.quantity}
                    onChange={e => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    min="1"
                  />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(index)}>×</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                + Agregar producto
              </button>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Reportes() {
  const [sales, setSales] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    setDateFrom(today)
    setDateTo(today)
  }, [])

  useEffect(() => {
    if (dateFrom && dateTo) {
      loadData()
    }
  }, [dateFrom, dateTo])

  const loadData = async () => {
    const startDate = dateFrom + ' 00:00:00'
    const endDate = dateTo + ' 23:59:59'
    
    const [salesData, topData] = await Promise.all([
      window.electronAPI?.getSales(startDate, endDate),
      window.electronAPI?.getTopProducts(10)
    ])
    setSales(salesData || [])
    setTopProducts(topData || [])
  }

  const totalVentas = sales.reduce((sum, s) => sum + s.total, 0)
  const totalOrden = sales.length
  const efectivo = sales.filter(s => s.payment_method === 'efectivo').reduce((sum, s) => sum + s.total, 0)
  const transferencia = sales.filter(s => s.payment_method === 'transferencia').reduce((sum, s) => sum + s.total, 0)

  const exportCSV = () => {
    const headers = ['ID', 'Fecha', 'Total', 'Método']
    const rows = sales.map(s => [s.id, s.created_at, s.total, s.payment_method])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reporte_${dateFrom}_${dateTo}.csv`
    a.click()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reportes</h1>
        <button className="btn btn-secondary" onClick={exportCSV}>Exportar Excel</button>
      </div>
      <div className="filter-row">
        <label className="form-label">Desde:</label>
        <input
          type="date"
          className="input"
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
        />
        <label className="form-label">Hasta:</label>
        <input
          type="date"
          className="input"
          value={dateTo}
          onChange={e => setDateTo(e.target.value)}
        />
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Ventas</div>
          <div className="stat-value">${totalVentas.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cantidad Ventas</div>
          <div className="stat-value primary">{totalOrden}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Efectivo</div>
          <div className="stat-value success">${efectivo.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transferencia</div>
          <div className="stat-value warning">${transferencia.toFixed(2)}</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Productos más vendidos</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Vendidos</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={i}>
                  <td>{p.name}</td>
                  <td>{p.total_sold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Ventas del período</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Monto</th>
                <th>Método</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(0, 10).map(s => (
                <tr key={s.id}>
                  <td>{new Date(s.created_at).toLocaleTimeString()}</td>
                  <td>${s.total.toFixed(2)}</td>
                  <td>{s.payment_method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Ajustes({ onShopNameChange }) {
  const [settings, setSettings] = useState({})
  const [shopName, setShopName] = useState('')
  const [minStockAlert, setMinStockAlert] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const data = await window.electronAPI?.getSettings()
    setSettings(data || {})
    setShopName(data?.shop_name || 'Mi Kiosko')
    setMinStockAlert(data?.min_stock_alert !== 'false')
  }

  const handleSave = async () => {
    await window.electronAPI?.updateSetting('shop_name', shopName)
    await window.electronAPI?.updateSetting('min_stock_alert', minStockAlert.toString())
    onShopNameChange(shopName)
    alert('Configuración guardada')
  }

  const handleExport = async () => {
    const data = await window.electronAPI?.exportData()
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onload = async (event) => {
        try {
          const data = JSON.parse(event.target.result)
          await window.electronAPI?.importData(data)
          alert('Importación exitosa')
        } catch {
          alert('Error al importar')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Ajustes</h1>
      </div>
      <div className="card">
        <div className="settings-section">
          <h3 className="settings-title">General</h3>
          <div className="form-group">
            <label className="form-label">Nombre del kiosko</label>
            <input
              type="text"
              className="input"
              value={shopName}
              onChange={e => setShopName(e.target.value)}
              style={{ maxWidth: 300 }}
            />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={minStockAlert}
                onChange={e => setMinStockAlert(e.target.checked)}
              />
              Alertas de stock bajo
            </label>
          </div>
          <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
        </div>
        <div className="settings-section">
          <h3 className="settings-title">Backup</h3>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-secondary" onClick={handleExport}>Exportar datos</button>
            <button className="btn btn-secondary" onClick={handleImport}>Importar datos</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App