import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'

function ProductDetail({ products, funPrice, calculateFunAmount, addToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = products.find(p => p.id === parseInt(id))
  
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>😕</div>
        <h2>Product Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          This product doesn't exist or has been removed.
        </p>
        <Link to="/" className="btn btn-primary">
          ← Back to Store
        </Link>
      </div>
    )
  }

  const isEmoji = !product.image.startsWith('http')

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    if (!selectedColor) {
      alert('Please select a color')
      return
    }
    addToCart(product, selectedSize, selectedColor, quantity)
  }

  const handleBuyNow = () => {
    if (!selectedSize || !selectedColor) {
      handleAddToCart()
      return
    }
    addToCart(product, selectedSize, selectedColor, quantity)
    navigate('/cart')
  }

  const getStockStatus = () => {
    if (product.stock === 0) return { text: 'Out of Stock', class: 'out' }
    if (product.stock < 20) return { text: `Only ${product.stock} left!`, class: 'low' }
    return { text: 'In Stock', class: '' }
  }

  const stockStatus = getStockStatus()

  return (
    <div className="animate-fade-in">
      <Link to="/" style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '0.5rem',
        marginBottom: '2rem',
        color: 'var(--text-secondary)'
      }}>
        ← Back to Store
      </Link>

      <div className="product-detail">
        <div className="product-detail-image">
          {isEmoji ? (
            <span style={{ fontSize: '10rem' }}>{product.image}</span>
          ) : (
            <img 
              src={product.image} 
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: 'var(--radius-lg)'
              }}
              onError={(e) => {
                e.target.style.display = 'none'
                e.target.parentNode.innerHTML = '<span style="font-size: 8rem;">👕</span>'
              }}
            />
          )}
        </div>

        <div className="product-detail-info">
          <div className="product-detail-category">{product.category}</div>
          <h1>{product.name}</h1>
          
          <div className="product-detail-price">
            <span className="product-detail-price-usd">${product.priceUSD.toFixed(2)}</span>
            <span className="product-detail-price-fun">≈ {calculateFunAmount(product.priceUSD)} FUN</span>
          </div>

          <p className="product-detail-description">{product.description}</p>

          <div className="stock-status">
            <span className={`stock-dot ${stockStatus.class}`}></span>
            <span>{stockStatus.text}</span>
          </div>

          <div className="product-options">
            {/* Size Selection */}
            <div className="product-option-group">
              <span className="product-option-label">Select Size</span>
              <div className="product-option-buttons">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    className={`option-btn ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div className="product-option-group">
              <span className="product-option-label">Select Color</span>
              <div className="product-option-buttons">
                {product.colors.map(color => (
                  <button
                    key={color}
                    className={`option-btn ${selectedColor === color ? 'selected' : ''}`}
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="product-option-group">
              <span className="product-option-label">Quantity</span>
              <div className="cart-item-quantity">
                <button 
                  className="qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <span className="qty-value">{quantity}</span>
                <button 
                  className="qty-btn"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              className="btn btn-primary" 
              style={{ flex: 1 }}
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              🛒 Add to Cart
            </button>
            <button 
              className="btn btn-success" 
              style={{ flex: 1 }}
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              ⚡ Buy Now
            </button>
          </div>

          {/* FUN Token Info */}
          <div style={{ 
            marginTop: '2rem', 
            padding: '1.5rem', 
            background: 'var(--bg-card)', 
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)'
          }}>
            <h4 style={{ marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>
              💎 Pay with FunToken
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Complete your purchase using FUN tokens. Scan the QR code at checkout to pay securely.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total in USD</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                  ${(product.priceUSD * quantity).toFixed(2)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total in FUN</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--pink-primary)' }}>
                  {calculateFunAmount(product.priceUSD * quantity)} FUN
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
