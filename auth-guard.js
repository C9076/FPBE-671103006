// Midleware ขอดูบัตรผ่าน
const jwt = require('jsonwebtoken')
require('dotenv').config()

const SECRET_KEY = process.env.JWT_SECRET

// next ทำไห้เป็น middleware ต
const authGuard = (req, res, next) => {
    //ดึง token จาก header
    const authHeader = req.headers['authorization']

    const token = authHeader && authHeader.split(' ')[1]

    //กรณีไม่มี token ส่งมา
    if (!token) {
        return res.status(401).json({message: 'No token found'})
    }

    // check token
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({message: 'Token Error'})
        }

        // ผ่านทุกอย่าง
        req.user = user
        next()
    })
} 

module.exports = authGuard