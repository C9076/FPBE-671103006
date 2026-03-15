const express = require('express')
const router = express.Router()
const connection = require('./mysql')
const e = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const bcrypt = require('bcrypt')
require('dotenv').config()
const { error } = require('console')
// import authGuard middleware
const authGuard = require('./auth-guard')

// storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let folder = 'public' //defult folder

        // แยกประเภทไฟล์
        if (file.mimetype === 'application/pdf') {
            folder += '/files'
        } else if (file.mimetype.startsWith('image/')) {
            folder += '/images'
        }

        cb(null, folder)
    }, // check file
    filename: (req, file, cb) => {
        // file rename
        const uniqueSuffix = Date.now() + '-' + Math.floor(Math.random() * 900) + 100
        cb(null, uniqueSuffix + path.extname(file.originalname))
    }
})

// Upload middleware
const upload = multer({
    storage: storage,
    limits: {fileSize: 5 * 1024 * 1024}, // จำกัดขนาดไม่เกิน 5 MB
    fileFilter: (req, file, cb) => {
        // list ของไฟล์ที่รับได้
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'image/jpg']
        if (allowedTypes.includes(file.mimetype))
            cb(null, true)
        else
            cb(new Error('Not Support File'), false)
    }
})

// สร้าง path สำหรับ upload
router.post('/upload', upload.single('myFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('Please select a file')
        }
        res.send({
            message: 'File uploaded',
            fileDetail: {
                originalName: req.file.originalname,
                newFileName: req.file.filename,
                path: req.file.path,
                size: req.file.fileSize,
                url: 'http://localhost:3000/' + req.file.destination + '/' + req.file.filename
            }
        })
    }   catch (err) {
        res.status(500).send({error: err.message})
    }
})

// C = CREATE
router.post('/', authGuard, (req, res) => {
    const adminBody = req.body;
    const sqlText = 'INSERT INTO `Admin` (`adminID`, `adminName`) VALUES (?, ?)'
    connection.query(sqlText, [adminBody.adminID, adminBody.adminName], (err, result) => {
        if (!err) {
            res.status(201).json({msg: 'Insert OK'})
        } else {
            res.status(500).json({msg: err})
        }
    })
})

// R = READ
router.get('/', authGuard, (req, res) => {
  const sqlText = 'SELECT * FROM Admin'
  connection.query(sqlText, (err, result) => {
    if (!err) {
      res.status(200).json({result: 1, data: result, user: req.user})
    } else {
      res.status(500).json({result: 0})
    }
  })
});

router.get('/:id', (req, res) => {
  const id = req.params.id
  const sqlText = 'SELECT * FROM Admin WHERE adminID = ?'
  connection.query(sqlText, [id], (err, result) => {
    if (!err) {
      if (result.length > 0) {
        res.status(200).json({result: 1, data: result})
      }else {
        res.status(404).json({result: 1})
      }
    } 
  })
});

// U = UPDATE
router.put('/:id', authGuard, (req, res) => {
    const id = req.params.id
    const editContent = req.body
    const sqlText = 'UPDATE `Admin` SET `adminName`=? WHERE `adminID` = ?'
    const update = [
        editContent.adminName,
        id
    ]
    connection.query(sqlText, update, (err, result) => {
        if (!err) {
            if (result.changedRows > 0)
                res.status(200).json({msg: 'Update OK'})
            else
                res.status(200).json({msg: 'Nothing changed'})
            console.log(result)
        } else {
            res.status(500).json({msg: err})
        }
    })
})

// D = DELETE
router.delete('/:id', authGuard, (req, res) => {
    const id = req.params.id
    const sqlText = 'DELETE FROM Admin WHERE `Admin`.`adminID` = ?'
    connection.query(sqlText, [id], (err, result) => {
        if (!err) {
            if (result.affectedRows > 0) {
                res.status(200).json({msg: 'Delete OK'})
            } else {
                res.status(404).json({msg: 'ID not found'})
            }
        } else {
            res.status(500).json({msg: err})
        }
    })
})

// hash password
router.put('/password/:id', async (req, res) => {
    const adminID = req.params.id
    const {password} = req.body

    const SECRET = process.env.SECRET
    const salt = await bcrypt.genSalt(10)
    const hashNewPassword = await bcrypt.hash(password + SECRET, salt)

    const sqlText = 'UPDATE `Admin` SET `password`=? WHERE `Admin`.`adminID` = ?'
    connection.query(sqlText, [hashNewPassword, adminID], (err, result) => {
        if (err) {
            return res.status(500).json({message: err.message})
        }

        if (result.changedRows > 0) {
            res.status(200).json({message: 'Password updated'})
        } else {
            res.status(404).json({message: 'AdminID not changed'})
        }
    })
})

module.exports = router