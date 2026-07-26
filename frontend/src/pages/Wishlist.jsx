import React, { useContext } from "react"
import { useNavigate } from "react-router-dom"
import Title from "../component/Title"
import Card from "../component/Card"
import { shopDataContext } from "../context/ShopContext"

function Wishlist() {
  const { products, wishlistItem } = useContext(shopDataContext)
  const navigate = useNavigate()
  const wishlistProducts = products.filter((item) => wishlistItem.includes(item._id))

  return (
    <div className="w-[99vw] min-h-[100vh] bg-gradient-to-l from-[#141414] to-[#0c2025] pt-[90px] pb-[120px] px-[20px] overflow-x-hidden">
      <div className="w-[100%] text-center">
        <Title text1={"YOUR"} text2={"WISHLIST"} />
      </div>

      {wishlistProducts.length > 0 ? (
        <div className="w-[100%] min-h-[70vh] flex items-center justify-center flex-wrap gap-[30px] mt-[20px]">
          {wishlistProducts.map((item) => (
            <Card
              key={item._id}
              id={item._id}
              name={item.name}
              price={item.price}
              image={item.image1}
            />
          ))}
        </div>
      ) : (
        <div className="min-h-[55vh] flex items-center justify-center flex-col gap-[18px] text-white">
          <p className="text-[22px] font-semibold">Your wishlist is empty</p>
          <button
            className="px-[24px] py-[12px] rounded-xl bg-[#51808048] border border-[#80808049] hover:bg-slate-500"
            onClick={() => navigate("/collection")}
          >
            Browse Products
          </button>
        </div>
      )}
    </div>
  )
}

export default Wishlist
