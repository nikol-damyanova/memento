<script lang="ts">
  import Sidebar from "$lib/components/Sidebar.svelte";
  import { onMount } from "svelte";
  import type { Task } from "$lib/types/task";

  import {
    tasks as taskStore,
    lists as listStore,
    initializeTaskStore,
    addTask as createTask,
    toggleTask,
    deleteTask,
    addList as createList
  } from "$lib/stores/taskStore";

  let activeList = $state("All tasks");
  let activeView = $state<"tasks" | "calendar">("tasks");

  let newTask = $state("");
  let newTaskDate = $state("");

  let monthDate = $state(new Date());
  let selectedDate = $state(toDateKey(new Date()));

  const today = toDateKey(new Date());

  function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  onMount(() => {
    initializeTaskStore();
  });

  let visibleTasks = $derived(
    $taskStore.filter(task =>
      activeList === "All tasks" || task.list === activeList
    )
  );

  let completedCount = $derived(
    visibleTasks.filter(task => task.completed).length
  );

  let pendingCount = $derived(
    visibleTasks.filter(task => !task.completed).length
  );

  let monthLabel = $derived(
    monthDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    })
  );

  let calendarCells = $derived.by(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ];
  });

  function addTask(event: SubmitEvent) {
    event.preventDefault();

    const title = newTask.trim();
    if (!title) return;

    const task: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      list: activeList === "All tasks" ? "Personal" : activeList,
      dueDate: newTaskDate
    };

    createTask(task);

    newTask = "";
    newTaskDate = "";
  }

  function addList() {
    const name = prompt("What would you like to call your new list?");

    if (!name?.trim()) return;

    if (!createList(name)) {
      alert("That list already exists!");
      return;
    }

    activeList = name.trim();
    activeView = "tasks";
  }

  function changeMonth(direction: number) {
    monthDate = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth() + direction,
      1
    );
  }

  function dateKey(day: number): string {
    return toDateKey(
      new Date(monthDate.getFullYear(), monthDate.getMonth(), day)
    );
  }

  function tasksForDate(day: number) {
    return $taskStore.filter(task => task.dueDate === dateKey(day));
  }

  function selectDate(day: number) {
    selectedDate = dateKey(day);
  }

  let selectedDateTasks = $derived(
    $taskStore.filter(task => task.dueDate === selectedDate)
  );
</script>


<svelte:head>
  <title>Memento — Your little corner of productivity</title>
  <meta
    name="description"
    content="A customizable home for your tasks, reminders and ideas."
  />
</svelte:head>

<div class="desktop">

  <!-- APPLICATION HEADER -->
  <header class="titlebar">
    <div class="brand">
      <span class="brand-icon">✿</span>
      <span>MEMENTO</span>
      <span class="version">0.1</span>
    </div>

    <div class="window-controls">
      <button aria-label="Minimize">_</button>
      <button aria-label="Maximize">□</button>
      <button aria-label="Close">×</button>
    </div>
  </header>

  <!-- MAIN NAVIGATION -->
  <nav class="navigation">
    <div class="nav-left">
      <button
        class:active={activeView === "tasks"}
        onclick={() => activeView = "tasks"}
      >
        ☷ &nbsp; Tasks
      </button>

      <button
        class:active={activeView === "calendar"}
        onclick={() => activeView = "calendar"}
      >
        ▦ &nbsp; Calendar
      </button>
    </div>

    <button class="add-list-button" onclick={addList} title="Create a new list">
      ＋
    </button>
  </nav>

  <div class="workspace">

    <!-- SIDEBAR -->
    <Sidebar
  activeList={activeList}
  onSelectList={(list) => {
    activeList = list;
    activeView = "tasks";
  }}
  onAddList={addList}
/>

    <!-- MAIN CONTENT -->
    <main class="content">

      {#if activeView === "tasks"}

        <div class="page-heading">
          <div>
            <div class="eyebrow">YOUR LITTLE CORNER</div>
            <h1>{activeList}</h1>
            <p class="subtitle">
              {pendingCount} things left to do. You've got this!
            </p>
          </div>

          <div class="date-badge">
            <span>{new Date().toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()}</span>
            <strong>{new Date().getDate()}</strong>
          </div>
        </div>

        <div class="progress-panel">
          <div class="progress-info">
            <span>YOUR PROGRESS</span>
            <strong>{completedCount} / {visibleTasks.length}</strong>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              style="width: {visibleTasks.length ? completedCount / visibleTasks.length * 100 : 0}%"
            ></div>
          </div>
        </div>

        <div class="task-section">
          <div class="section-title">
            <span>○ &nbsp; TO DO</span>
            <span>{pendingCount} ITEMS</span>
          </div>

          {#each visibleTasks.filter(t => !t.completed) as task (task.id)}
            <div class="task-row">
              <button
                class="checkbox"
                aria-label="Complete task"
                onclick={() => toggleTask(task.id)}
              ></button>

              <span class="task-title">{task.title}</span>

              {#if task.dueDate}
                <span class="task-date">{task.dueDate}</span>
              {/if}

              <button
                class="delete-button"
                aria-label="Delete task"
                onclick={() => deleteTask(task.id)}
              >×</button>
            </div>
          {:else}
            <div class="empty-state">
              <span>☁</span>
              <p>Nothing on your plate. Enjoy the moment!</p>
            </div>
          {/each}
        </div>

        <div class="task-section completed-section">
          <div class="section-title">
            <span>✓ &nbsp; COMPLETED</span>
            <span>{completedCount} ITEMS</span>
          </div>

          {#each visibleTasks.filter(t => t.completed) as task (task.id)}
            <div class="task-row completed">
              <button
                class="checkbox checked"
                aria-label="Uncomplete task"
                onclick={() => toggleTask(task.id)}
              >✓</button>

              <span class="task-title">{task.title}</span>

              <button
                class="delete-button"
                aria-label="Delete task"
                onclick={() => deleteTask(task.id)}
              >×</button>
            </div>
          {:else}
            <p class="nothing-completed">Your completed tasks will appear here.</p>
          {/each}
        </div>

        <form class="add-task-form" onsubmit={addTask}>
          <span class="plus-icon">＋</span>

          <input
            type="text"
            placeholder="Add a little something..."
            bind:value={newTask}
            aria-label="New task"
          />

          <input
            class="date-input"
            type="date"
            bind:value={newTaskDate}
            aria-label="Task due date"
            title="Optional due date"
          />

          <button type="submit">ADD</button>
        </form>

      {:else}

        <div class="page-heading calendar-heading">
          <div>
            <div class="eyebrow">YOUR PLANS & REMINDERS</div>
            <h1>Calendar</h1>
            <p class="subtitle">A little look at what's ahead.</p>
          </div>
        </div>

        <div class="calendar-panel">
          <div class="calendar-toolbar">
            <button onclick={() => changeMonth(-1)}>‹</button>
            <h2>{monthLabel}</h2>
            <button onclick={() => changeMonth(1)}>›</button>
          </div>

          <div class="calendar-grid">
            {#each ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as day}
              <div class="weekday">{day}</div>
            {/each}

            {#each calendarCells as day, index}
              {#if day === null}
                <div class="calendar-cell blank"></div>
              {:else}
                <button
                  class="calendar-cell"
                  class:today={dateKey(day) === today}
                  class:chosen={dateKey(day) === selectedDate}
                  onclick={() => selectDate(day)}
                >
                  <span>{day}</span>

                  {#if tasksForDate(day).length > 0}
                    <span class="calendar-dot"></span>
                  {/if}
                </button>
              {/if}
            {/each}
          </div>
        </div>

        <div class="selected-day">
          <h2>
            {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric"
            })}
          </h2>

          {#each selectedDateTasks as task (task.id)}
            <div class="task-row">
              <button
                class="checkbox"
                class:checked={task.completed}
                onclick={() => toggleTask(task.id)}
                aria-label="Toggle task"
              >{task.completed ? "✓" : ""}</button>
              <span class="task-title">{task.title}</span>
            </div>
          {:else}
            <p class="nothing-completed">No reminders scheduled for this day.</p>
          {/each}
        </div>

      {/if}

    </main>
  </div>

  <!-- STATUS BAR -->
  <footer class="statusbar">
    <span>✿ MEMENTO 0.1 — YOUR SPACE, YOUR RULES</span>
    <span>{$taskStore.length} TASKS STORED LOCALLY</span>
  </footer>

</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    padding: 20px;
    background: #c4cbd5;
    font-family: "Trebuchet MS", Arial, sans-serif;
    color: #333c4b;
    font-size: 13px;
  }

  :global(button),
  :global(input) {
    font: inherit;
  }

  button {
    cursor: pointer;
  }

  .desktop {
    max-width: 1000px;
    min-height: 680px;
    margin: 0 auto;
    background: #f5f6f9;
    border: 1px solid #7185a4;
    border-radius: 7px;
    overflow: hidden;
    box-shadow: 0 12px 40px #27334a44;
  }

  .titlebar {
    height: 43px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: white;
    background: linear-gradient(180deg, #5ca9f5, #2875ca 48%, #1759a7);
    border-bottom: 1px solid #174b8d;
    text-shadow: 0 1px 2px #164c8a;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    font-weight: bold;
    letter-spacing: 1.5px;
  }

  .brand-icon {
    font-size: 20px;
    color: #fff3ae;
  }

  .version {
    font-size: 9px;
    opacity: .7;
    letter-spacing: 0;
  }

  .window-controls {
    display: flex;
    gap: 4px;
  }

  .window-controls button {
    width: 23px;
    height: 22px;
    border: 1px solid #ffffff99;
    border-radius: 4px;
    color: white;
    background: linear-gradient(#75b9f4, #276bb5);
    font-weight: bold;
    line-height: 16px;
  }

  .window-controls button:last-child {
    background: linear-gradient(#f68b78, #cf392b);
  }

  .navigation {
    height: 49px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 18px;
    background: linear-gradient(#fff, #e9edf4);
    border-bottom: 1px solid #c8d0dd;
  }

  .nav-left {
    display: flex;
    gap: 7px;
  }

  .navigation button {
    padding: 8px 15px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: #53647b;
  }

  .navigation button.active {
    background: linear-gradient(#fff, #e3edfa);
    border-color: #9eb8d9;
    color: #205da3;
    font-weight: bold;
    box-shadow: inset 0 1px white;
  }

  .navigation .add-list-button {
    width: 30px;
    height: 30px;
    padding: 0;
    border: 1px solid #a2b8d3;
    background: linear-gradient(#fff, #dce8f6);
    font-size: 20px;
    color: #2867a9;
  }

  .workspace {
    display: grid;
    grid-template-columns: 220px 1fr;
    min-height: 560px;
  }

 

  .content {
    padding: 34px 42px;
    background: #fbfcfe;
    min-width: 0;
  }

  .page-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 29px;
  }

  .eyebrow {
    margin-bottom: 8px;
    color: #8292a8;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 1.6px;
  }

  h1 {
    margin: 0;
    color: #34445a;
    font-size: 29px;
    font-weight: 500;
  }

  .subtitle {
    margin-top: 7px;
    color: #8a97a8;
    font-size: 12px;
  }

  .date-badge {
    width: 59px;
    padding: 8px;
    text-align: center;
    border: 1px solid #b9cde3;
    border-radius: 5px;
    background: linear-gradient(#fff, #e8f1fb);
    color: #3971aa;
  }

  .date-badge span {
    display: block;
    font-size: 9px;
    font-weight: bold;
  }

  .date-badge strong {
    display: block;
    font-size: 24px;
  }

  .progress-panel {
    padding: 15px;
    margin-bottom: 30px;
    background: #f0f4f9;
    border: 1px solid #e1e7ef;
    border-radius: 6px;
  }

  .progress-info {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    color: #8594a8;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: .8px;
  }

  .progress-info strong {
    color: #4778ac;
  }

  .progress-track {
    height: 7px;
    overflow: hidden;
    background: #dce4ef;
    border-radius: 10px;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #70b7e9, #347dc4);
    border-radius: 10px;
    transition: width .2s;
  }

  .task-section {
    margin-bottom: 29px;
  }

  .section-title {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
    padding-bottom: 9px;
    border-bottom: 1px solid #e5eaf1;
    color: #73869e;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 1px;
  }

  .section-title span:last-child {
    color: #a6b0bd;
  }

  .task-row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 43px;
    padding: 5px 9px;
    border-bottom: 1px solid #eff2f6;
  }

  .task-row:hover {
    background: #f3f7fc;
  }

  .checkbox {
    flex-shrink: 0;
    width: 17px;
    height: 17px;
    border: 1px solid #a9bacd;
    border-radius: 4px;
    background: white;
    color: white;
  }

  .checkbox.checked {
    background: linear-gradient(#76b8ec, #377bbd);
    border-color: #3775b3;
  }

  .task-title {
    flex: 1;
    color: #46566b;
  }

  .task-date {
    color: #94a1b1;
    font-size: 10px;
  }

  .delete-button {
    border: 0;
    background: transparent;
    color: #b0bac6;
    font-size: 17px;
    opacity: 0;
  }

  .task-row:hover .delete-button {
    opacity: 1;
  }

  .delete-button:hover {
    color: #d45e5e;
  }

  .completed .task-title {
    color: #a7b0bc;
    text-decoration: line-through;
  }

  .empty-state {
    padding: 20px;
    text-align: center;
    color: #a2adbb;
  }

  .empty-state span {
    font-size: 27px;
    color: #9ebcdb;
  }

  .nothing-completed {
    color: #a2adbb;
    font-size: 12px;
  }

  .add-task-form {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 7px;
    margin-top: 20px;
    border: 1px solid #cbd9e9;
    border-radius: 6px;
    background: #fff;
    box-shadow: inset 0 1px 3px #dce4ee;
  }

  .plus-icon {
    padding-left: 7px;
    color: #4386c5;
    font-size: 20px;
  }

  .add-task-form input {
    min-width: 0;
    flex: 1;
    padding: 7px 3px;
    border: 0;
    outline: none;
    color: #46566b;
    background: transparent;
  }

  .add-task-form .date-input {
    flex: 0 1 125px;
    width: 125px;
    color: #8493a5;
    font-size: 10px;
  }

  .add-task-form button {
    padding: 8px 14px;
    border: 1px solid #3374b6;
    border-radius: 4px;
    background: linear-gradient(#77b8ed, #3378bd);
    color: white;
    font-size: 10px;
    font-weight: bold;
  }

  .calendar-panel {
    padding: 20px;
    border: 1px solid #d5dfeb;
    border-radius: 7px;
    background: white;
    box-shadow: 0 2px 6px #23344b0a;
  }

  .calendar-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 23px;
  }

  .calendar-toolbar h2 {
    color: #435a75;
    font-size: 19px;
    font-weight: 500;
  }

  .calendar-toolbar button {
    width: 29px;
    height: 29px;
    border: 1px solid #b9cce0;
    border-radius: 4px;
    background: linear-gradient(#fff, #e9f1fa);
    color: #3976b5;
    font-size: 19px;
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 5px;
  }

  .weekday {
    padding: 8px 0;
    color: #8797aa;
    text-align: center;
    font-size: 10px;
    font-weight: bold;
  }

  .calendar-cell {
    position: relative;
    min-height: 55px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: #f5f7fa;
    color: #596a7e;
  }

  .calendar-cell:not(.blank):hover {
    border-color: #b7cde4;
    background: #eaf2fc;
  }

  .calendar-cell.today {
    border-color: #6ca5d9;
    background: #e5f1fc;
    color: #2369a9;
    font-weight: bold;
  }

  .calendar-cell.chosen {
    background: #d9eaff;
    border-color: #4787c5;
    color: #185c9e;
    font-weight: bold;
  }

  .calendar-dot {
    position: absolute;
    bottom: 7px;
    left: 50%;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #d58b9b;
    transform: translateX(-50%);
  }

  .selected-day {
    margin-top: 25px;
  }

  .selected-day h2 {
    color: #536b87;
    font-size: 16px;
    font-weight: 500;
  }

  .calendar-heading {
    margin-bottom: 25px;
  }

  .statusbar {
    display: flex;
    justify-content: space-between;
    padding: 10px 15px;
    border-top: 1px solid #d2dbe6;
    background: linear-gradient(#f1f4f8, #e3e9f1);
    color: #8b9aae;
    font-size: 9px;
    letter-spacing: .6px;
  }

  @media (max-width: 650px) {
    :global(body) {
      padding: 0;
    }

    .workspace {
      grid-template-columns: 135px 1fr;
    }

    .content {
      padding: 25px 15px;
    }

   

    .add-task-form .date-input {
      display: none;
    }

    .statusbar {
      font-size: 8px;
    }
  }
</style>