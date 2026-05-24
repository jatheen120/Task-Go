// TaskFlow Pro - Client-side Application Logic

document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all'; // all, active, completed
    let selectedDateFilter = null; // null or 'YYYY-MM-DD'
    let currentDate = new Date(); // for calendar display
    let searchQuery = '';
    let notes = JSON.parse(localStorage.getItem('notes')) || [];
    let currentAdvFilter = 'all'; // all, today, upcoming, overdue, completed
    let fullCalendarDate = new Date();
    
    // Preferences (Defaults)
    let prefs = JSON.parse(localStorage.getItem('prefs')) || {
        defaultPriority: 'medium',
        showCompleted: true,
        autoSort: true,
        defaultView: 'all',
        notifications: false,
        dueAlerts: true,
        compactMode: false,
        animations: true,
        startWeek: 'sunday',
        highlightWeekends: true,
        showTaskCounts: false,
        autosaveNotes: true
    };

    // DOM Elements
    const elements = {
        // App header
        dateDisplay: document.getElementById('current-date-display'),
        
        // Task List & Filters
        taskList: document.getElementById('task-list'),
        taskCount: document.getElementById('task-count'),
        filterBtns: document.querySelectorAll('.filter-btn'),
        clearCompletedBtn: document.getElementById('clear-completed'),
        emptyState: document.getElementById('empty-state'),
        tasksSectionTitle: document.getElementById('tasks-section-title'),
        searchInput: document.getElementById('task-search'),
        
        // Calendar
        calendarGrid: document.getElementById('calendar-grid'),
        monthYearDisplay: document.getElementById('calendar-month-year'),
        prevMonthBtn: document.getElementById('prev-month'),
        nextMonthBtn: document.getElementById('next-month'),
        clearDateFilterBtn: document.getElementById('clear-date-filter'),
        
        // Modals
        taskModal: document.getElementById('task-modal'),
        taskForm: document.getElementById('task-form'),
        addBtn: document.getElementById('add-task-btn'),
        closeModalBtn: document.getElementById('close-modal'),
        cancelTaskBtn: document.getElementById('cancel-task'),
        
        // Form Inputs
        taskIdInput: document.getElementById('task-id'),
        taskTitleInput: document.getElementById('task-title'),
        taskDescInput: document.getElementById('task-desc'),
        taskDateInput: document.getElementById('task-date'),
        taskPriorityInput: document.getElementById('task-priority'),
        modalTitle: document.getElementById('modal-title'),
        
        // Confirm Dialog
        confirmDialog: document.getElementById('confirm-dialog'),
        confirmMsg: document.getElementById('confirm-msg'),
        confirmYes: document.getElementById('confirm-yes'),
        confirmCancel: document.getElementById('confirm-cancel'),
        
        // Toasts
        toastContainer: document.getElementById('toast-container'),

        // Nav & Views
        navItems: document.querySelectorAll('.nav-item'),
        appViews: document.querySelectorAll('.app-view'),
        pageTitle: document.getElementById('page-title'),

        // Advanced Tasks
        advTaskList: document.getElementById('adv-task-list'),
        advFilterBtns: document.querySelectorAll('.adv-filter-btn'),
        advEmptyState: document.getElementById('adv-empty-state'),

        // Full Calendar
        fullCalendarGrid: document.getElementById('full-calendar-grid'),
        fullMonthYearDisplay: document.getElementById('full-calendar-month-year'),
        fullPrevBtn: document.getElementById('full-prev-month'),
        fullNextBtn: document.getElementById('full-next-month'),

        // Analytics
        statTotal: document.getElementById('stat-total'),
        statCompleted: document.getElementById('stat-completed'),
        statPending: document.getElementById('stat-pending'),
        statOverdue: document.getElementById('stat-overdue'),
        prodProgress: document.getElementById('productivity-progress'),
        prodText: document.getElementById('productivity-text'),

        // Notes
        notesGrid: document.getElementById('notes-grid'),
        addNoteBtn: document.getElementById('add-note-btn'),
        noteModal: document.getElementById('note-modal'),
        closeNoteModalBtn: document.getElementById('close-note-modal'),
        cancelNoteBtn: document.getElementById('cancel-note'),
        noteForm: document.getElementById('note-form'),
        noteIdInput: document.getElementById('note-id'),
        noteTitleInput: document.getElementById('note-title'),
        noteContentInput: document.getElementById('note-content'),
        noteModalTitle: document.getElementById('note-modal-title'),

        // Settings / Data
        btnExport: document.getElementById('btn-export-data'),
        btnImport: document.getElementById('import-file'),
        btnBackup: document.getElementById('btn-backup-data'),
        btnResetAll: document.getElementById('btn-reset-all'),
        settingsClearBtn: document.getElementById('btn-clear-completed'),

        // Preferences UI
        prefDefaultPriority: document.getElementById('pref-default-priority'),
        prefShowCompleted: document.getElementById('pref-show-completed'),
        prefAutoSort: document.getElementById('pref-auto-sort'),
        prefDefaultView: document.getElementById('pref-default-view'),
        prefNotifications: document.getElementById('pref-notifications'),
        prefDueAlerts: document.getElementById('pref-due-alerts'),
        prefCompactMode: document.getElementById('pref-compact-mode'),
        prefAnimations: document.getElementById('pref-animations'),
        prefStartWeek: document.getElementById('pref-start-week'),
        prefHighlightWeekends: document.getElementById('pref-highlight-weekends'),
        prefShowTaskCounts: document.getElementById('pref-show-task-counts'),
        prefAutosaveNotes: document.getElementById('pref-autosave-notes'),

        // App Info UI
        infoStorage: document.getElementById('info-storage'),
        infoTotalTasks: document.getElementById('info-total-tasks'),
        infoPendingTasks: document.getElementById('info-pending-tasks'),
        infoCompletedTasks: document.getElementById('info-completed-tasks'),

        // Date Tasks Modal
        dateTasksModal: document.getElementById('date-tasks-modal'),
        dateTasksModalTitle: document.getElementById('date-tasks-modal-title'),
        dateTasksList: document.getElementById('date-tasks-list'),
        dateTasksEmpty: document.getElementById('date-tasks-empty'),
        closeDateTasksModal: document.getElementById('close-date-tasks-modal'),
        dateTasksCloseBtn: document.getElementById('date-tasks-close-btn')
    };

    // --- Initialization ---
    function init() {
        // Set today's date in header
        if (elements.dateDisplay) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            elements.dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
        }
        
        // Default task date to today
        if (elements.taskDateInput) {
            elements.taskDateInput.valueAsDate = new Date();
        }

        bindEvents();
        bindAdvTasksEvents();
        bindFullCalendarEvents();
        bindNotesEvents();
        bindSettingsEvents();
        bindDateTasksModalEvents();
        
        applyPreferences();

        renderCalendar();
        renderTasks();
        renderAdvTasks();
        renderFullCalendar();
        renderAnalytics();
        renderNotes();
    }

    // --- Event Binding ---
    function bindEvents() {
        // Modal Events
        if (elements.addBtn) elements.addBtn.addEventListener('click', () => openModal());
        if (elements.closeModalBtn) elements.closeModalBtn.addEventListener('click', closeModal);
        if (elements.cancelTaskBtn) elements.cancelTaskBtn.addEventListener('click', closeModal);
        if (elements.taskModal) {
            elements.taskModal.addEventListener('click', (e) => {
                if (e.target === elements.taskModal) closeModal();
            });
        }

        // Form Submit
        if (elements.taskForm) elements.taskForm.addEventListener('submit', handleTaskSubmit);

        // Filters
        if (elements.filterBtns) {
            elements.filterBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    elements.filterBtns.forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    currentFilter = e.target.dataset.filter;
                    renderTasks();
                });
            });
        }

        // Clear Completed
        if (elements.clearCompletedBtn) {
            elements.clearCompletedBtn.addEventListener('click', () => {
                confirmAction('Are you sure you want to delete all completed tasks?', () => {
                    tasks = tasks.filter(t => !t.completed);
                    saveAndRender();
                    showToast('Completed tasks cleared', 'success');
                });
            });
        }

        // Task List Event Delegation
        if (elements.taskList) {
            elements.taskList.addEventListener('click', (e) => {
                const taskItem = e.target.closest('.task-item');
                if (!taskItem) return;
                const taskId = taskItem.dataset.id;
                
                // Checkbox toggle
                if (e.target.classList.contains('task-checkbox')) {
                    toggleTaskStatus(taskId);
                }
                
                // Edit button
                const editBtn = e.target.closest('.edit-btn');
                if (editBtn) {
                    const task = tasks.find(t => t.id === taskId);
                    if (task) openEditModal(task);
                }
                
                // Delete button
                const deleteBtn = e.target.closest('.delete-btn');
                if (deleteBtn) {
                    const task = tasks.find(t => t.id === taskId);
                    if (task) {
                        confirmAction(`Delete "${task.title}"?`, () => {
                            tasks = tasks.filter(t => t.id !== taskId);
                            saveAndRender();
                            showToast('Task deleted', 'error');
                        });
                    }
                }
            });
        }

        // Search
        if (elements.searchInput) {
            elements.searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase();
                renderTasks();
            });
        }

        // Calendar Navigation
        if (elements.prevMonthBtn) {
            elements.prevMonthBtn.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() - 1);
                renderCalendar();
            });
        }
        if (elements.nextMonthBtn) {
            elements.nextMonthBtn.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() + 1);
                renderCalendar();
            });
        }

        // Clear Date Filter
        if (elements.clearDateFilterBtn) {
            elements.clearDateFilterBtn.addEventListener('click', () => {
                selectedDateFilter = null;
                elements.clearDateFilterBtn.classList.add('hidden');
                renderCalendar(); // To remove selected highlight
                renderTasks();
            });
        }
    }

    // --- Core Operations ---
    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
        renderCalendar();
        renderAdvTasks();
        renderFullCalendar();
        renderAnalytics();
    }

    function handleTaskSubmit(e) {
        e.preventDefault();
        
        const id = elements.taskIdInput.value;
        const taskData = {
            title: elements.taskTitleInput.value.trim(),
            description: elements.taskDescInput.value.trim(),
            date: elements.taskDateInput.value,
            priority: elements.taskPriorityInput.value
        };

        if (id) {
            // Update
            const index = tasks.findIndex(t => t.id === id);
            if (index !== -1) {
                tasks[index] = { ...tasks[index], ...taskData };
                showToast('Task updated successfully', 'success');
            }
        } else {
            // Add new
            const newTask = {
                id: Date.now().toString(),
                ...taskData,
                completed: false,
                createdAt: new Date().toISOString()
            };
            tasks.push(newTask);
            showToast('Task added successfully', 'success');
        }

        closeModal();
        saveAndRender();
    }

    // --- Task Rendering ---
    function renderTasks() {
        if (!elements.taskList) return; // FIX: Prevent blank pages
        
        let filtered = tasks;

        // Apply Status Filter
        if (currentFilter === 'active') filtered = filtered.filter(t => !t.completed);
        if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);

        // Apply Date Filter
        if (selectedDateFilter) {
            filtered = filtered.filter(t => t.date === selectedDateFilter);
            if (elements.tasksSectionTitle) elements.tasksSectionTitle.textContent = `Tasks for ${formatDateStr(selectedDateFilter)}`;
        } else {
            if (elements.tasksSectionTitle) elements.tasksSectionTitle.textContent = 'All Tasks';
        }

        // Apply Search
        if (searchQuery) {
            filtered = filtered.filter(t => 
                t.title.toLowerCase().includes(searchQuery) || 
                (t.description && t.description.toLowerCase().includes(searchQuery))
            );
        }

        // Sort: pending first, then by date, then priority
        filtered.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
            const p = { high: 3, medium: 2, low: 1 };
            return p[b.priority] - p[a.priority];
        });

        elements.taskList.innerHTML = '';

        if (filtered.length === 0) {
            elements.emptyState.classList.remove('hidden');
        } else {
            elements.emptyState.classList.add('hidden');
            filtered.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id; // Added dataset.id for delegation
                li.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
                        <div class="task-meta">
                            <span class="badge priority-${task.priority}">${task.priority}</span>
                            <span class="task-date">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                ${formatDateStr(task.date)}
                            </span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="icon-btn edit-btn" title="Edit Task">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="icon-btn delete-btn" title="Delete Task" style="color: var(--danger);">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                `;

                elements.taskList.appendChild(li);
            });
        }

        updateCounters();
    }

    function toggleTaskStatus(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveAndRender();
        }
    }

    function updateCounters() {
        if (!elements.taskCount) return;
        
        const pending = tasks.filter(t => !t.completed).length;
        const hasCompleted = tasks.some(t => t.completed);
        
        elements.taskCount.textContent = `${pending} task${pending !== 1 ? 's' : ''} left`;
        
        if (elements.clearCompletedBtn) {
            if (hasCompleted) {
                elements.clearCompletedBtn.classList.remove('hidden');
            } else {
                elements.clearCompletedBtn.classList.add('hidden');
            }
        }
    }

    // --- Calendar Rendering ---
    function renderCalendar() {
        if (!elements.calendarGrid) return; // FIX: Prevent blank pages
        
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        if (elements.monthYearDisplay) elements.monthYearDisplay.textContent = `${monthNames[month]} ${year}`;
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        elements.calendarGrid.innerHTML = '';
        
        // Blank spaces before 1st day
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'calendar-day empty';
            elements.calendarGrid.appendChild(emptyDiv);
        }
        
        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day';
            dayDiv.textContent = i;
            
            if (dateStr === todayStr) dayDiv.classList.add('today');
            if (dateStr === selectedDateFilter) dayDiv.classList.add('selected');
            
            // Task Indicators logic
            const dateTasks = tasks.filter(t => t.date === dateStr);
            if (dateTasks.length > 0) {
                dayDiv.classList.add('has-tasks');
                const allCompleted = dateTasks.every(t => t.completed);
                if (allCompleted) {
                    dayDiv.classList.add('all-completed');
                } else {
                    dayDiv.classList.add('pending-tasks');
                }
            }
            
            dayDiv.addEventListener('click', () => {
                openDateTasksModal(dateStr);
            });
            
            elements.calendarGrid.appendChild(dayDiv);
        }
    }

    // --- Modals & Utilities ---
    function openModal() {
        elements.taskModal.classList.remove('hidden');
        elements.modalTitle.textContent = 'Create Task';
        elements.taskForm.reset();
        elements.taskIdInput.value = '';
        elements.taskDateInput.valueAsDate = new Date();
        elements.taskTitleInput.focus();
    }

    function openEditModal(task) {
        elements.taskModal.classList.remove('hidden');
        elements.modalTitle.textContent = 'Edit Task';
        elements.taskIdInput.value = task.id;
        elements.taskTitleInput.value = task.title;
        elements.taskDescInput.value = task.description || '';
        elements.taskDateInput.value = task.date;
        elements.taskPriorityInput.value = task.priority;
    }

    function closeModal() {
        elements.taskModal.classList.add('hidden');
    }

    function confirmAction(message, onConfirm) {
        elements.confirmMsg.textContent = message;
        elements.confirmDialog.classList.remove('hidden');
        
        const cleanup = () => {
            elements.confirmDialog.classList.add('hidden');
            elements.confirmYes.removeEventListener('click', yesHandler);
            elements.confirmCancel.removeEventListener('click', cleanup);
        };
        
        const yesHandler = () => {
            onConfirm();
            cleanup();
        };
        
        elements.confirmYes.addEventListener('click', yesHandler);
        elements.confirmCancel.addEventListener('click', cleanup);
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' 
            ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
            : type === 'error'
            ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`
            : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
            
        toast.innerHTML = `${icon} <span>${escapeHtml(message)}</span>`;
        elements.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // --- Advanced Tasks Page Logic ---
    function bindAdvTasksEvents() {
        if (!elements.advTaskList) return;
        
        elements.advFilterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                elements.advFilterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentAdvFilter = e.target.dataset.advFilter;
                renderAdvTasks();
            });
        });

        elements.advTaskList.addEventListener('click', (e) => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;
            const taskId = taskItem.dataset.id;
            
            if (e.target.classList.contains('task-checkbox')) {
                toggleTaskStatus(taskId);
            }
            const editBtn = e.target.closest('.edit-btn');
            if (editBtn) {
                const task = tasks.find(t => t.id === taskId);
                if (task) openEditModal(task);
            }
            const deleteBtn = e.target.closest('.delete-btn');
            if (deleteBtn) {
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    confirmAction(`Delete "${task.title}"?`, () => {
                        tasks = tasks.filter(t => t.id !== taskId);
                        saveAndRender();
                        showToast('Task deleted', 'error');
                    });
                }
            }
        });
    }

    function renderAdvTasks() {
        if (!elements.advTaskList) return;
        
        let filtered = [...tasks];
        const todayStr = getTodayStr();

        if (currentAdvFilter === 'today') {
            filtered = filtered.filter(t => t.date === todayStr && !t.completed);
        } else if (currentAdvFilter === 'upcoming') {
            filtered = filtered.filter(t => t.date > todayStr && !t.completed);
        } else if (currentAdvFilter === 'overdue') {
            filtered = filtered.filter(t => t.date < todayStr && !t.completed);
        } else if (currentAdvFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        }

        filtered.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
            return 0;
        });

        elements.advTaskList.innerHTML = '';

        if (filtered.length === 0) {
            elements.advEmptyState.classList.remove('hidden');
        } else {
            elements.advEmptyState.classList.add('hidden');
            filtered.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id;
                
                let dateColorClass = '';
                if (!task.completed && task.date < todayStr) dateColorClass = 'text-danger';
                
                li.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
                        <div class="task-meta">
                            <span class="badge priority-${task.priority}">${task.priority}</span>
                            <span class="task-date ${dateColorClass}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                ${formatDateStr(task.date)}
                            </span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="icon-btn edit-btn" title="Edit Task">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="icon-btn delete-btn" title="Delete Task" style="color: var(--danger);">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                `;
                elements.advTaskList.appendChild(li);
            });
        }
    }

    // --- Full Calendar Logic ---
    function bindFullCalendarEvents() {
        if (!elements.fullPrevBtn) return;
        elements.fullPrevBtn.addEventListener('click', () => {
            fullCalendarDate.setMonth(fullCalendarDate.getMonth() - 1);
            renderFullCalendar();
        });
        elements.fullNextBtn.addEventListener('click', () => {
            fullCalendarDate.setMonth(fullCalendarDate.getMonth() + 1);
            renderFullCalendar();
        });
    }

    function renderFullCalendar() {
        if (!elements.fullCalendarGrid) return;
        const year = fullCalendarDate.getFullYear();
        const month = fullCalendarDate.getMonth();
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        elements.fullMonthYearDisplay.textContent = `${monthNames[month]} ${year}`;
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const todayStr = getTodayStr();
        
        elements.fullCalendarGrid.innerHTML = '';
        
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'full-calendar-day empty';
            elements.fullCalendarGrid.appendChild(emptyDiv);
        }
        
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            
            const dayDiv = document.createElement('div');
            dayDiv.className = `full-calendar-day ${dateStr === todayStr ? 'today' : ''}`;
            
            let html = `<div class="day-number">${i}</div>`;
            
            const dateTasks = tasks.filter(t => t.date === dateStr);
            dateTasks.slice(0, 4).forEach(t => {
                let statusClass = t.completed ? 'completed' : '';
                if (!t.completed && dateStr < todayStr) statusClass = 'overdue';
                html += `<div class="cal-task-indicator ${statusClass}" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>`;
            });
            if (dateTasks.length > 4) {
                html += `<div class="cal-task-indicator" style="background:transparent;border:none;">+${dateTasks.length - 4} more</div>`;
            }
            
            dayDiv.innerHTML = html;
            
            dayDiv.addEventListener('click', () => {
                openDateTasksModal(dateStr);
            });
            
            elements.fullCalendarGrid.appendChild(dayDiv);
        }
    }

    // --- Analytics Logic ---
    function renderAnalytics() {
        if (!elements.statTotal) return;
        
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const todayStr = getTodayStr();
        const pending = tasks.filter(t => !t.completed && t.date >= todayStr).length;
        const overdue = tasks.filter(t => !t.completed && t.date < todayStr).length;
        
        elements.statTotal.textContent = total;
        elements.statCompleted.textContent = completed;
        elements.statPending.textContent = pending;
        elements.statOverdue.textContent = overdue;
        
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        elements.prodProgress.style.width = `${percentage}%`;
        elements.prodText.textContent = `${percentage}% tasks completed`;
    }

    // --- Notes Logic ---
    function bindNotesEvents() {
        if (!elements.addNoteBtn) return;
        
        elements.addNoteBtn.addEventListener('click', () => openNoteModal());
        elements.closeNoteModalBtn.addEventListener('click', closeNoteModal);
        elements.cancelNoteBtn.addEventListener('click', closeNoteModal);
        
        elements.noteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = elements.noteIdInput.value;
            const noteData = {
                title: elements.noteTitleInput.value.trim(),
                content: elements.noteContentInput.value.trim(),
                date: new Date().toISOString()
            };
            
            if (id) {
                const idx = notes.findIndex(n => n.id === id);
                if (idx !== -1) notes[idx] = { ...notes[idx], ...noteData };
                showToast('Note updated', 'success');
            } else {
                notes.push({ id: Date.now().toString(), ...noteData });
                showToast('Note added', 'success');
            }
            
            saveNotes();
            closeNoteModal();
            renderNotes();
        });
        
        elements.notesGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.note-card');
            if (!card) return;
            const id = card.dataset.id;
            
            if (e.target.closest('.edit-btn')) {
                const note = notes.find(n => n.id === id);
                if (note) openNoteModal(note);
            } else if (e.target.closest('.delete-btn')) {
                confirmAction('Delete this note?', () => {
                    notes = notes.filter(n => n.id !== id);
                    saveNotes();
                    renderNotes();
                    showToast('Note deleted', 'error');
                });
            }
        });
    }

    function saveNotes() {
        localStorage.setItem('notes', JSON.stringify(notes));
    }

    function renderNotes() {
        if (!elements.notesGrid) return;
        elements.notesGrid.innerHTML = '';
        
        notes.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(note => {
            const div = document.createElement('div');
            div.className = 'note-card';
            div.dataset.id = note.id;
            
            const dateObj = new Date(note.date);
            const dateStr = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            div.innerHTML = `
                <div class="note-card-title">${escapeHtml(note.title)}</div>
                <div class="note-card-content">${escapeHtml(note.content)}</div>
                <div class="note-card-date">${dateStr}</div>
                <div class="note-actions">
                    <button class="icon-btn edit-btn" title="Edit Note">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="icon-btn delete-btn" title="Delete Note">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            `;
            elements.notesGrid.appendChild(div);
        });
    }

    function openNoteModal(note = null) {
        elements.noteModal.classList.remove('hidden');
        if (note) {
            elements.noteModalTitle.textContent = 'Edit Note';
            elements.noteIdInput.value = note.id;
            elements.noteTitleInput.value = note.title;
            elements.noteContentInput.value = note.content;
        } else {
            elements.noteModalTitle.textContent = 'Create Note';
            elements.noteForm.reset();
            elements.noteIdInput.value = '';
        }
    }

    function closeNoteModal() {
        elements.noteModal.classList.add('hidden');
    }

    // --- Settings & Preferences Logic ---
    function bindSettingsEvents() {
        if (!elements.btnExport) return;
        
        elements.btnExport.addEventListener('click', () => {
            const data = { tasks, notes, prefs };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `taskflow-backup-${getTodayStr()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Data exported successfully', 'success');
        });
        
        elements.btnImport.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (data.tasks) {
                        tasks = data.tasks;
                        localStorage.setItem('tasks', JSON.stringify(tasks));
                    }
                    if (data.notes) {
                        notes = data.notes;
                        localStorage.setItem('notes', JSON.stringify(notes));
                    }
                    if (data.prefs) {
                        prefs = data.prefs;
                        localStorage.setItem('prefs', JSON.stringify(prefs));
                        applyPreferences();
                    }
                    saveAndRender();
                    renderNotes();
                    showToast('Data imported successfully', 'success');
                } catch (err) {
                    showToast('Invalid file format', 'error');
                }
                e.target.value = '';
            };
            reader.readAsText(file);
        });
        
        elements.btnBackup?.addEventListener('click', () => {
            elements.btnExport.click();
        });

        elements.settingsClearBtn.addEventListener('click', () => {
            confirmAction('Delete all completed tasks permanently?', () => {
                tasks = tasks.filter(t => !t.completed);
                saveAndRender();
                showToast('Completed tasks deleted', 'info');
                updateAppInfo();
            });
        });
        
        elements.btnResetAll.addEventListener('click', () => {
            confirmAction('WARNING: This will delete ALL tasks and notes permanently. Are you sure?', () => {
                tasks = [];
                notes = [];
                localStorage.removeItem('tasks');
                localStorage.removeItem('notes');
                saveAndRender();
                saveNotes();
                renderNotes();
                updateAppInfo();
                showToast('All data has been reset', 'error');
            });
        });

        // Preference Listeners
        const prefIds = [
            'prefDefaultPriority', 'prefShowCompleted', 'prefAutoSort', 'prefDefaultView',
            'prefNotifications', 'prefDueAlerts', 'prefCompactMode', 'prefAnimations',
            'prefStartWeek', 'prefHighlightWeekends', 'prefShowTaskCounts', 'prefAutosaveNotes'
        ];

        prefIds.forEach(id => {
            if (elements[id]) {
                elements[id].addEventListener('change', (e) => {
                    const key = id.replace('pref', '');
                    const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
                    
                    if (e.target.type === 'checkbox') {
                        prefs[camelKey] = e.target.checked;
                    } else {
                        prefs[camelKey] = e.target.value;
                    }
                    
                    localStorage.setItem('prefs', JSON.stringify(prefs));
                    applyPreferences();
                    showToast('Preferences updated', 'success');
                });
            }
        });
        
        // Export Notes
        const btnExportNotes = document.getElementById('btn-export-notes');
        if (btnExportNotes) {
            btnExportNotes.addEventListener('click', () => {
                const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `notes-backup-${getTodayStr()}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showToast('Notes exported successfully', 'success');
            });
        }
    }

    function applyPreferences() {
        // Apply visual preferences to DOM
        if (prefs.compactMode) {
            document.body.classList.add('compact-mode');
        } else {
            document.body.classList.remove('compact-mode');
        }

        if (!prefs.animations) {
            document.body.classList.add('no-animations');
            // Adding a global style block for no animations if it doesn't exist
            if (!document.getElementById('no-anim-style')) {
                const style = document.createElement('style');
                style.id = 'no-anim-style';
                style.innerHTML = '* { animation: none !important; transition: none !important; }';
                document.head.appendChild(style);
            }
        } else {
            const style = document.getElementById('no-anim-style');
            if (style) style.remove();
        }

        if (!elements.prefDefaultPriority) return; // Only update settings UI on settings page

        // Update UI toggles to match state
        elements.prefDefaultPriority.value = prefs.defaultPriority || 'medium';
        elements.prefShowCompleted.checked = prefs.showCompleted !== false;
        elements.prefAutoSort.checked = prefs.autoSort !== false;
        elements.prefDefaultView.value = prefs.defaultView || 'all';
        elements.prefNotifications.checked = prefs.notifications === true;
        elements.prefDueAlerts.checked = prefs.dueAlerts !== false;
        elements.prefCompactMode.checked = prefs.compactMode === true;
        elements.prefAnimations.checked = prefs.animations !== false;
        elements.prefStartWeek.value = prefs.startWeek || 'sunday';
        elements.prefHighlightWeekends.checked = prefs.highlightWeekends !== false;
        elements.prefShowTaskCounts.checked = prefs.showTaskCounts === true;
        elements.prefAutosaveNotes.checked = prefs.autosaveNotes !== false;

        updateAppInfo();
    }

    function updateAppInfo() {
        if (!elements.infoTotalTasks) return;
        elements.infoTotalTasks.textContent = tasks.length;
        elements.infoCompletedTasks.textContent = tasks.filter(t => t.completed).length;
        elements.infoPendingTasks.textContent = tasks.filter(t => !t.completed).length;
        
        let lsTotal = 0;
        for (let x in localStorage) {
            if (localStorage.hasOwnProperty(x)) {
                lsTotal += (localStorage[x].length + x.length) * 2;
            }
        }
        elements.infoStorage.textContent = (lsTotal / 1024).toFixed(2) + ' KB';
    }

    // --- Date Tasks Modal Logic ---
    function bindDateTasksModalEvents() {
        if (!elements.dateTasksModal) return;

        elements.closeDateTasksModal.addEventListener('click', closeDateTasksModal);
        elements.dateTasksCloseBtn.addEventListener('click', closeDateTasksModal);
        
        elements.dateTasksModal.addEventListener('click', (e) => {
            if (e.target === elements.dateTasksModal) closeDateTasksModal();
        });

        // Event delegation for tasks inside the modal
        elements.dateTasksList.addEventListener('click', (e) => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;
            const taskId = taskItem.dataset.id;
            
            if (e.target.classList.contains('task-checkbox')) {
                toggleTaskStatus(taskId);
                renderDateTasksModal(elements.dateTasksModal.dataset.currentDate);
            }
            
            const deleteBtn = e.target.closest('.delete-btn');
            if (deleteBtn) {
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    confirmAction(`Delete "${task.title}"?`, () => {
                        tasks = tasks.filter(t => t.id !== taskId);
                        saveAndRender();
                        renderDateTasksModal(elements.dateTasksModal.dataset.currentDate);
                        showToast('Task deleted', 'error');
                    });
                }
            }
            
            const editBtn = e.target.closest('.edit-btn');
            if (editBtn) {
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    closeDateTasksModal();
                    openEditModal(task);
                }
            }
        });
    }

    function openDateTasksModal(dateStr) {
        if (!elements.dateTasksModal) return;
        elements.dateTasksModal.dataset.currentDate = dateStr;
        elements.dateTasksModalTitle.textContent = `Tasks for ${formatDateStr(dateStr)}`;
        renderDateTasksModal(dateStr);
        elements.dateTasksModal.classList.remove('hidden');
    }

    function closeDateTasksModal() {
        if (!elements.dateTasksModal) return;
        elements.dateTasksModal.classList.add('hidden');
        elements.dateTasksModal.dataset.currentDate = '';
    }

    function renderDateTasksModal(dateStr) {
        if (!elements.dateTasksList) return;
        
        const dateTasks = tasks.filter(t => t.date === dateStr);
        
        dateTasks.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            const p = { high: 3, medium: 2, low: 1 };
            return p[b.priority] - p[a.priority];
        });

        elements.dateTasksList.innerHTML = '';

        if (dateTasks.length === 0) {
            elements.dateTasksEmpty.classList.remove('hidden');
        } else {
            elements.dateTasksEmpty.classList.add('hidden');
            dateTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id;
                
                li.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
                        <div class="task-meta">
                            <span class="badge priority-${task.priority}">${task.priority}</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="icon-btn edit-btn" title="Edit Task">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="icon-btn delete-btn" title="Delete Task" style="color: var(--danger);">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                `;
                elements.dateTasksList.appendChild(li);
            });
        }
    }

    // Helpers
    function getTodayStr() {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    }

    // Helpers
    function formatDateStr(dateString) {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-');
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // Start App
    init();
});
