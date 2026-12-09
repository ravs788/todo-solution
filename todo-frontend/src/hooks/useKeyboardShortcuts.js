import { useEffect, useCallback } from 'react';
import { useUndoRedo } from '../context/UndoRedoContext';

export const useKeyboardShortcuts = () => {
  const { canUndo, canRedo, isBusy, undo, redo } = useUndoRedo();

  const handleKeyDown = useCallback((event) => {
    // Only handle shortcuts when not typing in input fields
    const target = event.target;
    const isInput = target?.isContentEditable || target?.contentEditable === 'true' || target?.closest?.('input, textarea, select, [contenteditable="true"]');
    if (isInput || event.altKey || isBusy) return;
    const run = async action => { if (await action()) window.dispatchEvent(new CustomEvent('refresh-todos', { detail: { source: 'history' } })); };

    // Undo: Ctrl+Z (Cmd+Z on Mac)
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key === 'z') {
      event.preventDefault();
      if (canUndo) {
        run(undo);
      }
    }

    // Redo: Ctrl+Shift+Z (Cmd+Shift+Z on Mac) or Ctrl+Y
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'Z') {
      event.preventDefault();
      if (canRedo) {
        run(redo);
      }
    }

    // Alternative Redo: Ctrl+Y
    if ((event.ctrlKey || event.metaKey) && event.key === 'y') {
      event.preventDefault();
      if (canRedo) {
        run(redo);
      }
    }
  }, [canUndo, canRedo, isBusy, undo, redo]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};
