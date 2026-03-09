import { useState } from 'react';

export default function TaskForm({ onAdd }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        setLoading(true);
        try {
            await onAdd({ title: title.trim(), description: description.trim() });
            setTitle('');
            setDescription('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="card form-card">
                <div className="card-header">
                    <div className="card-title-group">
                        <i className="fi fi-rr-add"></i>
                        <h2 className="card-title">Yeni Görev Ekle</h2>
                    </div>
                </div>
                <div className="card-body">
                    <div className="form-group">
                        <label className="form-label">Başlık</label>
                        <input
                            id="task-title"
                            type="text"
                            className="form-input"
                            placeholder="Görev başlığını girin..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Açıklama (Opsiyonel)</label>
                        <textarea
                            id="task-description"
                            className="form-input"
                            placeholder="Kısa bir açıklama yazın..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <button
                        id="add-task-btn"
                        type="submit"
                        className="form-btn"
                        disabled={loading || !title.trim()}
                    >
                        {loading ? (
                            <>
                                <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div>
                                <span>Ekleniyor...</span>
                            </>
                        ) : (
                            <>
                                <i className="fi fi-rr-plus-small"></i>
                                <span>Görev Ekle</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
