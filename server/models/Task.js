const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        title: {
            type: String,
            required: [true, 'Görev başlığı zorunludur'],
            trim: true,
            maxlength: [100, 'Başlık en fazla 100 karakter olabilir'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Açıklama en fazla 500 karakter olabilir'],
            default: '',
        },
        completed: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Task', taskSchema);
