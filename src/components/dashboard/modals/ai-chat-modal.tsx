"use client";
import { useState, useRef, useEffect } from "react";
import { X, Send, Bot } from "lucide-react";
import type { AIChatMessage } from "@/types/dashboard";

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

const DEFAULT_MESSAGES: AIChatMessage[] = [
  {
    id: "1",
    sender: "pova",
    text: "Hello! I'm POVA Health AI, your personalized cycle & hormone wellness guide. You're currently in your Follicular Phase. How can I help you today?",
    timestamp: "Just now",
  },
];

const PHASE_RESPONSES: Record<string, string> = {
  food: "During your Follicular phase, focus on light, fresh foods rich in zinc and vitamin E (pumpkin seeds, avocado, leafy greens) to support rising estrogen levels.",
  workout: "Your energy is building! This phase is ideal for high-intensity cardio, strength training, or challenging workout routines.",
  cramps: "For cramp relief, try applying gentle heat to your lower abdomen, drinking warm chamomile or ginger tea, and taking magnesium glycinate.",
  default: "I've analyzed your cycle metrics. Based on your current phase, maintaining steady hydration, balanced protein intake, and consistent sleep hygiene will optimize your energy.",
};

export function AIChatModal({ isOpen, onClose, initialPrompt }: AIChatModalProps) {
  const [messages, setMessages] = useState<AIChatMessage[]>(DEFAULT_MESSAGES);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: AIChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      let aiAnswer: string = PHASE_RESPONSES.default || "I've analyzed your cycle metrics.";
      const lower = text.toLowerCase();
      if (lower.includes("food") || lower.includes("eat") || lower.includes("diet") || fontMatch(lower, ["nutrition", "recipe"])) {
        aiAnswer = PHASE_RESPONSES.food ?? aiAnswer;
      } else if (lower.includes("workout") || lower.includes("exercise") || lower.includes("train")) {
        aiAnswer = PHASE_RESPONSES.workout ?? aiAnswer;
      } else if (lower.includes("crimp") || lower.includes("cramp") || lower.includes("pain")) {
        aiAnswer = PHASE_RESPONSES.cramps ?? aiAnswer;
      }

      const povaMsg: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "pova",
        text: aiAnswer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, povaMsg]);
      setIsTyping(false);
    }, 1000);
  };

  function fontMatch(str: string, words: string[]) {
    return words.some((w) => str.includes(w));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-up">
      <div className="w-full max-w-xl rounded-3xl bg-surface border border-border shadow-soft p-6 flex flex-col h-[600px] max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-plum-700 text-white flex items-center justify-center shadow-md">
              <Bot className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-display font-bold text-lg text-ink">POVA Health AI Assistant</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-plum-100 dark:bg-plum-900/60 text-plum-700 dark:text-plum-300 font-semibold">
                  Online
                </span>
              </div>
              <p className="text-xs text-ink-muted">Tuned to your Follicular Phase metrics</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-raised transition"
            aria-label="Close Chat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-1 text-xs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.sender === "pova" && (
                <div className="h-7 w-7 rounded-xl bg-plum-700 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <Bot className="h-3.5 w-3.5" />
                </div>
              )}
              <div
                className={`max-w-[80%] p-3.5 rounded-2xl leading-relaxed ${
                  m.sender === "user"
                    ? "bg-plum-700 text-white rounded-tr-none shadow-sm"
                    : "bg-surface-raised border border-border text-ink rounded-tl-none"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                <span className={`text-[9px] block mt-1 ${m.sender === "user" ? "text-plum-200" : "text-ink-faint"}`}>
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2.5 items-center text-ink-muted">
              <div className="h-7 w-7 rounded-xl bg-plum-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="p-3 rounded-2xl bg-surface-raised border border-border flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-plum-500 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-plum-500 animate-bounce delay-100" />
                <span className="h-1.5 w-1.5 rounded-full bg-plum-500 animate-bounce delay-200" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="pt-3 border-t border-border flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask POVA AI about symptoms, nutrition, or workouts..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 p-3 rounded-2xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
          />
          <button
            type="submit"
            className="p-3 rounded-2xl bg-plum-700 hover:bg-plum-900 text-white transition shadow-md"
            aria-label="Send Message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
