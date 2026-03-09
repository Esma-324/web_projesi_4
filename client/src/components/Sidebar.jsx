const menuItems = [
    { id: 'dashboard', label: 'PANEL', icon: 'fi fi-rr-apps' },
    { id: 'projects', label: 'PROJELER', icon: 'fi fi-rr-folder' },
    { id: 'tasks', label: 'GÖREVLERİM', icon: 'fi fi-rr-checkbox' },
    { id: 'calendar', label: 'TAKVİM', icon: 'fi fi-rr-calendar' },
    { id: 'time', label: 'ZAMAN YÖNETİMİ', icon: 'fi fi-rr-clock-three' },
    { id: 'settings', label: 'AYARLAR', icon: 'fi fi-rr-settings' },
];

export default function Sidebar({ activePage, onPageChange }) {
    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">
                    <i className="fi fi-sr-list-check"></i>
                </div>
                <span className="sidebar-logo-text">GÖREV YÖNETİCİSİ</span>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        className={`sidebar-item ${activePage === item.id ? 'active' : ''}`}
                        onClick={() => onPageChange(item.id)}
                    >
                        <i className={item.icon}></i>
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="sidebar-user">
                <div className="sidebar-avatar">K</div>
                <div>
                    <div className="sidebar-user-name">Kullanıcı</div>
                    <div className="sidebar-user-email">kullanici@mail.com</div>
                </div>
            </div>
        </aside>
    );
}
