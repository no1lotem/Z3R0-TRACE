import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useGame } from '../game/state';

export default function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`}>
          <span className="toast-icon">
            {t.kind === 'success' ? (
              <CheckCircle2 size={16} />
            ) : t.kind === 'warning' || t.kind === 'phantom' ? (
              <AlertTriangle size={16} />
            ) : (
              <Info size={16} />
            )}
          </span>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            {t.text && <div className="toast-text">{t.text}</div>}
          </div>
          <button className="icon-btn toast-close" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
