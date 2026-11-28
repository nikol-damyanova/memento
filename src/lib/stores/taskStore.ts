import { writable } from "svelte/store";
import type { Task } from "$lib/types/task";

export const tasks = writable<Task[]>([]);

export const lists = writable<string[]>([
  "Groceries",
  "University",
  "Personal"
]);

let initialized = false;

export function initializeTaskStore() {
  if (initialized || typeof localStorage === "undefined") return;

  initialized = true;

  try {
    const savedTasks = localStorage.getItem("memento-tasks");
    const savedLists = localStorage.getItem("memento-lists");

    if (savedTasks) tasks.set(JSON.parse(savedTasks));
    if (savedLists) lists.set(JSON.parse(savedLists));
  } catch (error) {
    console.error("Could not load saved data:", error);
  }

  tasks.subscribe(value => {
    localStorage.setItem("memento-tasks", JSON.stringify(value));
  });

  lists.subscribe(value => {
    localStorage.setItem("memento-lists", JSON.stringify(value));
  });
}

export function addTask(task: Task) {
  tasks.update(current => [...current, task]);
}

export function toggleTask(id: string) {
  tasks.update(current =>
    current.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    )
  );
}

export function deleteTask(id: string) {
  tasks.update(current =>
    current.filter(task => task.id !== id)
  );
}

export function addList(name: string) {
  const cleanName = name.trim();

  if (!cleanName) return false;

  let added = false;

  lists.update(current => {
    if (current.includes(cleanName)) return current;

    added = true;
    return [...current, cleanName];
  });

  return added;
}