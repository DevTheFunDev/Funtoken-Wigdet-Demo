import { useState } from 'react'
import Modal from '../components/Modal'
import ProductForm from '../components/ProductForm'

function Admin({ products, addProduct, updateProduct, deleteProduct }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAdd = () => {
    setEditingProduct(null)
    setIsModalOpen(true)
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleDelete = (product) => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      deleteProduct(product.id)
    }
  }

  const handleSubmit = async (productData) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, productData)
    } else {
      await addProduct(productData)
    }
    setIsModalOpen(false)
    setEditingProduct(null)
  }

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
  const featuredCount = products.filter(p => p.featured).length
  const lowStockCount = products.filter(p => p.stock < 20 && p.stock > 0).length

  return (
    <div className="animate-fade-in">
      <div className="admin-header">
        <div>
          <h1 className="section-title">🛠️ Admin Panel</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your products with full CRUD operations</p>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          ➕ Add Product
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Total Products</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{products.length}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Total Stock</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--cyan-primary)' }}>{totalStock}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Featured</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--pink-primary)' }}>{featuredCount}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Low Stock</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--warning)' }}>{lowStockCount}</div>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ maxWidth: '300px' }}
        />
      </div>

      {/* Products Table */}
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Featured</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map(product => (
            <tr key={product.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '50px', 
                    height: '50px', 
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    background: 'var(--bg-darker)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {product.image?.startsWith('http') ? (
                      <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '1.5rem' }}>{product.image || '👕'}</span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: {product.id}</div>
                  </div>
                </div>
              </td>
              <td>
                <span style={{ 
                  background: 'rgba(255, 45, 120, 0.1)', 
                  color: 'var(--pink-primary)', 
                  padding: '0.25rem 0.75rem', 
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  textTransform: 'capitalize'
                }}>
                  {product.category}
                </span>
              </td>
              <td>
                <span style={{ fontFamily: 'var(--font-display)', color: 'var(--cyan-primary)' }}>
                  ${product.priceUSD.toFixed(2)}
                </span>
              </td>
              <td>
                <span style={{ 
                  color: product.stock < 20 ? 'var(--warning)' : product.stock === 0 ? 'var(--danger)' : 'var(--text-primary)'
                }}>
                  {product.stock}
                </span>
              </td>
              <td>
                {product.featured ? (
                  <span style={{ color: 'var(--success)' }}>⭐ Yes</span>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>No</span>
                )}
              </td>
              <td>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEdit(product)}
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(product)}
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredProducts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
          <p>No products found</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingProduct(null) }}
        title={editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}
      >
        <ProductForm
          product={editingProduct}
          onSubmit={handleSubmit}
          onCancel={() => { setIsModalOpen(false); setEditingProduct(null) }}
        />
      </Modal>
    </div>
  )
}

export default Admin
