# Small app, real engineering — Part 2: Features that make it feel real

*Previously: a React and Spring Boot Todo app with multiple users, an admin role, and an in-memory database option. This post covers the features that turned it from a demo into something that feels like a product.*

## The feature map

```mermaid
mindmap
  root((Todo app))
    Accounts
      Registration
      Admin approval
      Paginated user lists
    Tasks
      Tags with suggestions
      Priorities and dates
      Drag-and-drop order
      Undo and redo
    Reminders
      Service worker
      Web push
      In-app toasts
    Look and feel
      Dark mode
      Mobile layout
%% alt: Mind map of features: accounts (registration, admin approval, paginated user lists), tasks (tags, priorities and dates, drag-and-drop order, undo and redo), reminders (service worker, web push, in-app toasts), look and feel (dark mode, mobile layout).
```

## A better admin workflow

The first admin panel could manage users. The next version made the workflow deliberate:

- **Registration creates a pending account.** A new user cannot sign in until an admin approves them.
- **The admin panel lists pending and active users**, with pagination and sorting so it stays usable as the list grows.
- **Approving or changing an account is explicit**, not a side effect.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> PENDING: User registers
    PENDING --> ACTIVE: Admin approves
    ACTIVE --> ACTIVE: Signs in, uses the app
    note right of PENDING
        Cannot sign in yet
    end note
    note right of ACTIVE
        Status is checked on
        every protected request
    end note
%% alt: Account states: registering creates a pending account that cannot sign in; an admin approval makes it active, and status is checked on every protected request.
```

An approval step changes the security model in a useful way. Signing in is no longer just "does the password match?" but also "is this account active?". That check has to happen everywhere, not only on the login page. When the backend was later rewritten, this became a firm rule: every protected request reloads the account's current role and status, so an account that is suspended after signing in loses access straight away.

## Tags and a reusable input

Tasks gained tags. On the frontend this meant a dedicated tag input with suggestions from the user's existing tags, and a refactor of the create and edit forms so they shared styles and behaviour. On the backend it meant storing tags with each task and an endpoint for suggestions.

```mermaid
sequenceDiagram
    actor U as User
    participant T as Tag input
    participant A as API
    U->>T: Types "wo"
    T->>A: GET /api/tags/suggest?search=wo
    A-->>T: ["work", "workout"]
    U->>T: Picks "work", presses Enter
    T-->>U: Tag shown as a removable chip
%% alt: Tag suggestions: as the user types, the tag input asks the API for matching tags and shows the chosen tag as a removable chip.
```

The tag work also improved pagination of the task list, and added a round of new tests. That pattern, where a feature commit also refactors and adds tests, repeats through this phase. Not every feature arrived that cleanly. Some shipped with tests fixed or added just after.

## Dark mode and a real theme

Dark mode sounds cosmetic, but it forced a structural change. Colours that were scattered across component styles had to move into a theme with named variables, and the stylesheets were reorganised into one place. Once colours are named ("surface", "text", "accent") rather than written as literal values, a second theme is mostly a second set of values.

```mermaid
flowchart LR
    C[Components use names<br/>surface · text · accent · border] --> V{Active theme}
    V -- light --> L["surface: white<br/>text: near-black"]
    V -- dark --> D["surface: charcoal<br/>text: off-white"]
    style L fill:#ffffff,stroke:#999,color:#111
    style D fill:#2b2b2b,stroke:#999,color:#f5f5f5
%% alt: Theme: components refer to named colours, and the active light or dark theme supplies the values behind those names.
```

*Components refer to named colours. Switching theme swaps the values behind the names, not the components.*

It also exposed something tests don't catch: what looks fine in one theme can be unreadable in the other. Much later, during the redesign, keeping typography and layout identical across both modes became its own piece of work.

## A mobile-responsive layout

Next came a responsive layout: forms, lists and navigation reflowing for small screens, with shared layout utilities instead of one-off fixes per page. As with dark mode, the main benefit was structural. Responsive layouts reward consistent building blocks, and punish pages that each solve layout their own way.

Later, the end-to-end tests started running against phone and tablet viewport sizes too. Gestures like drag-and-drop turned out to behave differently there, which caused some of the hardest test failures in the project.

## Due-date reminders and push notifications

Reminders were the most involved feature of this phase, because they cross every layer:

- **The data model** gained a reminder time and a reminder status for each task.
- **The backend** stored browser push subscriptions, and a scheduled job found due reminders and sent them as web push notifications.
- **The browser** registered a service worker to receive notifications, even when the app wasn't open in the foreground.
- **The frontend** gained hooks to manage push permission and subscriptions, a reminder scheduler, and in-app toast notifications as a fallback.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser + service worker
    participant A as API
    participant S as Reminder scheduler
    participant P as Browser push service
    U->>B: Allow notifications
    B->>P: Create push subscription
    P-->>B: Endpoint + encryption keys
    B->>A: POST /api/push/subscribe
    A->>A: Store subscription for this user
    loop Every 30 seconds
        S->>S: Find tasks with a due reminder
        S->>P: Send encrypted push message
        P-->>B: Deliver to service worker
        B-->>U: Show notification
        S->>S: Mark reminder as sent
    end
%% alt: Reminder sequence: the browser creates a push subscription and registers it with the API; every 30 seconds the scheduler finds due reminders, sends a push message, the service worker shows a notification, and the reminder is marked sent.
```

Push notifications have a lot of moving parts that the app does not control: browser permission prompts, service worker lifecycles, subscription keys that expire, and push services that can fail or throttle. This feature set the agenda for a lot of later hardening: retries with backoff, cleaning up expired subscriptions safely, keeping the server's push identity stable across restarts, and being honest that "the push service accepted it" is not the same as "a person saw it".

## Undo and redo

Undo/redo was built with the command pattern:

- Each action, such as create, update, toggle or delete, is a **command object**, built by a small factory function, that knows how to perform the action and how to reverse it.
- A **history manager** keeps undo and redo stacks of commands.
- **Keyboard shortcuts** trigger undo (Ctrl/Cmd+Z) and redo (Ctrl/Cmd+Shift+Z or Ctrl+Y). They don't fire while you are typing in a text field, which keeps the browser's own text undo working.

```mermaid
classDiagram
    direction LR
    class Command {
        <<shape>>
        +execute()
        +undo()
        +meta
    }
    class DeleteTodoCommand {
        <<factory>>
    }
    class CreateTodoCommand {
        <<factory>>
    }
    class UpdateTodoCommand {
        <<factory>>
    }
    class ToggleTodoCommand {
        <<factory>>
    }
    class HistoryManager {
        -undoStack
        -redoStack
        +run(command)
        +undo()
        +redo()
    }
    class KeyboardShortcuts {
        Ctrl/Cmd+Z
        Ctrl/Cmd+Shift+Z or Ctrl+Y
    }
    Command <|.. DeleteTodoCommand
    Command <|.. CreateTodoCommand
    Command <|.. UpdateTodoCommand
    Command <|.. ToggleTodoCommand
    HistoryManager o-- Command : stores
    KeyboardShortcuts --> HistoryManager : calls
%% alt: Undo and redo design: keyboard shortcuts call a history manager that stores command objects; delete, create, update and toggle commands each provide execute and undo.
```

What happens on the stacks when a user deletes a task, undoes it, then redoes it:

```mermaid
flowchart LR
    subgraph S1[Delete]
        direction TB
        a1["Undo: [delete A]"]
        a2["Redo: [ ]"]
    end
    subgraph S2[Undo]
        direction TB
        b1["Undo: [ ]"]
        b2["Redo: [delete A]"]
    end
    subgraph S3[Redo]
        direction TB
        c1["Undo: [delete A]"]
        c2["Redo: [ ]"]
    end
    S1 -- "Ctrl+Z<br/>task restored" --> S2
    S2 -- "Ctrl+Shift+Z<br/>task deleted again" --> S3
%% alt: Undo and redo stacks: after a delete the command is on the undo stack; undo moves it to the redo stack and restores the task; redo moves it back and deletes the task again.
```

The hooks for commands, history and shortcuts each came with their own unit tests.

Undo is a good example of a feature that is easy to demo and hard to make reliable. What happens if the undo request fails? If the user signs out with commands still on the stack? If the page reloads? If an undo is retried after a lost response? Some of those questions were answered at the time. Others came up in later reviews. The design was eventually narrowed so that only delete is undoable, with the restore made safe to retry, because a smaller feature that always works beats a bigger one that sometimes doesn't. The repository has a design document that records those decisions.

A trade-off worth stating plainly: history lives in the browser, not on the server. It is a convenience for the current session, not an audit log. Reloading the page clears it.

## Drag-and-drop ordering

The last feature of this phase let users reorder tasks by dragging them. That needs:

- **A position for each task**, stored by the backend.
- **A reorder endpoint** that saves the new order.
- **A drag interaction** that works with filtering and pagination.

Pagination is where it gets tricky. If you can see only page two, what does "move this task up" mean for the tasks on page one? The answer settled on later was that the client sends the full order of the user's tasks and the server saves all positions in one transaction, so a partial failure can't leave the order half-changed.

```mermaid
sequenceDiagram
    actor U as User
    participant L as Task list (page 2)
    participant A as API
    participant D as Database
    U->>L: Drags "Pay rent" above "Call bank"
    L->>L: Update order on screen straight away
    L->>A: PUT /api/todos/reorder [all task IDs in new order]
    A->>D: Begin transaction
    A->>D: Save position of every task
    A->>D: Commit
    A-->>L: 200 OK
    Note over L,A: If the save fails, the list returns to the previous order
%% alt: Reorder sequence: the user drags a task, the list updates immediately and sends the full order to the API, which saves every position in one transaction; on failure the list returns to the previous order.
```

The same change added a large batch of tests: details, delete, settings, the top bar, reminder toasts, password reset, and drag-and-drop with filters, on both backend and frontend.

## How AI fitted into this phase

This was the phase where AI assistance was most clearly a speed multiplier. Each feature touched the data model, the API, the React components, the styles and the tests. Generating that first version across all the layers was fast.

The harder part was everything after the first version: edge cases, interactions between features (undo plus drag-and-drop plus pagination), and tests that check behaviour rather than repeat the implementation. AI helped there too, but only when asked precise questions. "Add undo" gives you undo. "What happens to the undo stack when the user signs out while a delete is in progress?" gives you a better product.

## How the data model grew

```mermaid
erDiagram
    USER ||--o{ TODO : owns
    USER ||--o{ PUSH_SUBSCRIPTION : registers
    TODO }o--o{ TAG : "tagged with"
    TODO {
        int id
        string title
        boolean completed
        string activityType
        datetime startDate
        datetime endDate
        string priority
        int sortIndex
        datetime reminderAt
        string reminderStatus
    }
    TAG {
        int id
        string name
    }
    PUSH_SUBSCRIPTION {
        long id
        string endpoint
        string p256dhKey
        string authKey
    }
%% alt: Data model after the feature phase: a user owns Todos and registers push subscriptions; Todos have activity type, dates, priority, position and reminder fields, and many-to-many tags.
```

*Compared with part 1, a Todo gained an activity type, an end date, a priority, a position, a reminder and tags. Users gained push subscriptions.*

## What I learned

> **In short:** design the features that cross every layer, and say plainly what they don't do.

- **Features that cross every layer need a design, not just code.** Reminders and undo/redo both benefited from writing down the intended behaviour and its limits.
- **Name your design values.** Theme variables made dark mode a configuration change instead of a rewrite.
- **Be explicit about limits.** "Undo lasts for the session" and "push accepted is not push seen" are features of the design, not bugs to hide.
- **A smaller feature that always works beats a bigger one that sometimes doesn't.**

## Next

With all these features came more tests, and with more tests came the need for CI to run them reliably. In part 3: the CI marathon, where adding end-to-end tests to the pipeline took dozens of attempts, and what finally made it stable.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. **Part 2: Features that make it feel real** (you are here)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
