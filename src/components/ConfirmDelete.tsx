import { createPortal } from 'react-dom';

type Props = { text: string; onCancel: () => void; onConfirm: () => void };

export default function ConfirmDelete({ text, onCancel, onConfirm }: Props) {
  return createPortal(
    <div className="overlay" onClick={onCancel}>
      <div className="modal confirm" role="alertdialog" aria-modal="true" aria-label={text} onClick={e => e.stopPropagation()} onKeyDown={e => e.key === 'Escape' && onCancel()}>
        <p>{text}</p>
        <div>
          <button autoFocus onClick={onCancel}>Cancel</button>
          <button className="solid" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
