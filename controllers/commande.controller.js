const db = require('../db');

exports.getCommandes = (req, res) => {
    db.query('SELECT * FROM Commandes', (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.getCommandeById = (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM Commandes WHERE id_commande=?', [id], (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.addCommande = (req, res) => {
    const data = req.body;
    const sql = `
        INSERT INTO Commandes 
        (id_commande, id_logisticien, date_commande, nom_hopital, type, quantitée, date_prevue)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(
        sql,
        [
            data.id_commande,
            data.id_logisticien,
            data.date_commande,
            data.nom_hopital,
            data.type,
            data.quantitée,
            data.date_prevue
        ],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ message: 'Commande ajoutée', id: result.insertId });
        }
    );
};

exports.deleteCommande = (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM Commandes WHERE id_commande = ?', [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: 'Commande supprimée' });
    });
};
