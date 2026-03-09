import { useState } from 'react';

export default function TaskItem({ task, onToggle, onDelete, index }) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isToggling, setIsToggling] = useState(false);

    const handleToggle = async () => {
        setIsToggling(true);
        try {
            await onToggle(task._id, !task.completed);
        } finally {
            setIsToggling(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onDelete(task._id);
        } catch {
            setIsDeleting(false);
        }
    };

    return (
        <div className="task-item" style={{ opacity: isDeleting ? 0.3 : 1 }}>
            <span className="task-number">{String(index + 1).padStart(2, '0')}</span>

            <div className="task-content">
                <p className={`task-title ${task.completed ? 'completed' : ''}`}>
                    {task.title}
                </p>
                {task.description && (
                    <p className="task-desc">{task.description}</p>
                )}
            </div>

            <span className={`task-badge ${task.completed ? 'completed' : 'pending'}`}>
                {task.completed ? 'Tamamlandı' : 'Bekliyor'}
            </span>

            <button
                id={`toggle-${task._id}`}
                className={`task-toggle ${task.completed ? 'checked' : ''}`}
                onClick={handleToggle}
                disabled={isToggling}
                title={task.completed ? 'Bekleyene çevir' : 'Tamamla'}
            >
                {task.completed && <i className="fi fi-rr-check"></i>}
            </button>

            <button
                id={`delete-${task._id}`}
                className="task-delete"
                onClick={handleDelete}
                disabled={isDeleting}
                title="Sil"
            >
                <i className="fi fi-rr-trash"></i>
            </button>
        </div>
    );
}
