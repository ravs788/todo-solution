import { useState, useCallback, useEffect } from 'react';

// Command types for undo/redo
export const COMMAND_TYPES = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  TOGGLE_COMPLETE: 'toggle-complete',
  TAGS_UPDATE: 'tags-update'
};

// Command interface
export class Command {
  constructor(id, kind, doFn, undoFn, meta = {}) {
    this.id = id;
    this.kind = kind;
    this.do = doFn;
    this.undo = undoFn;
    this.meta = {
      createdAt: Date.now(),
      ...meta
    };
  }
}

// History Manager class
export class HistoryManager {
  constructor(maxSize = 50) {
    this.undoStack = [];
    this.redoStack = [];
    this.maxSize = maxSize;
    this.listeners = [];
    this.operation = null;
    this.generation = 0;
  }

  // Add listener for state changes
  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  notifyListeners() {
    this.listeners.forEach(callback => callback());
  }

  // Push a command to the undo stack
  push(command) {
    // A newer write invalidates a pending inverse action's redo destination.
    if (this.operation) this.generation++;
    // Clear redo stack when new action is performed
    this.redoStack = [];

    // Add to undo stack
    this.undoStack.push(command);

    // Enforce max size
    if (this.undoStack.length > this.maxSize) {
      this.undoStack.shift();
    }

    this.notifyListeners();
  }

  async undo(commandId) { return this.execute('undo', commandId); }
  async redo() { return this.execute('redo'); }

  async execute(direction, commandId) {
    if (this.operation) return false;
    const source = direction === 'undo' ? this.undoStack : this.redoStack;
    const destination = direction === 'undo' ? this.redoStack : this.undoStack;
    if (!source.length || (commandId !== undefined && source.at(-1).id !== commandId)) return false;
    const command = source.pop();
    const generation = this.generation;
    const token = localStorage.getItem('jwtToken');
    const operation = {};
    this.operation = operation;
    this.notifyListeners();
    try {
      const outcome = await command[direction === 'undo' ? 'undo' : 'do']();
      if (outcome === false || generation !== this.generation || localStorage.getItem('jwtToken') !== token) return false;
      destination.push(command);
      return true;
    } catch (error) {
      if (generation === this.generation && localStorage.getItem('jwtToken') === token) source.push(command);
      console.error('History action failed:', error);
      return false;
    } finally {
      if (this.operation === operation) { this.operation = null; this.notifyListeners(); }
    }
  }

  // Clear all history
  clear() {
    this.generation++;
    this.operation = null;
    this.undoStack = [];
    this.redoStack = [];
    this.notifyListeners();
  }

  // Getters
  get canUndo() {
    return this.undoStack.length > 0;
  }

  get canRedo() {
    return this.redoStack.length > 0;
  }

  // Serialize for persistence
  serialize() {
    return {
      undoStack: this.undoStack.map(cmd => ({
        id: cmd.id,
        kind: cmd.kind,
        meta: cmd.meta
      })),
      redoStack: this.redoStack.map(cmd => ({
        id: cmd.id,
        kind: cmd.kind,
        meta: cmd.meta
      }))
    };
  }

  // Stored metadata cannot recreate executable commands. Never enable a no-op Undo.
  deserialize() { this.clear(); }

}

// React hook for using HistoryManager
export const useHistory = (maxSize = 50) => {
  const [historyManager] = useState(() => new HistoryManager(maxSize));
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const updateState = useCallback(() => {
    setIsBusy(Boolean(historyManager.operation));
    setCanUndo(historyManager.canUndo);
    setCanRedo(historyManager.canRedo);
  }, [historyManager]);

  useEffect(() => {
    historyManager.addListener(updateState);
    return () => historyManager.removeListener(updateState);
  }, [historyManager, updateState]);

  // Load from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('undoRedoHistory');
      if (saved) {
        const data = JSON.parse(saved);
        historyManager.deserialize(data);
        sessionStorage.removeItem('undoRedoHistory');
      }
    } catch (error) {
      console.warn('Failed to load history from sessionStorage:', error);
    }
  }, [historyManager]);

  // Save to sessionStorage whenever history changes
  useEffect(() => {
    const saveHistory = () => {
      try {
        const data = historyManager.serialize();
        sessionStorage.setItem('undoRedoHistory', JSON.stringify(data));
      } catch (error) {
        console.warn('Failed to save history to sessionStorage:', error);
      }
    };

    historyManager.addListener(saveHistory);
    return () => historyManager.removeListener(saveHistory);
  }, [historyManager]);

  const push = useCallback((command) => {
    historyManager.push(command);
  }, [historyManager]);

  const undo = useCallback(async (commandId) => {
    return await historyManager.undo(commandId);
  }, [historyManager]);

  const redo = useCallback(async () => {
    return await historyManager.redo();
  }, [historyManager]);

  const clear = useCallback(() => {
    historyManager.clear();
  }, [historyManager]);

  return {
    push,
    undo,
    redo,
    clear,
    canUndo,
    canRedo,
    isBusy,
    historyManager
  };
};
