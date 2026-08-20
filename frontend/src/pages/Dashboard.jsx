import React, { useState, useEffect } from 'react';
import API from '../services/api';
import StatsCard from '../components/StatsCard';
import TaskModal from '../components/TaskModal';
import { Plus, Search, CheckCircle2, Clock, AlertCircle, ListTodo, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, highPriority: 0, completionPercentage: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const response = await API.get('/tasks', {
        params: { search, status: statusFilter, priority: priorityFilter },
      });
      setTasks(response.data.tasks || []);
    } catch {
      // Graceful fallback for disconnected backend
      setTasks([]);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/analytics');
      setStats(response.data);
    } catch {
      // Graceful fallback
      setStats({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, highPriority: 0, completionPercentage: 0 });
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [search, statusFilter, priorityFilter]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingTask) {
        await API.put(`/tasks/${editingTask._id}`, formData);
      } else {
        await API.post('/tasks', formData);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      fetchTasks();
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await API.delete(`/tasks/${id}`);
        fetchTasks();
        fetchStats();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
      case 'Medium':
        return 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle={`${Math.round(stats.completionPercentage)}% Completed`}
          icon={ListTodo}
          colorClass="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
        />
        <StatsCard
          title="Completed"
          value={stats.completedTasks}
          subtitle="Finished items"
          icon={CheckCircle2}
          colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
        />
        <StatsCard
          title="Pending"
          value={stats.pendingTasks}
          subtitle="In progress & Todo"
          icon={Clock}
          colorClass="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
        />
        <StatsCard
          title="High Priority"
          value={stats.highPriority}
          subtitle="Requires attention"
          icon={AlertCircle}
          colorClass="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
        />
      </div>

      {/* Control Bar (Search, Filters, Create Button) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <button
          onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition shadow w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Task List / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${getPriorityBadge(task.priority)}`}>
                  {task.priority}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'No Date'}
                </span>
              </div>
              <h4 className="text-base font-semibold text-zinc-900 dark:text-white mb-1">
                {task.title}
              </h4>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">
                {task.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-semibold px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded">
                {task.status}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => { setEditingTask(task); setIsModalOpen(true); }}
                  className="p-1.5 text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(task._id)}
                  className="p-1.5 text-zinc-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <ListTodo className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-white">No tasks found</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Get started by adding your first task above.</p>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingTask}
      />
    </div>
  );
};

export default Dashboard;