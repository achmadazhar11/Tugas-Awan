// DOM Elements
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const taskCategorySelect = document.getElementById('task-category');
const taskPrioritySelect = document.getElementById('task-priority');
const taskDuedateInput = document.getElementById('task-duedate');

const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const filterTabs = document.querySelectorAll('.filter-tab');
const sortSelect = document.getElementById('sort-select');

const tasksContainer = document.getElementById('tasks-container');
const activeCountSpan = document.getElementById('active-count');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const listFooterStats = document.getElementById('list-footer-stats');

const themeToggleBtn = document.getElementById('theme-toggle');
const greetingEl = document.getElementById('greeting');
const dateEl = document.getElementById('current-date');
const statsPercentEl = document.getElementById('stats-percent');
const progressBar = document.getElementById('progress-bar');
const statsSummaryEl = document.getElementById('stats-summary');

// App State
let tasks = [];
let currentFilter = 'all';
let currentSort = 'newest';
let searchQuery = '';

// Default tasks for first-time visitors
const defaultTasks = [
  {
    id: '1',
    title: 'Pelajari Fitur-Fitur TaskFlow 🚀',
    desc: 'Coba tambahkan, edit, filter, atau hapus tugas ini. Klik centang untuk melihat kejutan confetti!',
    category: 'Edukasi',
    priority: 'Sedang',
    dueDate: new Date().toISOString().split('T')[0], // Today
    completed: false,
    createdAt: Date.now() - 3600000 * 2 // 2 hours ago
  },
  {
    id: '2',
    title: 'Deploy Aplikasi Ini Ke Vercel 🌐',
    desc: 'Lakukan deployment project ini ke Vercel agar dapat diakses secara online dari mana saja.',
    category: 'Pekerjaan',
    priority: 'Tinggi',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    completed: false,
    createdAt: Date.now() - 3600000 // 1 hour ago
  },
  {
    id: '3',
    title: 'Minum air putih 2 liter sehari 💧',
    desc: 'Pastikan tubuh tetap terhidrasi dengan baik selama beraktivitas seharian.',
    category: 'Kesehatan',
    priority: 'Rendah',
    dueDate: '',
    completed: true,
    createdAt: Date.now() - 3600000 * 5 // 5 hours ago
  }
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  // Load Theme
  initTheme();
  
  // Set Date and Greeting
  updateDateAndGreeting();
  
  // Load tasks from localStorage or load default tasks
  const storedTasks = localStorage.getItem('taskflow_tasks');
  if (storedTasks) {
    tasks = JSON.parse(storedTasks);
  } else {
    tasks = [...defaultTasks];
    saveTasksToStorage();
  }
  
  // Event Listeners
  taskForm.addEventListener('submit', handleAddTask);
  searchInput.addEventListener('input', handleSearch);
  clearSearchBtn.addEventListener('click', handleClearSearch);
  sortSelect.addEventListener('change', handleSortChange);
  clearCompletedBtn.addEventListener('click', handleClearCompleted);
  themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Set Date Input Minimum value to Today
  const todayStr = new Date().toISOString().split('T')[0];
  taskDuedateInput.min = todayStr;

  // Filter Tabs Event Listeners
  filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.getAttribute('data-filter');
      renderTasks();
    });
  });
  
  // Initial Render
  renderTasks();
});

// Update current date and personalized greeting
function updateDateAndGreeting() {
  const now = new Date();
  
  // Dynamic Greeting
  const hour = now.getHours();
  let greetingText = 'Selamat Hari Produktif!';
  if (hour >= 4 && hour < 11) {
    greetingText = 'Selamat Pagi! ☀️ Siap produktif hari ini?';
  } else if (hour >= 11 && hour < 15) {
    greetingText = 'Selamat Siang! 🌤️ Tetap semangat!';
  } else if (hour >= 15 && hour < 18.5) {
    greetingText = 'Selamat Sore! 🌅 Rencana apa lagi sore ini?';
  } else {
    greetingText = 'Selamat Malam! 🌙 Selesaikan tugasmu sebelum beristirahat.';
  }
  greetingEl.textContent = greetingText;
  
  // Format Date (Indonesian locale)
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  dateEl.textContent = now.toLocaleDateString('id-ID', options);
}

// Render Tasks based on Filters, Search, and Sorting
function renderTasks() {
  // 1. Filter Tasks
  let filteredTasks = tasks.filter(task => {
    // Status Filter
    if (currentFilter === 'active' && task.completed) return false;
    if (currentFilter === 'completed' && !task.completed) return false;
    
    // Search Filter
    if (searchQuery) {
      const titleMatch = task.title.toLowerCase().includes(searchQuery);
      const descMatch = task.desc.toLowerCase().includes(searchQuery);
      return titleMatch || descMatch;
    }
    
    return true;
  });

  // 2. Sort Tasks
  filteredTasks.sort((a, b) => {
    if (currentSort === 'newest') {
      return b.createdAt - a.createdAt;
    }
    if (currentSort === 'duedate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (currentSort === 'priority') {
      const priorityWeight = { 'Tinggi': 3, 'Sedang': 2, 'Rendah': 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    return 0;
  });

  // 3. Clear container
  tasksContainer.innerHTML = '';

  // 4. Render Empty State if no tasks match
  if (filteredTasks.length === 0) {
    renderEmptyState();
  } else {
    // 5. Inject Task Cards
    filteredTasks.forEach(task => {
      const taskCard = createTaskCard(task);
      tasksContainer.appendChild(taskCard);
    });
  }

  // 6. Update Stats and Icons
  updateStats();
  lucide.createIcons();
}

// Create Task Card DOM Element
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-item task-priority-${task.priority} ${task.completed ? 'task-completed' : ''}`;
  card.dataset.id = task.id;

  // Format Due Date Display
  let dueDateHtml = '';
  if (task.dueDate) {
    const formattedDate = formatDueDate(task.dueDate);
    let dateClass = 'badge-duedate';
    
    // Check if task is overdue
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);

    if (due < today && !task.completed) {
      dateClass += ' overdue';
    } else if (due.getTime() === today.getTime() && !task.completed) {
      dateClass += ' due-today';
    }

    dueDateHtml = `
      <span class="badge ${dateClass}">
        <i data-lucide="calendar"></i>
        <span>${formattedDate}</span>
      </span>
    `;
  }

  // Icon corresponding to category
  let categoryIcon = 'tag';
  switch (task.category) {
    case 'Pekerjaan': categoryIcon = 'briefcase'; break;
    case 'Pribadi': categoryIcon = 'user'; break;
    case 'Belanja': categoryIcon = 'shopping-cart'; break;
    case 'Kesehatan': categoryIcon = 'heart'; break;
    case 'Edukasi': categoryIcon = 'graduation-cap'; break;
  }

  card.innerHTML = `
    <div class="checkbox-container">
      <input type="checkbox" id="check-${task.id}" ${task.completed ? 'checked' : ''}>
      <label for="check-${task.id}" class="custom-checkbox" aria-label="Tandai Selesai">
        <i data-lucide="check"></i>
      </label>
    </div>
    <div class="task-info">
      <h4 class="task-title-text">${escapeHtml(task.title)}</h4>
      ${task.desc ? `<p class="task-desc-text">${escapeHtml(task.desc)}</p>` : ''}
      <div class="task-tags">
        <span class="badge badge-category">
          <i data-lucide="${categoryIcon}"></i>
          <span>${task.category}</span>
        </span>
        <span class="badge badge-priority-${task.priority}">
          <i data-lucide="alert-circle"></i>
          <span>${task.priority}</span>
        </span>
        ${dueDateHtml}
      </div>
    </div>
    <div class="task-actions">
      <button class="action-btn action-btn-edit" aria-label="Edit Tugas">
        <i data-lucide="edit-3"></i>
      </button>
      <button class="action-btn action-btn-delete" aria-label="Hapus Tugas">
        <i data-lucide="trash-2"></i>
      </button>
    </div>
  `;

  // Attach Event Handlers to card elements
  const checkbox = card.querySelector(`input[type="checkbox"]`);
  checkbox.addEventListener('change', () => toggleTaskCompleted(task.id, checkbox.checked));

  const editBtn = card.querySelector('.action-btn-edit');
  editBtn.addEventListener('click', () => handleEditTask(task.id));

  const deleteBtn = card.querySelector('.action-btn-delete');
  deleteBtn.addEventListener('click', () => handleDeleteTask(task.id, card));

  return card;
}

// Display beautiful empty state message
function renderEmptyState() {
  let title = 'Tidak Ada Tugas';
  let message = 'Mulai hari Anda dengan menuliskan rencana atau tugas baru.';
  let icon = 'clipboard-list';

  if (searchQuery) {
    title = 'Hasil Tidak Ditemukan';
    message = `Tidak ada tugas yang cocok dengan kata kunci "${searchQuery}".`;
    icon = 'search';
  } else if (currentFilter === 'active') {
    title = 'Semua Selesai! 🎉';
    message = 'Hebat, tidak ada tugas aktif tersisa. Anda luar biasa!';
    icon = 'smile';
  } else if (currentFilter === 'completed') {
    title = 'Belum Ada Tugas Selesai';
    message = 'Tandai selesai beberapa tugas Anda untuk memotivasi produktivitas!';
    icon = 'check-circle-2';
  }

  tasksContainer.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">
        <i data-lucide="${icon}"></i>
      </div>
      <h3>${title}</h3>
      <p>${message}</p>
    </div>
  `;
}

// Add a new task from the form input
function handleAddTask(e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const desc = taskDescInput.value.trim();
  const category = taskCategorySelect.value;
  const priority = taskPrioritySelect.value;
  const dueDate = taskDuedateInput.value;

  if (!title) return;

  const newTask = {
    id: Date.now().toString(),
    title,
    desc,
    category,
    priority,
    dueDate,
    completed: false,
    createdAt: Date.now()
  };

  tasks.unshift(newTask);
  saveTasksToStorage();
  renderTasks();

  // Reset form and UI
  taskForm.reset();
}

// Toggle status of a task
function toggleTaskCompleted(id, isChecked) {
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex > -1) {
    tasks[taskIndex].completed = isChecked;
    
    // Trigger confetti if marked completed!
    if (isChecked) {
      triggerConfetti();
    }
    
    saveTasksToStorage();
    
    // Tiny delay to let user see checked animation before full list updates
    setTimeout(() => {
      renderTasks();
    }, 180);
  }
}

// Trigger high-quality Canvas Confetti celebration
function triggerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.75 },
      colors: ['#6366f1', '#a78bfa', '#10b981', '#fbbf24', '#f87171']
    });
  }
}

// Delete task from array with slide-out effect
function handleDeleteTask(id, cardElement) {
  // Simple CSS scale & fade transition before removal
  cardElement.style.transform = 'scale(0.9) translateY(-10px)';
  cardElement.style.opacity = '0';
  cardElement.style.transition = 'all 0.3s ease';

  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
  }, 250);
}

// Edit existing task properties
function handleEditTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  // Prompt based edit logic for simplicity and reliability
  const newTitle = prompt('Edit Judul Tugas:', task.title);
  if (newTitle === null) return; // cancelled
  
  const trimmedTitle = newTitle.trim();
  if (!trimmedTitle) {
    alert('Judul tugas tidak boleh kosong!');
    return;
  }

  const newDesc = prompt('Edit Catatan / Deskripsi:', task.desc || '');
  if (newDesc === null) return; // cancelled

  task.title = trimmedTitle;
  task.desc = newDesc.trim();
  
  saveTasksToStorage();
  renderTasks();
}

// Search filtering logic
function handleSearch(e) {
  searchQuery = e.target.value.toLowerCase().trim();
  if (searchQuery) {
    clearSearchBtn.style.display = 'flex';
  } else {
    clearSearchBtn.style.display = 'none';
  }
  renderTasks();
}

// Clear Search Query
function handleClearSearch() {
  searchInput.value = '';
  searchQuery = '';
  clearSearchBtn.style.display = 'none';
  renderTasks();
}

// Sorting change
function handleSortChange(e) {
  currentSort = e.target.value;
  renderTasks();
}

// Clear all completed tasks
function handleClearCompleted() {
  const completedCount = tasks.filter(t => t.completed).length;
  if (completedCount === 0) return;

  if (confirm(`Apakah Anda yakin ingin menghapus ${completedCount} tugas yang sudah selesai?`)) {
    tasks = tasks.filter(t => !t.completed);
    saveTasksToStorage();
    renderTasks();
  }
}

// Update app statistics (Percentage completion & active counter)
function updateStats() {
  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const activeCount = totalCount - completedCount;

  // Active Count display
  activeCountSpan.textContent = `${activeCount} tugas tersisa`;
  
  // Show/Hide general list footer details if total is 0
  if (totalCount === 0) {
    listFooterStats.style.display = 'none';
  } else {
    listFooterStats.style.display = 'flex';
  }

  // Calculate Progress Percentage
  let percentage = 0;
  if (totalCount > 0) {
    percentage = Math.round((completedCount / totalCount) * 100);
  }

  // Update DOM Progress elements
  statsPercentEl.textContent = `${percentage}%`;
  progressBar.style.width = `${percentage}%`;

  // Update motivational phrase
  let summaryText = 'Mulai hari Anda dengan menambahkan tugas baru!';
  if (totalCount === 0) {
    summaryText = 'Belum ada tugas hari ini. Tambah beberapa di sebelah kiri!';
  } else if (percentage === 0) {
    summaryText = 'Hari baru dimulai! Mari selesaikan tugas pertama Anda!';
  } else if (percentage > 0 && percentage <= 35) {
    summaryText = 'Langkah awal yang baik! Teruskan langkah produktif Anda!';
  } else if (percentage > 35 && percentage < 70) {
    summaryText = 'Luar biasa! Setengah tugas Anda telah berhasil diselesaikan!';
  } else if (percentage >= 70 && percentage < 100) {
    summaryText = 'Hampir selesai! Sisa sedikit lagi tugas untuk hari ini!';
  } else if (percentage === 100) {
    summaryText = 'Luar biasa! Semua rencana hari ini sukses diselesaikan! 🎉✨';
  }
  statsSummaryEl.textContent = summaryText;
}

// Local Storage Helpers
function saveTasksToStorage() {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

// Format date to local Indonesian readability
function formatDueDate(dateString) {
  if (!dateString) return '';
  const parts = dateString.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const dateObj = new Date(year, month, day);
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const dateCopy = new Date(dateObj);
  dateCopy.setHours(0,0,0,0);

  if (dateCopy.getTime() === today.getTime()) {
    return 'Hari Ini';
  } else if (dateCopy.getTime() === tomorrow.getTime()) {
    return 'Besok';
  } else if (dateCopy.getTime() === yesterday.getTime()) {
    return 'Kemarin';
  }

  const options = { day: 'numeric', month: 'short' };
  
  // Show year only if it differs from current year
  if (dateObj.getFullYear() !== new Date().getFullYear()) {
    options.year = 'numeric';
  }
  
  return dateObj.toLocaleDateString('id-ID', options);
}

// Simple HTML escaping helper for security against XSS injections
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Theme Switcher Functions
function initTheme() {
  const savedTheme = localStorage.getItem('taskflow_theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
  }
}

function toggleTheme() {
  if (document.body.classList.contains('light-theme')) {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    localStorage.setItem('taskflow_theme', 'dark');
  } else {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    localStorage.setItem('taskflow_theme', 'light');
  }
}
