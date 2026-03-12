import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, X, Send, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
  timestamp: Date;
}

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "bot", text: "Hi there! I'm your virtual assistant. How can I help you today? Feel free to ask about our services, pricing, or anything else!", timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { id: Date.now(), role: "user", text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "bot", text: data.reply, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "bot", text: "Sorry, I'm having trouble responding right now. Please try again later.", timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Chat Widget */}
      <div className={cn("fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3", "transition-all duration-300")}>
        {open && (
          <div className="w-80 sm:w-96 bg-card border rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ maxHeight: "500px" }}>
            {/* Header */}
            <div className="flex items-center gap-3 p-4 bg-primary text-primary-foreground">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-sm">AI Assistant</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <p className="text-xs opacity-80">Online</p>
                </div>
              </div>
              <Button size="icon" variant="ghost" className="ml-auto text-white" onClick={() => setOpen(false)} data-testid="button-close-chat">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background" style={{ minHeight: "280px", maxHeight: "320px" }}>
              {messages.map(msg => (
                <div key={msg.id} className={cn("flex items-start gap-2", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                    msg.role === "bot" ? "bg-primary/10" : "bg-secondary")}>
                    {msg.role === "bot" ? <Bot className="w-3.5 h-3.5 text-primary" /> : <User className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                  <div className={cn("max-w-[80%] rounded-2xl px-3 py-2 text-sm",
                    msg.role === "bot" ? "bg-secondary text-foreground rounded-tl-none" : "bg-primary text-primary-foreground rounded-tr-none")}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center"><Bot className="w-3.5 h-3.5 text-primary" /></div>
                  <div className="bg-secondary rounded-2xl rounded-tl-none px-3 py-2">
                    <div className="flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t bg-card flex gap-2">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                placeholder="Type a message..."
                className="text-sm"
                disabled={loading}
                data-testid="input-chat-message"
              />
              <Button size="icon" onClick={sendMessage} disabled={!input.trim() || loading} data-testid="button-send-chat">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Toggle button */}
        <button
          onClick={() => setOpen(!open)}
          className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95"
          data-testid="button-toggle-chat"
        >
          {open ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>
    </>
  );
}
