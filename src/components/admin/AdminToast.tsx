"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error";
}

let toastId = 0;
const listeners: Set<(msg: ToastMessage) => void> = new Set();

export function showToast(text: string, type: "success" | "error" = "success") {
  const msg: ToastMessage = { id: ++toastId, text, type };
  listeners.forEach((fn) => fn(msg));
}

export default function AdminToast() {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const addMessage = useCallback((msg: ToastMessage) => {
    setMessages((prev) => [...prev, msg]);
    setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    }, 3000);
  }, []);

  useEffect(() => {
    listeners.add(addMessage);
    return () => { listeners.delete(addMessage); };
  }, [addMessage]);

  if (messages.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2"
    >
      {messages.map((msg) => {
        const Icon = msg.type === "success" ? CheckCircle2 : AlertCircle;
        return (
          <div
            key={msg.id}
            className="flex animate-[fadeInUp_0.3s_ease] items-center gap-2.5 rounded-lg border border-white/10 bg-adm-side px-4 py-3 text-sm font-medium text-adm-side-bright"
          >
            <Icon
              className={`size-4 shrink-0 ${msg.type === "success" ? "text-emerald-400" : "text-red-400"}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {msg.text}
          </div>
        );
      })}
    </div>
  );
}
