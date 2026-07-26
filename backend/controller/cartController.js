import User from "../model/userModel.js";


export const addToCart = async (req,res) => {
    try {
    const {itemId, size } = req.body;

    const userData = await User.findById(req.userId);

    // Check if user exists
    if (!userData) {
      return res.status(404).json({ message: "User not found" });
    }

    // Ensure cartData is initialized
    let cartData = userData.cartData || {};

    if (!itemId || typeof itemId !== 'string' || !size || typeof size !== 'string') {
      return res.status(400).json({ message: "Invalid itemId or size" })
    }
    const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '')
    const safeSize = size.replace(/[^a-zA-Z0-9_-]/g, '')

    if (cartData[safeId]) {
      if (cartData[safeId][safeSize]) {
        cartData[safeId][safeSize] += 1;
      } else {
        cartData[safeId][safeSize] = 1;
      }
    } else {
      cartData[safeId] = {};
      cartData[safeId][safeSize] = 1;
    }

    await User.findByIdAndUpdate(req.userId, { cartData });

    return res.status(201).json({ message: "Added to cart" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "addToCart error" });
  }


    
}


export const UpdateCart = async (req,res) => {
     try {
         const {itemId , size , quantity } = req.body
         if (!itemId || typeof itemId !== 'string' || !size || typeof size !== 'string') {
           return res.status(400).json({ message: "Invalid itemId or size" })
         }
         const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '')
         const safeSize = size.replace(/[^a-zA-Z0-9_-]/g, '')
         const userData = await User.findById(req.userId)
         let cartData = await userData.cartData;

         cartData[safeId][safeSize] = quantity

          await User.findByIdAndUpdate(req.userId,{cartData})

    return res.status(201).json({message:"cart updated"})




    } catch (error) {
         console.log(error)
    return res.status(500).json({message:"updateCart error"})
    }
    
    

    
}

export const getUserCart = async (req,res) => {

     try {
         
         const userData = await User.findById(req.userId)
         let cartData = await userData.cartData;


    return res.status(200).json(cartData)




    } catch (error) {
         console.log(error)
    return res.status(500).json({message:"getUserCart error"})
    }
    
    
}

export const clearCart = async (req, res) => {
     try {
         await User.findByIdAndUpdate(req.userId, { cartData: {} })
         return res.status(200).json({ message: "cart cleared" })
     } catch (error) {
         console.log(error)
         return res.status(500).json({ message: "clearCart error" })
     }
}
