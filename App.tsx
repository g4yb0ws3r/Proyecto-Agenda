
import React, { useState, useEffect, useMemo } from 'react';
import { Task } from './types';
import TaskItem from './components/TaskItem';
import TaskForm from './components/TaskForm';
import CalendarView from './components/CalendarView';
import TaskDetailModal from './components/TaskDetailModal';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('smart-agenda-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('smart-agenda-theme') === 'dark';
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [detailTask, setDetailTask] = useState<Task | undefined>(undefined);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('list');

  useEffect(() => {
    localStorage.setItem('smart-agenda-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('smart-agenda-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('smart-agenda-theme', 'light');
    }
  }, [isDarkMode]);

  const addTask = (taskData: Omit<Task, 'id' | 'completed' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now(),
    };
    setTasks(prev => [newTask, ...prev]);
    setIsFormOpen(false);
  };

  const updateTask = (taskData: Omit<Task, 'id' | 'completed' | 'createdAt'>) => {
    if (!editingTask) return;
    setTasks(prev => prev.map(t => 
      t.id === editingTask.id ? { ...t, ...taskData } : t
    ));
    setEditingTask(undefined);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
    if (detailTask?.id === id) {
      setDetailTask(prev => prev ? { ...prev, completed: !prev.completed } : undefined);
    }
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (detailTask?.id === id) setDetailTask(undefined);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (filter === 'pending') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    }).sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priorityMap = { alta: 0, media: 1, baja: 2 };
      if (priorityMap[a.priority] !== priorityMap[b.priority]) {
        return priorityMap[a.priority] - priorityMap[b.priority];
      }
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  }, [tasks, filter]);

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-12 transition-colors duration-300">
      {/* Header */}
      <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            SmartAgenda <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Gestiona tu día con claridad.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            title={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          >
            {isDarkMode ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 0A9 9 0 115.636 5.636m12.728 12.728L12 12" /></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
          </button>

          {!isFormOpen && !editingTask && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-200 dark:shadow-none active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              Nueva Tarea
            </button>
          )}
        </div>
      </header>

      {/* View Switcher Tabs */}
      <div className="flex gap-4 mb-8 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('list')}
          className={`pb-4 px-2 font-bold transition-all relative ${activeTab === 'list' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
        >
          Lista
          {activeTab === 'list' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-t-full" />}
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`pb-4 px-2 font-bold transition-all relative ${activeTab === 'calendar' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
        >
          Calendario
          {activeTab === 'calendar' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-t-full" />}
        </button>
      </div>

      {/* Main Content */}
      <main className="space-y-6">
        {(isFormOpen || editingTask) && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300">
            <TaskForm
              onSubmit={editingTask ? updateTask : addTask}
              initialData={editingTask}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingTask(undefined);
              }}
            />
          </div>
        )}

        {detailTask && (
          <TaskDetailModal
            task={detailTask}
            onClose={() => setDetailTask(undefined)}
            onEdit={setEditingTask}
            onDelete={deleteTask}
            onToggle={toggleTask}
          />
        )}

        {activeTab === 'list' ? (
          <>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${filter === 'all' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Todas
              </button>
              <button
                onClick={() => setFilter('pending')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${filter === 'pending' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Pendientes
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${filter === 'completed' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Completadas
              </button>
            </div>

            <div className="grid gap-4">
              {filteredTasks.length > 0 ? (
                filteredTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                    onEdit={setEditingTask}
                    onClick={setDetailTask}
                  />
                ))
              ) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <div className="bg-white dark:bg-slate-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100 dark:border-slate-800">
                    <svg className="w-8 h-8 text-slate-300 dark:text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                  </div>
                  <h3 className="text-slate-800 dark:text-slate-200 font-semibold mb-1">No hay tareas</h3>
                  <p className="text-slate-500 dark:text-slate-500 text-sm">Empieza creando una nueva tarea arriba.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <CalendarView 
            tasks={tasks} 
            onTaskClick={setDetailTask} 
          />
        )}
      </main>

      {/* Footer / Stats */}
      <footer className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center text-slate-400 dark:text-slate-600 text-sm">
        <div>
          {tasks.filter(t => !t.completed).length} tareas pendientes
        </div>
        <div className="flex gap-4">
          <span>{tasks.length} total</span>
          <span className="text-indigo-400 dark:text-indigo-600 font-medium">Powered by Gemini AI</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
