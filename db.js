// db.js
const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Meryem@10012005',
    database: 'banque_de_sang'
});

connection.connect(err => {
    if (err) throw err;
    console.log('Connecté à la base MySQL!');
});

module.exports = connection;
