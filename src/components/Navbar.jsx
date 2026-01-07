import { NavLink } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context'

function Navbar({ funPrice, cartCount, priceLoading }) {
  const { 
    account, 
    funBalance, 
    isConnecting, 
    connectWallet, 
    disconnectWallet,
    isMetaMaskInstalled 
  } = useWeb3()

  const formatAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const formatBalance = (balance) => {
    const num = parseFloat(balance)
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
    return num.toFixed(2)
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          <div className="navbar-logo">FUN</div>
          <span className="navbar-title">FUN STORE</span>
        </NavLink>

        <div className="navbar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/widget" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Widget
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Admin
          </NavLink>
        </div>

        <div className="navbar-actions">
          {/* Live Price Ticker */}
          <div className="price-ticker">
            <span className="price-ticker-label">FUN/USD</span>
            <span className="price-ticker-value">
              {priceLoading ? '...' : `$${funPrice.toFixed(6)}`}
            </span>
            <span style={{ fontSize: '0.6rem', color: 'var(--success)' }}>● LIVE</span>
          </div>

          {/* Wallet Connection */}
          {account ? (
            <div className="wallet-connected">
              <div className="wallet-info">
                <div className="wallet-balance">
                  <span style={{ color: 'var(--pink-primary)', fontWeight: 700 }}>
                    {formatBalance(funBalance)} FUN
                  </span>
                </div>
                <div className="wallet-address-display">
                  {formatAddress(account)}
                </div>
              </div>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={disconnectWallet}
                title="Disconnect Wallet"
              >
                ✕
              </button>
            </div>
          ) : (
            <button 
              className="btn btn-primary btn-sm"
              onClick={connectWallet}
              disabled={isConnecting}
            >
              {isConnecting ? '⏳ Connecting...' : '🦊 Connect Wallet'}
            </button>
          )}
          
          {/* Cart */}
          <NavLink to="/cart" className="cart-btn">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </NavLink>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
