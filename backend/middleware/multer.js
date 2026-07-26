import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

let storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null, path.join(__dirname, '../public'))
    },
    filename:(req,file,cb)=>{
        const ext = path.extname(file.originalname).replace(/[^.a-zA-Z0-9]/g, '')
        cb(null, Date.now() + '_' + Math.random().toString(36).slice(2) + ext)
    }
});

const fileFilter = (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Only JPEG, PNG, WEBP images allowed'), false)
    }
}

let upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })

export default upload
