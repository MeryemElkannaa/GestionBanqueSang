const db = require('../db');

exports.getStock = (req, res) => {
    const sql = 'SELECT groupe_sanguin, COUNT(*) as quantité FROM Poche_de_sang GROUP BY groupe_sanguin';
    db.query(sql, (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};
