const apiBase = "http://localhost:3000";
const token = localStorage.getItem("token");
const role = localStorage.getItem("roleName");

if (!token) {
    window.location.href = "login.html";
}

document.getElementById("roleLabel").textContent = role;

// --------- Gestion affichage UI ---------
const hide = id => document.getElementById(id).style.display = "none";

if (role !== "ADMIN") hide("adminSection");
if (role == "ADMIN") hide("pocheAjout");
if (role == "ADMIN") hide("transportAjout");
if (role == "ADMIN") hide("updateTransport");
if (role == "ADMIN") hide("commandeAjout");
if (["TECHNICIEN", "ADMIN"].includes(role)) hide("pocheAjout");
if (role == "MEDECIN") hide("suiviAjout");
if (!["INFIRMIER", "TECHNICIEN", "ADMIN"].includes(role)) hide("pocheSection");
if (!["ADMIN", "MEDECIN"].includes(role)) hide("medecinSection");
if (!["ADMIN", "TECHNICIEN"].includes(role)) hide("stockSection");
if (!["ADMIN", "LOGISTICIEN"].includes(role)) hide("logistiqueSection");

const PERMISSIONS = {
    POCHE_DETAIL: "poche:detail",
    POCHE_UPDATE: "poche:update",
    POCHE_DELETE: "poche:delete",
    SUIVI_DETAIL: "suivi:detail",
    TRANSPORT_DETAIL: "transport:detail",
    TRANSPORT_UPDATE: "transport:update",
    COMMANDE_DETAIL: "commande:detail",
    COMMANDE_DELETE: "commande:delete",
};

const ROLE_PERMISSIONS = {
    ADMIN: [
        "poche:detail",
        "poche:update",
        "poche:delete",
        "suivi:detail",
        "transport:detail",
        "commande:detail",
        "commande:delete"
    ],

    MEDECIN: [
        "suivi:detail",
    ],

    INFIRMIER: [
        "poche:detail"
    ],

    TECHNICIEN: [
        "poche:detail",
    ],

    LOGISTICIEN: [
        "transport:create",
        "transport:detail",
        "transport:update",
        "commande:detail"
    ]
};

function hasPermission(permission) {
    const role = localStorage.getItem("roleName");
    if (!role) return false;

    return ROLE_PERMISSIONS[role]?.includes(permission);
}

function applyPermissions() {
    document.querySelectorAll("[data-permission]").forEach(el => {
        const permission = el.dataset.permission;
        if (!hasPermission(permission)) {
            el.remove();
        }
    });
}
document.addEventListener("DOMContentLoaded", applyPermissions);


// --------- Helper fetch sécurisé ---------
function secureFetch(url, options = {}) {
    if (!token) {
        logout();
        return Promise.reject(new Error("Pas de token"));
    }
    return fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(async res => {
        if (res.status === 401) {
            alert("Session expirée");
            logout();
            throw new Error("Unauthorized");
        }
        if (res.status === 403) {
            throw new Error("Accès refusé");
        }
        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            throw new Error(error.message || `Erreur ${res.status}`);
        }
        return res.json();
    });
}

// --------- Gestion des formulaires et modales ---------
function toggleForm(formId) {
    const form = document.getElementById(formId);
    form.classList.toggle('active');
    if (!form.classList.contains('active')) {
        const formElement = form.querySelector('form');
        if (formElement) formElement.reset();
    }
}

function closeModal() {
    const modal = document.getElementById('detailsModal');

    if (!modal) {
        return;
    }
    modal.classList.remove('active');
    const modalContent = document.getElementById('modalContent');
    if (modalContent) {
        modalContent.innerHTML = "";
    }
}

function showModal(title, content) {
    const modal = document.getElementById('detailsModal');
    const modalContent = document.getElementById('modalContent');
    if (!modal || !modalContent) {
        console.error("Modal ou contenu introuvable dans le DOM");
        return;
    }
    modalContent.innerHTML = `<h2>${title}</h2>${content}`;
    modal.classList.add('active');
}

// ================= DONNEURS =================

function getDonneurs() {
    secureFetch(`${apiBase}/donneurs`)
        .then(data => {
            if (!Array.isArray(data)) throw new Error("Format inattendu");
            const ul = document.getElementById("donneursList");
            ul.innerHTML = "";
            if (data.length === 0) {
                ul.innerHTML = '<div class="empty-state">Aucun donneur enregistré</div>';
                return;
            }
            data.forEach(d => {
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <strong>${d.nom} ${d.prenom}</strong> 
                        <span class="badge badge-blood">${d.groupe_sanguin}</span>
                        <br><small>ID: ${d.id_donneur} | Âge: ${d.age} ans | Tel: ${d.num_telephone || 'N/A'}</small>
                    </div>
                    <div class="actions">
                        <button class="small" onclick="showDonneurDetails(${d.id_donneur})">Détails</button>
                        <button class="small warning" onclick="showUpdateDonneurForm(${d.id_donneur})">Modifier</button>
                        <button class="small danger" onclick="deleteDonneur(${d.id_donneur})">Supprimer</button>
                    </div>
                `;
                ul.appendChild(li);
            });
        })
        .catch(err => alert(err.message));
}

function showDonneurDetails(id) {
    secureFetch(`${apiBase}/donneurs/${id}`)
        .then(donneur => {
            const content = `
                <div class="detail-row">
                    <div class="detail-label">ID Donneur:</div>
                    <div class="detail-value">${donneur.id_donneur}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Nom complet:</div>
                    <div class="detail-value"><strong>${donneur.nom} ${donneur.prenom}</strong></div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Sexe:</div>
                    <div class="detail-value">${donneur.sexe === 'M' ? 'Masculin' : 'Féminin'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Âge:</div>
                    <div class="detail-value">${donneur.age} ans</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Groupe sanguin:</div>
                    <div class="detail-value"><span class="badge badge-blood">${donneur.groupe_sanguin}</span></div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Adresse:</div>
                    <div class="detail-value">${donneur.adresse || 'N/A'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Téléphone:</div>
                    <div class="detail-value">${donneur.num_telephone || 'N/A'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Antécédents:</div>
                    <div class="detail-value">${donneur.antecedents || 'Aucun'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Dernière donation:</div>
                    <div class="detail-value">${donneur.derniere_donation}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date d'inscription:</div>
                    <div class="detail-value">${donneur.date_inscription}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Administrateur:</div>
                    <div class="detail-value">ID ${donneur.id_administrateur || 'N/A'}</div>
                </div>
            `;
            showModal('Détails du Donneur', content);
        })
        .catch(err => alert(err.message));
}

function submitAddDonneur(e) {
    e.preventDefault();
    const age = parseInt(document.getElementById('donneur_age').value, 10);
    const idAdmin = parseInt(document.getElementById('donneur_admin').value, 10);
    if (Number.isNaN(age) || Number.isNaN(idAdmin)) {
        alert("Âge ou administrateur invalide");
        return;
    }
    const data = {
        nom: document.getElementById('donneur_nom').value.trim(),
        prenom: document.getElementById('donneur_prenom').value.trim(),
        sexe: document.getElementById('donneur_sexe').value,
        age,
        adresse: document.getElementById('donneur_adresse').value.trim(),
        num_telephone: document.getElementById('donneur_tel').value.trim(),
        groupe_sanguin: document.getElementById('donneur_groupe').value,
        antecedents: document.getElementById('donneur_antecedents').value.trim(),
        derniere_donation: document.getElementById('donneur_derniere_donation').value,
        date_inscription: document.getElementById('donneur_date_inscription').value,
        id_administrateur: idAdmin
    };
    secureFetch(`${apiBase}/donneurs`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(result => {
        alert(`Donneur créé avec succès ! ID : ${result.id_donneur || result.id}`);
        toggleForm('addDonneurForm');
        e.target.reset();
        getDonneurs();
    })
    .catch(err => {
        alert(`Erreur lors de l'ajout du donneur: ${err.message || err}`);
    });
}

function showUpdateDonneurForm(id) {
    secureFetch(`${apiBase}/donneurs/${id}`)
        .then(donneur => {
            document.getElementById('update_donneur_id').value = donneur.id_donneur;
            document.getElementById('update_donneur_nom').value = donneur.nom;
            document.getElementById('update_donneur_prenom').value = donneur.prenom;
            document.getElementById('update_donneur_sexe').value = donneur.sexe;
            document.getElementById('update_donneur_age').value = donneur.age;
            document.getElementById('update_donneur_groupe').value = donneur.groupe_sanguin;
            document.getElementById('update_donneur_tel').value = donneur.num_telephone || '';
            document.getElementById('update_donneur_adresse').value = donneur.adresse || '';
            document.getElementById('update_donneur_antecedents').value = donneur.antecedents || '';
            document.getElementById('update_donneur_date_inscription').value = donneur.date_inscription || '';
            document.getElementById('update_donneur_derniere_donation').value = donneur.derniere_donation || ''; 
            document.getElementById('update_donneur_admin').value = donneur.id_administrateur; 
            toggleForm('updateDonneurForm');
        })
        .catch(err => alert(err.message));
}
function submitUpdateDonneur(e) {
    e.preventDefault();
    const id = document.getElementById('update_donneur_id').value;
    const age = parseInt(document.getElementById('update_donneur_age').value, 10);
    const idAdmin = parseInt(document.getElementById('update_donneur_admin').value, 10);
    if (age < 18) {
        alert("Le donneur doit avoir au moins 18 ans");
        return;
    }
    
    const data = {
        nom: document.getElementById('update_donneur_nom').value.trim(),
        prenom: document.getElementById('update_donneur_prenom').value.trim(),
        sexe: document.getElementById('update_donneur_sexe').value,
        age,
        adresse: document.getElementById('update_donneur_adresse').value.trim(),
        num_telephone: document.getElementById('update_donneur_tel').value.trim(),
        groupe_sanguin: document.getElementById('update_donneur_groupe').value,
        antecedents: document.getElementById('update_donneur_antecedents').value.trim(),
        date_inscription: document.getElementById('update_donneur_date_inscription').value,
        derniere_donation: document.getElementById('update_donneur_derniere_donation').value, 
        id_administrateur: idAdmin
    };
    
    secureFetch(`${apiBase}/donneurs/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(result.message);
            toggleForm('updateDonneurForm');
            getDonneurs();
        })
        .catch(err => alert('Erreur: ' + err.message));
}

function deleteDonneur(id) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le donneur #${id} ?\nCette action est irréversible.`)) {
        return;
    }
    secureFetch(`${apiBase}/donneurs/${id}`, {
        method: 'DELETE'
    })
        .then(result => {
            alert(result.message);
            getDonneurs();
        })
        .catch(err => alert('Erreur: ' + err.message));
}

// ================= POCHES =================

function getPoches() {
    secureFetch(`${apiBase}/poches`)
        .then(data => {
            const list = document.getElementById("pochesList");
            list.innerHTML = "";
            if (data.length === 0) {
                list.innerHTML = '<div class="empty-state">Aucune poche enregistrée</div>';
                return;
            }
            data.forEach(p => {
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <strong>Poche #${p.id_poche}</strong> 
                        <span class="badge badge-blood">${p.groupe_sanguin}</span>
                        <br><small>Prélèvement: ${new Date(p.date_prelevement).toLocaleDateString('fr-FR')} | Expiration: ${new Date(p.date_expiration).toLocaleDateString('fr-FR')}</small>
                    </div>
                    <div class="actions">
                        <button class="small" data-permission="poche:detail" onclick="showPocheDetails(${p.id_poche})">Détails</button>
                        <button class="small warning" data-permission="poche:update" onclick="showUpdatePocheForm(${p.id_poche})">Modifier</button>
                        <button class="small danger" data-permission="poche:delete" onclick="deletePoche(${p.id_poche})">Supprimer</button>
                    </div>
                `;
                list.appendChild(li);
            });
            applyPermissions();
        })
        .catch(err => alert(err.message));
}

function showPocheDetails(id) {
    secureFetch(`${apiBase}/poches/${id}`)
        .then(poche => {
            const content = `
                <div class="detail-row">
                    <div class="detail-label">ID Poche:</div>
                    <div class="detail-value">${poche.id_poche}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Groupe sanguin:</div>
                    <div class="detail-value"><span class="badge badge-blood">${poche.groupe_sanguin}</span></div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date prélèvement:</div>
                    <div class="detail-value">${new Date(poche.date_prelevement).toLocaleDateString('fr-FR')}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date expiration:</div>
                    <div class="detail-value">${new Date(poche.date_expiration).toLocaleDateString('fr-FR')}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Résultat test:</div>
                    <div class="detail-value">${poche.resultat_test || 'N/A'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Numéro stock:</div>
                    <div class="detail-value">${poche.num_stock || 'N/A'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Donneur:</div>
                    <div class="detail-value">ID ${poche.id_donneur}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Infirmier:</div>
                    <div class="detail-value">ID ${poche.id_infirmier}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Technicien:</div>
                    <div class="detail-value">ID ${poche.id_technicien}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Logisticien:</div>
                    <div class="detail-value">ID ${poche.id_logisticien}</div>
                </div>
            `;
            showModal('Détails de la Poche', content);
        })
        .catch(err => alert(err.message));
}
function submitAddPoche(e) {
    e.preventDefault();
    const data = {
        id_donneur: parseInt(document.getElementById('poche_donneur').value),
        id_infirmier: parseInt(document.getElementById('poche_infirmier').value),
        id_technicien: parseInt(document.getElementById('poche_technicien').value),
        id_logisticien: parseInt(document.getElementById('poche_logisticien').value),
        date_prelevement: document.getElementById('poche_date_prelevement').value,
        groupe_sanguin: document.getElementById('poche_groupe').value,
        date_expiration: document.getElementById('poche_date_expiration').value,
        resultat_test: document.getElementById('poche_test').value,
        num_stock: parseInt(document.getElementById('poche_num_stock').value)
    };
    
    secureFetch(`${apiBase}/poches`, {
        method: 'POST',
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(`Poche créée avec succès! ID: ${result.id_poche || result.insertId}`);
            toggleForm('addPocheForm');
            e.target.reset();
            getPoches();
        })
        .catch(err => alert('Erreur: ' + err.message));
}

function showUpdatePocheForm(id) {
    secureFetch(`${apiBase}/poches/${id}`)
        .then(poche => {
        document.getElementById('update_poche_id').value = poche.id_poche;
        document.getElementById('update_poche_donneur').value = poche.id_donneur;
        document.getElementById('update_poche_infirmier').value = poche.id_infirmier;
        document.getElementById('update_poche_technicien').value = poche.id_technicien;
        document.getElementById('update_poche_logisticien').value = poche.id_logisticien;
        document.getElementById('update_poche_date_prelevement').value = poche.date_prelevement;
        document.getElementById('update_poche_groupe').value = poche.groupe_sanguin;
        document.getElementById('update_poche_date_expiration').value = poche.date_expiration;
        document.getElementById('update_poche_test').value = poche.resultat_test;
        document.getElementById('update_poche_num_stock').value = poche.num_stock;
        toggleForm('updatePocheForm');
        })
        .catch(err => alert(err.message));
}

function submitUpdatePoche(e) {
    e.preventDefault();
    const id = document.getElementById('update_poche_id').value;
    const data = {

        id_donneur: parseInt(document.getElementById('update_poche_donneur').value),
        id_infirmier: parseInt(document.getElementById('update_poche_infirmier').value),
        id_technicien: parseInt(document.getElementById('update_poche_technicien').value),
        id_logisticien: parseInt(document.getElementById('update_poche_logisticien').value),
        date_prelevement: document.getElementById('update_poche_date_prelevement').value,
        groupe_sanguin: document.getElementById('update_poche_groupe').value,
        date_expiration: document.getElementById('update_poche_date_expiration').value,
        resultat_test: document.getElementById('update_poche_test').value,
        num_stock: parseInt(document.getElementById('update_poche_num_stock').value)

    };
    
    secureFetch(`${apiBase}/poches/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(result.message);
            toggleForm('updatePocheForm');
            getPoches();
        })
        .catch(err => alert(' Erreur: ' + err.message));
}

function deletePoche(id) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la poche #${id} ?`)) {
        return;
    }
    
    secureFetch(`${apiBase}/poches/${id}`, {
        method: 'DELETE'
    })
        .then(result => {
            alert(result.message);
            getPoches();
        })
        .catch(err => alert(err.message));
}

// ================= SUIVI MÉDICAL =================

function getSuivi() {
    secureFetch(`${apiBase}/suivi`)
        .then(data => {
            const list = document.getElementById("suiviList");
            list.innerHTML = "";
            if (data.length === 0) {
                list.innerHTML = '<div class="empty-state">Aucun suivi médical enregistré</div>';
                return;
            }
            data.forEach(s => {
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <strong>Donneur #${s.id_donneur}</strong> - Médecin #${s.id_medecin}
                        <br><small>Consultation: ${new Date(s.date_consultation).toLocaleDateString('fr-FR')}</small>
                    </div>
                    <div class="actions">
                        <button class="small" data-permission="suivi:detail" onclick="showSuiviDetails(${s.id_donneur}, ${s.id_medecin})">Détails</button>
                    </div>
                `;
                list.appendChild(li);
            });
            applyPermissions();
        })
        .catch(err => alert(err.message));
}

function showSuiviDetails(idDonneur, idMedecin) {
    secureFetch(`${apiBase}/suivi/${idDonneur}/${idMedecin}`)
        .then(data => {
            const suivis = Array.isArray(data) ? data : [data];
            
            if (suivis.length === 0) {
                showModal('Détails du Suivi Médical', '<p>Aucun suivi trouvé pour ce donneur.</p>');
                return;
            }
            
            let content = '';
            suivis.forEach((suivi, index) => {
                const idDonneurVal = suivi.id_donneur !== undefined ? suivi.id_donneur : 'N/A';
                const idMedecinVal = suivi.id_medecin !== undefined ? suivi.id_medecin : 'N/A';
                
                let dateConsultation = 'N/A';
                if (suivi.date_consultation) {
                    const date = new Date(suivi.date_consultation);
                    if (!isNaN(date.getTime())) {
                        dateConsultation = date.toLocaleDateString('fr-FR');
                    }
                }
                
                content += `
                    ${index > 0 ? '<hr style="margin: 15px 0;">' : ''}
                    <div class="detail-row">
                        <div class="detail-label">ID Donneur:</div>
                        <div class="detail-value">${idDonneurVal}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">ID Médecin:</div>
                        <div class="detail-value">${idMedecinVal}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">Date consultation:</div>
                        <div class="detail-value">${dateConsultation}</div>
                    </div>
                `;
            });
            
            showModal('Détails du Suivi Médical', content);
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert('Erreur: ' + err.message);
        });
}

function submitAddSuivi(e) {
    e.preventDefault();
    const data = {
        id_donneur: parseInt(document.getElementById('suivi_donneur').value),
        id_medecin: parseInt(document.getElementById('suivi_medecin').value),
        date_consultation: document.getElementById('suivi_date_consultation').value
    };
    if (!data.id_donneur || !data.id_medecin || !data.date_consultation) {
        alert('Tous les champs sont requis');
        return;
    }
    secureFetch(`${apiBase}/suivi`, {
        method: 'POST',
        body: JSON.stringify(data)
    })
    .then(result => {
        alert(`Suivi médical ajouté avec succès !\nDonneur: ${result.id_donneur}\nMédecin: ${result.id_medecin}\nDate: ${result.date_consultation}`);
        toggleForm('addSuiviForm');
        e.target.reset();
        getSuivi();
    })
    .catch(err => alert('Erreur lors de l\'ajout du suivi: ' + err.message));
}


// ================= STOCK =================

function getStock() {
    secureFetch(`${apiBase}/stock`)
        .then(data => {
            const list = document.getElementById("stockList");
            list.innerHTML = "";
            
            if (data.length === 0) {
                list.innerHTML = '<div class="empty-state">Stock vide</div>';
                return;
            }
            
            data.forEach(s => {
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <span class="badge badge-blood">${s.groupe_sanguin}</span>
                        <strong style="margin-left: 10px;">${s.quantité} unité(s)</strong>
                    </div>
                `;
                list.appendChild(li);
            });
        })
        .catch(err => alert(err.message));
}

// ================= TRANSPORTS =================

function getTransports() {
    secureFetch(`${apiBase}/transports`)
        .then(data => {
            const list = document.getElementById("transportsList");
            list.innerHTML = "";
            
            if (data.length === 0) {
                list.innerHTML = '<div class="empty-state">Aucun transport enregistré</div>';
                return;
            }
            data.forEach(t => {

                const codeTransport = t.code_transport || 'N/A';
                const lieuDepart = t.lieu_depart || 'N/A';
                const lieuDestination = t.lieu_destination || 'N/A';
                
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <strong>Transport #${codeTransport}</strong>
                        <br><small>${lieuDepart} → ${lieuDestination}</small>
                    </div>
                    <div class="actions">
                        <button class="small" data-permission="transport:detail" onclick="showTransportDetails(${codeTransport})">Détails</button>
                        <button class="small warning" data-permission="transport:update" onclick="showUpdateTransportForm(${codeTransport})">Modifier</button>
                    </div>
                `;
                list.appendChild(li);
            });
            applyPermissions();
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert('Erreur: ' + err.message);
        });
}

function showTransportDetails(code) {
    secureFetch(`${apiBase}/transports/${code}`)
        .then(transports => {
            if (!transports || transports.length === 0) {
                alert('Transport non trouvé');
                return;
            }

            const transport = transports[0]; 

            const content = `
                <div class="detail-row">
                    <div class="detail-label">Code transport:</div>
                    <div class="detail-value">${transport.code_transport}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date départ:</div>
                    <div class="detail-value">${new Date(transport.date_depart).toLocaleString('fr-FR')}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date arrivée:</div>
                    <div class="detail-value">${new Date(transport.date_arrivee).toLocaleString('fr-FR')}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Lieu de départ:</div>
                    <div class="detail-value">${transport.lieu_depart}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Lieu de destination:</div>
                    <div class="detail-value">${transport.lieu_destination}</div>
                </div>
            `;
            showModal('Détails du Transport', content);
        })
        .catch(err => alert('Erreur: ' + err.message));
}


function submitAddTransport(e) {
    e.preventDefault();
    const data = {
        code_transport: document.getElementById('code_transport').value,
        date_depart: document.getElementById('transport_date_depart').value,
        date_arrivee: document.getElementById('transport_date_arrivee').value,
        lieu_depart: document.getElementById('transport_depart').value,
        lieu_destination: document.getElementById('transport_destination').value
    };
    
    secureFetch(`${apiBase}/transports`, {
        method: 'POST',
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(`Transport créé avec succès!`);
            toggleForm('addTransportForm');
            e.target.reset();
            getTransports();
        })
        .catch(err => alert('Erreur: ' + err.message));
}

function showUpdateTransportForm(code) {
    secureFetch(`${apiBase}/transports/${code}`)
        .then(transports => {
        
            const transport = Array.isArray(transports) ? transports[0] : transports;
            if (!transport) {
                alert('Transport non trouvé');
                return;
            }
            document.getElementById('update_transport_code').value = transport.code_transport || '';
            if (transport.date_depart) {
                const dateDepart = new Date(transport.date_depart);
                document.getElementById('update_transport_date_depart').value = dateDepart.toISOString().split('T')[0];
            } else {
                document.getElementById('update_transport_date_depart').value = '';
            }
            if (transport.date_arrivee) {
                const dateArrivee = new Date(transport.date_arrivee);
                document.getElementById('update_transport_date_arrivee').value = dateArrivee.toISOString().split('T')[0];
            } else {
                document.getElementById('update_transport_date_arrivee').value = '';
            }
            document.getElementById('update_transport_lieu_depart').value = transport.lieu_depart || '';
            document.getElementById('update_transport_lieu_destination').value = transport.lieu_destination || '';

            toggleForm('updateTransportForm');
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert('Erreur: ' + err.message);
        });
}

function submitUpdateTransport(e) {
    e.preventDefault();
    const code = parseInt(document.getElementById('update_transport_code').value, 10);
    if (!code) {
        alert('Code transport manquant');
        return;
    }
    const data = {
        date_depart: document.getElementById('update_transport_date_depart').value,
        date_arrivee: document.getElementById('update_transport_date_arrivee').value,
        lieu_depart: document.getElementById('update_transport_lieu_depart').value.trim(),
        lieu_destination: document.getElementById('update_transport_lieu_destination').value.trim()
    };
    if (!data.lieu_depart || !data.lieu_destination) {
        alert('Les lieux de départ et destination sont obligatoires');
        return;
    }
    secureFetch(`${apiBase}/transports/${code}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(result.message);
            toggleForm('updateTransportForm');
            getTransports();
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert(err.message);
        });
}

// ================= COMMANDES =================

function getCommandes() {
    secureFetch(`${apiBase}/commandes`)
        .then(data => {
            const list = document.getElementById("commandesList");
            list.innerHTML = "";
            
            if (data.length === 0) {
                list.innerHTML = '<div class="empty-state">Aucune commande enregistrée</div>';
                return;
            }
            
            data.forEach(c => {
                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="info">
                        <strong>Commande #${c.id_commande}</strong> - ${c.nom_hopital}
                        <br><small>${c.type} (${c.quantitée} unités) | Date: ${new Date(c.date_commande).toLocaleDateString('fr-FR')}</small>
                    </div>
                    <div class="actions">
                        <button class="small" data-permission="commande:detail" onclick="showCommandeDetails(${c.id_commande})">Détails</button>
                        <button class="small danger" data-permission="commande:delete" onclick="deleteCommande(${c.id_commande})">Supprimer</button>
                    </div>
                `;
                list.appendChild(li);
            });
            applyPermissions();
        })
        .catch(err => alert(err.message));
}

function showCommandeDetails(id) {
    secureFetch(`${apiBase}/commandes/${id}`)
        .then(data => {
            const commande = Array.isArray(data) ? data[0] : data;
            if (!commande) {
                alert('Commande non trouvée');
                return;
            }
            const idCommande = commande.id_commande || 'N/A';
            const nomHopital = commande.nom_hopital || 'N/A';
            const type = commande.type || 'N/A';
            const quantite = commande.quantitée || commande.quantite || 'N/A';
            const idLogisticien = commande.id_logisticien || 'N/A';
            let dateCommande = 'N/A';
            if (commande.date_commande) {
                const date = new Date(commande.date_commande);
                if (!isNaN(date.getTime())) {
                    dateCommande = date.toLocaleDateString('fr-FR');
                }
            }
            let datePrevue = 'N/A';
            if (commande.date_prevue) {
                const date = new Date(commande.date_prevue);
                if (!isNaN(date.getTime())) {
                    datePrevue = date.toLocaleDateString('fr-FR');
                }
            }
            const content = `
                <div class="detail-row">
                    <div class="detail-label">ID Commande:</div>
                    <div class="detail-value">${idCommande}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Hôpital:</div>
                    <div class="detail-value">${nomHopital}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Type:</div>
                    <div class="detail-value">${type}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Quantité:</div>
                    <div class="detail-value">${quantite}${quantite !== 'N/A' ? ' unités' : ''}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date commande:</div>
                    <div class="detail-value">${dateCommande}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Date prévue:</div>
                    <div class="detail-value">${datePrevue}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Logisticien:</div>
                    <div class="detail-value">ID ${idLogisticien}</div>
                </div>
            `;
            showModal('Détails de la Commande', content);
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert('Erreur: ' + err.message);
        });
}

function submitAddCommande(e) {
    e.preventDefault();
    const idCommande = parseInt(document.getElementById('id_commande').value, 10);
    const idLogisticien = parseInt(document.getElementById('commande_logisticien').value, 10);
    const quantite = parseInt(document.getElementById('commande_quantite').value, 10);
    
    if (Number.isNaN(idLogisticien) || Number.isNaN(quantite)) {
        alert("ID logisticien ou quantité invalide");
        return;
    }

    const data = {
        id_commande: idCommande,
        id_logisticien: idLogisticien,
        date_commande: new Date().toISOString().split('T')[0],
        nom_hopital: document.getElementById('commande_hopital').value.trim(),
        type: document.getElementById('commande_type').value,
        quantitée: quantite,
        date_prevue: document.getElementById('commande_date_prevue').value || null
    };
    
    if (!data.nom_hopital || !data.type) {
        alert("Tous les champs obligatoires doivent être remplis");
        return;
    }

    secureFetch(`${apiBase}/commandes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(result => {
            alert(`Commande créée avec succès !`);
            toggleForm('addCommandeForm');
            e.target.reset();
            getCommandes();
        })
        .catch(err => {
            console.error('Erreur complète:', err);
            alert('Erreur: ' + err.message);
        });
}

function deleteCommande(id) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la commande #${id} ?`)) {
        return;
    }

    secureFetch(`${apiBase}/commandes/${id}`, {
        method: 'DELETE'
    })
        .then(result => {
            alert(result.message);
            getCommandes();
        })
        .catch(err => alert(err.message));
}


// ================= LOGOUT =================

function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}
