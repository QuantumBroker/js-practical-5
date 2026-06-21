/**
 * @file taskManager.js
 * @description Система управління задачами (Task Management System).
 */

/**
 * Клас, що представляє окрему задачу.
 */
export class Task {
  /**
   * @param {Object} data - Початкові дані задачі.
   * @param {string} data.id - Унікальний ідентифікатор.
   * @param {string} data.title - Заголовок задачі.
   * @param {string} data.description - Опис задачі.
   * @param {string} [data.status='pending'] - Статус ('pending' або 'completed').
   * @param {string} [data.priority='medium'] - Пріоритет ('low', 'medium', 'high').
   * @param {string|Date} data.dueDate - Кінцева дата виконання (дедлайн).
   * @param {string[]} [data.tags=[]] - Масив тегів.
   */
  constructor({ id, title, description, status = 'pending', priority = 'medium', dueDate, tags = [] }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
    this.priority = priority;
    this.dueDate = new Date(dueDate);
    this.tags = [...tags];
  }

  /**
   * Позначає задачу як виконану.
   * @returns {Task} Повертає поточний об'єкт для мітчейннінгу.
   */
  markComplete() {
    this.status = 'completed';
    return this;
  }

  /**
   * Позначає задачу як невиконану.
   * @returns {Task}
   */
  markIncomplete() {
    this.status = 'pending';
    return this;
  }

  /**
   * Додає новий унікальний тег до задачі.
   * @param {string} tag - Назва тегу.
   */
  addTag(tag) {
    if (tag && !this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }

  /**
   * Видаляє тег із задачі.
   * @param {string} tag - Назва тегу для видалення.
   */
  removeTag(tag) {
    this.tags = this.tags.filter(t => t !== tag);
  }

  /**
   * Геттер, який перевіряє, чи протермінована задача.
   * @returns {boolean} True, якщо поточна дата більша за дедлайн і задача не виконана.
   */
  get isOverdue() {
    if (this.status === 'completed') return false;
    return new Date() > this.dueDate;
  }
}

/**
 * Клас для управління колекцією задач.
 */
export class TaskManager {
  constructor() {
    /**
     * Приватне (внутрішнє) сховище задач у вигляді об'єкта.
     * @type {Object.<string, Task>}
     */
    this._tasks = {};
  }

  /**
   * Створює та додає нову задачу.
   * @param {Object} data - Дані для створення задачі.
   */
  createTask(data) {
    const task = new Task(data);
    this._tasks[task.id] = task;
    return task;
  }

  /**
   * Оновлює дані існуючої задачі (Immutable operation — створює новий об'єкт).
   * @param {string} id - ID задачі.
   * @param {Object} data - Оновлені поля.
   */
  updateTask(id, data) {
    if (!this._tasks[id]) return null;
    
    // Створюємо повністю новий об'єкт на основі старих і нових даних (Immutability)
    const updatedTask = new Task({
      ...this._tasks[id],
      ...data,
      id // Захищаємо ID від зміни
    });
    
    this._tasks[id] = updatedTask;
    return updatedTask;
  }

  /**
   * Видаляє задачу за ID.
   * @param {string} id 
   * @returns {boolean} True, якщо видалено успішно.
   */
  deleteTask(id) {
    if (this._tasks[id]) {
      delete this._tasks[id];
      return true;
    }
    return false;
  }

  /**
   * Отримує список усіх задач у вигляді масиву.
   * @returns {Task[]}
   */
  getAllTasks() {
    return Object.values(this._tasks);
  }

  /**
   * Фільтрує задачі за статусом.
   * @param {string} status 
   * @returns {Task[]}
   */
  getTasksByStatus(status) {
    return this.getAllTasks().filter(task => task.status === status);
  }

  /**
   * Фільтрує задачі за пріоритетом.
   * @param {string} priority 
   * @returns {Task[]}
   */
  getTasksByPriority(priority) {
    return this.getAllTasks().filter(task => task.priority === priority);
  }

  /**
   * Отримує всі протерміновані задачі.
   * @returns {Task[]}
   */
  getOverdueTasks() {
    return this.getAllTasks().filter(task => task.isOverdue);
  }

  /**
   * Шукає задачі, що мають конкретний тег.
   * @param {string} tag 
   * @returns {Task[]}
   */
  getTasksByTag(tag) {
    return this.getAllTasks().filter(task => task.tags.includes(tag));
  }

  /**
   * Повнотекстовий пошук за заголовком або описом.
   * @param {string} query 
   * @returns {Task[]}
   */
  searchTasks(query) {
    const lowerQuery = query.toLowerCase();
    return this.getAllTasks().filter(task => 
      task.title.toLowerCase().includes(lowerQuery) || 
      task.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Повертає статистику по задачах.
   * @returns {{total: number, completed: number, pending: number, overdue: number}}
   */
  getStats() {
    const tasks = this.getAllTasks();
    return tasks.reduce((acc, task) => {
      acc.total++;
      if (task.status === 'completed') acc.completed++;
      if (task.status === 'pending') acc.pending++;
      if (task.isOverdue) acc.overdue++;
      return acc;
    }, { total: 0, completed: 0, pending: 0, overdue: 0 });
  }

  /**
   * Повертає відсоток виконаних задач.
   * @returns {number} Відсоток від 0 до 100.
   */
  getCompletionRate() {
    const { total, completed } = this.getStats();
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  }

  /**
   * Групує задачі за датою дедлайну (формат YYYY-MM-DD).
   * @returns {Object.<string, Task[]>}
   */
  getTasksByDueDate() {
    return this.getAllTasks().reduce((acc, task) => {
      const dateKey = task.dueDate.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(task);
      return acc;
    }, {});
  }
}
