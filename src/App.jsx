import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, X, Edit2, Calendar, Download, Upload } from 'lucide-react';

// --- Veri ve Sabitler ---
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

// --- Bileşenler ---

// Arka plan animasyonu
const Background = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden bg-gray-900">
    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-gray-900 to-black"></div>
    <motion.div
      animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.2, 1] }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"
    />
    <motion.div
      animate={{ x: [0, -80, 0], y: [0, 60, 0], scale: [1, 1.3, 1] }}
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl"
    />
  </div>
);

// Ana Uygulama
export default function App() {
  // --- State Yönetimi ---
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('neon-weekly-planner');
    return saved ? JSON.parse(saved) : [];
  });
  const fileInputRef = useRef(null);

  // LocalStorage Kayıt
  useEffect(() => {
    localStorage.setItem('neon-weekly-planner', JSON.stringify(todos));
  }, [todos]);

  // Bugünün indeksini bul (0: Pazartesi ... 6: Pazar yapıyoruz)
  const getTodayIndex = () => {
    const day = new Date().getDay(); // 0 is Sunday in JS
    return day === 0 ? 6 : day - 1; 
  };
  const todayIndex = getTodayIndex();

  // --- Fonksiyonlar ---

  // Verileri JSON dosyası olarak indir
  const downloadData = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `plan-yedek-${new Date().toLocaleDateString('tr-TR')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON dosyasından veri yükle
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTodos = JSON.parse(e.target.result);
        if (Array.isArray(importedTodos)) {
          // Mevcut verilerle birleştir veya direkt değiştir
          if (window.confirm("Mevcut listenin üzerine yazılacak. Emin misin?")) {
             setTodos(importedTodos);
          }
        } else {
          alert("Geçersiz dosya formatı!");
        }
      } catch (error) {
        alert("Dosya okunamadı!");
      }
    };
    reader.readAsText(file);
    // Inputu temizle ki aynı dosyayı tekrar seçebilelim
    event.target.value = '';
  };

  const addTodo = (text, dayIndex) => {
    const newTodo = {
      id: Date.now(),
      text,
      dayIndex,
      completed: false,
    };
    setTodos([...todos, newTodo]);
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const updateTodo = (id, newText) => {
    setTodos(todos.map(t => t.id === id ? { ...t, text: newText } : t));
  };

  return (
    <div className="min-h-screen text-white font-sans selection:bg-purple-500 selection:text-white p-4 overflow-x-hidden">
      <Background />
      
      {/* Header */}
      <div className="mb-8 flex flex-col items-center relative">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 inline-block text-center">
          Haftalık Planlayıcı
        </h1>
        <p className="text-gray-400 mt-2 flex justify-center items-center gap-2 text-sm">
          <Calendar size={16} />
          Planlarını düzenle, haftayı yönet.
        </p>

        {/* Yedekleme Butonları (Sağ Üst Köşe) */}
        <div className="absolute right-0 top-0 flex gap-2">
          <button
            onClick={downloadData}
            title="Yedeği İndir"
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 hover:border-purple-500/50 transition-all text-gray-300 hover:text-purple-300"
          >
            <Download size={20} />
          </button>
          <button
            onClick={() => fileInputRef.current.click()}
            title="Yedek Yükle"
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 hover:border-purple-500/50 transition-all text-gray-300 hover:text-purple-300"
          >
            <Upload size={20} />
          </button>
          {/* Gizli dosya inputu */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>

      {/* Grid Yapısı: Masaüstünde 7 kolon, Mobilde tek kolon */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 min-h-[600px] items-start">
        {DAYS.map((day, index) => (
          <DayColumn 
            key={day}
            dayName={day}
            dayIndex={index}
            isToday={index === todayIndex}
            todos={todos.filter(t => t.dayIndex === index)}
            onAdd={addTodo}
            onDelete={deleteTodo}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
          />
        ))}
      </div>
    </div>
  );
}

// --- Gün Kolonu Bileşeni ---
function DayColumn({ dayName, dayIndex, isToday, todos, onAdd, onDelete, onToggle, onUpdate }) {
  const [isAdding, setIsAdding] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAdd(inputValue, dayIndex);
      setInputValue("");
      setIsAdding(false);
    }
  };

  // Input açıldığında otomatik odaklan
  useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAdding]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: dayIndex * 0.1 }}
      className={`
        relative flex flex-col h-full min-h-[300px] rounded-2xl border backdrop-blur-md transition-all duration-300 group
        ${isToday 
          ? 'bg-purple-900/20 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)]' 
          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] hover:shadow-xl'
        }
      `}
    >
      {/* Kolon Başlığı */}
      <div className={`p-4 border-b border-white/5 flex justify-between items-center ${isToday ? 'bg-purple-500/10' : ''}`}>
        <h3 className={`font-bold text-lg ${isToday ? 'text-purple-300' : 'text-gray-200'}`}>
          {dayName}
          {isToday && <span className="ml-2 text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">Bugün</span>}
        </h3>
        <span className="text-xs text-gray-500 font-mono">{todos.filter(t => !t.completed).length}</span>
      </div>

      {/* Görev Listesi */}
      <div className="flex-1 p-3 flex flex-col gap-2">
        <AnimatePresence mode='popLayout'>
          {todos.map(todo => (
            <TaskCard 
              key={todo.id} 
              todo={todo} 
              onDelete={onDelete} 
              onToggle={onToggle}
              onUpdate={onUpdate}
            />
          ))}
        </AnimatePresence>

        {/* Yeni Ekleme Alanı */}
        {isAdding ? (
          <motion.form 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleAddSubmit}
            className="mt-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onBlur={() => !inputValue && setIsAdding(false)} // Boşsa odak gidince kapat
              className="w-full bg-gray-800/80 border border-purple-500/50 rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-gray-500"
              placeholder="Görev yaz..."
            />
            <div className="flex justify-end gap-2 mt-2">
              <button type="button" onClick={() => setIsAdding(false)} className="p-1 text-gray-400 hover:text-white"><X size={14}/></button>
              <button type="submit" className="p-1 text-green-400 hover:text-green-300"><Check size={14}/></button>
            </div>
          </motion.form>
        ) : (
          <button 
            onClick={() => setIsAdding(true)}
            className="mt-2 py-2 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-all border border-dashed border-gray-700 hover:border-purple-500/30"
          >
            <Plus size={16} /> Görev Ekle
          </button>
        )}
      </div>
    </motion.div>
  );
}

// --- Tekil Görev Kartı ---
function TaskCard({ todo, onDelete, onToggle, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.text);

  const handleUpdate = (e) => {
    e.preventDefault();
    if (editValue.trim()) {
      onUpdate(todo.id, editValue);
      setIsEditing(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`group relative p-3 rounded-xl border transition-all duration-200 ${
        todo.completed 
          ? 'bg-gray-800/30 border-gray-800/50' 
          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
      }`}
    >
      {isEditing ? (
        <form onSubmit={handleUpdate} className="flex gap-2">
          <input 
            type="text" 
            value={editValue} 
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full bg-transparent border-b border-purple-500 focus:outline-none text-sm pb-1"
            autoFocus
          />
          <button type="submit"><Check size={14} className="text-green-400"/></button>
        </form>
      ) : (
        <div className="flex items-start gap-3">
          <button 
            onClick={() => onToggle(todo.id)}
            className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
              todo.completed ? 'bg-purple-500 border-purple-500' : 'border-gray-500 hover:border-purple-400'
            }`}
          >
            {todo.completed && <Check size={10} strokeWidth={4} className="text-white" />}
          </button>
          
          <span className={`text-sm break-words flex-1 ${todo.completed ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
            {todo.text}
          </span>
        </div>
      )}

      {/* Hover Aksiyonları (Sadece edit modunda değilken göster) */}
      {!isEditing && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900/80 rounded-lg p-1 backdrop-blur-sm">
          <button onClick={() => setIsEditing(true)} className="p-1 text-gray-400 hover:text-blue-400">
            <Edit2 size={12} />
          </button>
          <button onClick={() => onDelete(todo.id)} className="p-1 text-gray-400 hover:text-red-400">
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </motion.div>
  );
}