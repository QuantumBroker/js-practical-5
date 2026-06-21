import { Task, TaskManager } from './taskManager.js';

describe('Task Object Tests', () => {
  let taskData;

  beforeEach(() => {
    taskData = {
      id: '1',
      title: 'Підготувати Дз',
      description: 'Здати на 12 балів',
      dueDate: '2026-12-31',
      tags: ['js', 'college']
    };
  });

  test('should create a task with correct properties', () => {
    const task = new Task(taskData);
    expect(task.title).toBe('Підготувати Дз');
    expect(task.status).toBe('pending');
    expect(task.dueDate).toBeInstanceOf(Date);
  });

  test('should mark task as complete and incomplete', () => {
    const task = new Task(taskData);
    task.markComplete();
    expect(task.status).toBe('completed');
    task.markIncomplete();
    expect(task.status).toBe('pending');
  });

  test('should add and remove tags uniquely', () => {
    const task = new Task(taskData);
    task.addTag('programming');
    expect(task.tags).toContain('programming');
    expect(task.tags.length).toBe(3); // Початкові 2 + 1 новий

    task.removeTag('js');
    expect(task.tags).not.toContain('js');
  });

  test('should correctly identify overdue tasks', () => {
    const pastDateData = { ...taskData, dueDate: '2020-01-01' };
    const task = new Task(pastDateData);
    expect(task.isOverdue).toBe(true);
  });
});

describe('TaskManager Tests', () => {
  let manager;

  beforeEach(() => {
    manager = new TaskManager();
    manager.createTask({ id: '1', title: 'Task 1', description: 'Desc 1', dueDate: '2026-06-01', priority: 'high' });
    manager.createTask({ id: '2', title: 'Task 2', description: 'Desc 2', dueDate: '2026-06-02', priority: 'low' });
  });

  test('should create and retrieve tasks', () => {
    expect(manager.getAllTasks().length).toBe(2);
  });

  test('should update task in an immutable way', () => {
    const originalTask = manager.getAllTasks()[0];
    const updated = manager.updateTask('1', { title: 'Updated Task 1' });
    
    expect(updated.title).toBe('Updated Task 1');
    expect(originalTask.title).toBe('Task 1'); // Оригінал не змінився напряму
  });

  test('should delete tasks', () => {
    const success = manager.deleteTask('1');
    expect(success).toBe(true);
    expect(manager.getAllTasks().length).toBe(1);
  });

  test('should calculate statistics and completion rate correctly', () => {
    manager.createTask({ id: '3', title: 'Task 3', description: 'Desc 3', dueDate: '2026-06-03', status: 'completed' });
    
    const stats = manager.getStats();
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(1);
    
    const rate = manager.getCompletionRate();
    expect(rate).toBe(33); // 1 з 3 це ~33%
  });
});
