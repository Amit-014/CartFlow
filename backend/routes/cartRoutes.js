import express from "express";
import isAuth from "../middleware/isAuth.js";
import {
  addToCart,
  clearCart,
  getUserCart,
  UpdateCart,
} from "../controller/cartController.js";

const cartRoutes = express.Router();

cartRoutes.get("/get", isAuth, getUserCart);
cartRoutes.post("/add", isAuth, addToCart);
cartRoutes.post("/update", isAuth, UpdateCart);
cartRoutes.post("/clear", isAuth, clearCart);

export default cartRoutes;
