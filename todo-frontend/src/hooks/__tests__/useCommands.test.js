import { renderHook } from '@testing-library/react';

/**
 * Mock axios instance created in useCommands via axios.create(...)
 * Expose method spies for control and assertions.
 */
jest.mock("axios", () => {
  const mockPost = jest.fn();
  const mockPut = jest.fn();
  const mockDelete = jest.fn();
  const mockPatch = jest.fn();
  const instance = {
    post: (...args) => mockPost(...args),
    put: (...args) => mockPut(...args),
    delete: (...args) => mockDelete(...args),
    patch: (...args) => mockPatch(...args),
    interceptors: { request: { use: jest.fn() } },
  };
  const create = jest.fn(() => instance);
  return {
    __esModule: true,
    default: { create },
    create,
    __mockPost: mockPost,
    __mockPut: mockPut,
    __mockDelete: mockDelete,
    __mockPatch: mockPatch,
  };
});

const mockHistoryPush = jest.fn();
const { createCommands: createCommandsMain } = require('../useCommands');
const createCommands = createCommandsMain;

describe('useCommands', () => {
  let mockSetTodos;
  let mockShowToast;
  let commands;
  let axiosModule;
  let state;
  let setTodos;
  let showToast;

  beforeEach(() => {
    mockSetTodos = jest.fn();
    mockShowToast = jest.fn();
    commands = createCommandsMain(mockSetTodos, mockShowToast, mockHistoryPush);
    axiosModule = require("axios");
    axiosModule.__mockPost.mockReset();
    axiosModule.__mockPut.mockReset();
    axiosModule.__mockDelete.mockReset();
    axiosModule.__mockPatch.mockReset();

    // Simple mutable state + React-like setState helper
    state = [];
    setTodos = (updater) => {
      if (typeof updater === "function") {
        state = updater(state);
      } else {
        state = updater;
      }
    };
    showToast = jest.fn();

    process.env.REACT_APP_API_BASE_URL = "";
    localStorage.clear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTodoCommand', () => {
    it('should create a todo and update state', async () => {
      const todoData = { title: 'New Todo', description: 'Test' };
      const createdTodo = { id: 1, ...todoData };

      axiosModule.__mockPost.mockResolvedValue({ data: createdTodo });

      const command = commands.createTodoCommand(todoData);

      await command.do();

      expect(axiosModule.__mockPost).toHaveBeenCalledWith('/todos', todoData);
      expect(mockSetTodos).toHaveBeenCalledWith(expect.any(Function));
      expect(mockShowToast).toHaveBeenCalledWith('Todo created successfully', 'success');
    });

    it('should undo create by deleting the todo', async () => {
      const todoData = { title: 'New Todo' };
      const createdTodo = { id: 1, ...todoData };

      axiosModule.__mockPost.mockResolvedValue({ data: createdTodo });
      axiosModule.__mockDelete.mockResolvedValue({});

      const command = commands.createTodoCommand(todoData);

      await command.do();
      await command.undo();

      expect(axiosModule.__mockDelete).toHaveBeenCalledWith('/todos/1');
      expect(mockSetTodos).toHaveBeenCalledWith(expect.any(Function));
    });

    it('createTodoCommand success updates state and shows success toast', async () => {
      const created = { id: 101, title: "New Task", completed: false, startDate: "2023-08-12T10:00:00Z" };
      axiosModule.__mockPost.mockResolvedValueOnce({ data: created });

      const cmd = createCommandsMain(setTodos, showToast).createTodoCommand({ title: "New Task" });

      const result = await cmd.do();

      expect(result).toEqual(created);
      expect(axiosModule.__mockPost).toHaveBeenCalledWith("/todos", { title: "New Task" });
      expect(state).toEqual([created]);
      expect(showToast).toHaveBeenCalledWith("Todo created successfully", "success");
    });

    it('createTodoCommand error path shows error toast and rethrows', async () => {
      axiosModule.__mockPost.mockRejectedValueOnce(new Error("API Error"));

      const cmd = createCommandsMain(setTodos, showToast).createTodoCommand({ title: "Bad Task" });

      await expect(cmd.do()).rejects.toThrow("API Error");
      expect(showToast).toHaveBeenCalledWith("Failed to create todo", "error");
    });
  });

  describe('updateTodoCommand', () => {
    it('should update a todo and revert on undo', async () => {
      const todoId = 1;
      const updatedData = { title: 'Updated Title' };
      const previousData = { title: 'Original Title' };
      const updatedTodo = { id: 1, ...updatedData };

      axiosModule.__mockPut.mockResolvedValue({ data: updatedTodo });

      const command = commands.updateTodoCommand(todoId, updatedData, previousData);

      await command.do();

      expect(axiosModule.__mockPut).toHaveBeenCalledWith('/todos/1', updatedData);
      expect(mockSetTodos).toHaveBeenCalledWith(expect.any(Function));

      // Test undo
      const revertedTodo = { id: 1, ...previousData };
      axiosModule.__mockPut.mockResolvedValue({ data: revertedTodo });

      await command.undo();

      expect(axiosModule.__mockPut).toHaveBeenCalledWith('/todos/1', previousData);
    });

    it('updateTodoCommand error path shows error toast and rethrows', async () => {
      axiosModule.__mockPut.mockRejectedValueOnce(new Error("Update failed"));

      const cmd = createCommandsMain(setTodos, showToast).updateTodoCommand(9, { title: "Updated" }, { title: "Prev" });

      await expect(cmd.do()).rejects.toThrow("Update failed");
      expect(showToast).toHaveBeenCalledWith("Failed to update todo", "error");
    });

    it('undoUpdate error path shows error toast and rethrows', async () => {
      axiosModule.__mockPut.mockRejectedValueOnce(new Error("Undo update failed"));

      const cmd = createCommandsMain(setTodos, showToast).updateTodoCommand(9, { title: "Updated" }, { title: "Prev" });

      await expect(cmd.undo()).rejects.toThrow("Undo update failed");
      expect(showToast).toHaveBeenCalledWith("Failed to undo todo update", "error", { persistent: true });
    });
  });

  describe('deleteTodoCommand', () => {
    it('should delete a todo and restore on undo', async () => {
      const todoId = 1;
      const todoData = { id: 1, title: 'Prepare release notes' };

      axiosModule.__mockDelete.mockResolvedValue({});
      axiosModule.__mockPost.mockResolvedValue({ data: todoData });

      const command = commands.deleteTodoCommand(todoId, todoData);

      await command.do();

      expect(axiosModule.__mockDelete).toHaveBeenCalledWith('/todos/1');
      expect(mockSetTodos).toHaveBeenCalledWith(expect.any(Function));
      // Note: We do not expect a showToast here; the toast is triggered elsewhere (see useCommands.js)

      // Test undo
      await command.undo();

      expect(axiosModule.__mockPost).toHaveBeenCalledWith(
        '/todos',
        expect.objectContaining({ title: 'Prepare release notes' }),
        expect.objectContaining({ headers: { 'Idempotency-Key': expect.any(String) } })
      );
    });

    it('deleteTodoCommand error path shows error toast and rethrows', async () => {
      axiosModule.__mockDelete.mockRejectedValueOnce(new Error("Delete failed"));

      const cmd = createCommandsMain(setTodos, showToast).deleteTodoCommand(55, { title: "X", completed: false, startDate: "2023-08-12T10:00:00Z", tags: [] });

      await expect(cmd.do()).rejects.toThrow("Delete failed");
      expect(showToast).toHaveBeenCalledWith("Failed to delete todo", "error");
    });

    it('undoDelete restores todo and subsequent delete uses restored id via cmd.meta', async () => {
      // Prepare restored todo
      const restored = { id: 777, title: "Restored", completed: false, startDate: "2023-08-12T10:00:00Z" };
      axiosModule.__mockPost.mockResolvedValueOnce({ data: restored });

      const initialId = 33;
      const todoData = {
        title: "Original",
        priority: 'HIGH',
        reminderAt: '2026-12-10T12:00:00',
        completed: false,
        startDate: "2023-08-12T10:00:00Z",
        tags: ["t1", { name: "t2" }],
      };

      const cmd = createCommandsMain(setTodos, showToast, mockHistoryPush).deleteTodoCommand(initialId, todoData);

      axiosModule.__mockDelete.mockResolvedValue({});
      await cmd.do();
      expect(mockHistoryPush).toHaveBeenCalledTimes(1);
      // Simulate undo (recreate)
      const result = await cmd.undo();
      expect(result).toEqual(restored);
      expect(state).toEqual([restored]);
      expect(showToast).toHaveBeenCalledWith("Todo deletion undone", "info", { persistent: true });

      expect(axiosModule.__mockPost).toHaveBeenCalledWith('/todos', expect.objectContaining({ priority: 'HIGH', reminderAt: '2026-12-10T12:00:00' }), expect.objectContaining({ headers: { 'Idempotency-Key': expect.any(String) } }));
      mockHistoryPush.mockClear();
      // Now do the delete again; it should use restored.id (777), not initialId (33)
      axiosModule.__mockDelete.mockResolvedValueOnce({});
      await cmd.do();
      expect(axiosModule.__mockDelete).toHaveBeenCalledWith(`/todos/${restored.id}`);
      expect(state).toEqual([]);
      expect(mockHistoryPush).not.toHaveBeenCalled();
    });
  });

  test('a pending deletion from a cleared session cannot register history for another login', async () => {
    let resolve;
    axiosModule.__mockDelete.mockReturnValueOnce(new Promise(done => { resolve = done; }));
    localStorage.setItem('jwtToken', 'first-session');
    const changed = jest.fn();
    const command = createCommandsMain(changed, showToast).deleteTodoCommand(11, { title: 'Release checklist' });
    const pending = command.do();
    localStorage.setItem('jwtToken', 'second-session');
    resolve({});
    await pending;
    expect(changed).not.toHaveBeenCalled();
    expect(mockHistoryPush).not.toHaveBeenCalled();
  });

  test('a pending undo of a deletion leaves a newer session untouched', async () => {
    let resolveRestore;
    axiosModule.__mockPost.mockReturnValueOnce(new Promise(resolve => { resolveRestore = resolve; }));
    axiosModule.__mockDelete.mockResolvedValueOnce({});
    localStorage.setItem('jwtToken', 'first-session');
    const command = createCommandsMain(setTodos, showToast).deleteTodoCommand(11, { title: 'Release checklist' });
    await command.do();
    showToast.mockClear();
    mockHistoryPush.mockClear();

    const pending = command.undo();
    localStorage.setItem('jwtToken', 'second-session');
    const otherTodo = { id: 24, title: 'New session task' };
    state = [otherTodo];
    const restored = { id: 36, title: 'Release checklist' };
    resolveRestore({ data: restored });

    expect(axiosModule.__mockPost).toHaveBeenCalledWith('/todos', expect.objectContaining({ title: restored.title }), expect.objectContaining({ headers: { 'Idempotency-Key': expect.any(String) } }));
    await expect(pending).resolves.toEqual(restored);
    expect(state).toEqual([otherTodo]);
    expect(command.meta.todoId).toBe(11);
    expect(showToast).not.toHaveBeenCalled();
    expect(mockHistoryPush).not.toHaveBeenCalled();
  });

  it('registers one deletion and reuses the restore key until a successful redo', async () => {
    const restored = { id: 24, title: 'Retryable task' };
    const command = createCommands(setTodos, showToast, mockHistoryPush).deleteTodoCommand(11, restored);
    axiosModule.__mockDelete.mockResolvedValue({});
    axiosModule.__mockPost.mockRejectedValueOnce(new Error('Response lost')).mockResolvedValue({ data: restored });

    await command.do();
    await expect(command.undo()).rejects.toThrow('Response lost');
    await command.undo();
    const keys = () => axiosModule.__mockPost.mock.calls.map(call => call[2].headers['Idempotency-Key']);
    expect(keys()[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(keys()[1]).toBe(keys()[0]);

    await command.do();
    await command.undo();
    expect(keys()[2]).not.toBe(keys()[0]);
    expect(mockHistoryPush).toHaveBeenCalledTimes(1);
    expect(mockHistoryPush).toHaveBeenCalledWith(command);
  });

  describe('toggleCompleteCommand', () => {
    it('should toggle completion status', async () => {
      const todoId = 1;
      const currentCompleted = false;
      const toggledTodo = { id: 1, completed: true };

      axiosModule.__mockPatch.mockResolvedValue({ data: toggledTodo });

      const command = commands.toggleCompleteCommand(todoId, currentCompleted);

      await command.do();

      expect(axiosModule.__mockPatch).toHaveBeenCalledWith('/todos/1', { completed: true });
      expect(mockSetTodos).toHaveBeenCalledWith(expect.any(Function));
      expect(mockShowToast).toHaveBeenCalledWith('Todo marked as complete', 'success');

      // Test undo
      const revertedTodo = { id: 1, completed: false };
      axiosModule.__mockPatch.mockResolvedValue({ data: revertedTodo });

      await command.undo();

      expect(axiosModule.__mockPatch).toHaveBeenCalledWith('/todos/1', { completed: false });
    });

    it('reopens a completed todo and restores it on undo without touching other items', async () => {
      const completed = { id: 5, completed: true };
      const reopened = { ...completed, completed: false };
      const otherTodo = { id: 6, completed: false };
      state = [completed, otherTodo];
      axiosModule.__mockPatch
        .mockResolvedValueOnce({ data: reopened })
        .mockResolvedValueOnce({ data: completed });
      const command = createCommandsMain(setTodos, showToast, mockHistoryPush).toggleCompleteCommand(5, true);

      await expect(command.do()).resolves.toEqual(reopened);
      expect(axiosModule.__mockPatch).toHaveBeenNthCalledWith(1, '/todos/5', { completed: false });
      expect(state).toEqual([reopened, otherTodo]);
      expect(showToast).toHaveBeenCalledWith('Todo marked as incomplete', 'success');

      await expect(command.undo()).resolves.toEqual(completed);
      expect(axiosModule.__mockPatch).toHaveBeenNthCalledWith(2, '/todos/5', { completed: true });
      expect(state).toEqual([completed, otherTodo]);
      expect(mockHistoryPush).toHaveBeenCalledTimes(1);
      expect(mockHistoryPush).toHaveBeenCalledWith(command);
    });

    it('keeps the current state when undoing a status change fails', async () => {
      const completed = { id: 5, completed: true };
      axiosModule.__mockPatch
        .mockResolvedValueOnce({ data: completed })
        .mockRejectedValueOnce(new Error('Undo toggle failed'));
      const command = createCommandsMain(setTodos, showToast, mockHistoryPush).toggleCompleteCommand(5, false);
      state = [{ id: 5, completed: false }];
      await command.do();
      showToast.mockClear();

      await expect(command.undo()).rejects.toThrow('Undo toggle failed');
      expect(state).toEqual([completed]);
      expect(showToast).toHaveBeenCalledWith('Failed to undo status change', 'error', { persistent: true });
      expect(mockHistoryPush).toHaveBeenCalledTimes(1);
    });

    it('toggleCompleteCommand error path shows error toast', async () => {
      axiosModule.__mockPatch.mockRejectedValueOnce(new Error("Toggle failed"));

      const cmd = createCommandsMain(setTodos, showToast).toggleCompleteCommand(5, false); // will attempt to set completed -> true

      await expect(cmd.do()).rejects.toThrow("Toggle failed");
      expect(showToast).toHaveBeenCalledWith("Failed to update todo status", "error");
    });
  });

  describe('error handling', () => {
    it('should handle create errors', async () => {
      const todoData = { title: 'New Todo' };

      axiosModule.__mockPost.mockRejectedValue(new Error('API Error'));

      const command = commands.createTodoCommand(todoData);

      await expect(command.do()).rejects.toThrow('API Error');
      expect(mockShowToast).toHaveBeenCalledWith('Failed to create todo', 'error');
    });

    it('should handle undo errors', async () => {
      const todoId = 1;
      const todoData = { id: 1, title: 'Prepare release notes' };

      axiosModule.__mockDelete.mockResolvedValue({});
      axiosModule.__mockPost.mockRejectedValue(new Error('Undo failed'));

      const command = commands.deleteTodoCommand(todoId, todoData);

      await command.do();
      await expect(command.undo()).rejects.toThrow('Undo failed');
      expect(mockShowToast).toHaveBeenCalledWith(
        'Failed to undo todo deletion',
        'error',
        expect.anything() // Accept third options argument if present
      );
    });
  });
});
