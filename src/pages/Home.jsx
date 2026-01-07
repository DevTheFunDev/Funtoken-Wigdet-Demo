import { useState, useMemo } from 'react'
import ProductCard from '../components/ProductCard'

function Home({ products, loading, funPrice, calculateFunAmount, addToCart }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = ['all', 'tshirts', 'hoodies', 'jackets', 'pants', 'dresses', 'activewear', 'accessories']

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, searchQuery])

  const featuredProducts = products.filter(p => p.featured)

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-badge">
          🎮 Powered by FunToken
        </div>
        <h1>Everything is $1<br />Paid in FUN</h1>
        <p>
          The future of fashion meets blockchain. Premium clothing at unbeatable prices, 
          powered by the FunToken ecosystem.
        </p>
        
        <div className="hero-price">
          <div>
            <span className="hero-price-label">Every item just</span>
            <div className="hero-price-value">$1.00</div>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem' }}>
            <span className="hero-price-label">That's only</span>
            <div className="hero-price-fun">{calculateFunAmount(1)} FUN</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <a href="#products" className="btn btn-primary">
            🛍️ Shop Now
          </a>
          <a href="https://funtoken.io" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            Learn About FUN
          </a>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header">
            <h2 className="section-title">⭐ Featured Items</h2>
          </div>
          <div className="product-grid">
            {featuredProducts.slice(0, 4).map(product => (
              <ProductCard
                key={product.id}
                product={product}
                funPrice={funPrice}
                calculateFunAmount={calculateFunAmount}
              />
            ))}
          </div>
        </section>
      )}

      {/* All Products */}
      <section id="products">
        <div className="section-header">
          <h2 className="section-title">🛍️ All Products</h2>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ width: '250px' }}
          />
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          {categories.map(category => (
            <button
              key={category}
              className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category === 'all' ? '🏷️ All' : category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                funPrice={funPrice}
                calculateFunAmount={calculateFunAmount}
              />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        )}
      </section>

      {/* Info Section */}
      <section style={{ marginTop: '4rem', textAlign: 'center' }}>
        <h2 className="section-title" style={{ marginBottom: '2rem' }}>Why Pay with FunToken?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⚡</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Fast Transactions</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Instant wallet-to-wallet payments with no waiting</p>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔒</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Secure & Anonymous</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your data stays private on the blockchain</p>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🌐</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Decentralized</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No intermediaries, powered by Ethereum</p>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>💰</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Low Fees</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Save money with minimal transaction costs</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
