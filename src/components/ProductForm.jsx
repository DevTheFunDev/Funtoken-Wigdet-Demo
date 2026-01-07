import { useState, useEffect } from 'react'

function ProductForm({ product, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'tshirts',
    priceUSD: 1.00,
    image: '',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'White'],
    stock: 50,
    featured: false
  })

  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || 'tshirts',
        priceUSD: product.priceUSD || 1.00,
        image: product.image || '',
        sizes: product.sizes || ['S', 'M', 'L', 'XL'],
        colors: product.colors || ['Black', 'White'],
        stock: product.stock || 50,
        featured: product.featured || false
      })
      setImagePreview(product.image || '')
    }
  }, [product])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    if (name === 'image') {
      setImagePreview(value)
    }
  }

  const handleArrayChange = (e, field) => {
    const value = e.target.value.split(',').map(s => s.trim()).filter(s => s)
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      priceUSD: parseFloat(formData.priceUSD),
      stock: parseInt(formData.stock)
    })
  }

  // Sample image URLs for quick selection
  const sampleImages = [
    { label: 'Hoodie', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop' },
    { label: 'T-Shirt', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop' },
    { label: 'Jacket', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop' },
    { label: 'Cap', url: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&h=400&fit=crop' },
    { label: 'Dress', url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop' },
    { label: 'Joggers', url: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400&h=400&fit=crop' }
  ]

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Product Name *</label>
        <input
          type="text"
          name="name"
          className="form-input"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., FUN Gaming Hoodie"
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Description *</label>
        <textarea
          name="description"
          className="form-textarea"
          value={formData.description}
          onChange={handleChange}
          placeholder="Product description..."
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Image URL *</label>
        <input
          type="url"
          name="image"
          className="form-input"
          value={formData.image}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
          required
        />
        
        {/* Quick Image Selection */}
        <div style={{ marginTop: '0.75rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Quick select:
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {sampleImages.map(img => (
              <button
                key={img.label}
                type="button"
                onClick={() => {
                  setFormData(prev => ({ ...prev, image: img.url }))
                  setImagePreview(img.url)
                }}
                style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.7rem',
                  background: formData.image === img.url ? 'var(--pink-primary)' : 'var(--bg-darker)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.image === img.url ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {img.label}
              </button>
            ))}
          </div>
        </div>

        {/* Image Preview */}
        {imagePreview && (
          <div style={{ marginTop: '0.75rem' }}>
            <img 
              src={imagePreview} 
              alt="Preview" 
              style={{ 
                width: '100px', 
                height: '100px', 
                objectFit: 'cover', 
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)'
              }}
              onError={(e) => e.target.style.display = 'none'}
            />
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            name="category"
            className="form-select"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="tshirts">T-Shirts</option>
            <option value="hoodies">Hoodies</option>
            <option value="jackets">Jackets</option>
            <option value="pants">Pants</option>
            <option value="dresses">Dresses</option>
            <option value="activewear">Activewear</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Price (USD)</label>
          <input
            type="number"
            name="priceUSD"
            className="form-input"
            value={formData.priceUSD}
            onChange={handleChange}
            step="0.01"
            min="0.01"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Stock</label>
          <input
            type="number"
            name="stock"
            className="form-input"
            value={formData.stock}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Featured</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleChange}
              style={{ width: '18px', height: '18px', accentColor: 'var(--pink-primary)' }}
            />
            <span style={{ fontSize: '0.9rem' }}>Show as featured</span>
          </label>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Sizes (comma-separated)</label>
        <input
          type="text"
          className="form-input"
          value={formData.sizes.join(', ')}
          onChange={(e) => handleArrayChange(e, 'sizes')}
          placeholder="S, M, L, XL"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Colors (comma-separated)</label>
        <input
          type="text"
          className="form-input"
          value={formData.colors.join(', ')}
          onChange={(e) => handleArrayChange(e, 'colors')}
          placeholder="Black, White, Pink"
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {product ? '💾 Update Product' : '➕ Add Product'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm
