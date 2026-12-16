import React, { useState, useEffect, useContext, useMemo, useRef } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import { priorityOptions } from "../priority";
import Button from "./ui/Button";
import Feedback from "./ui/Feedback";
import "../css/ui.css";
import { useUndoRedo } from "../context/UndoRedoContext";
import { createCommands } from "../hooks/useCommands";
import { useToast } from "../context/ToastContext";
import useReminderScheduler from "../hooks/useReminderScheduler";

const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_BASE_URL}/api`,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("jwtToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const filterPriorityOptions = [...priorityOptions].reverse();

const tagName = tag => typeof tag === "string" ? tag : tag.name;

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const { user } = useContext(AuthContext);
  const { undo, push, isBusy: historyBusy } = useUndoRedo();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reorderError, setReorderError] = useState("");
  const [reordering, setReordering] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const writePending = useRef(false);
  const readPending = useRef(false);
  const refreshQueued = useRef(false);
  const requestVersion = useRef(0);
  const mutationVersion = useRef(0);
  const [reload, setReload] = useState(0);
  const [dragId, setDragId] = useState(null);
  const [titleFilter, setTitleFilter] = useState("");
  const [completedFilter, setCompletedFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const hasFilters = Boolean(titleFilter || completedFilter || tagFilter || priorityFilter);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const captureSession = () => {
    const token = localStorage.getItem("jwtToken");
    return () => mounted.current && localStorage.getItem("jwtToken") === token;
  };

  const finishWrite = () => {
    writePending.current = false;
    if (refreshQueued.current) {
      refreshQueued.current = false;
      setReload(version => version + 1);
    }
  };

  const moveTodo = async (fromId, targetId) => {
    if (historyBusy || writePending.current || readPending.current || loading || loadError || hasFilters || fromId === targetId) return;
    const from = todos.findIndex(t => t.id === fromId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from < 0 || to < 0) return;
    writePending.current = true;
    const isCurrent = captureSession();
    const version = mutationVersion.current;
    setReordering(true);
    setReorderError("");
    const previous = todos;
    const next = [...todos];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setTodos(next);
    try { await api.put("/todos/reorder", next.map(t => t.id)); }
    catch {
      if (!isCurrent()) return;
      if (mutationVersion.current === version) {
        setTodos(previous);
        setReorderError("Could not save the new order. The previous order has been restored.");
      } else {
        refreshQueued.current = true;
        setReorderError("Could not save the new order. The task list will refresh.");
      }
    } finally {
      if (isCurrent()) { finishWrite(); setReordering(false); }
    }
  };

  // Undo and Redo can complete while a list refresh or reorder is pending.
  const commands = createCommands(update => {
    if (!mounted.current) return;
    mutationVersion.current++;
    setTodos(update);
  }, showToast, push);


  const handleDelete = async (todo) => {
    if (historyBusy || writePending.current || readPending.current) return;
    writePending.current = true;
    const isCurrent = captureSession();
    setDeletingId(todo.id);
    setDeleteError("");
    try {
      const command = commands.deleteTodoCommand(todo.id, todo);
      await command.do();
      if (!isCurrent()) return;
      if (!window.__PLAYWRIGHT_TEST_MODE) {
        showToast("Todo deleted successfully", "success", {
          action: "Undo",
          onAction: async () => {
            if (!await undo(command.id)) throw new Error("This deletion is no longer the next action to undo.");
            window.dispatchEvent(new CustomEvent("refresh-todos", { detail: { source: "history" } }));
          },
          duration: 8000,
        });
      }
    } catch {
      if (isCurrent()) setDeleteError("Unable to delete todo. Check the task list before retrying if the connection was interrupted.");
    } finally {
      if (isCurrent()) { finishWrite(); setDeletingId(null); }
    }
  };

  useReminderScheduler();

  useEffect(() => {
    let active = true;
    const fetchTodos = async () => {
      if (writePending.current) {
        refreshQueued.current = true;
        return;
      }
      const version = ++requestVersion.current;
      const mutation = mutationVersion.current;
      const token = localStorage.getItem("jwtToken");
      const isLatest = () => active && version === requestVersion.current && localStorage.getItem("jwtToken") === token;
      readPending.current = true;
      setLoading(true);
      setLoadError("");
      try {
        const response = await api.get("/todos");
        if (isLatest() && mutation === mutationVersion.current) setTodos(response.data);
      } catch {
        if (isLatest() && mutation === mutationVersion.current) setLoadError("Unable to load todos. Check your connection or sign in again, then retry.");
      } finally {
        if (isLatest()) { readPending.current = false; setLoading(false); }
      }
    };
    if (user?.status === "ACTIVE") fetchTodos();
    const refresh = () => { if (user?.status === "ACTIVE") fetchTodos(); };
    window.addEventListener("refresh-todos", refresh);
    return () => { active = false; window.removeEventListener("refresh-todos", refresh); };
  }, [user, reload]);

  const tagOptions = useMemo(() => {
    const names = new Set(todos.flatMap(todo => (todo.tags ?? []).map(tagName)));
    if (tagFilter) names.add(tagFilter);
    return [...names].sort((first, second) => first.localeCompare(second));
  }, [todos, tagFilter]);
  const titleQuery = titleFilter.toLowerCase();
  const filteredTodos = todos.filter(todo =>
    (!titleQuery || todo.title.toLowerCase().includes(titleQuery)) &&
    (!completedFilter || todo.completed === (completedFilter === "true")) &&
    (!tagFilter || todo.tags?.some(tag => tagName(tag) === tagFilter)) &&
    (!priorityFilter || todo.priority === priorityFilter)
  );
  const totalPages = Math.max(1, Math.ceil(filteredTodos.length / pageSize));
  const pagedTodos = filteredTodos.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  useEffect(() => { setCurrentPage(1); }, [titleFilter, completedFilter, tagFilter, priorityFilter]);
  useEffect(() => { setCurrentPage(page => Math.min(page, totalPages)); }, [totalPages]);

  if (user?.status === "PENDING") return <section className="ui-panel"><h2>Account Pending Approval</h2><Feedback>Your registration is successful but your account is pending approval by an admin.</Feedback></section>;

  return (
    <div className="ui-tasks">
      <div className="ui-page-heading">
        <div><h2 className="mb-4 todo-list-title" id="todo-list-heading">Todo List</h2><p className="ui-muted">A little clarity for everything on your list.</p></div>
        {user && <Link to="/create" className="ui-button ui-button--primary">Create New Todo</Link>}
      </div>
      <section className="ui-panel ui-filters" aria-label="Filter and Search Options">
        <div><label htmlFor="title-filter">Filter by Title</label><input id="title-filter" className="ui-input" placeholder="Filter by Title" value={titleFilter} onChange={e => setTitleFilter(e.target.value)} /></div>
        <div><label htmlFor="status-filter">Filter by Completion Status</label><select id="status-filter" className="ui-input" value={completedFilter} onChange={e => setCompletedFilter(e.target.value)}><option value="">All</option><option value="true">Completed</option><option value="false">Not Completed</option></select></div>
        <div>
          <label htmlFor="tag-filter">Filter by Tag</label>
          <select id="tag-filter" className="ui-input" value={tagFilter} onChange={e => setTagFilter(e.target.value)}>
            <option value="">All tags</option>
            {tagOptions.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="priority-filter">Filter by Priority</label>
          <select id="priority-filter" className="ui-input" value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="">All priorities</option>
            {filterPriorityOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <Button variant="secondary" onClick={() => {
          setTitleFilter("");
          setCompletedFilter("");
          setTagFilter("");
          setPriorityFilter("");
          setCurrentPage(1);
        }}>Clear filters</Button>
      </section>
      {loading && <Feedback>Loading todos…</Feedback>}
      {loadError && <Feedback tone="danger">{loadError} <Button variant="secondary" onClick={() => setReload(n => n + 1)}>Retry loading todos</Button></Feedback>}
      {deleteError && <Feedback tone="danger">{deleteError}</Feedback>}
      {reorderError && <Feedback tone="danger">{reorderError}</Feedback>}
      {reordering && <Feedback>Saving task order…</Feedback>}
      <p className="ui-muted ui-reorder-note">Drag tasks or use Move up / Move down to arrange them. Clear filters to reorder the full list.</p>
      {!loading && !loadError && <>
        <p role="status" className="ui-muted">{filteredTodos.length} {filteredTodos.length === 1 ? "todo" : "todos"}{hasFilters ? " match your filters" : " in your workspace"}</p>
        <section aria-label="Todo Items Table" className="ui-task-table-wrap">
          <table className="custom-table ui-task-table" role="table" aria-label={`Todo items table showing ${pagedTodos.length} of ${filteredTodos.length} filtered todos`}>
            <thead><tr>{["Title", "Completed", "Start Date", "End Date", "Priority", "Tags", "Actions"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{pagedTodos.map(todo => {
              const index = todos.findIndex(item => item.id === todo.id);
              const diff = todo.reminderAt ? new Date(todo.reminderAt) - new Date() : null;
              const reminder = diff === null ? "none" : diff < 0 ? "overdue" : diff <= 86400000 ? "due soon" : diff <= 604800000 ? "due this week" : "upcoming";
              const canMove = !historyBusy && !reordering && deletingId === null && !hasFilters;
              return <tr key={todo.id} role="row" aria-label={`Todo: ${todo.title}, ${todo.completed ? "completed" : "not completed"}, reminder ${reminder}`}
                draggable={canMove} onDragStart={() => setDragId(todo.id)} onDragEnd={() => setDragId(null)} onDragOver={e => e.preventDefault()}
                onDrop={() => { moveTodo(dragId, todo.id); setDragId(null); }}>
                <td data-label="Title" className={todo.completed ? "completed-task" : ""}>{todo.title.length > 40 ? <>{todo.title.slice(0, 40)}… <Link to={`/todo/${todo.id}`} aria-label={`View full details for ${todo.title}`}>Read more</Link></> : todo.title}</td>
                <td data-label="Completed"><span className={`ui-chip ${todo.completed ? "ui-chip--success" : ""}`}>{todo.completed ? "Yes" : "No"}</span></td>
                <td data-label="Start Date">{todo.startDate ? new Date(todo.startDate).toLocaleString() : "—"}</td>
                <td data-label="End Date">{todo.endDate ? new Date(todo.endDate).toLocaleString() : "—"}</td>
                <td data-label="Priority"><span className={`ui-chip ui-priority--${todo.priority || "NONE"}`}>{todo.priority || "No priority"}</span></td>
                <td data-label="Tags"><div className="ui-tags">{todo.tags?.length ? todo.tags.map((tag, i) => <span className="ui-chip" key={tag.id ?? i}>{tagName(tag)}</span>) : <span className="ui-muted">No tags</span>}</div></td>
                <td data-label="Actions"><div className="ui-row-actions">
                  <Link to={`/todo/${todo.id}`} className="ui-button ui-button--secondary">Details</Link>
                  {user && <>
                    {todo.completed ? <span className="ui-button ui-button--secondary" aria-disabled="true">Update</span> : <Link to={`/update/${todo.id}`} className="ui-button ui-button--secondary">Update</Link>}
                    <Button variant="danger" busy={deletingId === todo.id} disabled={historyBusy || todo.completed || reordering || deletingId !== null} onClick={() => handleDelete(todo)}>Delete</Button>
                    <Button variant="secondary" disabled={!canMove || index === 0} aria-label={`Move up: ${todo.title}`} onClick={() => moveTodo(todo.id, todos[index - 1]?.id)}>↑</Button>
                    <Button variant="secondary" disabled={!canMove || index === todos.length - 1} aria-label={`Move down: ${todo.title}`} onClick={() => moveTodo(todo.id, todos[index + 1]?.id)}>↓</Button>
                  </>}
                </div></td>
              </tr>;
            })}
            {pagedTodos.length === 0 && <tr><td colSpan={7} className="ui-empty">{todos.length ? "No todos match your filters. Clear filters to see all tasks." : "No todos found. Create your first todo to get started."}</td></tr>}
            </tbody>
          </table>
        </section>
        {filteredTodos.length > 0 && <nav className="ui-pagination" aria-label="Pagination Controls">
          <div className="ui-row-actions">
            <Button variant="secondary" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} aria-label={`Go to previous page, page ${currentPage - 1}`}>Previous</Button>
            <span role="status">Page {currentPage} of {totalPages}</span>
            <Button variant="secondary" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages} aria-label={`Go to next page, page ${currentPage + 1}`}>Next</Button>
          </div>
          <label className="ui-page-size" htmlFor="pageSizeSelect">Rows per page:<select id="pageSizeSelect" className="ui-input" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>{[5, 10, 25].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        </nav>}
      </>}
    </div>
  );
};

export default TodoList;
