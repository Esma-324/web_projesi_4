const filters = [
    { key: 'all', label: 'Hepsi', icon: 'fi fi-rr-list' },
    { key: 'pending', label: 'Devam Edenler', icon: 'fi fi-rr-clock-three' },
    { key: 'completed', label: 'Tamamlananlar', icon: 'fi fi-rr-check-double' },
];

export default function FilterBar({ activeFilter, onFilterChange, taskCounts }) {
    return (
        <div className="filter-bar">
            {filters.map(({ key, label, icon }) => {
                const isActive = activeFilter === key;
                const count = taskCounts[key] ?? 0;

                return (
                    <button
                        key={key}
                        id={`filter-${key}`}
                        className={`filter-btn ${isActive ? 'active' : ''}`}
                        onClick={() => onFilterChange(key)}
                    >
                        <i className={icon}></i>
                        <span>{label}</span>
                        <span className="filter-count">{count}</span>
                    </button>
                );
            })}
        </div>
    );
}
