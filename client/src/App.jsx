import { useState, useEffect, useCallback, useRef } from 'react';
import {
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    getMe,
} from './api/taskApi';
import Sidebar from './components/Sidebar';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import FilterBar from './components/FilterBar';
import Auth from './components/Auth';

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [allTasks, setAllTasks] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activePage, setActivePage] = useState('dashboard');
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotif, setShowNotif] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [toast, setToast] = useState(null);
    const notifRef = useRef(null);

    // Authentication State
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Check initial auth status
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const userData = await getMe();
                    setUser(userData);
                } catch (err) {
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }
            setAuthLoading(false);
        };
        checkAuth();
    }, []);

    const handleAuthSuccess = (data) => {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setSettings(prev => ({ ...prev, userName: data.user.name, userEmail: data.user.email }));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setTasks([]);
        setAllTasks([]);
    };

    // Dışarı tıklayınca bildirim kapat
    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotif(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Toast göster
    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 2500);
    };

    // Bildirim ekle
    const addNotification = (text, type) => {
        const n = {
            id: Date.now(),
            text,
            type,
            time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        };
        setNotifications((prev) => [n, ...prev].slice(0, 20));
    };

    // Tüm görevleri yükle
    const loadAllTasks = useCallback(async () => {
        if (!user) return; // Kullanıcı yoksa veri çekme
        try {
            const data = await fetchTasks('all');
            setAllTasks(data);
        } catch (err) {
            console.error(err);
        }
    }, [user]);

    const loadTasks = useCallback(async () => {
        if (!user) return; // Kullanıcı yoksa veri çekme
        try {
            setLoading(true);
            setError(null);
            const data = await fetchTasks(filter);
            setTasks(data);
        } catch (err) {
            if (err.response?.status === 401) {
                handleLogout();
            } else {
                setError('Sunucuya bağlanılamadı. Backend çalıştığından emin olun.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filter, user]);

    useEffect(() => {
        if (user) {
            loadTasks();
            loadAllTasks();
        }
    }, [loadTasks, loadAllTasks, user]);

    const handleAdd = async (taskData) => {
        try {
            const newTask = await createTask(taskData);
            if (filter === 'completed') {
                await loadTasks();
            } else {
                setTasks((prev) => [newTask, ...prev]);
            }
            await loadAllTasks();
            addNotification(`"${newTask.title}" görevi eklendi`, 'blue');
        } catch (err) {
            console.error(err);
        }
    };

    const handleToggle = async (id, completed) => {
        try {
            const updated = await updateTask(id, { completed });
            if (filter === 'all') {
                setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
            } else {
                await loadTasks();
            }
            await loadAllTasks();
            addNotification(
                `"${updated.title}" ${completed ? 'tamamlandı' : 'bekleyene alındı'}`,
                completed ? 'green' : 'orange'
            );
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        const task = tasks.find((t) => t._id === id);
        try {
            await deleteTask(id);
            setTasks((prev) => prev.filter((t) => t._id !== id));
            await loadAllTasks();
            if (task) addNotification(`"${task.title}" görevi silindi`, 'red');
        } catch (err) {
            console.error(err);
        }
    };

    // Arama filtresi - tüm sayfalarda çalışır
    const getFilteredTasks = (taskList) => {
        if (!searchQuery.trim()) return taskList;
        const q = searchQuery.toLowerCase();
        return taskList.filter(
            (t) => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q))
        );
    };

    const filteredTasks = getFilteredTasks(tasks);

    const taskCounts = {
        all: allTasks.length,
        completed: allTasks.filter((t) => t.completed).length,
        pending: allTasks.filter((t) => !t.completed).length,
    };

    const today = new Date();
    const dateString = today.toLocaleDateString('tr-TR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    const pageTitles = {
        dashboard: 'Gösterge Paneli', projects: 'Projeler', tasks: 'Görevlerim',
        calendar: 'Takvim', time: 'Zaman Yönetimi', settings: 'Ayarlar',
    };
    const pageIcons = {
        dashboard: 'fi fi-rr-apps', projects: 'fi fi-rr-folder', tasks: 'fi fi-rr-checkbox',
        calendar: 'fi fi-rr-calendar', time: 'fi fi-rr-clock-three', settings: 'fi fi-rr-settings',
    };

    // ======== GÖREV KARTI ========
    const renderTaskCard = (tasksList) => (
        <div className="card">
            <div className="card-header">
                <div className="card-title-group">
                    <i className="fi fi-rr-checkbox"></i>
                    <h2 className="card-title">Görevlerim</h2>
                    <span className="card-count">({taskCounts.all})</span>
                </div>
            </div>
            <FilterBar activeFilter={filter} onFilterChange={setFilter} taskCounts={taskCounts} />
            {error && (
                <div className="error-box"><i className="fi fi-rr-exclamation"></i><span>{error}</span></div>
            )}
            <TaskList tasks={tasksList} onToggle={handleToggle} onDelete={handleDelete} loading={loading} />
        </div>
    );

    // ======== PANEL ========
    const renderDashboard = () => (
        <>
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon blue"><i className="fi fi-rr-layers"></i></div>
                    <div><div className="stat-number blue">{taskCounts.all}</div><div className="stat-label">Toplam Görev</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><i className="fi fi-rr-check-circle"></i></div>
                    <div><div className="stat-number green">{taskCounts.completed}</div><div className="stat-label">Tamamlanan</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon orange"><i className="fi fi-rr-hourglass-end"></i></div>
                    <div><div className="stat-number orange">{taskCounts.pending}</div><div className="stat-label">Bekleyen</div></div>
                </div>
            </div>
            <div className="main-grid">
                <div><TaskForm onAdd={handleAdd} /></div>
                <div>{renderTaskCard(filteredTasks)}</div>
            </div>
        </>
    );

    // ======== PROJELER ========
    const renderProjectsPage = () => {
        const completedTasks = getFilteredTasks(allTasks.filter((t) => t.completed));
        const pendingTasks = getFilteredTasks(allTasks.filter((t) => !t.completed));
        const completionRate = allTasks.length > 0 ? Math.round((allTasks.filter(t => t.completed).length / allTasks.length) * 100) : 0;

        return (
            <>
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon orange"><i className="fi fi-rr-rocket-lunch"></i></div>
                        <div><div className="stat-number orange">{allTasks.length}</div><div className="stat-label">Aktif Görevler</div></div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green"><i className="fi fi-rr-chart-pie-alt"></i></div>
                        <div><div className="stat-number green">%{completionRate}</div><div className="stat-label">Tamamlanma Oranı</div></div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon blue"><i className="fi fi-rr-flag-alt"></i></div>
                        <div><div className="stat-number blue">{pendingTasks.length}</div><div className="stat-label">Kalan Görev</div></div>
                    </div>
                </div>

                <div className="projects-grid">
                    {/* Tamamlanan */}
                    <div className="card project-card">
                        <div className="card-header">
                            <div className="card-title-group">
                                <div className="project-icon green"><i className="fi fi-rr-check-circle"></i></div>
                                <div>
                                    <h2 className="card-title">Tamamlanan Görevler</h2>
                                    <p className="project-subtitle">{completedTasks.length} görev</p>
                                </div>
                            </div>
                            <span className="project-badge completed-badge">TAMAMLANDI</span>
                        </div>
                        <div className="card-body">
                            <div className="project-task-list">
                                {completedTasks.length === 0 ? (
                                    <p className="project-empty">Henüz tamamlanan görev yok</p>
                                ) : completedTasks.slice(0, 5).map((task, i) => (
                                    <div key={task._id} className="project-task-row">
                                        <span className="task-number">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="project-task-name done">{task.title}</span>
                                        <i className="fi fi-sr-check-circle" style={{ color: '#22c55e', fontSize: '14px' }}></i>
                                    </div>
                                ))}
                            </div>
                            {completedTasks.length > 5 && <p className="project-more">+{completedTasks.length - 5} görev daha</p>}
                        </div>
                    </div>

                    {/* Devam Eden */}
                    <div className="card project-card">
                        <div className="card-header">
                            <div className="card-title-group">
                                <div className="project-icon orange"><i className="fi fi-rr-flame"></i></div>
                                <div>
                                    <h2 className="card-title">Devam Eden Görevler</h2>
                                    <p className="project-subtitle">{pendingTasks.length} görev</p>
                                </div>
                            </div>
                            <span className="project-badge pending-badge">AKTİF</span>
                        </div>
                        <div className="card-body">
                            <div className="project-task-list">
                                {pendingTasks.length === 0 ? (
                                    <p className="project-empty">Tüm görevler tamamlandı!</p>
                                ) : pendingTasks.slice(0, 5).map((task, i) => (
                                    <div key={task._id} className="project-task-row">
                                        <span className="task-number">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="project-task-name">{task.title}</span>
                                        <button className="task-toggle" onClick={() => handleToggle(task._id, true)} title="Tamamla"></button>
                                    </div>
                                ))}
                            </div>
                            {pendingTasks.length > 5 && <p className="project-more">+{pendingTasks.length - 5} görev daha</p>}
                        </div>
                    </div>
                </div>
            </>
        );
    };

    // ======== GÖREVLERİM ========
    const renderTasksPage = () => (
        <div className="main-grid">
            <div><TaskForm onAdd={handleAdd} /></div>
            <div>{renderTaskCard(filteredTasks)}</div>
        </div>
    );

    // ======== TAKVİM ========
    const renderCalendarPage = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        const monthName = now.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
        const todayDate = now.getDate();
        const dayNames = ['Pzr', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

        const tasksByDate = {};
        allTasks.forEach((task) => {
            const d = new Date(task.createdAt);
            if (d.getMonth() === month && d.getFullYear() === year) {
                const key = d.getDate();
                if (!tasksByDate[key]) tasksByDate[key] = [];
                tasksByDate[key].push(task);
            }
        });

        const cells = [];
        for (let i = 0; i < firstDay; i++) cells.push(<div key={`e-${i}`} className="calendar-cell empty"></div>);
        for (let d = 1; d <= daysInMonth; d++) {
            const hasTask = tasksByDate[d] && tasksByDate[d].length > 0;
            cells.push(
                <div key={d} className={`calendar-cell ${d === todayDate ? 'today' : ''} ${hasTask ? 'has-task' : ''}`}>
                    {d}
                    {hasTask && <div className="calendar-dot"></div>}
                </div>
            );
        }

        const pendingTasks = getFilteredTasks(allTasks.filter((t) => !t.completed));
        const completedTasks = getFilteredTasks(allTasks.filter((t) => t.completed));

        return (
            <div className="calendar-layout">
                <div className="card">
                    <div className="card-header">
                        <div className="card-title-group"><i className="fi fi-rr-calendar"></i><h2 className="card-title">{monthName}</h2></div>
                    </div>
                    <div className="card-body">
                        <div className="calendar-grid">
                            {dayNames.map((dn) => <div key={dn} className="calendar-day-name">{dn}</div>)}
                            {cells}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="card" style={{ marginBottom: '16px' }}>
                        <div className="card-header">
                            <div className="card-title-group"><i className="fi fi-rr-flame"></i><h2 className="card-title">Bekleyen Görevler</h2><span className="card-count">({pendingTasks.length})</span></div>
                        </div>
                        <div>
                            {pendingTasks.length === 0 ? (
                                <div className="task-list-empty" style={{ padding: '24px' }}>
                                    <div className="task-list-empty-icon"><i className="fi fi-rr-trophy"></i></div>
                                    <p className="task-list-empty-title">Tüm görevler tamamlandı!</p>
                                </div>
                            ) : pendingTasks.slice(0, 6).map((task, i) => (
                                <div key={task._id} className="task-item">
                                    <span className="task-number">{String(i + 1).padStart(2, '0')}</span>
                                    <div className="task-content"><p className="task-title">{task.title}</p></div>
                                    <span className="task-badge pending">Bekliyor</span>
                                    <button className="task-toggle" onClick={() => handleToggle(task._id, true)} title="Tamamla"></button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <div className="card-title-group"><i className="fi fi-rr-check-circle"></i><h2 className="card-title">Tamamlananlar</h2><span className="card-count">({completedTasks.length})</span></div>
                        </div>
                        <div>
                            {completedTasks.length === 0 ? (
                                <div className="task-list-empty" style={{ padding: '24px' }}>
                                    <div className="task-list-empty-icon"><i className="fi fi-rr-clipboard-list"></i></div>
                                    <p className="task-list-empty-title">Henüz tamamlanan görev yok</p>
                                </div>
                            ) : completedTasks.slice(0, 4).map((task, i) => (
                                <div key={task._id} className="task-item">
                                    <span className="task-number">{String(i + 1).padStart(2, '0')}</span>
                                    <div className="task-content"><p className="task-title">{task.title}</p></div>
                                    <span className="task-badge completed">Tamamlandı</span>
                                    <button className="task-toggle checked" onClick={() => handleToggle(task._id, false)} title="Bekleyene çevir">
                                        <i className="fi fi-rr-check"></i>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // ======== ZAMAN YÖNETİMİ ========
    const renderTimePage = () => {
        const completedCount = allTasks.filter((t) => t.completed).length;
        const pendingCount = allTasks.filter((t) => !t.completed).length;
        const completionRate = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;

        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            const dayLabel = d.toLocaleDateString('tr-TR', { weekday: 'short' });
            const count = allTasks.filter((t) => {
                const td = new Date(t.createdAt);
                return td.getDate() === d.getDate() && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
            }).length;
            last7Days.push({ label: dayLabel, count });
        }
        const maxCount = Math.max(...last7Days.map((d) => d.count), 1);

        return (
            <>
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon blue"><i className="fi fi-rr-chart-histogram"></i></div>
                        <div><div className="stat-number blue">%{completionRate}</div><div className="stat-label">Verimlilik Oranı</div></div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green"><i className="fi fi-rr-check-double"></i></div>
                        <div><div className="stat-number green">{completedCount}</div><div className="stat-label">Tamamlanan</div></div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon orange"><i className="fi fi-rr-alarm-clock"></i></div>
                        <div><div className="stat-number orange">{pendingCount}</div><div className="stat-label">Bekleyen</div></div>
                    </div>
                </div>

                <div className="time-grid">
                    <div className="card">
                        <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-chart-histogram"></i><h2 className="card-title">Son 7 Gün</h2></div></div>
                        <div className="card-body">
                            <div className="chart-container">
                                {last7Days.map((day, i) => (
                                    <div key={i} className="chart-bar-group">
                                        <div className="chart-bar-wrapper">
                                            <div className="chart-bar" style={{ height: `${(day.count / maxCount) * 100}%` }}>
                                                {day.count > 0 && <span className="chart-bar-value">{day.count}</span>}
                                            </div>
                                        </div>
                                        <span className="chart-bar-label">{day.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-stats"></i><h2 className="card-title">Verimlilik Özeti</h2></div></div>
                        <div className="card-body">
                            <div className="donut-container">
                                <svg viewBox="0 0 120 120" className="donut-chart">
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="#f3f4f6" strokeWidth="10" />
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="#f97316" strokeWidth="10" strokeLinecap="round"
                                        strokeDasharray={`${completionRate * 3.14} ${314 - completionRate * 3.14}`}
                                        strokeDashoffset="78.5" style={{ transition: 'stroke-dasharray 0.5s ease' }} />
                                </svg>
                                <div className="donut-center"><span className="donut-value">%{completionRate}</span><span className="donut-label">Tamamlanan</span></div>
                            </div>
                            <div className="time-detail-list">
                                <div className="time-detail-row"><div className="time-detail-dot" style={{ background: '#22c55e' }}></div><span className="time-detail-label">Tamamlanan</span><span className="time-detail-value">{completedCount} görev</span></div>
                                <div className="time-detail-row"><div className="time-detail-dot" style={{ background: '#f97316' }}></div><span className="time-detail-label">Bekleyen</span><span className="time-detail-value">{pendingCount} görev</span></div>
                                <div className="time-detail-row"><div className="time-detail-dot" style={{ background: '#3b82f6' }}></div><span className="time-detail-label">Toplam</span><span className="time-detail-value">{allTasks.length} görev</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ marginTop: '24px' }}>
                    <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-time-past"></i><h2 className="card-title">Son Eklenen Görevler</h2></div></div>
                    <div>
                        {allTasks.length === 0 ? (
                            <div className="task-list-empty" style={{ padding: '24px' }}><div className="task-list-empty-icon"><i className="fi fi-rr-time-past"></i></div><p className="task-list-empty-title">Henüz görev eklenmedi</p></div>
                        ) : allTasks.slice(0, 5).map((task, i) => (
                            <div key={task._id} className="task-item">
                                <span className="task-number">{String(i + 1).padStart(2, '0')}</span>
                                <div className="task-content">
                                    <p className={`task-title ${task.completed ? 'completed' : ''}`}>{task.title}</p>
                                    <p className="task-desc">{new Date(task.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                <span className={`task-badge ${task.completed ? 'completed' : 'pending'}`}>{task.completed ? 'Tamamlandı' : 'Bekliyor'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </>
        );
    };

    // ======== AYARLAR ========
    const [settings, setSettings] = useState({
        emailNotif: true, taskRemind: true, lightTheme: true,
        userName: 'Kullanıcı', userEmail: 'kullanici@mail.com',
    });

    const toggleSetting = (key) => {
        setSettings((prev) => {
            const newVal = !prev[key];
            addNotification(`${key === 'emailNotif' ? 'E-posta bildirimleri' : key === 'taskRemind' ? 'Görev hatırlatmaları' : 'Açık tema'} ${newVal ? 'açıldı' : 'kapatıldı'}`, 'blue');
            return { ...prev, [key]: newVal };
        });
    };

    const handleSaveProfile = () => {
        showToast('Profil bilgileri kaydedildi!');
        addNotification('Profil bilgileri güncellendi', 'green');
    };

    const renderSettingsPage = () => (
        <div className="settings-layout">
            <div className="card">
                <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-user"></i><h2 className="card-title">Profil Bilgileri</h2></div></div>
                <div className="card-body">
                    <div className="settings-profile-top">
                        <div className="settings-avatar">{settings.userName.charAt(0).toUpperCase()}</div>
                        <div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e1e2d' }}>{settings.userName || user?.name}</h3>
                            <p style={{ fontSize: '12px', color: '#9ca3af' }}>{settings.userEmail || user?.email}</p>
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Ad Soyad</label>
                        <input className="form-input" type="text" value={settings.userName || user?.name || ''} onChange={(e) => setSettings((p) => ({ ...p, userName: e.target.value }))} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">E-posta</label>
                        <input className="form-input" type="email" value={settings.userEmail || user?.email || ''} onChange={(e) => setSettings((p) => ({ ...p, userEmail: e.target.value }))} />
                    </div>
                    <button className="form-btn" style={{ marginTop: '4px' }} onClick={handleSaveProfile}>
                        <i className="fi fi-rr-disk"></i><span>Kaydet</span>
                    </button>
                </div>
            </div>

            <div>
                {/* Çıkış Yap Card */}
                <div className="card" style={{ marginBottom: '16px' }}>
                    <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-exit"></i><h2 className="card-title">Oturum</h2></div></div>
                    <div className="card-body">
                        <button className="auth-btn" onClick={handleLogout} style={{ background: '#ef4444', marginTop: 0 }}>
                            <i className="fi fi-rr-sign-out-alt"></i><span>Çıkış Yap</span>
                        </button>
                    </div>
                </div>
                <div className="card" style={{ marginBottom: '16px' }}>
                    <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-bell"></i><h2 className="card-title">Bildirimler</h2></div></div>
                    <div className="card-body">
                        <div className="settings-toggle-row">
                            <span className="settings-toggle-label">E-posta Bildirimleri</span>
                            <div className={`toggle-switch ${settings.emailNotif ? 'active' : ''}`} onClick={() => toggleSetting('emailNotif')}><div className="toggle-knob"></div></div>
                        </div>
                        <div className="settings-toggle-row">
                            <span className="settings-toggle-label">Görev Hatırlatmaları</span>
                            <div className={`toggle-switch ${settings.taskRemind ? 'active' : ''}`} onClick={() => toggleSetting('taskRemind')}><div className="toggle-knob"></div></div>
                        </div>
                    </div>
                </div>
                <div className="card" style={{ marginBottom: '16px' }}>
                    <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-paint-brush"></i><h2 className="card-title">Görünüm</h2></div></div>
                    <div className="card-body">
                        <div className="settings-toggle-row">
                            <span className="settings-toggle-label">Açık Tema</span>
                            <div className={`toggle-switch ${settings.lightTheme ? 'active' : ''}`} onClick={() => toggleSetting('lightTheme')}><div className="toggle-knob"></div></div>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="card-header"><div className="card-title-group"><i className="fi fi-rr-info"></i><h2 className="card-title">Hakkında</h2></div></div>
                    <div className="card-body">
                        <div className="about-info">
                            <div className="about-row"><span className="about-label">Uygulama</span><span className="about-value">Görev Yöneticisi v1.0</span></div>
                            <div className="about-row"><span className="about-label">Teknoloji</span><span className="about-value">React + Express + MongoDB</span></div>
                            <div className="about-row"><span className="about-label">Toplam Görev</span><span className="about-value">{allTasks.length}</span></div>
                            <div className="about-row"><span className="about-label">Tamamlanan</span><span className="about-value">{taskCounts.completed}</span></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // ======== AKTİF SAYFA ========
    const renderContent = () => {
        switch (activePage) {
            case 'dashboard': return renderDashboard();
            case 'tasks': return renderTasksPage();
            case 'projects': return renderProjectsPage();
            case 'calendar': return renderCalendarPage();
            case 'time': return renderTimePage();
            case 'settings': return renderSettingsPage();
            default: return renderDashboard();
        }
    };

    if (authLoading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f5f6fa' }}>Yükleniyor...</div>;

    if (!user) return <Auth onAuthSuccess={handleAuthSuccess} />;

    return (
        <>
            <Sidebar activePage={activePage} onPageChange={setActivePage} />

            <main className="main">
                <header className="topbar">
                    <div className="search-box">
                        <i className="fi fi-rr-search"></i>
                        <input type="text" placeholder="Görev ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '12px' }}>
                                <i className="fi fi-rr-cross-small"></i>
                            </button>
                        )}
                    </div>
                    <div className="topbar-right">
                        {/* Bildirim butonu ve dropdown */}
                        <div className="notif-wrapper" ref={notifRef}>
                            <button className="topbar-btn" onClick={() => setShowNotif(!showNotif)}>
                                <i className="fi fi-rr-bell"></i>
                                {notifications.length > 0 && <span className="notif-badge">{notifications.length > 9 ? '9+' : notifications.length}</span>}
                            </button>
                            {showNotif && (
                                <div className="notif-dropdown">
                                    <div className="notif-header">
                                        <span className="notif-title">Bildirimler</span>
                                        {notifications.length > 0 && (
                                            <button className="notif-clear" onClick={() => { setNotifications([]); }}>Temizle</button>
                                        )}
                                    </div>
                                    <div className="notif-list">
                                        {notifications.length === 0 ? (
                                            <div className="notif-empty">Bildirim yok</div>
                                        ) : notifications.map((n) => (
                                            <div key={n.id} className="notif-item">
                                                <div className={`notif-icon ${n.type}`}>
                                                    <i className={`fi fi-rr-${n.type === 'green' ? 'check' : n.type === 'red' ? 'trash' : n.type === 'orange' ? 'clock-three' : 'bell'}`}></i>
                                                </div>
                                                <div>
                                                    <div className="notif-text">{n.text}</div>
                                                    <div className="notif-time">{n.time}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="topbar-avatar"><i className="fi fi-rr-user"></i></div>
                    </div>
                </header>

                <div className="content">
                    <div className="page-header">
                        <h1 className="page-title">
                            <i className={pageIcons[activePage]} style={{ marginRight: '10px', fontSize: '20px' }}></i>
                            {pageTitles[activePage]}
                        </h1>
                        <p className="page-date">{dateString}</p>
                    </div>
                    {renderContent()}
                </div>

                <footer className="app-footer">Görev Yöneticisi &copy; {new Date().getFullYear()} — React + Express + MongoDB</footer>
            </main>

            {/* Toast */}
            {toast && (
                <div className="toast"><i className="fi fi-rr-check-circle"></i>{toast}</div>
            )}
        </>
    );
}
