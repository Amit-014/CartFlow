import User from "../model/userModel.js"

const sanitizeItemId = (itemId) => {
  if (!itemId || typeof itemId !== "string") return ""
  return itemId.replace(/[^a-zA-Z0-9_-]/g, "")
}

export const getWishlist = async (req, res) => {
  try {
    const userData = await User.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ message: "User not found" })
    }

    return res.status(200).json(userData.wishlistData || [])
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: "getWishlist error" })
  }
}

export const addToWishlist = async (req, res) => {
  try {
    const safeId = sanitizeItemId(req.body.itemId)
    if (!safeId) {
      return res.status(400).json({ message: "Invalid itemId" })
    }

    const userData = await User.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ message: "User not found" })
    }

    const wishlistData = userData.wishlistData || []
    if (!wishlistData.includes(safeId)) {
      wishlistData.push(safeId)
    }

    await User.findByIdAndUpdate(req.userId, { wishlistData })
    return res.status(201).json({ message: "Added to wishlist", wishlistData })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: "addToWishlist error" })
  }
}

export const removeFromWishlist = async (req, res) => {
  try {
    const safeId = sanitizeItemId(req.body.itemId)
    if (!safeId) {
      return res.status(400).json({ message: "Invalid itemId" })
    }

    const userData = await User.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ message: "User not found" })
    }

    const wishlistData = (userData.wishlistData || []).filter((id) => id !== safeId)
    await User.findByIdAndUpdate(req.userId, { wishlistData })

    return res.status(200).json({ message: "Removed from wishlist", wishlistData })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: "removeFromWishlist error" })
  }
}
