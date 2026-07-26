import React, { useContext, useRef, useState } from "react"
import axios from "axios"
import { IoClose, IoSend } from "react-icons/io5"
import { BsChatDotsFill } from "react-icons/bs"
import { authDataContext } from "../context/authContext"
import { toast } from "react-toastify"

function AiChatBox() {
  const { serverUrl } = useContext(authDataContext)
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! Main CartFlow AI hoon. Aap product, cart, order ya shopping help ke liye pooch sakte ho.",
    },
  ])
  const inputRef = useRef(null)

  const sendMessage = async (e) => {
    e.preventDefault()

    const text = input.trim()
    if (!text || loading) return

    const nextMessages = [...messages, { role: "user", content: text }]
    setMessages(nextMessages)
    setInput("")
    setLoading(true)

    try {
      const token = localStorage.getItem("token")
      const result = await axios.post(
        serverUrl + "/api/chat/message",
        { messages: nextMessages },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      )

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.data.reply,
        },
      ])
    } catch (error) {
      const message =
        error.response?.data?.message || "AI chat abhi available nahi hai"
      toast.error(message)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: message,
        },
      ])
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-[105px] right-[16px] md:bottom-[28px] md:right-[24px] z-30 w-[calc(100vw-32px)] max-w-[380px] h-[520px] max-h-[72vh] bg-[#f8ffff] border border-[#9ec9c9] shadow-2xl shadow-black/35 rounded-xl overflow-hidden flex flex-col">
          <div className="h-[64px] bg-[#111827] text-white flex items-center justify-between px-[16px]">
            <div>
              <p className="text-[17px] font-semibold leading-tight">AI Chat</p>
              <p className="text-[12px] text-[#bce8e8] leading-tight">
                CartFlow shopping assistant
              </p>
            </div>
            <button
              className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-white/10"
              onClick={() => setOpen(false)}
              aria-label="Close AI chat"
            >
              <IoClose className="w-[24px] h-[24px]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-[14px] py-[14px] bg-[#eef8f8]">
            <div className="flex flex-col gap-[10px]">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`max-w-[86%] rounded-xl px-[12px] py-[9px] text-[14px] leading-[1.35] whitespace-pre-line ${
                    message.role === "user"
                      ? "self-end bg-[#111827] text-white"
                      : "self-start bg-white text-[#182021] border border-[#d4e8e8]"
                  }`}
                >
                  {message.content}
                </div>
              ))}

              {loading && (
                <div className="self-start bg-white border border-[#d4e8e8] rounded-xl px-[14px] py-[12px] flex items-center gap-[5px]">
                  <span className="w-[7px] h-[7px] bg-[#111827] rounded-full animate-bounce"></span>
                  <span className="w-[7px] h-[7px] bg-[#111827] rounded-full animate-bounce [animation-delay:120ms]"></span>
                  <span className="w-[7px] h-[7px] bg-[#111827] rounded-full animate-bounce [animation-delay:240ms]"></span>
                </div>
              )}
            </div>
          </div>

          <form
            onSubmit={sendMessage}
            className="h-[72px] bg-white border-t border-[#d4e8e8] p-[10px] flex items-center gap-[8px]"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 h-[46px] rounded-lg bg-[#edf6f6] border border-[#cce2e2] px-[12px] text-[15px] outline-none focus:border-[#111827]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-[46px] h-[46px] rounded-lg bg-[#111827] text-white flex items-center justify-center disabled:opacity-50"
              aria-label="Send message"
            >
              <IoSend className="w-[21px] h-[21px]" />
            </button>
          </form>
        </div>
      )}

      <button
        className="fixed bottom-[92px] right-[18px] md:bottom-[24px] md:right-[24px] z-20 w-[58px] h-[58px] rounded-full bg-[#111827] text-white flex items-center justify-center shadow-xl shadow-black/40"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open AI chat"
      >
        <BsChatDotsFill className="w-[27px] h-[27px]" />
      </button>
    </>
  )
}

export default AiChatBox
