const db = require('../db');

exports.getAllDonneurs = (req, res) => {
    db.query('SELECT * FROM Donneurs', (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.addDonneur = (req, res) => {
    const data = req.body;
    const sql = 'INSERT INTO Donneurs (nom, prenom, sexe, age, adresse, num_telephone, groupe_sanguin, antecedents, derniere_donation, date_inscription, id_administrateur) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [data.nom, data.prenom, data.sexe, data.age, data.adresse, data.num_telephone, data.groupe_sanguin, data.antecedents, data.derniere_donation, data.date_inscription, data.id_administrateur], (err, result) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Donneur ajouté', id: result.insertId});
    });
};

exports.getDonneurById = (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM Donneurs WHERE id_donneur = ?', [id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.json(result[0]);
    });
};

exports.updateDonneur = (req, res) => {
    const id = req.params.id;
    const data = req.body;
    const sql = 'UPDATE Donneurs SET nom=?, prenom=?, sexe=?, age=?, adresse=?, num_telephone=?, groupe_sanguin=?, antecedents=?, derniere_donation=?, date_inscription=?, id_administrateur=? WHERE id_donneur=?';
    db.query(sql, [data.nom, data.prenom, data.sexe, data.age, data.adresse, data.num_telephone, data.groupe_sanguin, data.antecedents, data.derniere_donation, data.date_inscription, data.id_administrateur, id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Donneur modifié'});
    });
};

exports.deleteDonneur = (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM Donneurs WHERE id_donneur = ?', [id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({message: 'Donneur supprimé'});
    });
};
