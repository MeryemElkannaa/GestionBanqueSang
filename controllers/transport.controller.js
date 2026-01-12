const db = require('../db');

exports.getTransports = (req, res) => {
    db.query('SELECT * FROM Transports', (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.getTransportsByCode = (req, res) => {
    const code = req.params.code;
    db.query('SELECT * FROM Transports WHERE code_transport=?', [code], (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};


exports.addTransport = (req, res) => {
    const data = req.body;
    const sql = `
        INSERT INTO Transports 
        (code_transport, date_depart, date_arrivee, lieu_depart, lieu_destination)
        VALUES (?, ?, ?, ?, ?)
    `;
    db.query(
        sql,
        [data.code_transport, data.date_depart, data.date_arrivee, data.lieu_depart, data.lieu_destination],
        (err, result) => {
            if (err) return res.status(500).json({ message: 'Erreur SQL', error: err });
            res.json({ message: 'Transport ajouté', id: result.insertId });
        }
    );
};


exports.updateTransport = (req, res) => {
    const code = req.params.code;
    const data = req.body;
    const sql = `
        UPDATE Transports 
        SET  date_depart = ?, date_arrivee = ?, lieu_depart = ?, lieu_destination = ?
        WHERE code_transport = ?
    `;
    db.query(
        sql,
        [data.date_depart, data.date_arrivee, data.lieu_depart, data.lieu_destination, code],
        (err) => {
            if (err) return res.status(500).json({ message: 'Erreur SQL', error: err });
            res.json({ message: 'Transport mis à jour' });
        }
    );
};
