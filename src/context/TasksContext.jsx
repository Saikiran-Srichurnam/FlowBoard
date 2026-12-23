
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { tasks as initialTasks } from "../data/tasks";
import { useActivity } from "./ActivityContext";

const TasksContext = createContext();

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("myTasks");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Error loading tasks from localStorage:", error);
      localStorage.removeItem("myTasks");
    }

    return initialTasks;
  });

  // Save whenever tasks change
  useEffect(() => {
    try {
      localStorage.setItem("myTasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("Error saving tasks to localStorage:", error);
    }
  }, [tasks]);

  const { addActivity } = useActivity();

  // Add task
  const addTasks = (newTask) => {
    const taskToAdd = {
      ...newTask,
      ...(newTask.status === "Done"
        ? { completedAt: new Date().toISOString() }
        : {}),
    };

    setTasks((prevTasks) => [...prevTasks, taskToAdd]);

    addActivity("You created", newTask.title);
  };

  const [showModal, setShowModal] = useState(false);

  // Close add task modal
  const handleCloseModal = useCallback(() => {
    setShowModal(false);
  }, []);

  // Edit task
  const [editTaskId, setEditTaskId] = useState(null);

  const handleEditTask = (taskId) => {
    setEditTaskId(taskId);
  };

  const handleCloseEditModal = useCallback(() => {
    setEditTaskId(null);
  }, []);

  // Update task

  const updateTask = (editedTaskId, updatedTaskData) => {
    const task = tasks.find(
      (task) => String(task.id) === String(editedTaskId)
    );

    if (!task) return;

    const statusChanged =
      Object.prototype.hasOwnProperty.call(updatedTaskData, "status") &&
      updatedTaskData.status !== task.status;

    const priorityChanged =
      Object.prototype.hasOwnProperty.call(updatedTaskData, "priority") &&
      updatedTaskData.priority !== task.priority;

    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (String(task.id) !== String(editedTaskId)) {
          return task;
        }

        const updatedTask = {
          ...task,
          ...updatedTaskData,
        };

        // Record when a task becomes Done
        if (statusChanged && updatedTaskData.status === "Done") {
          updatedTask.completedAt = new Date().toISOString();
        }

        // Clear completion date when a task is reopened
        if (statusChanged && updatedTaskData.status !== "Done") {
          updatedTask.completedAt = null;
        }

        return updatedTask;
      })
    );

    // Record meaningful activity
    if (statusChanged) {
      addActivity(
        `Changed status from ${task.status} to ${updatedTaskData.status} for`,
        task.title
      );
    } else if (priorityChanged) {
      addActivity(
        `Changed priority from ${task.priority} to ${updatedTaskData.priority} for`,
        task.title
      );
    } else {
      addActivity("You updated", task.title);
    }
  };


  // Delete task
  const deleteTask = (taskId) => {
    setTasks((allTasks) =>
      allTasks.filter(
        (task) => String(task.id) !== String(taskId)
      )
    );
  };

  return (
    <TasksContext.Provider
      value={{
        tasks,
        setTasks,

        // Add task
        showModal,
        setShowModal,
        handleCloseModal,
        addTasks,

        // Delete task
        deleteTask,

        // Edit task
        editTaskId,
        setEditTaskId,
        handleEditTask,
        handleCloseEditModal,

        // Update task
        updateTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export const useTasks = () => useContext(TasksContext);
