import React, { useContext } from 'react'
import { shopDataContext } from '../context/ShopContext'
import { useNavigate } from 'react-router-dom'
import { FaHeart, FaRegHeart } from "react-icons/fa";

function Card({name , image , id , price}) {
    let {currency, isInWishlist, toggleWishlist} = useContext(shopDataContext)
    let navigate = useNavigate()
    const wished = isInWishlist(id)

  return (
    <div className='w-[300px] max-w-[90%] h-[400px] bg-[#ffffff0a] backdrop:blur-lg rounded-lg hover:scale-[102%] flex items-start justify-start flex-col p-[10px] cursor-pointer border-[1px] border-[#80808049] relative' onClick={()=>navigate(`/productdetail/${id}`)}>
        <button
          className='absolute top-[18px] right-[18px] w-[38px] h-[38px] rounded-full bg-white/90 text-[#d92357] flex items-center justify-center shadow-md z-[2]'
          onClick={(e)=>{e.stopPropagation(); toggleWishlist(id)}}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          {wished ? <FaHeart className='w-[20px] h-[20px]' /> : <FaRegHeart className='w-[20px] h-[20px]' />}
        </button>
        <img src={image} alt="" className='w-[100%] h-[80%] rounded-sm object-cover '/>
        <div className='text-[#c3f6fa] text-[18px] py-[10px]'>{name}</div>
        <div className='text-[#f3fafa] text-[14px] '>{currency} {price}</div>
      
    </div>
  )
}

export default Card
