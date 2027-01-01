import { useEffect, useRef } from 'react';
import { useText } from '../i18n/index.js';
import { IconButton } from './Icon.jsx';

export function Sheet({ title, onClose, children }) {
  const t = useText();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // "close" arrives late: ignore it if the dialog is gone or has been opened again.
  const handleClose = () => ref.current?.open === false && onClose();

  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={handleClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="sheet-body">
        <header className="sheet-header">
          <h2>{title}</h2>
          <IconButton icon="close" label={t.close} onClick={() => ref.current.close()} />
        </header>
        {children}
      </div>
    </dialog>
  );
}
