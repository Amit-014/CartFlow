import express from "express"
import isAuth from "../middleware/isAuth.js"
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../controller/wishlistController.js"

const wishlistRoutes = express.Router()

wishlistRoutes.get("/get", isAuth, getWishlist)
wishlistRoutes.post("/add", isAuth, addToWishlist)
wishlistRoutes.post("/remove", isAuth, removeFromWishlist)

export default wishlistRoutes
