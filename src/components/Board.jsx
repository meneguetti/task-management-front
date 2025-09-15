import React, { useEffect, useState, useRef } from "react";
import Column from "./Column";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import FilterModal from "./FilterModal";
import Notification from "./Notification";
import { fetchTasks } from "../api";
import echo from "../echo";
import { Search } from "lucide-react";

const COLUMNS = ["backlog", "todo", "in_progress", "done"];
const PRIORITIES = { low: "Low", medium: "Medium", high: "High" };
const API_BASE = import.meta.env.VITE_API_BASE;

export default function Board() {
    const [tasks, setTasks] = useState([]);
    const [nextPageUrl, setNextPageUrl] = useState(`${API_BASE}/api/v1/tasks`);
    const [nextPages, setNextPages] = useState([]);
    const [showCreate, setShowCreate] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [showFilter, setShowFilter] = useState(false);
    const [notification, setNotification] = useState(null);
    const loadingRef = useRef(false);

    useEffect(() => {
        loadTasks(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        function onScroll() {
            if (
                window.innerHeight + window.scrollY >=
                document.body.offsetHeight - 100
            ) {
                loadTasks();
            }
        }
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nextPageUrl, nextPages]);

    useEffect(() => {
        const channel = echo.channel("task").listen("TaskUpdated", (e) => {
          console.log(e.task);
          setTasks(prev =>
            prev.map(t => t.id === e.task.id ? { ...t, ...e.task } : t)
          );
          notify("Task Updated!", "darkorange");
        });
    
        // Cleanup when component unmounts
        return () => {
          channel.stopListening("TaskUpdated");
          echo.leaveChannel("task");
        };
    }, []);

    async function loadTasks(reset = false) {
        if (loadingRef.current) return;
        loadingRef.current = true;

        if (reset) {
            setTasks([]);
            setNextPageUrl(`${API_BASE}/api/v1/tasks`);
            setNextPages([]);
        }

        if (!nextPageUrl) {
            loadingRef.current = false;
            return;
        }

        if (nextPages.includes(nextPageUrl)) {
            loadingRef.current = false;
            return;
        }

        try {
            const data = await fetchTasks(nextPageUrl);
            setNextPageUrl(data.links?.next || null);
            setNextPages((prev) => [...prev, nextPageUrl]);

            setTasks((prev) => {
                // unique by id
                const existing = new Map(prev.map((t) => [t.id, t]));
                data.data.forEach((t) => {
                    if (!existing.has(t.id)) existing.set(t.id, t);
                });
                return Array.from(existing.values());
            });

            if (!data.links?.next) {
                notify("No more tasks to load", "#333");
                setTimeout(() => {}, 100);
            }
        } catch (e) {
            console.error("Failed loading tasks", e);
            notify("Failed to load tasks", "red");
        } finally {
            loadingRef.current = false;
        }
    }

    function notify(text, background = "green") {
        setNotification({ text, background });
        setTimeout(() => setNotification(null), 4000);
    }

    function openCreateWithStatus(status) {
        setShowCreate(true);
        setTimeout(() => {
            // pass default status via event or prop
            const ev = new CustomEvent("prefill-create-status", {
                detail: { status },
            });
            window.dispatchEvent(ev);
        }, 10);
    }

    function openEdit(task) {
        setEditingTask(task);
        setShowEdit(true);
    }

    async function onCreateSuccess(task) {
        setTasks((prev) => [...prev, task]);
        setShowCreate(false);
        notify("Task Created!", "green");
    }

    async function onUpdateSuccess(task) {
        // replace task in list
        setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
        notify("Task Updated!", "darkorange");
    }

    async function onDeleteSuccess(id) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        setShowEdit(false);
        notify("Task Deleted!", "red");
    }

    async function updateTaskStatus(id, status) {
        // optimistic UI: update locally then trigger backend
        setTasks((prev) =>
            prev.map((t) => (t.id == id ? { ...t, status } : t))
        );

        try {
            const res = await fetch(`${API_BASE}/api/v1/tasks/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw res;
            notify("Task Updated!", "darkorange");
        } catch (e) {
            console.error(e);
            notify("Error updating status", "red");
            // reload from server
            loadTasks(true);
        }
    }

    return (
        <>
            {notification && <Notification {...notification} />}
            <header className="app-header">
                <h1>Task Management Board</h1>
                <button
                    className="filter-button"
                    onClick={() => setShowFilter(true)}
                    title="Filter tasks"
                >
                    <Search size={16} strokeWidth={2} /> Filter
                </button>
            </header>
            <main>
                <div className="board-wrapper">
                    <div id="board" className="board">
                        {COLUMNS.map((col) => (
                            <Column
                                key={col}
                                status={col}
                                tasks={tasks.filter((t) => t.status === col)}
                                count={tasks.filter((t) => t.status === col).length}
                                openCreate={() => openCreateWithStatus(col)}
                                onTaskClick={openEdit}
                                updateTaskStatus={updateTaskStatus}
                                priorities={PRIORITIES}
                            />
                        ))}
                    </div>

                    {showCreate && (
                        <CreateTaskModal
                            onClose={() => setShowCreate(false)}
                            onCreate={onCreateSuccess}
                            notify={notify}
                        />
                    )}

                    {showEdit && editingTask && (
                        <EditTaskModal
                            task={editingTask}
                            onClose={() => setShowEdit(false)}
                            onUpdate={onUpdateSuccess}
                            onDelete={onDeleteSuccess}
                            notify={notify}
                        />
                    )}

                    {showFilter && (
                        <FilterModal
                            onClose={() => setShowFilter(false)}
                            onApply={(newTasks) => {setTasks(newTasks); setShowFilter(false);}}
                        />
                    )}
                </div>
            </main>
        </>
    );
}
