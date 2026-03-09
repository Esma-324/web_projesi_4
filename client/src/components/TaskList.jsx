import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggle, onDelete, loading }) {
    if (loading) {
        return (
            <div className="task-loading">
                <div className="spinner"></div>
                <p className="loading-text">Görevler yükleniyor...</p>
            </div>
        );
    }

    if (tasks.length === 0) {
        return (
            <div className="task-list-empty">
                <div className="task-list-empty-icon">
                    <i className="fi fi-rr-clipboard-list"></i>
                </div>
                <p className="task-list-empty-title">Henüz görev bulunmuyor</p>
                <p className="task-list-empty-desc">Soldaki formu kullanarak yeni bir görev ekleyin</p>
            </div>
        );
    }

    return (
        <div>
            {tasks.map((task, index) => (
                <TaskItem
                    key={task._id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    index={index}
                />
            ))}
        </div>
    );
}
