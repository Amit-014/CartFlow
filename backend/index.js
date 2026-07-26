// 
import express from 'express'
import cors from "cors"
import dotenv from 'dotenv'
import connectDb from './config/db.js'
import cookieParser from 'cookie-parser'

import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import productRoutes from './routes/productRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import wishlistRoutes from './routes/wishlistRoutes.js'

dotenv.config()

let port = process.env.PORT || 8000
let app = express()

// ✅ CORS
const allowedOrigins = [
  "capacitor://localhost",
  "http://localhost",
]

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^http:\/\/localhost:\d+$/.test(origin) ||
      /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
    ) {
      callback(null, true)
      return
    }

    callback(new Error("Not allowed by CORS"))
  },
  credentials: true
}))

// ✅ Fix COOP header for Firebase Google Popup
app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
  next()
})

app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use("/api/product", productRoutes)
app.use("/api/cart", cartRoutes)
app.use("/api/order", orderRoutes)
app.use("/api/chat", chatRoutes)
app.use("/api/wishlist", wishlistRoutes)

app.listen(port, () => {
  console.log("Hello From Server")
  connectDb()
})
