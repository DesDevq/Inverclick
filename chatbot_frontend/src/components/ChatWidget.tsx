import { useEffect, useState } from "react";
import ChatPanel from "./ChatPanel";
import { IconChat, IconClose, IconExpand, IconMinimize } from "./icons";
import "./ChatWidget.css";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const panelClass = ["cw-panel", open ? "" : "cw-closed", expanded ? "cw-big" : ""]
    .filter(Boolean)
    .join(" ");

  function close() {
    setOpen(false);
    setExpanded(false);
  }

  // Escape cierra el chat
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setExpanded(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className={panelClass} role="dialog" aria-label="Asistente Inverclick">
        <div className="cw-head">
          <div className="cw-title">Asistente Inverclick</div>
          <div className="cw-head-actions">
            <button
              type="button"
              className="cw-ib"
              aria-label={expanded ? "Reducir" : "Ampliar"}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <IconMinimize /> : <IconExpand />}
            </button>
            <button type="button" className="cw-ib" aria-label="Cerrar" onClick={close}>
              <IconClose />
            </button>
          </div>
        </div>
        <ChatPanel />
      </div>

      <button
        type="button"
        className="cw-fab"
        aria-label={open ? "Cerrar chat" : "Abrir chat"}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <IconClose /> : <IconChat />}
      </button>
    </>
  );
}