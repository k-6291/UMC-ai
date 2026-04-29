"use client";
import { useState, useRef, useEffect } from "react";
import "./globals.css";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content: "مرحباً بك في UMC AI ✨ أنا هنا لمساعدتك، اسألني أي شيء!",
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isFilesOpen, setIsFilesOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // تحويل تاريخ الرسائل إلى صيغة مناسبة لـ API
      const chatHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          history: chatHistory,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
        }]);
      } else {
        // عرض الخطأ للمستخدم
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: "assistant",
          content: `⚠️ خطأ: ${data.error || "حدث مشكلة في الاتصال. تأكد من إعدادات API."}`,
          timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
        }]);
      }
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        content: "⚠️ عذراً، حدث خطأ في الاتصال بالخادم. تأكد من تشغيل التطبيق بشكل صحيح.",
        timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceClick = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setInput("مرحباً هذا اختبار للصوت");
        setIsListening(false);
      }, 3000);
    }
  };

  return (
    <div className="umc-container">
      {/* الخلفية المتحركة (نفس الكود السابق) */}
      <div className="bg-animation">
        <div className="gradient-sphere sphere1"></div>
        <div className="gradient-sphere sphere2"></div>
        <div className="gradient-sphere sphere3"></div>
      </div>

      <div className="chat-window">
        <div className="chat-header">
          <div className="logo-area">
            <div className="logo-3d">
              <span>UMC</span>
              <div className="logo-glow"></div>
            </div>
            <div className="status">
              <span className="status-dot"></span>
              <span>AI Online</span>
            </div>
          </div>
        </div>

        <div className="messages-area">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role === "user" ? "user" : "assistant"}`}>
              <div className="message-bubble-wrapper">
                <div className="message-content">{msg.content}</div>
                <span className="message-time">{msg.timestamp}</span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message assistant">
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <div className={`file-upload-area ${isFilesOpen ? 'open' : ''}`}>
            <button className="file-option" onClick={() => alert('📄 رفع مستند')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </button>
            <button className="file-option" onClick={() => alert('🖼️ رفع صورة')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="9" cy="9" r="2"/>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
              </svg>
            </button>
            <button className="file-option" onClick={() => alert('🎵 رفع صوت')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/>
                <circle cx="18" cy="16" r="3"/>
              </svg>
            </button>
          </div>

          <div className="input-wrapper">
            <button 
              className={`icon-btn ${isFilesOpen ? 'active' : ''}`}
              onClick={() => setIsFilesOpen(!isFilesOpen)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h8l-2 8 10-12h-8l2-8z"/>
              </svg>
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب رسالتك..."
              className="chat-input"
            />

            <button 
              className={`icon-btn voice-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceClick}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="22"/>
              </svg>
            </button>

            <button 
              className="send-btn"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          </div>

          {isListening && (
            <div className="voice-recording">
              <div className="ai-sphere">
                <div className="ring"></div>
                <div className="ring"></div>
                <div className="ring"></div>
                <div className="core"></div>
              </div>
              <p className="voice-text">جاري الاستماع...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}