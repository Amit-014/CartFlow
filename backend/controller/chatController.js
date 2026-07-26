import Product from "../model/productModel.js"
import User from "../model/userModel.js"

const formatProducts = (products = []) => {
  return products
    .slice(0, 60)
    .map((product) => {
      return [
        `id: ${product._id}`,
        `name: ${product.name}`,
        `description: ${String(product.description || "").slice(0, 140)}`,
        `price: ${product.price}`,
        `category: ${product.category}`,
        `subCategory: ${product.subCategory}`,
        `sizes: ${(product.sizes || []).join(", ")}`,
        `bestseller: ${product.bestseller ? "yes" : "no"}`,
      ].join(" | ")
    })
    .join("\n")
}

const formatCart = (cartData = {}, productMap = new Map()) => {
  const cartLines = []

  for (const itemId in cartData) {
    const product = productMap.get(itemId)
    for (const size in cartData[itemId]) {
      const quantity = Number(cartData[itemId][size])
      if (quantity > 0) {
        cartLines.push(
          `${product?.name || itemId} | size: ${size} | quantity: ${quantity} | price: ${product?.price || "unknown"}`
        )
      }
    }
  }

  return cartLines.length > 0 ? cartLines.join("\n") : "Cart is empty."
}

const buildPrompt = (messages = [], shoppingContext = {}) => {
  const recentMessages = messages.slice(-10)
  const catalogText = formatProducts(shoppingContext.products)
  const cartText = formatCart(shoppingContext.cartData, shoppingContext.productMap)

  return [
    {
      role: "system",
      content: `You are CartFlow AI, a helpful ecommerce shopping assistant.
Use only the available CartFlow catalog below when recommending products. Do not invent products, prices, sizes, or categories.
When the user asks for recommendations like "shirts under 800", filter by product name, description, category, subCategory, and price.
Give 2-5 best matches with product name, price, category, and a short reason. If nothing matches, say that clearly and suggest a nearby filter.
Keep replies short and friendly.

AVAILABLE PRODUCTS:
${catalogText || "No products available."}

USER CART:
${cartText}`,
    },
    ...recentMessages.map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: String(message.content || "").slice(0, 1000),
    })),
  ]
}

const askOpenAI = async (messages, shoppingContext) => {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini"
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: buildPrompt(messages, shoppingContext),
      temperature: 0.7,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data?.error?.message || "OpenAI request failed")
  }

  return data?.choices?.[0]?.message?.content?.trim()
}

const askGemini = async (messages, shoppingContext) => {
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash"
  const prompt = buildPrompt(messages, shoppingContext)
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n")

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini request failed")
  }

  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
}

export const sendChatMessage = async (req, res) => {
  try {
    const { messages } = req.body

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Messages are required" })
    }

    let reply = ""
    const [products, userData] = await Promise.all([
      Product.find({}).select("_id name description price category subCategory sizes bestseller").lean(),
      User.findById(req.userId).select("cartData wishlistData").lean(),
    ])
    const productMap = new Map(products.map((product) => [String(product._id), product]))
    const shoppingContext = {
      products,
      productMap,
      cartData: userData?.cartData || {},
      wishlistData: userData?.wishlistData || [],
    }

    if (process.env.GEMINI_API_KEY) {
      reply = await askGemini(messages, shoppingContext)
    } else if (process.env.OPENAI_API_KEY) {
      reply = await askOpenAI(messages, shoppingContext)
    } else {
      return res.status(503).json({
        message: "Add GEMINI_API_KEY or OPENAI_API_KEY in backend .env",
      })
    }

    return res.status(200).json({
      reply: reply || "Sorry, I could not generate a response right now.",
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message || "AI chat error" })
  }
}
