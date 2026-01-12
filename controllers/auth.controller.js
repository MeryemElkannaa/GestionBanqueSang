require('dotenv').config();
const db = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Champs manquants' });
    }

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Erreur serveur' });
            }

            if (results.length === 0) {
                return res.status(401).json({ message: 'Email incorrect' });
            }

            const user = results[0];
            bcrypt.compare(password, user.password_hash)
                .then(ok => {
                    if (!ok) {
                        return res.status(401).json({ message: 'Mot de passe incorrect' });
                    }

                    const token = jwt.sign(
                        {
                            id: user.id,
                            id_role: user.id_role,
                            ref_id: user.ref_id
                        },
                        process.env.JWT_SECRET,
                        { expiresIn: '2h' }
                    );

                    return res.status(200).json({
                        token,
                        id_role: user.id_role
                    });
                })
                .catch(err => {
                    console.error(err);
                    return res.status(500).json({ message: 'Erreur de vérification du mot de passe' });
                });
        }
    );
};

