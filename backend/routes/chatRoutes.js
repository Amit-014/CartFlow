import express from "express"
import isAuth from "../middleware/isAuth.js"
import { sendChatMessage } from "../controller/chatController.js"

const chatRoutes = express.Router()

chatRoutes.post("/message", isAuth, sendChatMessage)

export default chatRoutes
