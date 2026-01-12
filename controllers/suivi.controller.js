const db = require('../db');

exports.getAllSuivi = (req, res) => {
    db.query('SELECT * FROM Suivie_medicale', (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};


exports.getSuiviByDonneur = (req, res) => {
    const id_donneur = req.params.id_donneur;
    
    console.log('Recherche des suivis pour le donneur:', id_donneur);
    
    const sql = 'SELECT * FROM Suivie_medicale WHERE id_donneur=?';
    
    db.query(sql, [id_donneur], (err, results) => {
        if(err) {
            console.error('Erreur SQL:', err);
            return res.status(500).json({error: err.message});
        }
        
        console.log('Résultats trouvés:', results.length);
        
        if(results.length === 0) {
            return res.status(404).json({message: 'Aucun suivi trouvé pour ce donneur'});
        }
        
        res.json(results);
    });
};
 

exports.getSuiviById = (req, res) => {
    const id_donneur = req.params.id_donneur; 
    const id_medecin = req.params.id_medecin;
    db.query('SELECT * FROM Suivie_medicale WHERE id_donneur=? and id_medecin=?', [id_donneur, id_medecin], (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
};

exports.addSuivi = (req, res) => {
    const { id_donneur, id_medecin, date_consultation } = req.body;

    if (!id_donneur || !id_medecin || !date_consultation) {
        return res.status(400).json({ message: 'Tous les champs sont requis' });
    }

    const sql = `
        INSERT INTO Suivie_medicale (id_donneur, id_medecin, date_consultation)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [id_donneur, id_medecin, date_consultation], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ 
            message: 'Suivi médical ajouté', 
            id_donneur, 
            id_medecin, 
            date_consultation 
        });
    });
};

