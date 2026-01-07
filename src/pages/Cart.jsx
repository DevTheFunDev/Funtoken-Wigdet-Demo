import { useState } from 'react'
import { Link } from 'react-router-dom'
import FunTokenWidget from '../components/FunTokenWidget'

// Store wallet addresses
const STORE_WALLETS = [
  '0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21',
  '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
  '0xdD2FD4581271e230360230F9337D5c0430Bf44C0'
]

function Cart({ cart, funPrice, calculateFunAmount, updateQuantity, removeItem, clearCart, getTotal, showToast }) {
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [completedOrderId, setCompletedOrderId] = useState(null)
  const [completedTxHash, setCompletedTxHash] = useState(null)

  const total = getTotal()

  // Handle successful payment from widget
  const handlePaymentSuccess = (txHash, orderId) => {
    setCompletedTxHash(txHash)
    setCompletedOrderId(orderId)
    setPaymentComplete(true)
    showToast('🎉 Payment successful!')
    
    // Clear cart after delay
    setTimeout(() => {
      clearCart()
    }, 3000)
  }

  // Handle payment error
  const handlePaymentError = (error) => {
    showToast(`Payment error: ${error.message || 'Unknown error'}`)
  }

  // Empty cart
  if (cart.length === 0 && !paymentComplete) {
    return (
      <div className="cart-page animate-fade-in">
        <h1 className="section-title" style={{ marginBottom: '2rem' }}>🛒 Your Cart</h1>
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Add some items to get started.
          </p>
          <Link to="/" className="btn btn-primary">🛍️ Start Shopping</Link>
        </div>
      </div>
    )
  }

  // Payment complete
  if (paymentComplete) {
    return (
      <div className="cart-page animate-fade-in">
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎉</div>
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--success)' }}>
            Order Complete!
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Thank you for your purchase!
          </p>
          
          {completedOrderId && (
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Order ID</p>
              <p style={{ fontFamily: 'monospace', color: 'var(--cyan-primary)' }}>{completedOrderId}</p>
            </div>
          )}
          
          {completedTxHash && (
            <div style={{ marginBottom: '2rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Transaction:
              </p>
              <a 
                href={`https://etherscan.io/tx/${completedTxHash}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--cyan-primary)', wordBreak: 'break-all' }}
              >
                {completedTxHash}
              </a>
            </div>
          )}
          
          <Link to="/" className="btn btn-primary">🛍️ Continue Shopping</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="section-title">🛒 Your Cart</h1>
        <button className="btn btn-danger btn-sm" onClick={clearCart}>🗑️ Clear Cart</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '2rem', alignItems: 'start' }}>
        {/* Cart Items */}
        <div>
          <div className="cart-items">
            {cart.map((item, index) => (
              <div key={index} className="cart-item">
                <div className="cart-item-image">
                  {item.image?.startsWith('http') ? (
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                  ) : (
                    <span style={{ fontSize: '2rem' }}>{item.image || '👕'}</span>
                  )}
                </div>
                <div className="cart-item-info">
                  <h3 className="cart-item-name">{item.name}</h3>
                  <p className="cart-item-meta">Size: {item.size} | Color: {item.color}</p>
                </div>
                <div className="cart-item-quantity">
                  <button className="qty-btn" onClick={() => updateQuantity(index, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                  <span className="qty-value">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQuantity(index, item.quantity + 1)}>+</button>
                </div>
                <div className="cart-item-price">${(item.priceUSD * item.quantity).toFixed(2)}</div>
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => removeItem(index)}>×</button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="cart-summary" style={{ marginTop: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Order Summary</h3>
            <div className="cart-summary-row">
              <span className="cart-summary-label">Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
              <span className="cart-summary-value">${total.toFixed(2)}</span>
            </div>
            <div className="cart-summary-row">
              <span className="cart-summary-label">Shipping</span>
              <span className="cart-summary-value" style={{ color: 'var(--success)' }}>FREE</span>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span className="cart-summary-label">Total</span>
              <span className="cart-summary-value">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment Widget */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <FunTokenWidget
            amount={total}
            wallets={STORE_WALLETS}
            orderExpiry={30}
            showBranding={true}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
            onInit={(state) => console.log('Widget initialized:', state)}
          />
        </div>
      </div>
    </div>
  )
}

export default Cart
