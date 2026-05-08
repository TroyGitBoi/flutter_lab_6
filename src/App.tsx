/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  BookOpen, 
  CheckCircle2, 
  Circle, 
  Filter, 
  X, 
  Save,
  Library,
  AlertCircle,
  ChevronDown,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

enum Category {
  FICTION = "Художня",
  NON_FICTION = "Нона-фікшн",
  MYSTERY = "Детектив",
  SCI_FI = "Фантастика",
  EDUCATION = "Освіта",
  OTHER = "Інше"
}

interface Book {
  id: string;
  title: string;
  author: string;
  category: Category;
  isRead: boolean;
  createdAt: number;
}

interface FormErrors {
  title?: string;
  author?: string;
}

const STORAGE_KEY = 'personal_library_data';

// --- Main App Component ---

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'alphabetical'>('newest');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: Category.FICTION,
    isRead: false
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // 1. Load Data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setBooks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load books", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // 2. Save Data
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    }
  }, [books, isLoaded]);

  // --- Handlers ---

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "Назва обов'язкова";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Мінімум 3 символи";
    }

    if (!formData.author.trim()) {
      newErrors.author = "Автор обов'язковий";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveBook = () => {
    if (!validateForm()) return;

    if (editingBook) {
      setBooks(prev => prev.map(b => b.id === editingBook.id ? { ...b, ...formData } : b));
    } else {
      const newBook: Book = {
        id: Date.now().toString(),
        ...formData,
        createdAt: Date.now()
      };
      setBooks(prev => [newBook, ...prev]);
    }

    closeModal();
  };

  const handleDeleteBook = (id: string) => {
    if (confirm("Ви дійсно хочете видалити цей запис?")) {
      setBooks(prev => prev.filter(b => b.id !== id));
    }
  };

  const handleToggleRead = (id: string) => {
    setBooks(prev => prev.map(b => b.id === id ? { ...b, isRead: !b.isRead } : b));
  };

  const handleClearAll = () => {
    if (confirm("Очистити весь список книг?")) {
      setBooks([]);
    }
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      isRead: book.isRead
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBook(null);
    setFormData({ title: '', author: '', category: Category.FICTION, isRead: false });
    setErrors({});
  };

  // --- Filtered & Sorted Logic ---

  const filteredBooks = useMemo(() => {
    let result = books.filter(b => 
      (b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
       b.author.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (filterCategory === 'all' || b.category === filterCategory)
    );

    if (sortOrder === 'newest') result.sort((a, b) => b.createdAt - a.createdAt);
    else if (sortOrder === 'oldest') result.sort((a, b) => a.createdAt - b.createdAt);
    else if (sortOrder === 'alphabetical') result.sort((a, b) => a.title.localeCompare(b.title));

    return result;
  }, [books, searchQuery, filterCategory, sortOrder]);

  // --- Render Helpers ---

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Library className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold tracking-tight">Бібліотека</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full transition-shadow shadow-lg shadow-indigo-200 active:scale-95"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 pt-6">
        {/* Search & Filters */}
        <section className="space-y-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Пошук за назвою або автором..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button 
              onClick={() => setFilterCategory('all')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterCategory === 'all' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              Всі
            </button>
            {Object.values(Category).map(cat => (
              <button 
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterCategory === cat ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500">
               <ArrowUpDown className="w-4 h-4" />
               <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-transparent border-none p-0 focus:ring-0 cursor-pointer font-medium text-slate-700"
               >
                 <option value="newest">Нові спочатку</option>
                 <option value="oldest">Старі спочатку</option>
                 <option value="alphabetical">За алфавітом</option>
               </select>
            </div>
            {books.length > 0 && (
              <button 
                onClick={handleClearAll}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 uppercase tracking-wider"
              >
                Очистити все
              </button>
            )}
          </div>
        </section>

        {/* List Section */}
        <section className="space-y-4">
          {filteredBooks.length === 0 ? (
            <div className="text-center py-12 px-6 bg-white rounded-3xl border border-dashed border-slate-200">
              <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <BookOpen className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">Книг не знайдено</p>
              <p className="text-sm text-slate-400 mt-1">Спробуйте інший пошуковий запит або додайте нову книгу</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredBooks.map(book => (
                <motion.div 
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-4"
                >
                  <button 
                    onClick={() => handleToggleRead(book.id)}
                    className={`shrink-0 mt-1 transition-colors ${book.isRead ? 'text-green-500' : 'text-slate-300'}`}
                  >
                    {book.isRead ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-bold truncate leading-tight ${book.isRead ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {book.title}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">{book.author}</p>
                    <div className="mt-2 flex items-center gap-2">
                       <span className="text-[10px] font-bold uppercase tracking-widest bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
                         {book.category}
                       </span>
                       <span className="text-[10px] text-slate-300">•</span>
                       <span className="text-[10px] font-medium text-slate-400">
                         {new Date(book.createdAt).toLocaleDateString()}
                       </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => openEditModal(book)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteBook(book.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </section>
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-slate-400 text-xs">
         Всього книг: {books.length} | Прочитано: {books.filter(b => b.isRead).length}
      </footer>

      {/* --- Modal (Add/Edit) --- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />
            
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md bg-white rounded-t-[32px] sm:rounded-3xl shadow-2xl p-8 pb-10 sm:pb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingBook ? 'Редагувати книгу' : 'Додати книгу'}
                </h2>
                <button onClick={closeModal} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-5">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Назва книги</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={formData.title}
                      onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                      placeholder="Наприклад: 1984"
                      className={`w-full bg-slate-50 border ${errors.title ? 'border-rose-500' : 'border-slate-200'} rounded-2xl py-3.5 px-4 focus:outline-none focus:ring-2 ${errors.title ? 'focus:ring-rose-500/20' : 'focus:ring-indigo-500/20'} transition-all`}
                    />
                    {errors.title && (
                      <div className="flex items-center gap-1 mt-1.5 text-rose-500 text-xs font-medium ml-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.title}
                      </div>
                    )}
                  </div>
                </div>

                {/* Author */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Автор</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={formData.author}
                      onChange={(e) => setFormData(p => ({ ...p, author: e.target.value }))}
                      placeholder="Наприклад: Джордж Оруелл"
                      className={`w-full bg-slate-50 border ${errors.author ? 'border-rose-500' : 'border-slate-200'} rounded-2xl py-3.5 px-4 focus:outline-none focus:ring-2 ${errors.author ? 'focus:ring-rose-500/20' : 'focus:ring-indigo-500/20'} transition-all`}
                    />
                    {errors.author && (
                      <div className="flex items-center gap-1 mt-1.5 text-rose-500 text-xs font-medium ml-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.author}
                      </div>
                    )}
                  </div>
                </div>

                {/* Category Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Категорія</label>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(Category).map(cat => (
                      <button 
                        key={cat}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, category: cat }))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${formData.category === cat ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Toggle */}
                <div className="flex items-center justify-between py-2">
                   <div className="space-y-0.5">
                     <p className="font-bold text-slate-800">Прочитано</p>
                     <p className="text-xs text-slate-400">Позначити книгу як завершену</p>
                   </div>
                   <button 
                    type="button"
                    onClick={() => setFormData(p => ({ ...p, isRead: !p.isRead }))}
                    className={`w-12 h-6 rounded-full transition-all relative ${formData.isRead ? 'bg-indigo-600' : 'bg-slate-200'}`}
                   >
                     <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.isRead ? 'left-7' : 'left-1'}`} />
                   </button>
                </div>

                <button 
                  onClick={handleSaveBook}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <Save className="w-5 h-5" />
                  {editingBook ? 'Оновити запис' : 'Зберегти у бібліотеку'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
