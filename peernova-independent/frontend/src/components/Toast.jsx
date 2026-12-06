import { useEffect } from 'react';
import { CheckCircle2, X, AlertCircle } from 'lucide-react';
export default function Toast({ toast, onClose }) {
  useEffect(() => { if (!toast) return; const t = setTimeout(onClose, 3600); return () => clearTimeout(t); }, [toast, onClose]);
  if (!toast) return null;
  return <div className={`toast toast-${toast.type}`} role="status">{toast.type === 'error' ? <AlertCircle size={18}/> : <CheckCircle2 size={18}/>}<span>{toast.message}</span><button onClick={onClose} aria-label="Dismiss"><X size={16}/></button></div>;
}
