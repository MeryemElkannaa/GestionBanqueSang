const db = require('../db');

exports.getAllPoches = (req, res) => {
    db.query('SELECT * FROM Poche_de_sang', (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.addPoche = (req, res) => {
    const data = req.body;
    const sql = 'INSERT INTO Poche_de_sang (id_donneur, id_infirmier, id_technicien, id_logisticien, date_prelevement, groupe_sanguin, date_expiration, resultat_test, num_stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [data.id_donneur, data.id_infirmier, data.id_technicien, data.id_logisticien, data.date_prelevement, data.groupe_sanguin, data.date_expiration, data.resultat_test, data.num_stock], (err, result) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Poche ajoutée', id: result.insertId});
    });
};

exports.getPocheById = (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM Poche_de_sang WHERE id_poche = ?', [id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.json(result[0]);
    });
};

exports.updatePoche = (req, res) => {
    const id = req.params.id;
    const data = req.body;
    const sql = 'UPDATE Poche_de_sang SET id_donneur=?, id_infirmier=?, id_technicien=?, id_logisticien=?, date_prelevement=?, groupe_sanguin=?, date_expiration=?, resultat_test=?, num_stock=? WHERE id_poche=?';
    db.query(sql, [data.id_donneur, data.id_infirmier, data.id_technicien, data.id_logisticien, data.date_prelevement, data.groupe_sanguin, data.date_expiration, data.resultat_test, data.num_stock, id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Poche modifiée'});
    });
};

exports.deletePoche = (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM Poche_de_sang WHERE id_poche = ?', [id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Poche supprimée'});
    });
};

