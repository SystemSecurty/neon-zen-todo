import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, Sparkles } from 'lucide-react';

// App.jsx'ten kopyalanan TodoItem bileşeni
function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -50, scale: 0.9 }}
      whileHover={{ scale: 1.01 }}
      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${
        todo.completed
          ? 'bg-gray-800/30 border-gray-800/50'
          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
      }`}
    >
      <button
        onClick={onToggle}
        className={`relative flex-shrink-0 w-6 h-6 rounded-full border-2 transition-colors duration-300 flex items-center justify-center ${
          todo.completed
            ? 'bg-green-500 border-green-500'
            : 'border-gray-500 hover:border-purple-400'
        }`}
      >
        <motion.div
          initial={false}
          animate={{ scale: todo.completed ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
        >
          <Check size={14} className="text-black font-bold" strokeWidth={4} />
        </motion.div>
      </button>
      <div className="flex-1 min-w-0">
        <p
          className={`text-lg transition-all duration-300 truncate ${
            todo.completed ? 'text-gray-500 line-through decoration-2 decoration-gray-600' : 'text-gray-100'
          }`}
        >
          {todo.text}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          Bitiş: {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString('tr-TR', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Belirtilmemiş'}
        </p>
      </div>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
        title="Sil"
      >
        <Trash2 size={18} />
      </button>
    </motion.li>
  );
}

export default function Plan({ todos, toggleTodo, deleteTodo, addTodo }) {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [inputValue, setInputValue] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAddTodo = (e) => {
    e.preventDefault();
    addTodo(inputValue, dueDate);
    setInputValue('');
  };

  const filteredTodos = todos.filter(todo => {
    if (!todo.dueDate) return false;
    const todoDate = new Date(todo.dueDate);
    // Saat farklarından kaynaklanan sorunları önlemek için tarihleri sıfırla
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    return todoDate >= start && todoDate <= end;
  });

  return (
    <div className="p-8">
      <div className="flex flex-wrap gap-6 items-end mb-8">
        {/* Zaman Aralığı Seçimi */}
        <div className="flex gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-400 mb-1">Başlangıç</label>
              <input
                type="date"
                id="startDate"
                value={startDate.toISOString().split('T')[0]}
                onChange={(e) => setStartDate(new Date(e.target.value))}
                className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-2 text-white w-full focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-400 mb-1">Bitiş</label>
              <input
                type="date"
                id="endDate"
                value={endDate.toISOString().split('T')[0]}
                onChange={(e) => setEndDate(new Date(e.target.value))}
                min={startDate.toISOString().split('T')[0]} // Bitiş başlangıçtan önce olamaz
                className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-2 text-white w-full focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
        </div>
      </div>
      
      {/* Yeni Plan Görevi Ekleme */}
      <form onSubmit={handleAddTodo} className="flex flex-wrap items-center gap-4 mb-8">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Yeni bir plan görevi ekle..."
          className="flex-grow bg-gray-800/50 border border-gray-700/50 rounded-xl py-3 px-4 text-base focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-gray-500"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="bg-gray-800/50 border border-gray-700/50 rounded-xl py-3 px-4 text-base focus:outline-none focus:ring-2 focus:ring-purple-500/50"
        />
        <button
          type="submit"
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white p-3 rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 active:scale-95 disabled:opacity-50"
          disabled={!inputValue.trim()}
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </form>

      {/* Planlanmış Görevler Listesi */}
      <div className="max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
        <ul className="space-y-3">
          <AnimatePresence>
            {filteredTodos.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-12 text-gray-500"
              >
                <Sparkles size={40} className="mb-3 opacity-50 text-purple-400" />
                <p className="text-md">Seçili aralıkta planlanmış görev yok.</p>
                <p className="text-sm opacity-60">Yukarıdan yeni bir görev ekleyebilirsin.</p>
              </motion.div>
            ) : (
              filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={() => toggleTodo(todo.id)}
                  onDelete={() => deleteTodo(todo.id)}
                />
              ))
            )}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
