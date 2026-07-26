import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'


const uploadOnCloudinary = async (filePath) => {
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY , 
        api_secret: process.env.CLOUDINARY_API_SECRET 
    });
    try {
        if(!filePath) return null
        const uploadResult = await cloudinary.uploader.upload(filePath)
        return uploadResult.secure_url
    } catch (error) {
        console.log(error)
        return null
    } finally {
        if(filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath)
    }
    
}
export default uploadOnCloudinary