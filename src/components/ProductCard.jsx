import { Link } from 'react-router-dom'

function ProductCard({ product, funPrice, calculateFunAmount }) {
  const isEmoji = !product.image.startsWith('http')
  
  return (
    <Link to={`/product/${product.id}`} className={`product-card ${product.featured ? 'featured' : ''}`}>
      <div className="product-image">
        {isEmoji ? (
          <span style={{ fontSize: '5rem' }}>{product.image}</span>
        ) : (
          <img 
            src={product.image} 
            alt={product.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
            onError={(e) => {
              e.target.style.display = 'none'
              e.target.parentNode.innerHTML = '<span style="font-size: 3rem;">👕</span>'
            }}
          />
        )}
      </div>
      
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        
        <div className="product-footer">
          <div className="product-price">
            <span className="product-price-usd">${product.priceUSD.toFixed(2)}</span>
            <span className="product-price-fun">≈ {calculateFunAmount(product.priceUSD)} FUN</span>
          </div>
          
          <button className="btn btn-primary btn-sm">
            View
          </button>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
