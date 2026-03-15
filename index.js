const express = require('express')
const bodyParser = require('body-parser')
const admin = require('./admin')
const car = require('./car')
const cors = require('cors')
const app = express()
const port = 3000

const corsOptions = {
  origin: 'http://localhost:4200',
  methods: 'GET, POST, PUT, DELETE',
  allowHeaders: ['Content-Type', 'authorization'],
  optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
}
  
app.use(cors(corsOptions))

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({extended: true}))
app.use('/admin', admin)
app.use('/car', car)
app.use('/public', express.static('public'))

const connection = require('./mysql')
require('dotenv').config()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')


// API FOR LOGIN
app.post('/login', (req, res) => {
  const {adminID, password} = req.body
  const sqlText = 'SELECT * FROM Admin WHERE adminID = ?'

  connection.query(sqlText, [adminID], async (err, result) => {
    if (err) {
      return res.status(500).json({message: err.message})
    } 

    //check 404
    if (result.length === 0) {
      return res.status(404).json({message: 'AdminID not found'})
    }

    const admin = result[0]

    //check password
    // if (password === admin.password) {
    //   res.status(200).json({message: 'Login successful'})
    // } else {
    //   res.status(400).json({message: 'Invalid credentials'})
    // }

    const SECRET = process.env.SECRET
    const isMatch = await bcrypt.compare(password + SECRET, admin.password);
    if (!isMatch) {
      return res.status(400).json({message: 'Invalid credentials'});
    }

    // create JWT token
    const token = jwt.sign({ id: admin.adminID}, process.env.JWT_SECRET, {expiresIn: '1h'})

    res.status(200).json({message: 'Login successful', token: token})
  })
})

// const pool = mysql.createPool(dbconfig, () => {
//     console.log('MySQL')
// })

// app.get('/teacher', (req, res) => {
//     const sqlString = 'SELECT * FROM teacher'
//     const data = pool.query(sqlString)
//     console.log(data)
//     res.send('OK.')
// })

app.get('/', (req, res) => {
  res.status(200).send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
