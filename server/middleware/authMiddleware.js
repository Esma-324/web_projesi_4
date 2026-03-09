const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

module.exports = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1]; // Bearer TOKEN

    if (!token) return res.status(401).json({ message: 'Yetkilendirme reddedildi. Token yok.' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // { id: user._id, iat: ... }
        next();
    } catch (error) {
        res.status(401).json({ message: 'Geçersiz token. Lütfen tekrar giriş yapın.' });
    }
};
