import { useState, useEffect } from 'react'
import axios from 'axios'

function App() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [banner, setBanner] = useState({})
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    fetchData()
  }, [])

  // Search products when search term changes
  useEffect(() => {
    const searchProducts = async () => {
      if (searchTerm.trim()) {
        try {
          setLoading(true)
          const response = await axios.get(`https://dummyjson.com/products/search?q=${searchTerm}`)
          
          const transformedProducts = response.data.products.map(product => ({
            id: product.id,
            name: product.title,
            price: Math.round(product.price * 83),
            originalPrice: Math.round(product.price * 83 * 1.2),
            discount: Math.round(((product.price * 83 * 1.2 - product.price * 83) / (product.price * 83 * 1.2)) * 100),
            image: product.thumbnail,
            category: product.category,
            rating: product.rating,
            reviews: Math.floor(Math.random() * 200) + 50,
            description: product.description
          }))
          
          setProducts(transformedProducts)
        } catch (err) {
          console.error('Search error:', err)
        } finally {
          setLoading(false)
        }
      } else {
        fetchData() // Reset to all products when search is empty
      }
    }

    const timeoutId = setTimeout(searchProducts, 300) // Debounce search
    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const fetchData = async () => {
    try {
      setLoading(true)
      // Fetch products from DummyJSON API
      const response = await axios.get('https://dummyjson.com/products')
      
      // Transform the data to match our expected format
      const transformedProducts = response.data.products.map(product => ({
        id: product.id,
        name: product.title,
        price: Math.round(product.price * 83), // Convert USD to INR (approximate)
        originalPrice: Math.round(product.price * 83 * 1.2), // Add 20% as original price
        discount: Math.round(((product.price * 83 * 1.2 - product.price * 83) / (product.price * 83 * 1.2)) * 100),
        image: product.thumbnail,
        category: product.category,
        rating: product.rating,
        reviews: Math.floor(Math.random() * 200) + 50, // Random review count
        description: product.description
      }))
      
      // Get unique categories from the products
      const uniqueCategories = ['All', ...new Set(response.data.products.map(product => product.category))]
      
      setProducts(transformedProducts)
      setCategories(uniqueCategories)
      setBanner({
        title: "Amazing Products",
        subtitle: "Discover great deals on quality items"
      })
      setError(null)
    } catch (err) {
      setError('Failed to load products from API')
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(product => product.category === selectedCategory)

  // Sort products based on sortBy value
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price
      case 'price-high':
        return b.price - a.price
      case 'rating':
        return b.rating - a.rating
      case 'name':
      default:
        return a.name.localeCompare(b.name)
    }
  })

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id)
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prevCart, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity === 0) {
      removeFromCart(productId)
      return
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    )
  }

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading amazing products...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
     
      <header className="bg-white border-b p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Lara Shopping</h1>
          <button 
            className="cursor-pointer relative"
            onClick={() => setShowCart(!showCart)}
          >
            🛒 Cart ({cartItemCount})
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Cart Dropdown */}
      {showCart && (
        <div className="fixed right-4 top-16 bg-white border shadow-lg rounded p-4 w-80 z-50 max-h-96 overflow-y-auto">
          <h3 className="font-bold mb-2">Shopping Cart</h3>
          {cart.length === 0 ? (
            <p className="text-gray-500">Your cart is empty</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center mb-2 p-2 border-b">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">₹{item.price} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      className="bg-gray-200 px-2 py-1 text-xs rounded"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="text-xs px-2">{item.quantity}</span>
                    <button
                      className="bg-gray-200 px-2 py-1 text-xs rounded"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      className="bg-red-500 text-white px-2 py-1 text-xs rounded ml-1"
                      onClick={() => removeFromCart(item.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              <div className="mt-3 pt-2 border-t">
                <p className="font-bold">Total: ₹{cartTotal}</p>
                <button
                  className="w-full bg-red-500 text-white py-2 rounded mt-2 text-sm"
                  onClick={() => setCart([])}
                >
                  Clear Cart
                </button>
              </div>
            </>
          )}
        </div>
      )}

   
      <section className="bg-blue-100 p-8 text-center">
        <h2 className="text-3xl font-bold mb-2">{banner.title}</h2>
        <p className="text-lg mb-4">{banner.subtitle}</p>
        <button className="bg-blue-600 text-white px-6 py-2 rounded">Shop Now</button>
      </section>

      {/* Search and Categories */}
      <section className="p-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-64">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full px-4 py-2 border rounded"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="px-4 py-2 border rounded"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Sort by Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
              <button
                className="px-4 py-2 bg-gray-500 text-white rounded"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('All')
                  setSortBy('name')
                }}
              >
                Reset
              </button>
            </div>
          </div>
          
          {/* Categories */}
          <h3 className="text-xl font-bold mb-4">Categories</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                className={`px-4 py-2 border rounded ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border-gray-300'
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      
      <section className="p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Products ({sortedProducts.length})</h3>
            {searchTerm && (
              <p className="text-gray-600">
                Searching for: "{searchTerm}"
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProducts.map(product => (
              <div key={product.id} className="border rounded p-4 bg-white">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-48 object-cover mb-3 rounded mx-auto"
                />
                <h4 className="font-semibold mb-2">{product.name}</h4>
                <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                <div className="flex items-center mb-2">
                  <span className="text-yellow-500">{'★'.repeat(Math.floor(product.rating))}</span>
                  <span className="text-sm text-gray-500 ml-1">({product.reviews})</span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold">₹{product.price}</span>
                  {product.originalPrice > product.price && (
                    <span className="text-sm text-gray-500 line-through">₹{product.originalPrice}</span>
                  )}
                </div>
                <button 
                  className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
          {sortedProducts.length === 0 && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">No products found.</p>
            </div>
          )}
        </div>
      </section>

     
      <footer className="bg-gray-800 text-white text-center p-4">
        <p>&copy; 2025 ShopEasy. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
