# project_micro — Guide de démarrage (Backend + Front)

Ce repo contient :

- `discovery-service` (Eureka) — **port 8761**
- `gateway-service` (Spring Cloud Gateway) — **port 8888**
- `hotel-service` — **port 8081**
- `reservation-service` — **port 8082** (protégé par **HTTP Basic**)
- `reserv-front` (React / CRA) — **port 3000**

## Prérequis

- **Java 17** (le projet est configuré pour Java 17)
- **Node.js + npm** (pour `reserv-front`)
- Windows : PowerShell ou cmd

## Ports utilisés

- Eureka: `http://localhost:8761`
- Gateway: `http://localhost:8888`
- Hotel: `http://localhost:8081`
- Reservation: `http://localhost:8082`
- Front: `http://localhost:3000`

## Ordre de démarrage recommandé

1. `discovery-service` (Eureka)
2. `hotel-service`
3. `reservation-service`
4. `gateway-service`
5. `reserv-front`

> Les services `hotel-service`, `reservation-service`, `gateway-service` sont configurés pour parler à Eureka (`http://localhost:8761/eureka`).

---

# 1) Démarrer Eureka (discovery-service)

Dans un terminal :

```bat
cd discovery-service
gradlew.bat bootRun
```

Vérification :

- `http://localhost:8761`

---

# 2) Démarrer hotel-service

Dans un nouveau terminal :

```bat
cd hotel-service
gradlew.bat bootRun
```

Vérification rapide :

- API (Spring Data REST) :
  - `GET http://localhost:8081/hotels`
  - `GET http://localhost:8081/chambres`
- Console H2 :
  - `http://localhost:8081/h2-console`
  - JDBC URL: `jdbc:h2:mem:hoteldb`

Tu as aussi un fichier prêt : `hotel-service/requests.http`.

---

# 3) Démarrer reservation-service

Dans un nouveau terminal :

```bat
cd reservation-service
gradlew.bat bootRun
```

## Authentification (IMPORTANT)

`reservation-service` est protégé par **HTTP Basic**.

- Username : `user`
- Password : `password`

## DB

- H2 **persistante** en fichier
- Console H2 : `http://localhost:8082/h2-console`
- JDBC URL : `jdbc:h2:file:./reservationdb`

### Connexion à H2 Console (IMPORTANT)

Dans l’écran de login H2, **remplace** l’URL par défaut `jdbc:h2:~/test` par :

- `jdbc:h2:file:./reservationdb`

Sinon tu auras l’erreur "Database not found" (car `~/test` pointe vers un autre fichier qui n’existe pas dans ce projet).

Paramètres :

- Driver Class: `org.h2.Driver`
- JDBC URL: `jdbc:h2:file:./reservationdb`
- User Name: `sa`
- Password: *(vide)*

## Vérification API

- `GET http://localhost:8082/reservations` (nécessite Basic Auth)

Tu as aussi un fichier prêt : `reservation-service/requests.http`.

---

# 4) Démarrer gateway-service

Dans un nouveau terminal :

```bat
cd gateway-service
gradlew.bat bootRun
```

Vérification :

- Gateway up : `http://localhost:8888`

## Routes configurées

D’après `gateway-service/src/main/resources/application.properties` :

- `http://localhost:8888/hotel/**`  -> `hotel-service` (StripPrefix=1)
- `http://localhost:8888/reservations/**` -> `reservation-service` (pas de StripPrefix)

Exemples :

- `GET http://localhost:8888/hotel/hotels`
- `GET http://localhost:8888/reservations` (**Basic Auth requis**)

---

# 5) Démarrer le front (reserv-front)

Dans un nouveau terminal :

```bat
cd reserv-front
npm install
npm start
```

Ouvre :

- `http://localhost:3000`

## Notes front

Dans `reserv-front/src/App.js`, le front appelle directement :

- `http://localhost:8081` (hotel)
- `http://localhost:8082` (reservation)

Et il envoie automatiquement le Basic Auth (`user/password`) vers `reservation-service`.

---

# Tests rapides (API)

## Créer une chambre (si besoin)

Tu peux utiliser `hotel-service/requests.http` (ex: créer hôtel + chambre). Une chambre disponible avec id `1` est nécessaire pour réserver.

## Créer une réservation

Dans `reservation-service/requests.http` :

- `POST http://localhost:8082/reservations`

Puis :

- `GET http://localhost:8082/reservations`

---

# Troubleshooting

- **404 sur `http://localhost:8082/`** : normal, il n’y a pas de mapping `/` ; utilise `/reservations`.
- **`401 Unauthorized` sur reservation-service** : ajoute Basic Auth (`user/password`).
- **`502` côté reservation-service** : `hotel-service` n’est pas démarré ou l’URL `hotel.service.url` ne répond pas.
- **Réservations vides après restart** : normalement corrigé (H2 file). Si tu supprimes `reservationdb.mv.db`, tu repars à zéro.
- **H2 Console affiche `jdbc:h2:~/test`** : remplace par `jdbc:h2:mem:hoteldb` (hotel-service) ou `jdbc:h2:file:./reservationdb` (reservation-service).

---

# Commandes utiles

- Stop Gradle daemons (si besoin) :

```bat
gradlew.bat --stop
```
