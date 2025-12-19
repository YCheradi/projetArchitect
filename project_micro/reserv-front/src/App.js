import React, { useEffect, useState } from 'react';
import './App.css';

const HOTEL_API = 'http://localhost:8081';
const RESERV_API = 'http://localhost:8082';

// Identifiants HTTP Basic pour reservation-service (à synchroniser avec la config Spring Security)
const AUTH_USER = 'user';
const AUTH_PASS = 'password';

function authHeaders(extra = {}) {
	return {
		Authorization: 'Basic ' + btoa(`${AUTH_USER}:${AUTH_PASS}`),
		...extra,
	};
}

function App() {
	const [chambres, setChambres] = useState([]);
	const [clientName, setClientName] = useState('');
	const [chambreId, setChambreId] = useState('');
	const [dateDebut, setDateDebut] = useState('');
	const [dateFin, setDateFin] = useState('');
	const [reservations, setReservations] = useState([]);
	const [message, setMessage] = useState('');
	const [ville, setVille] = useState('');
	const [selectedDetails, setSelectedDetails] = useState(null);
	const [clientStats, setClientStats] = useState([]);
	const [chambreStats, setChambreStats] = useState([]);

	// Charger les chambres disponibles par défaut
	useEffect(() => {
		loadChambresDisponibles();
	}, []);

	const loadChambresDisponibles = () => {
		fetch(`${HOTEL_API}/api/chambres/disponibles`)
			.then(res => res.json())
			.then(data => {
				setChambres(data || []);
			})
			.catch(err => {
				console.error(err);
				setMessage('Erreur lors du chargement des chambres disponibles');
			});
	};

	const loadChambresParVille = () => {
		if (!ville) {
			setMessage('Saisir une ville pour filtrer');
			return;
		}
		setMessage('');
		fetch(`${HOTEL_API}/api/chambres/par-ville?ville=${encodeURIComponent(ville)}`)
			.then(res => res.json())
			.then(data => {
				setChambres(data || []);
			})
			.catch(err => {
				console.error(err);
				setMessage('Erreur lors du filtrage par ville');
			});
	};

	const loadAllReservations = () => {
		fetch(`${RESERV_API}/reservations`, {
			headers: authHeaders(),
		})
			.then((res) => res.json())
			.then((data) => setReservations(data || []))
			.catch((err) => {
				console.error(err);
				setMessage("Erreur lors du chargement des réservations");
			});
	};

	const handleCreateReservation = (e) => {
		e.preventDefault();
		setMessage('');

		fetch(`${RESERV_API}/reservations`, {
			method: 'POST',
			headers: authHeaders({ 'Content-Type': 'application/json' }),
			body: JSON.stringify({
				chambreId: Number(chambreId),
				clientName,
				dateDebut,
				dateFin,
			}),
		})
			.then(async res => {
				if (!res.ok) {
					const txt = await res.text();
					throw new Error(txt || 'Erreur lors de la réservation');
				}
				return res.json();
			})
			.then(data => {
				setMessage('Réservation créée avec succès (id=' + data.id + ')');
				loadAllReservations();
			})
			.catch(err => {
				console.error(err);
				setMessage('Erreur réservation : ' + err.message);
			});
	};

	const handleLoadHistory = () => {
		if (!clientName) {
			setMessage('Saisir le nom du client pour voir l\'historique');
			return;
		}
		setMessage('');

		fetch(`${RESERV_API}/reservations/client/${encodeURIComponent(clientName)}`, {
			headers: authHeaders(),
		})
			.then(data => {
				setReservations(data || []);
			})
			.catch(err => {
				console.error(err);
				setMessage('Erreur lors du chargement de l\'historique');
			});
	};

	const handleDeleteReservation = (id) => {
		setMessage('');
		fetch(`${RESERV_API}/reservations/${id}`, {
			method: 'DELETE',
			headers: authHeaders(),
		})
			.then(() => {
				setMessage('Réservation supprimée');
				loadAllReservations();
			})
			.catch((err) => {
				console.error(err);
				setMessage('Erreur lors de la suppression');
			});
	};

	const handlePayerReservation = (id) => {
		setMessage('');
		fetch(`${RESERV_API}/reservations/${id}/payer`, {
			method: 'POST',
			headers: authHeaders(),
		})
			.then(async (res) => {
				if (!res.ok) {
					const txt = await res.text();
					throw new Error(txt || 'Erreur paiement');
				}
				return res.json();
			})
			.then(() => {
				setMessage('Paiement effectué');
				loadAllReservations();
			})
			.catch((err) => {
				console.error(err);
				setMessage('Erreur lors du paiement : ' + err.message);
			});
	};

	const loadReservationDetails = (id) => {
		setMessage('');
		setSelectedDetails(null);
		fetch(`${RESERV_API}/reservations/${id}/details`, {
			headers: authHeaders(),
		})
			.then((res) => res.json())
			.then((data) => {
				setSelectedDetails(data);
			})
			.catch((err) => {
				console.error(err);
				setMessage('Erreur lors du chargement des détails');
			});
	};

	const loadClientStats = () => {
		setMessage('');
		fetch(`${RESERV_API}/reservations/stats/clients`, {
			headers: authHeaders(),
		})
			.then((res) => res.json())
			.then((data) => setClientStats(data || []))
			.catch((err) => {
				console.error(err);
				setMessage('Erreur lors du chargement des statistiques clients');
			});
	};

	const loadChambreStats = () => {
		setMessage('');
		fetch(`${RESERV_API}/reservations/stats/chambres`, {
			headers: authHeaders(),
		})
			.then((res) => res.json())
			.then((data) => setChambreStats(data || []))
			.catch((err) => {
				console.error(err);
				setMessage('Erreur lors du chargement des statistiques chambres');
			});
	};

	return (
		<div className="app-root">
			<h1>Réservations d'hôtel</h1>
			{message && <p className="message-error">{message}</p>}

			<div className="grid">
				<section className="card">
					<h2>Chambres</h2>
					<div className="form" style={{ marginBottom: '8px' }}>
						<label>
							Ville
							<input
								value={ville}
								onChange={(e) => setVille(e.target.value)}
							/>
						</label>
						<div className="actions-inline">
							<button onClick={loadChambresDisponibles}>Disponibles</button>
							<button onClick={loadChambresParVille}>Par ville</button>
						</div>
					</div>
					<ul className="list">
						{chambres.map((ch) => (
							<li key={ch.id} className="list-item">
								<span>#{ch.id}</span>
								<span>{ch.type}</span>
								<span>{ch.prix} MAD</span>
								<span className={ch.disponible ? 'tag tag-ok' : 'tag tag-ko'}>
									{ch.disponible ? 'DISPONIBLE' : 'NON disponible'}
								</span>
							</li>
						))}
					</ul>
				</section>

				<section className="card">
					<h2>Nouvelle réservation</h2>
					<form onSubmit={handleCreateReservation} className="form">
						<label>
							Chambre ID
							<input
								value={chambreId}
								onChange={(e) => setChambreId(e.target.value)}
							/>
						</label>
						<label>
							Nom du client
							<input
								value={clientName}
								onChange={(e) => setClientName(e.target.value)}
							/>
						</label>
						<label>
							Date début
							<input
								type="date"
								value={dateDebut}
								onChange={(e) => setDateDebut(e.target.value)}
							/>
						</label>
						<label>
							Date fin
							<input
								type="date"
								value={dateFin}
								onChange={(e) => setDateFin(e.target.value)}
							/>
						</label>
						<button type="submit" className="btn-primary">Réserver</button>
					</form>
				</section>
			</div>

			<section className="card card-full">
				<div className="card-header">
					<h2>Réservations / Historique</h2>
					<div className="actions-inline">
						<button onClick={loadAllReservations}>Tout recharger</button>
						<button onClick={handleLoadHistory}>Historique du client</button>
					</div>
				</div>
				<table className="table">
					<thead>
						<tr>
							<th>ID</th>
							<th>Chambre</th>
							<th>Client</th>
							<th>Dates</th>
							<th>Montant</th>
							<th>Statut</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{reservations.map((r) => (
							<tr key={r.id}>
								<td>{r.id}</td>
								<td>{r.chambreId}</td>
								<td>{r.clientName}</td>
								<td>
									{r.dateDebut} → {r.dateFin}
								</td>
								<td>{r.montant} MAD</td>
								<td>{r.statutPaiement}</td>
								<td className="cell-actions">
									<button onClick={() => loadReservationDetails(r.id)}>Détails</button>
									<button onClick={() => handlePayerReservation(r.id)}>Payer</button>
									<button onClick={() => handleDeleteReservation(r.id)} className="btn-danger">Supprimer</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</section>

			<section className="card card-full">
				<div className="card-header">
					<h2>Statistiques par chambre</h2>
					<button onClick={loadChambreStats}>Charger stats chambres</button>
				</div>
				<table className="table">
					<thead>
						<tr>
							<th>Chambre</th>
							<th>Nb réservations</th>
							<th>Montant total (MAD)</th>
						</tr>
					</thead>
					<tbody>
						{chambreStats.map((s) => (
							<tr key={s.chambreId}>
								<td>{s.chambreId}</td>
								<td>{s.count}</td>
								<td>{s.totalMontant}</td>
							</tr>
						))}
					</tbody>
				</table>
			</section>

			{selectedDetails && (
				<section className="card card-full">
					<h3>Détail réservation #{selectedDetails.reservation.id}</h3>
					<p>Client : {selectedDetails.reservation.clientName}</p>
					<p>Chambre : {selectedDetails.chambre.type} (#{selectedDetails.chambre.id})</p>
					<p>Dates : {selectedDetails.reservation.dateDebut} → {selectedDetails.reservation.dateFin}</p>
					<p>Montant : {selectedDetails.reservation.montant} MAD</p>
					<p>Statut paiement : {selectedDetails.reservation.statutPaiement}</p>
				</section>
			)}

			<section className="card card-full">
				<div className="card-header">
					<h2>Statistiques clients</h2>
					<button onClick={loadClientStats}>Charger stats</button>
				</div>
				<table className="table">
					<thead>
						<tr>
							<th>Client</th>
							<th>Nb réservations</th>
							<th>Montant total (MAD)</th>
						</tr>
					</thead>
					<tbody>
						{clientStats.map((s) => (
							<tr key={s.clientName}>
								<td>{s.clientName}</td>
								<td>{s.count}</td>
								<td>{s.totalMontant}</td>
							</tr>
						))}
					</tbody>
				</table>
			</section>
		</div>
	);
}

export default App;
