import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { sendMessage } from "../services/ragApi";
import { IconImage, IconSend } from "./icons";

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
  error?: boolean;
}

const WELCOME = "Hola, soy el asistente de Inverclick. ¿En qué puedo ayudarte?";
const ERROR_TEXT = "No pude conectar con el servidor. Intenta de nuevo.";
const IMAGE_NOTICE =
  "La búsqueda por imagen estará disponible próximamente. Se envió solo el texto.";
const SUGGESTIONS = [
  "¿Qué es Inverclick?",
  "¿Cómo puedo invertir en Colombia?",
  "¿Qué opciones de financiación hay?",
];
const MAX_ANSWER = 4000;
const MAX_QUESTION = 2000;
const COUNTER_FROM = 1800;
const MAX_TEXTAREA_HEIGHT = 120;

// Limpia la respuesta: quita [Fuente: ...], markdown y corta a 4000 caracteres
function cleanAnswer(raw: string): string {
  const text = raw
    .replace(/\[\s*fuentes?\s*:[^\]]*\]/gi, "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  return text.length > MAX_ANSWER ? `${text.slice(0, MAX_ANSWER - 1).trimEnd()}…` : text;
}

// Ajusta cada burbuja al renglón más largo, para que no sobre espacio a la derecha
function fitBubbles(container: HTMLElement | null) {
  container?.querySelectorAll<HTMLElement>(".cw-u, .cw-b:not(.cw-typing)").forEach((el) => {
    el.style.width = "";
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects());
    if (rects.length === 0 || el.offsetWidth === 0) return;
    // Corrige la escala de la animación de apertura de la ventana
    const scale = el.getBoundingClientRect().width / el.offsetWidth;
    const textWidth =
      (Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left))) / scale;
    const style = getComputedStyle(el);
    const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    el.style.width = `${Math.ceil(textWidth + padding) + 1}px`;
  });
}

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "bot", text: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const msgsRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const lastQuestion = useRef("");

  // Reajusta las burbujas en cada cambio (mensajes nuevos, ventana ampliada) y al redimensionar
  useLayoutEffect(() => {
    fitBubbles(msgsRef.current);
  });

  useEffect(() => {
    const onResize = () => fitBubbles(msgsRef.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Baja al último mensaje (sin animación si el usuario prefiere menos movimiento)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }, [messages, loading]);

  // Hace crecer el textarea hasta 5 líneas
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [input]);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      setImageUrl(URL.createObjectURL(file));
      setNotice("");
    }
    e.target.value = "";
  }

  function clearImage() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
  }

  function removeImage() {
    clearImage();
    setNotice("");
  }

  async function ask(text: string, addUserMessage: boolean) {
    lastQuestion.current = text;
    if (addUserMessage) {
      setMessages((prev) => [...prev, { id: nextId.current++, role: "user", text }]);
    }
    setLoading(true);
    try {
      const data = await sendMessage(text);
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "bot", text: cleanAnswer(data.answer) },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "bot", text: ERROR_TEXT, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text || loading) return;
    setNotice(imageUrl ? IMAGE_NOTICE : "");
    setInput("");
    clearImage();
    void ask(text, true);
  }

  function handleRetry() {
    if (loading) return;
    setMessages((prev) => prev.filter((m) => !m.error));
    void ask(lastQuestion.current, false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="cw-body">
      <div className="cw-msgs" role="log" aria-live="polite" ref={msgsRef}>
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={m.id} className="cw-u">
              {m.text}
            </div>
          ) : (
            <div
              key={m.id}
              className={m.error ? "cw-b cw-err" : "cw-b"}
              lang="es"
             
            >
              {m.text}
              {m.error && i === messages.length - 1 && (
                <button type="button" className="cw-retry" onClick={handleRetry}>
                  Reintentar
                </button>
              )}
            </div>
          )
        )}

        {messages.length === 1 && (
          <div className="cw-chips" role="group" aria-label="Preguntas sugeridas">
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="cw-chip"
                disabled={loading}
                onClick={() => void ask(q, true)}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="cw-b cw-typing" role="status" aria-label="El asistente está escribiendo">
            <span />
            <span />
            <span />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="cw-notice">{notice}</div>

      <div className="cw-composer">
        <div className="cw-box">
          {imageUrl && (
            <div className="cw-thumbs">
              <div className="cw-thumb">
                <img src={imageUrl} alt="Imagen adjunta" />
                <button type="button" aria-label="Quitar imagen" onClick={removeImage}>
                  ×
                </button>
              </div>
            </div>
          )}
          <textarea
            ref={textRef}
            rows={1}
            value={input}
            maxLength={MAX_QUESTION}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta"
            aria-label="Pregunta"
          />
          <div className="cw-row">
            <button
              type="button"
              className="cw-ib"
              aria-label="Adjuntar imagen"
              title="Adjuntar imagen"
              onClick={() => fileRef.current?.click()}
            >
              <IconImage />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
            {input.length >= COUNTER_FROM && (
              <span className="cw-count">
                {input.length}/{MAX_QUESTION}
              </span>
            )}
            <button
              type="button"
              className="cw-send"
              aria-label="Enviar"
              disabled={loading || !input.trim()}
              onClick={handleSend}
            >
              <IconSend />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}