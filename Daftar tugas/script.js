// Inisialisasi variabel global
let tasks = [];
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');

// Fungsi untuk memuat tugas dari local storage
function loadTasks() {
    const savedTasks = localStorage.getItem('dailyTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
    }
    updateTaskCount();
    toggleEmptyState();
}

// Fungsi untuk menyimpan tugas ke local storage
function saveTasks() {
    localStorage.setItem('dailyTasks', JSON.stringify(tasks));
    updateTaskCount();
    toggleEmptyState();
}

// Fungsi untuk merender daftar tugas
function renderTasks() {
    tasksList.innerHTML = '';
    
    tasks.forEach((task, index) => {
        const taskItem = createTaskElement(task, index);
        tasksList.appendChild(taskItem);
    });
}

// Fungsi untuk membuat elemen tugas
function createTaskElement(task, index) {
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    taskItem.setAttribute('data-index', index);

    // Checkbox
    const checkbox = document.createElement('div');
    checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
    checkbox.addEventListener('click', () => toggleTaskCompletion(index));

    // Teks tugas
    const taskText = document.createElement('span');
    taskText.className = `task-text ${task.completed ? 'completed' : ''}`;
    taskText.textContent = task.text;

    // Tombol hapus
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(index);
    });

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);
    taskItem.appendChild(deleteBtn);

    return taskItem;
}

// Fungsi untuk menambahkan tugas baru
function addTask() {
    const text = taskInput.value.trim();
    
    if (text === '') {
        showNotification('Tugas tidak boleh kosong!', 'error');
        return;
    }

    const newTask = {
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    
    taskInput.value = '';
    taskInput.focus();
    
    showNotification('Tugas berhasil ditambahkan!', 'success');
}

// Fungsi untuk menandai tugas sebagai selesai/belum selesai
function toggleTaskCompletion(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    
    const message = tasks[index].completed ? 
        'Tugas ditandai sebagai selesai!' : 
        'Tugas ditandai sebagai belum selesai!';
    showNotification(message, 'info');
}

// Fungsi untuk menghapus tugas
function deleteTask(index) {
    const deletedTask = tasks[index];
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    
    showNotification('Tugas berhasil dihapus!', 'warning');
    
    // Undo functionality
    setTimeout(() => {
        window.lastDeletedTask = { task: deletedTask, index: index };
    }, 100);
}

// Fungsi untuk mengembalikan tugas yang terakhir dihapus
function undoDelete() {
    if (window.lastDeletedTask) {
        const { task, index } = window.lastDeletedTask;
        tasks.splice(index, 0, task);
        saveTasks();
        renderTasks();
        showNotification('Tugas berhasil dikembalikan!', 'success');
        window.lastDeletedTask = null;
    }
}

// Fungsi untuk memperbarui jumlah tugas
function updateTaskCount() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    taskCount.textContent = `${totalTasks} kegiatan (${completedTasks} selesai)`;
}

// Fungsi untuk menampilkan/sembunyikan empty state
function toggleEmptyState() {
    if (tasks.length === 0) {
        emptyState.style.display = 'block';
        tasksList.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        tasksList.style.display = 'flex';
    }
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    // Hapus notifikasi sebelumnya jika ada
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        ${type === 'warning' ? '<button onclick="undoDelete()" class="undo-btn">Undo</button>' : ''}
    `;

    // Warna background dan teks yang soft dan elegan untuk tiap tipe notifikasi
    const colors = {
        success: { bg: 'rgba(212, 106, 126, 0.85)', text: '#fff0f5' }, // pink lembut
        error: { bg: 'rgba(219, 112, 147, 0.85)', text: '#fff0f5' },   // pink gelap tapi lembut
        warning: { bg: 'rgba(240, 182, 196, 0.85)', text: '#6b4a5a' }, // pink pastel
        info: { bg: 'rgba(244, 194, 204, 0.85)', text: '#6b4a5a' }     // pink muda
    };

    const color = colors[type] || colors.info;

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${color.bg};
        color: ${color.text};
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 15px;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
        font-weight: 600;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    `;

    const undoBtn = notification.querySelector('.undo-btn');
    if (undoBtn) {
        undoBtn.style.cssText = `
            background: rgba(255, 255, 255, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.4);
            color: ${color.text};
            padding: 5px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 0.9em;
            transition: background 0.2s ease;
        `;

        undoBtn.addEventListener('mouseenter', () => {
            undoBtn.style.background = 'rgba(255, 255, 255, 0.5)';
        });

        undoBtn.addEventListener('mouseleave', () => {
            undoBtn.style.background = 'rgba(255, 255, 255, 0.3)';
        });
    }

    document.body.appendChild(notification);

    // Hapus notifikasi setelah 3 detik
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}


// Fungsi untuk menangani keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+Enter atau Cmd+Enter untuk menambah tugas
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            addTask();
        }
        
        // Escape untuk mengosongkan input
        if (e.key === 'Escape') {
            taskInput.value = '';
            taskInput.blur();
        }
    });
}

// Fungsi untuk setup event listeners
function setupEventListeners() {
    // Event untuk tombol tambah
    addTaskBtn.addEventListener('click', addTask);
    
    // Event untuk input enter
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Event untuk input focus
    taskInput.addEventListener('focus', () => {
        taskInput.parentElement.classList.add('focused');
    });
    
    taskInput.addEventListener('blur', () => {
        taskInput.parentElement.classList.remove('focused');
    });
}

// Fungsi untuk menambahkan CSS animasi dinamis
function addDynamicStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes fadeOut {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100%);
            }
        }
        
        .input-container.focused {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .task-item {
            transition: all 0.3s ease;
        }
        
        .task-item:hover {
            transform: translateX(5px);
        }
    `;
    document.head.appendChild(style);
}

// Fungsi untuk setup responsive behavior
function setupResponsiveBehavior() {
    // Handle window resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // Optimasi layout pada resize
            renderTasks();
        }, 250);
    });
    
    // Touch device optimizations
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
        
        // Prevent zoom on double-tap
        taskInput.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
    }
}

// Fungsi inisialisasi
function init() {
    addDynamicStyles();
    loadTasks();
    setupEventListeners();
    setupKeyboardShortcuts();
    setupResponsiveBehavior();
    
    // Focus input pada load
    setTimeout(() => {
        taskInput.focus();
    }, 100);
    
    console.log('Daily Tasks App initialized successfully!');
}

// Export fungsi untuk global access
window.undoDelete = undoDelete;

// Initialize app ketika DOM siap
document.addEventListener('DOMContentLoaded', init);

// Service Worker untuk PWA (opsional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(() => {
                console.log('Service Worker registered');
            })
            .catch(() => {
                console.log('Service Worker registration failed');
            });
    });
}

// Error handling
window.addEventListener('error', (e) => {
    console.error('App error:', e.error);
    showNotification('Terjadi kesalahan pada aplikasi', 'error');
});

// Offline detection
window.addEventListener('online', () => {
    showNotification('Koneksi internet kembali', 'success');
});

window.addEventListener('offline', () => {
    showNotification('Anda sedang offline', 'warning');
});

