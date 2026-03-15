require('dotenv').config();
const mysql = require ('mysql2');

const connection = mysql.createConnection ({
  host: process.env.DB_HOST, // Your MySQL host
  user: process.env.DB_USER, // Your MySQL username
  password: process.env.DB_PASSWORD, // Your MySQL password
  database: process.env.DB_NAME, // Your MySQL database name
});

connection.connect((err) => {
  if (err) {
    console.error('Error connect', err.stack);
    return;
  }
  console.log('Connected to MySQL ' + connection.threadId);
});

module.exports = connection