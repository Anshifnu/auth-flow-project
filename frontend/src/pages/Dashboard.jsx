import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, LogOut, CheckCircle, Clock, AlertCircle, 
  Trash2, Edit3, Shield, User as UserIcon, Loader2 
} from 'lucide-react';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'pending' });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tasks/');
      setTasks(response.data);
    } catch (err) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentTask) {
        await api.put(`/tasks/${currentTask.id}/`, formData);
        toast.success('Task updated');
      } else {
        await api.post('/tasks/', formData);
        toast.success('Task created');
      }
      setShowModal(false);
      setCurrentTask(null);
      setFormData({ title: '', description: '', status: 'pending' });
      fetchTasks();
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}/`);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const openEdit = (task) => {
    setCurrentTask(task);
    setFormData({ title: task.title, description: task.description, status: task.status });
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="glass px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="bg-primary w-10 h-10 rounded-xl flex items-center justify-center">
            <CheckCircle className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">PrimeTrade</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 bg-surface px-4 py-2 rounded-2xl border border-white/5">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              {user.role === 'admin' ? <Shield className="text-primary w-4 h-4" /> : <UserIcon className="text-primary w-4 h-4" />}
            </div>
            <div>
              <p className="text-sm font-semibold">{user.username}</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">{user.role}</p>
            </div>
          </div>
          <button onClick={logout} className="p-3 bg-danger/10 text-danger hover:bg-danger hover:text-white rounded-2xl group transition-all">
            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold">Your Tasks</h2>
            <p className="text-text-muted mt-2">Manage your productivity efficiently</p>
          </div>
          <button 
            onClick={() => { setCurrentTask(null); setFormData({ title: '', description: '', status: 'pending' }); setShowModal(true); }}
            className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl flex items-center gap-2 shadow-xl shadow-primary/20 scale-100 hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5" /> New Task
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                key={task.id}
                className="glass p-6 rounded-[2rem] border border-white/5 hover:border-primary/50 transition-colors group relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`
                    px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5
                    ${task.status === 'completed' ? 'bg-success/10 text-success' : 
                      task.status === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-secondary/10 text-secondary'}
                  `}>
                    {task.status === 'completed' ? <CheckCircle className="w-3 h-3" /> : 
                     task.status === 'in_progress' ? <Clock className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                    {task.status.replace('_', ' ')}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(task)} className="p-2 hover:bg-white/10 rounded-xl text-text-muted hover:text-white transition-colors">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="p-2 hover:bg-danger/10 rounded-xl text-text-muted hover:text-danger transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{task.title}</h3>
                <p className="text-text-muted text-sm line-clamp-3 mb-4">{task.description}</p>
                
                <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                  <div className="w-6 h-6 rounded-full bg-surface-light flex items-center justify-center text-[10px] font-bold">
                    {task.owner[0].toUpperCase()}
                  </div>
                  <span className="text-xs text-text-muted">Owned by {task.owner}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass p-8 rounded-[2.5rem] w-full max-w-lg relative z-10 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">{currentTask ? 'Edit Task' : 'Create Task'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">Description</label>
                  <textarea
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="appearance-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="flex gap-4 mt-8">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 bg-surface hover:bg-surface-light rounded-2xl font-bold">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-2xl font-bold shadow-lg shadow-primary/20">
                    {currentTask ? 'Update Task' : 'Create Task'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
