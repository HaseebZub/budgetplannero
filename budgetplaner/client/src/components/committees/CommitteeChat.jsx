"use client"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "../../context/AuthContext"
import { SendIcon, MessageSquareIcon, SmileIcon } from "lucide-react"

const CommitteeChat = ({ committeeId, messages, sendMessage }) => {
  const { user } = useAuth()
  const [newMessage, setNewMessage] = useState("")
  const messagesEndRef = useRef(null)
  const [isTyping, setIsTyping] = useState(false)
  const messageContainerRef = useRef(null)

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newMessage.trim()) {
      sendMessage(newMessage)
      setNewMessage("")
      setIsTyping(false)
    }
  }

  const handleInputChange = (e) => {
    setNewMessage(e.target.value)
    setIsTyping(e.target.value.length > 0)
  }

  // Format time with AM/PM
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  // Format date for message groups
  const formatMessageDate = (timestamp) => {
    const date = new Date(timestamp)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatMessageDate(message.timestamp);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col h-[500px] border border-gray-100 dark:border-gray-700">
      <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center">
          <MessageSquareIcon size={18} className="text-primary dark:text-primary-light mr-2" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Committee Chat</h3>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
          {messages.length} {messages.length === 1 ? 'message' : 'messages'}
        </div>
      </div>

      <div ref={messageContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <MessageSquareIcon size={24} className="text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-2">No messages yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Start the conversation!</p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, dateMessages]) => (
            <div key={date} className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400">
                  {date}
                </div>
              </div>

              {dateMessages.map((message, index) => {
                const isCurrentUser = message.sender._id === user?._id;
                const showSender = index === 0 || dateMessages[index - 1].sender._id !== message.sender._id;

                return (
                  <div key={index} className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                    {!isCurrentUser && showSender && (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-2 text-xs font-medium text-gray-700 dark:text-gray-300 self-end mb-1">
                        {message.sender.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="max-w-[75%]">
                      {!isCurrentUser && showSender && (
                        <div className="text-xs font-medium text-gray-600 dark:text-gray-400 ml-2 mb-1">
                          {message.sender.name}
                        </div>
                      )}

                      <div
                        className={`rounded-2xl px-4 py-2.5 shadow-sm ${
                          isCurrentUser
                            ? "bg-primary text-white rounded-br-none"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-bl-none"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                      </div>

                      <div
                        className={`text-xs mt-1 ${
                          isCurrentUser ? "text-right mr-2" : "ml-2"
                        } text-gray-500 dark:text-gray-400`}
                      >
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSubmit} className="flex items-center">
          <div className="relative flex-1">
            <input
              type="text"
              value={newMessage}
              onChange={handleInputChange}
              className="w-full p-3 pr-12 border border-gray-200 dark:border-gray-600 rounded-l-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 dark:focus:ring-primary-light/50 transition-all"
              placeholder="Type your message..."
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <SmileIcon size={18} />
            </button>
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className={`p-3 rounded-r-xl transition-all duration-200 flex items-center justify-center w-12 ${
              isTyping
                ? "bg-primary hover:bg-primary-dark text-white"
                : "bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
            }`}
          >
            <SendIcon size={18} className={isTyping ? "transform rotate-0" : "transform -rotate-45"} />
          </button>
        </form>
      </div>
    </div>
  )
}

export default CommitteeChat
