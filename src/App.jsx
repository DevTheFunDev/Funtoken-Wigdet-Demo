import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import DemoBanner from './components/DemoBanner'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Admin from './pages/Admin'
import Widget from './pages/Widget'
import Toast from './components/Toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// Static fallback products for when API is unavailable (Vercel deployment)
const STATIC_PRODUCTS = [
  {
    id: 1,
    name: "FUN Gaming Hoodie",
    description: "Premium quality hoodie with FunToken logo. Perfect for late-night gaming sessions.",
    category: "hoodies",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Pink", "Purple"],
    stock: 50,
    featured: true
  },
  {
    id: 2,
    name: "Crypto Queen T-Shirt",
    description: "Stylish t-shirt for the crypto queens out there. Soft cotton blend.",
    category: "tshirts",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Pink", "White", "Black"],
    stock: 100,
    featured: true
  },
  {
    id: 3,
    name: "HODL Joggers",
    description: "Comfortable joggers with HODL embroidery. Diamond hands approved.",
    category: "pants",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Gray", "Black", "Navy"],
    stock: 75,
    featured: false
  },
  {
    id: 4,
    name: "To The Moon Cap",
    description: "Snapback cap with rocket embroidery. Adjustable fit for all.",
    category: "accessories",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&h=400&fit=crop",
    sizes: ["One Size"],
    colors: ["Black", "White", "Pink"],
    stock: 200,
    featured: true
  },
  {
    id: 5,
    name: "DeFi Denim Jacket",
    description: "Classic denim jacket with crypto patches. Street style meets blockchain.",
    category: "jackets",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blue", "Black"],
    stock: 30,
    featured: false
  },
  {
    id: 6,
    name: "GameFi Graphic Tee",
    description: "Bold graphic tee celebrating GameFi culture. Limited edition design.",
    category: "tshirts",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Neon Pink", "Electric Blue"],
    stock: 60,
    featured: true
  },
  {
    id: 7,
    name: "Blockchain Beanie",
    description: "Cozy knit beanie with blockchain pattern. Stay warm, stay crypto.",
    category: "accessories",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=400&h=400&fit=crop",
    sizes: ["One Size"],
    colors: ["Black", "Gray", "Pink"],
    stock: 150,
    featured: false
  },
  {
    id: 8,
    name: "XFUN Workout Set",
    description: "Athletic set for the active crypto enthusiast. Moisture-wicking fabric.",
    category: "activewear",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?w=400&h=400&fit=crop",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Pink", "Black", "Purple"],
    stock: 40,
    featured: true
  },
  {
    id: 9,
    name: "Web3 Windbreaker",
    description: "Lightweight windbreaker with reflective Web3 graphics. Future-ready.",
    category: "jackets",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Holographic", "Black", "White"],
    stock: 25,
    featured: false
  },
  {
    id: 10,
    name: "FUN Socks Pack",
    description: "3-pack of fun crypto-themed socks. Comfort meets style.",
    category: "accessories",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=400&h=400&fit=crop",
    sizes: ["S/M", "L/XL"],
    colors: ["Mixed Pack"],
    stock: 300,
    featured: false
  },
  {
    id: 11,
    name: "Metaverse Dress",
    description: "Elegant dress with digital art print. Perfect for crypto galas.",
    category: "dresses",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Galaxy Print", "Pink", "Black"],
    stock: 35,
    featured: true
  },
  {
    id: 12,
    name: "Staking Shorts",
    description: "Casual shorts with crypto embroidery. Perfect for summer.",
    category: "pants",
    priceUSD: 1.00,
    image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400&h=400&fit=crop",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Khaki", "Black", "Pink"],
    stock: 80,
    featured: false
  }
]

function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [funPrice, setFunPrice] = useState(0.00188)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [priceLoading, setPriceLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
    fetchFunPrice()
    const savedCart = localStorage.getItem('funstore-cart')
    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }
    
    // Refresh price every 60 seconds
    const priceInterval = setInterval(fetchFunPrice, 60000)
    return () => clearInterval(priceInterval)
  }, [])

  useEffect(() => {
    localStorage.setItem('funstore-cart', JSON.stringify(cart))
  }, [cart])

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`)
      if (!res.ok) throw new Error('API unavailable')
      const data = await res.json()
      setProducts(data)
    } catch (error) {
      console.log('Using static products (API unavailable)')
      setProducts(STATIC_PRODUCTS)
    }
    setLoading(false)
  }

  // Fetch REAL FUN token price from CoinGecko (free, no API key needed)
  const fetchFunPrice = async () => {
    setPriceLoading(true)
    try {
      // CoinGecko free API - no key required
      const response = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=funfair&vs_currencies=usd&include_24hr_change=true'
      )
      
      if (response.ok) {
        const data = await response.json()
        if (data.funfair && data.funfair.usd) {
          setFunPrice(data.funfair.usd)
          console.log('FUN Price updated:', data.funfair.usd)
        }
      } else {
        // Fallback: try alternative API
        const altResponse = await fetch(
          'https://api.coingecko.com/api/v3/coins/funfair'
        )
        if (altResponse.ok) {
          const altData = await altResponse.json()
          if (altData.market_data?.current_price?.usd) {
            setFunPrice(altData.market_data.current_price.usd)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching FUN price:', error)
      // Keep last known price or default
    }
    setPriceLoading(false)
  }

  const calculateFunAmount = (usdAmount) => {
    if (funPrice <= 0) return '0'
    return (usdAmount / funPrice).toFixed(2)
  }

  // CRUD Operations
  const addProduct = async (product) => {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      })
      const newProduct = await res.json()
      setProducts([...products, newProduct])
      showToast('Product added successfully!')
      return newProduct
    } catch (error) {
      console.error('Error adding product:', error)
    }
  }

  const updateProduct = async (id, updatedProduct) => {
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      })
      const data = await res.json()
      setProducts(products.map(p => p.id === id ? data : p))
      showToast('Product updated successfully!')
      return data
    } catch (error) {
      console.error('Error updating product:', error)
    }
  }

  const deleteProduct = async (id) => {
    try {
      await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' })
      setProducts(products.filter(p => p.id !== id))
      setCart(cart.filter(item => item.productId !== id))
      showToast('Product deleted successfully!')
    } catch (error) {
      console.error('Error deleting product:', error)
    }
  }

  // Cart operations
  const addToCart = (product, size, color, quantity = 1) => {
    const existingIndex = cart.findIndex(
      item => item.productId === product.id && item.size === size && item.color === color
    )

    if (existingIndex > -1) {
      const newCart = [...cart]
      newCart[existingIndex].quantity += quantity
      setCart(newCart)
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        image: product.image,
        size,
        color,
        quantity,
        priceUSD: product.priceUSD
      }])
    }
    showToast(`${product.name} added to cart!`)
  }

  const updateCartQuantity = (index, quantity) => {
    if (quantity < 1) return
    const newCart = [...cart]
    newCart[index].quantity = quantity
    setCart(newCart)
  }

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index))
    showToast('Item removed from cart')
  }

  const clearCart = () => setCart([])

  const getCartTotal = () => cart.reduce((total, item) => total + (item.priceUSD * item.quantity), 0)

  const getCartCount = () => cart.reduce((count, item) => count + item.quantity, 0)

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="app-container">
      <DemoBanner />
      <Navbar 
        funPrice={funPrice} 
        cartCount={getCartCount()}
        priceLoading={priceLoading}
      />
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={
            <Home 
              products={products}
              loading={loading}
              funPrice={funPrice}
              calculateFunAmount={calculateFunAmount}
              addToCart={addToCart}
            />
          } />
          <Route path="/product/:id" element={
            <ProductDetail 
              products={products}
              funPrice={funPrice}
              calculateFunAmount={calculateFunAmount}
              addToCart={addToCart}
            />
          } />
          <Route path="/cart" element={
            <Cart 
              cart={cart}
              funPrice={funPrice}
              calculateFunAmount={calculateFunAmount}
              updateQuantity={updateCartQuantity}
              removeItem={removeFromCart}
              clearCart={clearCart}
              getTotal={getCartTotal}
              showToast={showToast}
            />
          } />
          <Route path="/admin" element={
            <Admin 
              products={products}
              addProduct={addProduct}
              updateProduct={updateProduct}
              deleteProduct={deleteProduct}
            />
          } />
          <Route path="/widget" element={<Widget />} />
        </Routes>
      </main>
      
      <Footer funPrice={funPrice} />
      {toast && <Toast message={toast} />}
    </div>
  )
}

export default App
