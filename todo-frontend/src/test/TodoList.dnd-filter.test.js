import React from "react";
import { act, render, screen, waitFor, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../context/ThemeContext";
import { UndoRedoProvider } from "../context/UndoRedoContext";
import { ToastProvider } from "../context/ToastContext";
import AuthContext from "../context/AuthContext";
import ToastContainer from "../components/ToastContainer";

/**
 * Mock axios.create() instance used by TodoList as `api`.
 * Expose request mocks so tests can control responses.
 */
jest.mock("axios", () => {
  const mockGet = jest.fn();
  const mockPut = jest.fn();
  const mockDelete = jest.fn();
  const mockPost = jest.fn();
  const instance = {
    get: (...args) => mockGet(...args),
    put: (...args) => mockPut(...args),
    delete: (...args) => mockDelete(...args),
    post: (...args) => mockPost(...args),
    interceptors: {
      request: { use: jest.fn() },
    },
  };
  const create = jest.fn(() => instance);
  return {
    __esModule: true,
    default: { create },
    create,
    __mockGet: mockGet,
    __mockPut: mockPut,
    __mockDelete: mockDelete,
    __mockPost: mockPost,
  };
});

describe("TodoList - filters and drag-and-drop branches", () => {
  beforeEach(() => {
    const axiosModule = require("axios");
    axiosModule.__mockGet.mockReset();
    axiosModule.__mockPut.mockReset();
    axiosModule.__mockDelete.mockReset();
    axiosModule.__mockPost.mockReset();
    // Ensure environment base is set to avoid accidental network calls
    process.env.REACT_APP_API_BASE_URL = "";
    // Clear localStorage effects if any
    localStorage.clear();
  });

  afterEach(() => {
    delete window.__undo_toast_id;
    delete window.__undo_toast_for_id;
  });

  function renderListWith(todos) {
    const axiosModule = require("axios");
    axiosModule.__mockGet.mockResolvedValue({ data: todos });
    const TodoList = require("../components/TodoList").default;

    return render(
      <ThemeProvider>
        <AuthContext.Provider value={{ user: { status: "ACTIVE" } }}>
          <ToastProvider>
            <MemoryRouter>
              <UndoRedoProvider><TodoList /></UndoRedoProvider>
            </MemoryRouter>
            <ToastContainer />
          </ToastProvider>
        </AuthContext.Provider>
      </ThemeProvider>
    );
  }

  test("a failed initial load can be retried from the task list", async () => {
    const { __mockGet: get } = require("axios");
    get.mockRejectedValueOnce(new Error("Connection interrupted"));
    renderListWith([{ id: 1, title: "Recovered task", completed: false }]);

    const retry = await screen.findByRole("button", { name: "Retry loading todos" });
    expect(screen.getByText(/Unable to load todos/)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    fireEvent.click(retry);

    expect(await screen.findByRole("row", { name: /Todo: Recovered task,/i })).toBeInTheDocument();
    expect(screen.queryByText(/Unable to load todos/)).not.toBeInTheDocument();
    expect(get.mock.calls).toEqual([["/todos"], ["/todos"]]);
  });

  test("a late initial response does not overwrite a newer refresh", async () => {
    const { __mockGet: get } = require("axios");
    let finishOriginal;
    let finishRefresh;
    get.mockReturnValueOnce(new Promise(resolve => { finishOriginal = resolve; }));
    get.mockReturnValueOnce(new Promise(resolve => { finishRefresh = resolve; }));
    renderListWith([]);

    expect(screen.getByText(/Loading todos/)).toBeInTheDocument();
    fireEvent(window, new Event("refresh-todos"));
    expect(get.mock.calls).toEqual([["/todos"], ["/todos"]]);

    await act(async () => {
      finishRefresh({ data: [{ id: 2, title: "Refreshed task", completed: false }] });
    });
    expect(screen.getByRole("row", { name: /Todo: Refreshed task,/i })).toBeInTheDocument();

    await act(async () => {
      finishOriginal({ data: [{ id: 1, title: "Stale task", completed: false }] });
    });
    expect(screen.getByRole("row", { name: /Todo: Refreshed task,/i })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo: Stale task,/i })).not.toBeInTheDocument();
  });

  test("a failed reorder does not replace an updated list with its old snapshot", async () => {
    const { __mockGet: get, __mockPut: put } = require("axios");
    const first = { id: 1, title: "Original first task", completed: false };
    const second = { id: 2, title: "Second task", completed: false };
    let failReorder;
    put.mockReturnValueOnce(new Promise((_, reject) => { failReorder = reject; }));
    renderListWith([first, second]);

    fireEvent.click(await screen.findByRole("button", { name: "Move down: Original first task" }));
    expect(put).toHaveBeenCalledWith("/todos/reorder", [2, 1]);
    get.mockResolvedValue({ data: [{ ...first, title: "Updated first task" }, second] });
    await act(async () => window.dispatchEvent(new CustomEvent("refresh-todos", { detail: { source: "history" } })));
    await act(async () => failReorder(new Error("Order update failed")));

    expect(await screen.findByRole("row", { name: /Todo: Updated first task,/ })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo: Original first task,/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Could not save the new order/)).toBeInTheDocument();
  });

  test("a refresh requested during deletion does not bring back the deleted task", async () => {
    const { __mockGet: get, __mockDelete: remove } = require("axios");
    const task = { id: 3, title: "Delete during refresh", completed: false };
    const retained = { id: 4, title: "Keep after refresh", completed: false };
    let serverTodos = [task, retained];
    let finishDelete;
    let finishRead;
    remove.mockReturnValueOnce(new Promise(resolve => { finishDelete = resolve; }));
    renderListWith(serverTodos);
    const row = await screen.findByRole("row", { name: /Todo: Delete during refresh,/ });
    fireEvent.click(within(row).getByRole("button", { name: "Delete" }));
    expect(remove).toHaveBeenCalledWith("/todos/3");

    get.mockImplementationOnce(() => {
      const snapshot = serverTodos;
      return new Promise(resolve => { finishRead = () => resolve({ data: snapshot }); });
    });
    fireEvent(window, new Event("refresh-todos"));
    await act(async () => {
      serverTodos = [retained];
      finishDelete({});
    });
    await act(async () => finishRead());

    expect(screen.getByRole("row", { name: /Todo: Keep after refresh,/ })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo: Delete during refresh,/ })).not.toBeInTheDocument();
  });

  test("a failed reorder preserves a task restored by Undo while the save was pending", async () => {
    const { __mockGet: get, __mockPut: put, __mockDelete: remove, __mockPost: restore } = require("axios");
    const first = { id: 1, title: "First task", completed: false };
    const second = { id: 2, title: "Second task", completed: false };
    const deleted = { id: 3, title: "Task to restore", completed: false };
    const restored = { ...deleted, id: 4 };
    let failReorder;
    put.mockReturnValueOnce(new Promise((_, reject) => { failReorder = reject; }));
    remove.mockResolvedValueOnce({});
    restore.mockResolvedValueOnce({ data: restored });
    renderListWith([first, second, deleted]);

    const row = await screen.findByRole("row", { name: /Todo: Task to restore,/ });
    fireEvent.click(within(row).getByRole("button", { name: "Delete" }));
    const undo = await screen.findByRole("button", { name: "Undo - Todo deleted successfully" });
    fireEvent.click(screen.getByRole("button", { name: "Move down: First task" }));
    get.mockResolvedValue({ data: [first, second, restored] });
    fireEvent.click(undo);
    await screen.findByRole("row", { name: /Todo: Task to restore,/ });
    await act(async () => failReorder(new Error("Order update failed")));

    expect(await screen.findByRole("row", { name: /Todo: Task to restore,/ })).toBeInTheDocument();
    expect(restore).toHaveBeenCalledTimes(1);
  });

  test("a failed reorder from the previous session cannot affect the next workspace", async () => {
    const { __mockGet: get, __mockPut: put } = require("axios");
    let failReorder;
    put.mockReturnValueOnce(new Promise((_, reject) => { failReorder = reject; }));
    localStorage.setItem("jwtToken", "first-session");
    const workspace = renderListWith([
      { id: 1, title: "Old session first", completed: false },
      { id: 2, title: "Old session second", completed: false }
    ]);
    fireEvent.click(await screen.findByRole("button", { name: "Move down: Old session first" }));
    expect(put).toHaveBeenCalledWith("/todos/reorder", [2, 1]);
    fireEvent(window, new Event("refresh-todos"));

    workspace.unmount();
    localStorage.setItem("jwtToken", "second-session");
    renderListWith([{ id: 3, title: "New session task", completed: false }]);
    await screen.findByRole("row", { name: /Todo: New session task,/ });
    const readsInBothSessions = get.mock.calls.length;
    await act(async () => failReorder(new Error("Old session failed")));

    expect(screen.getByRole("row", { name: /Todo: New session task,/ })).toBeInTheDocument();
    expect(screen.queryByText(/Could not save the new order/)).not.toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(readsInBothSessions);
  });

  test("an inline deletion can be undone with its task metadata intact", async () => {
    const { __mockDelete: remove, __mockPost: restore } = require("axios");
    const todo = { id: 3, title: "Review release", description: "Team checklist", completed: false,
      activityType: "regular", startDate: "2026-12-11T10:00:00", reminderAt: "2026-12-12T10:00:00",
      priority: "HIGH", tags: ["release", { id: 7, name: "team" }] };
    remove.mockResolvedValueOnce({});
    restore.mockResolvedValueOnce({ data: { ...todo, id: 4 } });
    renderListWith([todo]);

    const row = await screen.findByRole("row", { name: /Todo: Review release,/ });
    expect(within(row).getByText("release")).toBeInTheDocument();
    expect(within(row).getByText("team")).toBeInTheDocument();
    fireEvent.click(within(row).getByRole("button", { name: "Delete" }));

    const undo = await screen.findByRole("button", { name: "Undo - Todo deleted successfully" });
    expect(screen.queryByRole("row", { name: /Todo: Review release,/ })).not.toBeInTheDocument();
    expect(remove).toHaveBeenCalledWith("/todos/3");
    fireEvent.click(undo);

    expect(await screen.findByRole("row", { name: /Todo: Review release,/ })).toBeInTheDocument();
    expect(restore).toHaveBeenCalledWith("/todos", expect.objectContaining({
      title: "Review release", priority: "HIGH", reminderAt: todo.reminderAt,
      activityType: "regular", tags: ["release", "team"]
    }), expect.objectContaining({ headers: { "Idempotency-Key": expect.any(String) } }));
    expect(screen.queryByRole("button", { name: "Undo - Todo deleted successfully" })).not.toBeInTheDocument();
  });

  test("a failed inline deletion keeps the task visible and allows another attempt", async () => {
    const { __mockDelete: remove } = require("axios");
    remove.mockRejectedValueOnce(new Error("Connection interrupted"));
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      renderListWith([{ id: 5, title: "Keep this task", completed: false }]);
      const row = await screen.findByRole("row", { name: /Todo: Keep this task,/ });
      fireEvent.click(within(row).getByRole("button", { name: "Delete" }));

      expect(await screen.findByText(/Unable to delete todo/)).toBeInTheDocument();
      expect(within(row).getByRole("button", { name: "Delete" })).toBeEnabled();
      expect(screen.queryByRole("button", { name: /Undo - Todo deleted/ })).not.toBeInTheDocument();
      expect(remove).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
    }
  });

  test("title filtering disables reordering until filters are cleared", async () => {
    renderListWith([
      { id: 1, title: "Release checklist", completed: false },
      { id: 2, title: "Quarterly review", completed: false }
    ]);
    const first = await screen.findByRole("row", { name: /Todo: Release checklist,/ });
    const filter = screen.getByRole("textbox", { name: "Filter by Title" });
    fireEvent.change(filter, { target: { value: "RELEASE" } });

    expect(screen.getByText("1 todo match your filters")).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo: Quarterly review,/ })).not.toBeInTheDocument();
    expect(within(first).getByRole("button", { name: "Move down: Release checklist" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(filter).toHaveValue("");
    expect(screen.getByRole("row", { name: /Todo: Quarterly review,/ })).toBeInTheDocument();
    expect(within(first).getByRole("button", { name: "Move down: Release checklist" })).toBeEnabled();
  });

  test("filters by completed status: All, Completed, Not Completed branches", async () => {
    const todos = [
      { id: 1, title: "A", completed: true, startDate: "2023-08-12T10:00:00Z" },
      { id: 2, title: "B", completed: false, startDate: "2023-08-12T10:00:00Z" },
      { id: 3, title: "C", completed: false, startDate: "2023-08-12T10:00:00Z" },
    ];
    renderListWith(todos);

    // Wait for initial load
    await screen.findByText(/Todo List/i);
    await screen.findByRole("row", { name: /Todo:\s*A,\s*completed/i });
    await screen.findByRole("row", { name: /Todo:\s*B,\s*not completed/i });

    // Switch to Completed (true)
    const statusSelect = screen.getByLabelText(/Filter by Completion Status/i);
    fireEvent.change(statusSelect, { target: { value: "true" } });

    // Only completed visible
    expect(await screen.findByRole("row", { name: /Todo:\s*A,\s*completed/i })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo:\s*B,\s*not completed/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo:\s*C,\s*not completed/i })).not.toBeInTheDocument();

    // Switch to Not Completed (false)
    fireEvent.change(statusSelect, { target: { value: "false" } });
    expect(await screen.findByRole("row", { name: /Todo:\s*B,\s*not completed/i })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /Todo:\s*C,\s*not completed/i })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Todo:\s*A,\s*completed/i })).not.toBeInTheDocument();

    // Back to All ("")
    fireEvent.change(statusSelect, { target: { value: "" } });
    expect(await screen.findByRole("row", { name: /Todo:\s*A,\s*completed/i })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /Todo:\s*B,\s*not completed/i })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /Todo:\s*C,\s*not completed/i })).toBeInTheDocument();
  });

  test("drag-and-drop reorder success calls api.put('/todos/reorder', newOrder)", async () => {
    const todos = [
      { id: 1, title: "First Task", completed: false, startDate: "2023-08-12T10:00:00Z" },
      { id: 2, title: "Second Task", completed: false, startDate: "2023-08-12T10:00:00Z" },
    ];
    renderListWith(todos);

    await screen.findByText(/Todo List/i);

    const row1 = await screen.findByRole("row", { name: /Todo:\s*First Task,/i });
    const row2 = await screen.findByRole("row", { name: /Todo:\s*Second Task,/i });

    fireEvent.dragStart(row1);
    fireEvent.dragOver(row2);
    fireEvent.drop(row2);

    const axiosModule = require("axios");
    await waitFor(() => expect(axiosModule.__mockPut).toHaveBeenCalledTimes(1));
    expect(axiosModule.__mockPut).toHaveBeenCalledWith("/todos/reorder", [2, 1]);

    // DOM reflects optimistic reorder (Second Task should appear before First Task)
    const dataRows = screen
      .getAllByRole("row")
      .filter((r) => (r.getAttribute("aria-label") || "").startsWith("Todo:"));
    expect(dataRows[0]).toHaveAccessibleName(/Second Task/);
  });

  test("drag-and-drop same source/target is a no-op (no put)", async () => {
    const todos = [
      { id: 1, title: "Alpha", completed: false, startDate: "2023-08-12T10:00:00Z" },
      { id: 2, title: "Beta", completed: false, startDate: "2023-08-12T10:00:00Z" },
    ];
    renderListWith(todos);

    await screen.findByText(/Todo List/i);

    const row1 = await screen.findByRole("row", { name: /Todo:\s*Alpha,/i });

    fireEvent.dragStart(row1);
    fireEvent.dragOver(row1);
    fireEvent.drop(row1);

    const axiosModule = require("axios");
    expect(axiosModule.__mockPut).not.toHaveBeenCalled();
  });

  test("drag-and-drop reorder failure reverts UI order", async () => {
    const todos = [
      { id: 1, title: "One", completed: false, startDate: "2023-08-12T10:00:00Z" },
      { id: 2, title: "Two", completed: false, startDate: "2023-08-12T10:00:00Z" },
    ];
    renderListWith(todos);

    await screen.findByText(/Todo List/i);

    const axiosModule = require("axios");
    axiosModule.__mockPut.mockRejectedValueOnce(new Error("reorder failed"));

    const row1 = await screen.findByRole("row", { name: /Todo:\s*One,/i });
    const row2 = await screen.findByRole("row", { name: /Todo:\s*Two,/i });

    fireEvent.dragStart(row1);
    fireEvent.dragOver(row2);
    fireEvent.drop(row2);

    // After failure, UI should revert to original order (One then Two)
    await waitFor(() => {
      const rows = screen
        .getAllByRole("row")
        .filter((r) => (r.getAttribute("aria-label") || "").startsWith("Todo:"));
      expect(rows[0]).toHaveAccessibleName(/One/);
    });
    const rows = screen
      .getAllByRole("row")
      .filter((r) => (r.getAttribute("aria-label") || "").startsWith("Todo:"));
    expect(rows[1]).toHaveAccessibleName(/Two/);
  });
  test("dragging on page two preserves that page", async () => {
    const todos = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      title: `Task ${index + 1}`,
      completed: false,
      startDate: "2023-08-12T10:00:00"
    }));
    renderListWith(todos);
    await screen.findByRole("row", { name: /Todo:\s*Task 1,/i });
    fireEvent.click(screen.getByRole("button", { name: /Go to next page, page 2/i }));
    expect(await screen.findByText("Page 2 of 2")).toBeInTheDocument();

    const source = screen.getByRole("row", { name: /Todo:\s*Task 11,/i });
    const target = screen.getByRole("row", { name: /Todo:\s*Task 12,/i });
    fireEvent.dragStart(source);
    fireEvent.dragOver(target);
    fireEvent.drop(target);

    const axiosModule = require("axios");
    await waitFor(() => expect(axiosModule.__mockPut).toHaveBeenCalledTimes(1));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    const rows = screen.getAllByRole("row")
      .filter((row) => (row.getAttribute("aria-label") || "").startsWith("Todo:"));
    expect(rows[0]).toHaveAccessibleName(/Task 12/);
  });

});
