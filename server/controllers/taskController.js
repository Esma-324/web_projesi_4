const Task = require('../models/Task');

// @desc    Tüm görevleri getir (opsiyonel filtreleme)
// @route   GET /api/tasks
// @query   ?completed=true|false
const getTasks = async (req, res) => {
    try {
        const filter = { user: req.user.id };
        if (req.query.completed !== undefined) {
            filter.completed = req.query.completed === 'true';
        }
        const tasks = await Task.find(filter).sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Görevler getirilirken hata oluştu', error: error.message });
    }
};

// @desc    Yeni görev oluştur
// @route   POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || title.trim() === '') {
            return res.status(400).json({ message: 'Görev başlığı zorunludur' });
        }

        const task = await Task.create({
            title: title.trim(),
            description: description ? description.trim() : '',
            user: req.user.id,
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Görev oluşturulurken hata oluştu', error: error.message });
    }
};

// @desc    Görev güncelle
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Görev bulunamadı' });
        }

        // Görevin bu kullanıcıya ait olup olmadığını kontrol et
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Bu işlem için yetkiniz yok' });
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Görev güncellenirken hata oluştu', error: error.message });
    }
};

// @desc    Görev sil
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Görev bulunamadı' });
        }

        // Görevin bu kullanıcıya ait olup olmadığını kontrol et
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Bu işlem için yetkiniz yok' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Görev başarıyla silindi', id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: 'Görev silinirken hata oluştu', error: error.message });
    }
};

module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
};
