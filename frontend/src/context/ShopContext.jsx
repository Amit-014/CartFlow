import React, { createContext, useContext, useEffect, useState } from 'react'
import { authDataContext } from './authContext'
import axios from 'axios'
import { userDataContext } from './UserContext'
import { toast } from 'react-toastify'

export const shopDataContext = createContext()

function ShopContext({ children }) {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [voiceCategory, setVoiceCategory] = useState('')
  const [voiceMaxPrice, setVoiceMaxPrice] = useState('')
  const [cartItem, setCartItem] = useState({})
  const [wishlistItem, setWishlistItem] = useState([])
  const [loading, setLoading] = useState(false)
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState("")
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark")

  const { serverUrl } = useContext(authDataContext)
  const { userData } = useContext(userDataContext)

  const currency = '\u20b9'
  const delivery_fee = 40

  const getProducts = async () => {
    try {
      setProductsLoading(true)
      setProductsError("")
      const result = await axios.get(serverUrl + "/api/product/list")
      const productList = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.products)
          ? result.data.products
          : Array.isArray(result.data?.data)
            ? result.data.data
            : []

      setProducts(productList)
      if (!Array.isArray(result.data) && productList.length === 0) {
        setProductsError("Product list response format is not valid.")
      }
    } catch (error) {
      console.log("ERROR:", error)
      setProducts([])
      setProductsError(error.response?.data?.message || error.message || "Products load nahi ho paaye.")
    } finally {
      setProductsLoading(false)
    }
  }

  const getAuthConfig = () => {
    const token = localStorage.getItem("token")
    return {
      withCredentials: true,
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }
  }

  const addtoCart = async (itemId, size) => {
    if (!size) {
      toast.error("Select Product Size")
      return
    }

    let cartData = structuredClone(cartItem)

    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1
      } else {
        cartData[itemId][size] = 1
      }
    } else {
      cartData[itemId] = {}
      cartData[itemId][size] = 1
    }

    setCartItem(cartData)

    if (userData) {
      try {
        setLoading(true)
        await axios.post(serverUrl + "/api/cart/add", { itemId, size }, getAuthConfig())
        toast.success("Product Added")
      } catch (error) {
        console.log(error)
        toast.error("Add Cart Error")
      } finally {
        setLoading(false)
      }
    }
  }

  const getUserCart = async () => {
    try {
      const result = await axios.get(serverUrl + "/api/cart/get", getAuthConfig())
      setCartItem(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItem)
    cartData[itemId][size] = quantity
    setCartItem(cartData)

    if (userData) {
      try {
        await axios.post(serverUrl + "/api/cart/update", { itemId, size, quantity }, getAuthConfig())
      } catch (error) {
        console.log(error)
      }
    }
  }

  const getWishlist = async () => {
    try {
      const result = await axios.get(serverUrl + "/api/wishlist/get", getAuthConfig())
      setWishlistItem(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  const addToWishlist = async (itemId) => {
    if (!itemId) return

    setWishlistItem((prev) => prev.includes(itemId) ? prev : [...prev, itemId])

    if (userData) {
      try {
        await axios.post(serverUrl + "/api/wishlist/add", { itemId }, getAuthConfig())
        toast.success("Added to Wishlist")
      } catch (error) {
        console.log(error)
        toast.error("Wishlist Error")
      }
    }
  }

  const removeFromWishlist = async (itemId) => {
    if (!itemId) return

    setWishlistItem((prev) => prev.filter((id) => id !== itemId))

    if (userData) {
      try {
        await axios.post(serverUrl + "/api/wishlist/remove", { itemId }, getAuthConfig())
        toast.info("Removed from Wishlist")
      } catch (error) {
        console.log(error)
        toast.error("Wishlist Error")
      }
    }
  }

  const toggleWishlist = (itemId) => {
    if (wishlistItem.includes(itemId)) {
      removeFromWishlist(itemId)
    } else {
      addToWishlist(itemId)
    }
  }

  const isInWishlist = (itemId) => wishlistItem.includes(itemId)

  const clearCart = async () => {
    setCartItem({})

    if (userData) {
      try {
        await axios.post(serverUrl + "/api/cart/clear", {}, getAuthConfig())
      } catch (error) {
        console.log(error)
        toast.error("Clear Cart Error")
      }
    }
  }

  const getCartCount = () => {
    let totalCount = 0

    for (const items in cartItem) {
      for (const item in cartItem[items]) {
        if (cartItem[items][item] > 0) {
          totalCount += cartItem[items][item]
        }
      }
    }

    return totalCount
  }

  const getCartAmount = () => {
    let totalAmount = 0

    for (const items in cartItem) {
      let itemInfo = products.find((p) => p._id === items)
      if (!itemInfo) continue

      for (const item in cartItem[items]) {
        if (cartItem[items][item] > 0) {
          totalAmount += itemInfo.price * cartItem[items][item]
        }
      }
    }

    return totalAmount
  }

  useEffect(() => {
    getProducts()
  }, [])

  useEffect(() => {
    if (userData) {
      getUserCart()
      getWishlist()
    }
  }, [userData])

  useEffect(() => {
    document.body.classList.toggle("cartflow-light", theme === "light")
    document.body.classList.toggle("cartflow-dark", theme === "dark")
    localStorage.setItem("theme", theme)
  }, [theme])

  const toggleTheme = (nextTheme) => {
    setTheme((prev) => nextTheme || (prev === "dark" ? "light" : "dark"))
  }

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    voiceCategory,
    setVoiceCategory,
    voiceMaxPrice,
    setVoiceMaxPrice,
    theme,
    setTheme,
    toggleTheme,
    cartItem,
    wishlistItem,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    addtoCart,
    getCartCount,
    setCartItem,
    clearCart,
    updateQuantity,
    getCartAmount,
    getProducts,
    productsLoading,
    productsError,
    loading
  }

  return (
    <shopDataContext.Provider value={value}>
      {children}
    </shopDataContext.Provider>
  )
}

export default ShopContext
