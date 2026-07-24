# Politique Publique — Plateforme IMS (Maroc)

Application full-stack pour la gestion et la publication des **politiques publiques** : portail citoyen, outils d’analyse (cartographie, matrices), module **CNCPP** (cadrage → évaluation → adoption) et **Observatoire** (CMS des fiches politiques, domaines, ministères).

| Couche | Technologies |
|--------|----------------|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Socket.IO client, Zustand |
| Backend | Flask 3, SQLAlchemy, Flask-Migrate, JWT + cookies refresh, Flask-SocketIO, Flask-Limiter |
| Données | MySQL (`app2`), Redis (rate limit, Socket.IO, sessions) |

**URLs de développement**

| Service | URL |
|---------|-----|
| Frontend (Vite) | http://localhost:5173 |
| API REST | http://localhost:5000/api |
| WebSocket (Socket.IO) | http://localhost:5000 |

---

## Structure du dépôt

```text
politique-publique-v5/
├── README.md                 # Ce fichier (seule doc du projet)
├── backend/
│   ├── app/                  # Modèles, routes, services, sécurité
│   ├── migrations/           # Révisions Alembic / Flask-Migrate
│   ├── scripts/              # bootstrap_local_mysql.py, smoke_api.py, …
│   ├── manage.py             # CLI Flask (db, seed-platform, …)
│   ├── run.py                # Lance l’API + Socket.IO (port 5000)
│   ├── requirements.txt
│   └── .env.example          # → copier en .env
└── frontend/
    ├── src/                  # SPA React (portail public + /ims)
    ├── public/
    ├── package.json
    └── vite.config.js
```

---

## Prérequis

| Outil | Version / note |
|-------|----------------|
| **Node.js** | 18+ |
| **Python** | 3.9+ (3.11 recommandé) |
| **MySQL** | Base `app2` (utf8mb4) |
| **Redis** | `redis://127.0.0.1:6379/0` par défaut |
| **Git** | Clone du dépôt |

---

## Configuration

### Backend — `backend/.env`

```powershell
cd backend
copy .env.example .env
```

Variables principales :

| Variable | Rôle |
|----------|------|
| `SECRET_KEY` / `JWT_SECRET_KEY` | Secrets Flask et JWT (valeurs fortes en production) |
| `DATABASE_URL` | Ex. `mysql+pymysql://root:@127.0.0.1:3306/app2` |
| `REDIS_URL` | Ex. `redis://127.0.0.1:6379/0` |
| `CORS_ORIGINS` | Doit inclure l’origine exacte du front (ex. `http://localhost:5173`) |
| `RATELIMIT_ENABLED` | `false` en dev local typique |

### Frontend — `frontend/.env` (optionnel)

Si l’API n’est pas sur `localhost:5000` :

```env
VITE_IMS_API_URL=http://localhost:5000/api
VITE_IMS_SOCKET_URL=http://localhost:5000
```

Redémarrer `npm run dev` après modification.

### Base MySQL

```sql
CREATE DATABASE app2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## Démarrage local (bout en bout)

Lancer **MySQL**, **Redis**, puis le backend et le frontend.

### 1. Redis

Démarrer Redis sur l’URL configurée dans `REDIS_URL`.

### 2. Backend

**Windows (PowerShell)**

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Éditer .env : DATABASE_URL, secrets, REDIS_URL, CORS_ORIGINS
```

**Bootstrap complet** (migrations + seed unique plateforme) :

```powershell
cd backend
python scripts/bootstrap_local_mysql.py
```

Équivalent manuel :

```powershell
cd backend
python -m flask --app manage db upgrade
python -m flask --app manage seed-platform
python -m flask --app manage seed-platform --force   # réinitialise les données démo
```

**Démarrer l’API**

```powershell
cd backend
python run.py
```

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:5173 — connexion IMS : http://localhost:5173/ims/login

### Chaîne optionnelle depuis `frontend/`

```powershell
cd frontend
npm run bootstrap:backend
```

Exécute le bootstrap MySQL puis `smoke_api.py` (nécessite MySQL, Redis et comptes seed).

---

## Seed et comptes démo

Un seul seed couvre référentiels, utilisateurs, CMS (Plan National de l’Eau) et CNCPP :

```powershell
cd backend
python -m flask --app manage seed-platform
python -m flask --app manage seed-platform --force
```

Mot de passe démo : **`Password123!`**

| Utilisateur | Rôle | Département (ministère) |
|-------------|------|-------------------------|
| `admin` | ADMIN | Ministère de l’Économie et des Finances |
| `superadmin` | ADMIN | Ministère de l’Économie et des Finances |
| `creator_finance` | CREATOR | Ministère de l’Équipement et de l’Eau |
| `validator_finance` | VALIDATOR | Ministère de l’Équipement et de l’Eau |
| `validator_health` | VALIDATOR | Ministère de la Santé et de la Protection sociale |

Les rôles applicatifs sont **`ADMIN`**, **`CREATOR`**, **`VALIDATOR`** uniquement. `superadmin` est un nom d’utilisateur, pas un rôle distinct.

Connexion : **nom d’utilisateur** (pas l’e-mail).

---

## Fonctionnalités principales

### Portail public (`/`)

- Accueil, actualités, vision stratégique
- **Politiques publiques** par domaine (`/politiques/domaines`) ou ministère (`/politiques/ministeres`)
- Fiches avec KPI, contexte/objectifs/stratégies (affichés seulement si renseignés), graphiques nationaux, carte régionale, documents
- Outils : cartographie, matrice interdépendances, parties prenantes, risques

### Application IMS (`/ims/*`)

- **Tableau de bord** — activité, validations CNCPP, CMS
- **CNCPP** — phases 1 (cadrage), 2 (évaluation / formalisation), 3 (checklist adoption)
- **Observatoire (admin)** — domaines, ministères, fiches politiques, années de référence, actualités, cartographie, interdépendances, parties prenantes, risques
- **Administration** — utilisateurs, départements (ministères), journal d’audit, notifications temps réel

### API (aperçu)

Préfixe : `/api`

| Zone | Exemples |
|------|----------|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Utilisateurs | `GET/POST/PATCH /users` (ADMIN) |
| Méta | `GET /roles`, `GET /meta/departments` |
| CNCPP phase 1 | `/phase1/interdependances`, `parties-prenantes`, `risques`, … |
| Observatoire public | `/obs/public/navigation`, `/obs/public/policies/{slug}` |
| Observatoire admin | `/obs/admin/...` (ADMIN) |
| Notifications | `GET /notifications` + Socket.IO `department_{id}_validators` |
| Audit | `GET /logs` (ADMIN) |

Sécurité : JWT access (header) + refresh (cookie httpOnly), rotation, bcrypt, RBAC par rôle et département, rate limiting Redis (si activé), CSRF sur cookies.

---

## Tests et vérifications

**Tests backend** (SQLite en mémoire, sans MySQL) :

```powershell
cd backend
pytest
```

**Smoke API** (base réelle depuis `DATABASE_URL`) :

```powershell
cd backend
python scripts/smoke_api.py
```

---

## Build production (frontend)

```powershell
cd frontend
npm run build
```

Sortie dans `frontend/dist/`. Les variables `VITE_*` sont figées au build. Servir `dist/` derrière un reverse proxy et pointer vers l’API de production.

### Déploiement backend (checklist)

1. Copier `backend/.env.example` → `.env` avec secrets forts
2. MySQL `app2` + utilisateur dédié
3. Redis opérationnel
4. `flask db upgrade` puis `flask seed-platform` (ou bootstrap)
5. Lancer l’app derrière Nginx / reverse proxy (`backend/deploy/nginx.conf` si présent)
6. HTTPS au proxy ; ne pas exposer le port Flask directement

---

## Dépannage

| Problème | Piste |
|----------|--------|
| Erreur MySQL | Service démarré, base `app2` créée, `DATABASE_URL` correct |
| Erreur Redis | `redis-cli ping`, `REDIS_URL` |
| CORS / login | `CORS_ORIGINS` = origine exacte du navigateur (`localhost` ≠ `127.0.0.1`) |
| 401 / boucle refresh | Cookies autorisés, CSRF `X-CSRF-TOKEN` sur refresh |
| Socket.IO | Backend `run.py`, Redis, JWT dans `socket.js` |
| Seed échoue (nom ministère) | `flask db upgrade` (colonne `departments.name` 512 car.) puis `seed-platform --force` |
| Rate limit login | `RATELIMIT_ENABLED=false` en dev ou ajuster `LOGIN_RATE_LIMIT` |

---

## Licence

Adapter cette section selon la politique de votre organisation si le dépôt est partagé ou publié.
