import React, { useContext, useState } from 'react'
import ai from "../assets/ai.png"
import { shopDataContext } from '../context/ShopContext'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

function Ai() {
  let {showSearch , setShowSearch, setSearch, setVoiceCategory, setVoiceMaxPrice, toggleTheme, getCartCount, clearCart, addToWishlist} = useContext(shopDataContext)
  let navigate = useNavigate()
  let location = useLocation()
  let [activeAi,setActiveAi] = useState(false)
  let [voiceTranscript, setVoiceTranscript] = useState("")
  let [voiceStatus, setVoiceStatus] = useState("")

  const playSound = () => {
    try {
      let openingSound = new Audio(new URL('../assets/open.mp3', import.meta.url).href)
      openingSound.play().catch(() => {})
    } catch(e) {}
  }

 function speak(message){
let utterence=new SpeechSynthesisUtterance(message)
window.speechSynthesis.speak(utterence)
  }


  const speechRecognition=window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new speechRecognition()
   if(!recognition){
    console.log("not supported")
  }

  recognition.onresult = (e)=>{
    const transcript = e.results[0][0].transcript.trim();
    const lower = transcript.toLowerCase()
    setVoiceTranscript(transcript)
    setVoiceStatus("Command detected")

    // ✅ FEATURE 1: Product Search by voice
    // e.g. "search red shirt", "search jeans", "find t shirt"
    const searchTriggers = ["search", "find", "look for", "show me"]
    const hasSearchTrigger = searchTriggers.some(trigger => lower.includes(trigger))
    const isOpenClose = lower.includes("open") || lower.includes("close")
    const categoryCommands = [
      { words: ["men", "man", "mens", "male"], category: "Men" },
      { words: ["women", "woman", "womens", "female", "ladies"], category: "Women" },
      { words: ["kid", "kids", "children", "child"], category: "Kids" },
    ]
    const matchedCategory = categoryCommands.find(({ words }) =>
      words.some((word) => lower.includes(word))
    )
    const priceMatch = lower.match(/(?:under|below|less than|up to|upto)\s*(?:rs|rupees|₹)?\s*(\d+)/)

    if(lower.includes("dark mode") || lower.includes("dark theme")){
      toggleTheme("dark")
      speak("dark mode enabled")
      toast.success("Dark mode enabled")
    }
    else if(lower.includes("light mode") || lower.includes("light theme")){
      toggleTheme("light")
      speak("light mode enabled")
      toast.success("Light mode enabled")
    }
    else if(lower.includes("add to wishlist") || lower.includes("add wishlist")){
      const productId = location.pathname.startsWith("/productdetail/")
        ? location.pathname.split("/productdetail/")[1]
        : ""

      if(productId){
        addToWishlist(productId)
        speak("product added to wishlist")
      } else {
        speak("open a product first to add it to wishlist")
        toast.info("Open a product first")
      }
      setShowSearch(false)
    }
    else if(lower.includes("wishlist")){
      speak("opening your wishlist")
      navigate("/wishlist")
      setShowSearch(false)
    }
    else if(priceMatch){
      const maxPrice = priceMatch[1]
      setSearch("")
      setShowSearch(false)
      setVoiceCategory("")
      setVoiceMaxPrice(maxPrice)
      speak(`showing products under ${maxPrice}`)
      navigate("/collection")
    }
    else if(
      matchedCategory &&
      (lower.includes("product") || lower.includes("products") || lower.includes("collection") || lower.includes("collections"))
    ){
      setSearch("")
      setShowSearch(false)
      setVoiceMaxPrice("")
      setVoiceCategory(matchedCategory.category)
      speak(`showing ${matchedCategory.category} products`)
      navigate("/collection")
    }
    else if(hasSearchTrigger && !isOpenClose){
      let query = lower
      searchTriggers.forEach(trigger => { query = query.replace(trigger, "") })
      query = query.trim()
      console.log("Voice transcript:", transcript)
      console.log("Search query extracted:", query)
      if(query.length > 0){
        speak(`searching for ${query}`)
        setSearch(query)
        setShowSearch(true)
        setTimeout(() => navigate("/collection"), 100)
      } else {
        speak("opening search")
        setShowSearch(true)
        navigate("/collection")
      }
    }
    else if(lower.includes("search") && lower.includes("open") && !showSearch){
      speak("opening search")
      setShowSearch(true) 
      navigate("/collection")
    }
    else if(lower.includes("search") && lower.includes("close") && showSearch){
      speak("closing search")
      setShowSearch(false)
      setSearch("")
    }
     else if(lower.includes("collection") || lower.includes("collections") || lower.includes("product") || lower.includes("products")){
      speak("opening collection page")
      navigate("/collection")
    }
    else if(transcript.toLowerCase().includes("about") || transcript.toLowerCase().includes("aboutpage") ){
      speak("opening about page")
      navigate("/about")
      setShowSearch(false) 
    }
     else if(transcript.toLowerCase().includes("home") || transcript.toLowerCase().includes("homepage") ){
      speak("opening home page")
      navigate("/")
      setShowSearch(false) 
    }
     else if(
      lower.includes("clear cart") ||
      lower.includes("empty cart") ||
      lower.includes("cart clear") ||
      lower.includes("cart empty")
     ){
      const count = getCartCount()
      if(count === 0){
        speak("your cart is already empty")
        toast.info("Cart is already empty")
      } else {
        clearCart()
        speak("your cart has been cleared")
        toast.success("Cart cleared")
      }
      setShowSearch(false)
    }
    else if(
      lower.includes("show cart count") ||
      lower.includes("cart count") ||
      lower.includes("cart items") ||
      lower.includes("how many items")
    ){
      const count = getCartCount()
      speak(count === 1 ? "you have 1 item in your cart" : `you have ${count} items in your cart`)
      toast.info(`Cart items: ${count}`)
      setShowSearch(false)
    }
     else if(transcript.toLowerCase().includes("cart")  || transcript.toLowerCase().includes("kaat")  || transcript.toLowerCase().includes("caat")){
      speak("opening your cart")
      navigate("/cart")
      setShowSearch(false) 
    }
    else if(transcript.toLowerCase().includes("contact")){
      speak("opening contact page")
      navigate("/contact")
      setShowSearch(false) 
    }
   
     else if(transcript.toLowerCase().includes("order") || transcript.toLowerCase().includes("myorders") || transcript.toLowerCase().includes("orders") || transcript.toLowerCase().includes("my order")){
      speak("opening your orders page")
      navigate("/order")
      setShowSearch(false) 
    }
    else{
      toast.error("Try Again")
    }

  }
  recognition.onend=()=>{
   setActiveAi(false)
   setVoiceStatus((prev) => prev || "Listening stopped")
   setTimeout(() => {
    setVoiceStatus("")
    setVoiceTranscript("")
   }, 2500)
  }

  const startListening = () => {
    setVoiceTranscript("")
    setVoiceStatus("Listening...")
    setActiveAi(true)
    recognition.start()
    playSound()
  }
  return (
    <div className='fixed lg:bottom-[20px] md:bottom-[40px] bottom-[80px] left-[2%] z-30'>
      {(activeAi || voiceStatus || voiceTranscript) && (
        <div className='absolute left-[95px] bottom-[20px] w-[260px] max-w-[72vw] rounded-xl border border-[#9ff9f9] bg-[#071c20e8] px-[14px] py-[12px] text-white shadow-xl shadow-black/40 backdrop-blur-md'>
          <div className='flex items-center justify-between gap-[10px]'>
            <p className='text-[14px] font-semibold'>{voiceStatus || "Ready"}</p>
            <div className='flex items-end gap-[3px] h-[22px]'>
              <span className='w-[4px] h-[10px] rounded-full bg-[#75f7ff] animate-bounce'></span>
              <span className='w-[4px] h-[18px] rounded-full bg-[#75f7ff] animate-bounce [animation-delay:120ms]'></span>
              <span className='w-[4px] h-[13px] rounded-full bg-[#75f7ff] animate-bounce [animation-delay:240ms]'></span>
              <span className='w-[4px] h-[20px] rounded-full bg-[#75f7ff] animate-bounce [animation-delay:360ms]'></span>
            </div>
          </div>
          <p className='mt-[8px] min-h-[22px] text-[13px] leading-snug text-[#d9ffff]'>
            {voiceTranscript ? `"${voiceTranscript}"` : "Speak a command..."}
          </p>
        </div>
      )}
      <div onClick={startListening}>
      <img src={ai} alt="" className={`w-[100px] cursor-pointer ${activeAi ? 'translate-x-[10%] translate-y-[-10%] scale-125 ' : 'translate-x-[0] translate-y-[0] scale-100'} transition-transform` } style={{
        filter: ` ${activeAi?"drop-shadow(0px 0px 30px #00d2fc)":"drop-shadow(0px 0px 20px black)"}`
      }}/>
      </div>
    </div>
  )
}

export default Ai
