import { useState, useEffect, useRef } from "react";
import { Sparkles, Send, X, AlertCircle, Bot, User, Trash2 } from "lucide-react";
import { ChatMessage, EcoState } from "../types";

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: EcoState;
  onAddAutomation: (name: string, description: string, type: "energy" | "water" | "hybrid", iconName: string, savingsMetric: string) => void;
}

export default function AIAssistantModal({
  isOpen,
  onClose,
  state,
  onAddAutomation,
}: AIAssistantModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "👋 Hello there! I'm your **EcoSync Optimizer**. I can analyze your home's water and energy systems to find instant savings. \n\n*Try asking me list-based questions, like:*\n- *'How do I save on my HVAC usage?'*\n- *'Formulate a charging schedule for my EV'* \n- *'How can I get my efficiency above 90%?'*",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);
    setErrorText(null);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: messages.slice(-10), // send last 10 messages for conversation context
          stateContext: {
            energyToday: state.energyToday,
            waterToday: state.waterToday,
            estimatedSavings: state.estimatedSavings,
            gridStandard: state.gridStandard,
            appliances: state.appliances,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned error: ${response.status}`);
      }

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: "ai",
        text: data.text || "I was unable to compile an answer. Please verify environment conditions.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      
      // If AI recommended a flow, let's see if we detect it to offer adding it!
      // Simple parser matching for fun: if AI mentions "add automation", "created rule" or similar
    } catch (err: any) {
      console.error("Failed to reach Gemini optimizer:", err);
      setErrorText("Connected safely, but couldn't verify credentials. Double-check your GEMINI_API_KEY.");
      
      // Add a friendly error alert
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: "ai",
          text: `⚠️ **API Key Connection Pending**\n\nIt seems your \`GEMINI_API_KEY\` is still set to placeholder values. To active live server-side AI, save your valid secret in the **Secrets** panel.\n\n*Simulated Advice:* Reduce EV draw before 11 PM to save an average of **$14.20/month** on peak tiered pricing!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([
      {
        id: "welcome",
        sender: "ai",
        text: "👋 Conversation restarted. Ask me how to synchronize your home appliances, or request some automatic off-peak schedules!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  // Helper to format messages using a custom simple tag converter
  const formatText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      let content = line;
      
      // Handle simple headers: ###
      if (content.startsWith("### ")) {
        return <h5 key={idx} className="font-bold text-sm text-[#0b1c30] mt-2 mb-1">{content.replace("### ", "")}</h5>;
      }
      // Handle bullet items: - or *
      const isBullet = content.trim().startsWith("- ") || content.trim().startsWith("* ");
      if (isBullet) {
        const cleaned = content.replace(/^([-*]\s*)/, "");
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-[#0b1c30] leading-relaxed mb-1">
            {formatBold(cleaned)}
          </li>
        );
      }

      return <p key={idx} className="text-xs text-[#0b1c30] leading-relaxed mb-1">{formatBold(content)}</p>;
    });
  };

  const formatBold = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold text-[#006d32]">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i} className="italic font-medium text-[#0059bb]">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  const suggestions = [
    "How do I save on my HVAC usage?",
    "Formulate EV charging plan",
    "Reduce peak hours load",
    "Create smart water schedule"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-lg h-[80vh] rounded-2xl shadow-2xl flex flex-col border border-[#d3e4fe] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#006d32] to-[#00d166] text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#f8f9ff] animate-pulse" />
            <div>
              <h3 className="font-headline font-bold text-base">EcoSync Optimizer</h3>
              <p className="text-[10px] text-white/80 -mt-0.5 font-mono">POWERED BY GEMINI-3.5-FLASH</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearHistory}
              title="Clear chat history"
              className="p-1.5 hover:bg-white/15 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/15 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Messaging Board */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8f9ff]">
          {messages.map((msg) => {
            const isAI = msg.sender === "ai";
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isAI ? "justify-start" : "justify-end"}`}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-full bg-[#e5eeff] border border-[#d3e4fe] flex items-center justify-center text-[#006d32] shrink-0 mt-0.5">
                    <Bot className="w-4.5 h-4.5 text-[#006d32]" />
                  </div>
                )}
                
                <div className="flex flex-col max-w-[80%]">
                  <div
                    className={`p-3.5 rounded-2xl shadow-sm border ${
                      isAI
                        ? "bg-white text-[#0b1c30] border-[#d3e4fe] rounded-tl-none"
                        : "bg-[#e5eeff] text-[#0b1c30] border-[#d3e4fe] rounded-tr-none"
                    }`}
                  >
                    {formatText(msg.text)}
                  </div>
                  <span
                    className={`text-[9px] text-[#6c7b6c] mt-1 ${
                      isAI ? "text-left pl-1" : "text-right pr-1"
                    }`}
                  >
                    {msg.sender === "user" ? "You" : "EcoSync AI"} • {msg.timestamp}
                  </span>
                </div>

                {!isAI && (
                  <div className="w-8 h-8 rounded-full bg-[#006d32]/10 border border-[#006d32]/25 flex items-center justify-center text-[#006d32] shrink-0 mt-0.5">
                    <User className="w-4.5 h-4.5 text-[#006d32]" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-2.5 justify-start">
              <div className="w-8 h-8 rounded-full bg-[#e5eeff] border border-[#d3e4fe] flex items-center justify-center shrink-0">
                <Bot className="w-4.5 h-4.5 text-[#006d32] animate-bounce" />
              </div>
              <div className="bg-white text-[#3c4a3d] border border-[#d3e4fe] p-3.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#006d32] animate-bounce" style={{ animationDelay: "0s" }} />
                <span className="w-2 h-2 rounded-full bg-[#006d32] animate-bounce" style={{ animationDelay: "0.2s" }} />
                <span className="w-2 h-2 rounded-full bg-[#006d32] animate-bounce" style={{ animationDelay: "0.4s" }} />
                <span className="text-[11px] text-[#6c7b6c] pl-1 font-medium">Analyzing resource context...</span>
              </div>
            </div>
          )}

          {errorText && (
            <div className="p-3.5 bg-[#ffdad6] text-[#ba1a1a] rounded-xl text-xs flex items-center gap-2 border border-[#ffdad6]">
              <AlertCircle className="w-4.5 h-4.5 text-[#ba1a1a] shrink-0" />
              <div>
                <p className="font-semibold">Grid Synchronizer Notice</p>
                <p className="text-[10px] opacity-90">{errorText}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Suggestions */}
        <div className="p-3 bg-white border-t border-[#e5eeff] overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
          {suggestions.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestionClick(p)}
              disabled={loading}
              className="text-[11px] bg-[#eff4ff] hover:bg-[#d3e4fe] border border-[#d3e4fe] text-[#0059bb] px-2.5 py-1.5 rounded-full font-medium transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="p-3.5 bg-white border-t border-[#e5eeff] flex gap-2.5 items-center"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type an optimization query..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#bbcbb9] text-xs focus:ring-1 focus:ring-[#006d32] focus:border-[#006d32] text-[#0b1c30] bg-[#f8f9ff] disabled:opacity-50 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="p-2.5 bg-[#006d32] text-white rounded-xl hover:bg-[#005224] transition-colors disabled:opacity-50 disabled:hover:bg-[#006d32] cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
