import React, { useState, useEffect, useRef } from 'react';
import Button from './ui/Button';
import { useUndoRedo } from '../context/UndoRedoContext';

const HistoryControls = () => {
  const { canUndo, canRedo, isBusy, undo, redo } = useUndoRedo();
  const [consecutiveUndos, setConsecutiveUndos] = useState(0);
  const [consecutiveRedos, setConsecutiveRedos] = useState(0);
  const prevCanUndo = useRef(canUndo);
  const prevCanRedo = useRef(canRedo);

  // Reset undo/redo counters if the stack changes (due to a new action)
  useEffect(() => {
    // If canUndo increases (stack grows), reset undo counter
    if (canUndo && !prevCanUndo.current) setConsecutiveUndos(0);
    // If canRedo increases (stack grows), reset redo counter
    if (canRedo && !prevCanRedo.current) setConsecutiveRedos(0);

    // If undo stack gets more items (new action performed), reset both counters as it's no longer consecutive
    if (canUndo !== prevCanUndo.current) setConsecutiveUndos(0);
    if (canRedo !== prevCanRedo.current) setConsecutiveRedos(0);
    prevCanUndo.current = canUndo;
    prevCanRedo.current = canRedo;
  }, [canUndo, canRedo]);

  // Listen for a 'refresh-todos' event (indicates new action outside undo/redo)
  useEffect(() => {
    const reset = event => {
      if (event.detail?.source === 'history') return;
      setConsecutiveUndos(0);
      setConsecutiveRedos(0);
    };
    window.addEventListener('refresh-todos', reset);
    return () => window.removeEventListener('refresh-todos', reset);
  }, []);

  const handleUndo = async () => {
    if (consecutiveUndos < 2 && canUndo) {
      const succeeded = await undo();
      if (succeeded === false) return;
      window.dispatchEvent(new CustomEvent('refresh-todos', { detail: { source: 'history' } }));
      setConsecutiveUndos((prev) => prev + 1);
      setConsecutiveRedos(0);
    }
  };

  const handleRedo = async () => {
    if (consecutiveRedos < 2 && canRedo) {
      const succeeded = await redo();
      if (succeeded === false) return;
      setConsecutiveRedos((prev) => prev + 1);
      setConsecutiveUndos(0);
      // Automatically refresh UI after redo
      window.dispatchEvent(new CustomEvent('refresh-todos', { detail: { source: 'history' } }));
    }
  };

  return (
    <div className="ui-history-controls" role="group" aria-label="Action history">
      {isBusy && <span role="status" className="ui-muted">Updating history…</span>}
      <Button variant="secondary" onClick={handleUndo} disabled={isBusy || !canUndo || consecutiveUndos >= 2}
        title="Undo (Ctrl+Z)" aria-label="Undo last action">↶ Undo</Button>
      <Button variant="secondary" onClick={handleRedo} disabled={isBusy || !canRedo || consecutiveRedos >= 2}
        title="Redo (Ctrl+Shift+Z)" aria-label="Redo last undone action">↷ Redo</Button>
    </div>
  );
};

export default HistoryControls;
