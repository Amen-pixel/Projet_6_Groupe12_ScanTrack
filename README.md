<div align="center">

<img src="docs/logo-full.png" alt="Logo ScanTrack" width="500">

**Générez. Partagez. Suivez vos scans.**

Plateforme web de génération, de personnalisation et de suivi de codes QR dynamiques :
limite de scans, destination modifiable (liens et textes), historique et statistiques en temps réel — avec la position GPS exacte des scans quand le visiteur la partage.

<br>

[![CI](https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack/actions/workflows/ci.yml)
![Laravel 13](https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React + Vite](https://img.shields.io/badge/React-Vite-149ECA?style=flat-square&logo=react&logoColor=white)
![PHP 8.4](https://img.shields.io/badge/PHP-8.4+-777BB4?style=flat-square&logo=php&logoColor=white)
![PostgreSQL Neon](https://img.shields.io/badge/PostgreSQL-Neon-00E599?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

<br>

**📱 Application installable (PWA)** : sur téléphone comme sur ordinateur (Chrome, Edge, Brave), ScanTrack s'installe comme une vraie application — icône sur l'écran d'accueil, lancement plein écran sans barre d'adresse, aucun téléchargement du Play Store. Le bouton « Installer ScanTrack » du héros de la page d'accueil déclenche l'installation quand le navigateur la propose ; sur iPhone/iPad, *Partager → « Sur l'écran d'accueil »*. Le service worker ne met jamais en cache l'API, les pages connectées ni les scans (`/r/…`) — seules les ressources statiques le sont.

**▶️ Démo en ligne : [scantrack-web.onrender.com](https://scantrack-web.onrender.com)**
(créez votre compte gratuitement, puis générez et scannez vos QR codes)

<br>
<img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://scantrack-web.onrender.com&color=0b1220&bgcolor=ffffff&margin=10" alt="QR code vers la démo ScanTrack" width="180">
<br>
<sub>👆 Scannez-moi pour ouvrir la démo en ligne</sub>

<br>

[Présentation](#présentation) ·
[Captures d'écran](#captures-décran) ·
[Fonctionnalités](#fonctionnalités) ·
[Installation locale](#télécharger-et-lancer-le-projet-en-local) ·
[Déploiement](#déploiement-en-ligne-render--neon) ·
[API](#api)

</div>

## Présentation

ScanTrack est le **Projet 6** de la liste des projets web IFRI 2026, réalisé par le **Groupe 12** (10 étudiants en Génie Logiciel, IFRI, Université d'Abomey-Calavi). Remise : **lundi 14 décembre 2026**.

Contrairement à un générateur de QR classique, ScanTrack produit des codes **dynamiques** : le QR code ne contient pas l'adresse finale, mais un lien court vers la plateforme (`/r/{code}`). C'est ce qui permet de **compter les scans, de les limiter et de les analyser**, et de modifier la destination ou la limite sans jamais réimprimer le QR code. Deux exceptions assumées : les QR codes **WiFi** encodent directement les paramètres du réseau (connexion en un appui au scan, sans passer par la plateforme — donc non comptés), et la position GPS exacte n'est enregistrée qu'avec l'accord explicite du visiteur au scan (page de consentement pour les liens et WhatsApp, bouton optionnel sur les pages texte et WiFi historiques) ; sans accord, seule la ville déduite de l'adresse IP est notée.

L'interface adopte un design system moderne (bleu azur `#2563EB` + orange corail `#F97316` sur fond glacé, règle 60-30-10) avec **modes clair et sombre** basculables, et une page d'accueil animée (carte QR qui pivote au clic, révélations au scroll).

## Captures d'écran

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/capture-01-accueil.png" alt="Page d'accueil de ScanTrack" width="100%"><br>
      <sub><b>Page d'accueil</b> : présentation animée, avec la carte QR qui se retourne au clic</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/capture-02-tableau-de-bord.png" alt="Tableau de bord" width="100%"><br>
      <sub><b>Tableau de bord</b> : indicateurs, courbe des scans et carte</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/capture-03-creation.png" alt="Création d'un QR code avec aperçu en direct" width="100%"><br>
      <sub><b>Création</b> : formes, marqueurs, couleurs et aperçu en direct</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <img src="docs/capture-04-detail-qr.png" alt="Détail et modification d'un QR code" width="100%"><br>
      <sub><b>Détail d'un QR code</b> : modification, limite et scans</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/capture-05-historique.png" alt="Historique des scans avec filtres" width="100%"><br>
      <sub><b>Historique</b> : IP, pays, ville, appareil et filtres</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/statistiques.png" alt="Statistiques des scans" width="100%"><br>
      <sub><b>Statistiques</b> : scans par jour, par pays et classement</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <img src="docs/capture-09-logo.png" alt="Logo au centre du QR code : zone de dépôt par glisser-déposer" width="100%"><br>
      <sub><b>Logo au centre</b> : zone de dépôt par glisser-déposer avec aperçu</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/capture-08-mes-qr.png" alt="Liste de mes QR codes avec limite de scans" width="100%"><br>
      <sub><b>Mes QR codes</b> : limite de scans, activation et accès rapide aux scans</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/capture-07-profil.png" alt="Profil utilisateur ScanTrack" width="100%"><br>
      <sub><b>Mon profil</b> : informations personnelles et chiffres clés</sub>
    </td>
  </tr>
</table>


## Diagramme de cas d'utilisation

<p align="center">
  <img src="docs/uc.png" alt="Diagramme de cas d'utilisation de ScanTrack" width="100%">
</p>

| Acteur | Rôle |
|---|---|
| **Visiteur** | Découvre l'application, crée un compte ou se connecte. |
| **Utilisateur** (connecté) | Crée, personnalise, modifie et télécharge ses QR codes, puis suit leurs scans (tableau de bord, historique, statistiques) et gère son profil. |
| **Personne qui scanne** | Scanne un QR code avec son téléphone : le système vérifie l'état et la limite, enregistre le scan, puis la redirige ou affiche une page d'erreur. |
| **Services de localisation** | Le navigateur du visiteur (position GPS partagée avec son accord explicite) et ip-api.com (pays/ville par adresse IP) ; OpenStreetMap Nominatim, avec secours BigDataCloud, résolvent le nom du lieu depuis les coordonnées GPS. |

## Fonctionnalités

**Comptes**
- Inscription, connexion et déconnexion, avec un jeton d'authentification (Laravel Sanctum).
- **Œil afficher/masquer** sur tous les champs de mot de passe (connexion, inscription, changement de mot de passe).
- Thème **clair/sombre** basculable et mémorisé, respectant la préférence du système par défaut.
- Profil complet : nom, nom d'utilisateur, adresse e-mail, date d'inscription, nombre de QR codes créés, de scans et de QR codes actifs, changement de mot de passe.
- Chaque utilisateur ne voit et ne modifie que ses propres QR codes.

**Création de QR codes**
- Sept types : lien, texte, e-mail, SMS, WhatsApp, WiFi et carte de contact (vCard).
- **WhatsApp** : le scan ouvre directement la conversation avec le numéro (lien `wa.me`), sans avoir à l'enregistrer dans les contacts ; message pré-rempli facultatif.
- **WiFi** : le QR contient directement les paramètres du réseau (nom + mot de passe) — au scan, le téléphone propose la connexion en un appui, sans rien taper.
- Personnalisation complète avec aperçu en direct : cadre avec texte, forme des points, marqueurs, couleurs, dégradé et **logo au centre** (zone de dépôt par glisser-déposer ou clic, avec aperçu et retrait).
- Téléchargement en PNG et en SVG, cadre et logo compris.
- Limite de scans facultative (vide = illimité), compteur anti-dépassement garanti par une seule requête SQL conditionnelle (sans objet pour le WiFi, dont les scans ne transitent pas par la plateforme).

**Gestion**
- Liste de ses QR codes, modification de la limite, activation et désactivation.
- Page de détail : scans effectués et restants, courbe des scans, dernières adresses, et modification du nom, de la destination (liens et textes) et du design.
- Barre de recherche accessible depuis toutes les pages (touche `/`).

**Suivi**
- Historique de chaque scan : date, adresse IP, pays, ville et appareil, avec filtres par QR code, période et zone. **Position GPS précise du téléphone** lorsque le visiteur accepte de la partager au scan (bouton « Partager ma position »), sinon ville approximative déduite de l'adresse IP ; le nom du lieu (rue, quartier, ville) est résolu gratuitement par géocodage inverse OpenStreetMap et affiché dans l'historique et au clic sur les points de la carte.
- Statistiques : scans par jour, par pays, **par ville** et classement des QR codes les plus scannés.
- Tableau de bord : indicateurs, courbe sur 7, 30 ou 90 jours, carte des scans (**un point par scan localisé** — orange pour le GPS précis, bleu pour la ville IP — avec le détail de chaque scan au clic sur le point ; fond au choix : plan OpenStreetMap ou **satellite** Esri avec étiquettes de noms) et QR codes récents.

**Site public**
- Page d'accueil animée qui présente la plateforme (QR qui pivote au clic, inclinaisons au survol, révélations au scroll), avec connexion et inscription. Les liens des QR codes utilisent l'origine publique du site, relayée vers l'API par le proxy frontend (`/api` et `/r`).

## Comment fonctionne un scan

```mermaid
flowchart LR
    A[Scan du QR code] --> B["GET /r/{code}"]
    B --> C{QR actif ?}
    C -- non --> X[Page QR désactivé]
    C -- oui --> D{Limite atteinte ?}
    D -- oui --> Y[Page limite atteinte]
    D -- non --> E["+1 au compteur et scan enregistré"]
    E --> G["Pays et ville ajoutés après la réponse"]
    E --> F{Type du QR code}
    F --> H["Lien : redirection"]
    F --> I["Texte : page d'affichage"]
    F --> J["E-mail, SMS : bouton d'ouverture"]
    F --> K["Carte de contact : fichier .vcf"]
    F --> L["WhatsApp : redirection wa.me directe"]
```

L'incrément du compteur est conditionnel (`scan_count < max_scans`) pour que deux scans simultanés ne dépassent jamais la limite. La géolocalisation (ip-api.com) est cherchée **après** l'envoi de la réponse : le visiteur n'attend jamais. Les QR codes WiFi font exception : ils encodent directement les paramètres du réseau (format `WIFI:`), le téléphone propose la connexion dès le scan et celui-ci ne transite pas par la plateforme — il n'est donc ni compté, ni limité. Pour les liens et WhatsApp, une page de consentement propose d'abord de partager la position GPS exacte du téléphone (API de géolocalisation du navigateur, HTTPS requis) : le scan est alors enregistré avec les coordonnées précises et la précision en mètres ; sans accord, seule la ville IP est notée. Sur les pages texte et WiFi (anciens QR), un bouton optionnel permet d'ajouter la position GPS au scan déjà enregistré.

| Type | Ce que voit le visiteur au scan |
|---|---|
| Lien | Redirection vers l'adresse |
| Texte | Page qui affiche le texte |
| E-mail | Page avec un bouton qui ouvre la messagerie (message pré-rempli) |
| SMS | Page avec un bouton qui ouvre les messages (texte pré-rempli) |
| WhatsApp | Redirection directe vers la conversation WhatsApp avec le numéro (message pré-rempli facultatif) — aucun besoin d'enregistrer le contact |
| WiFi | Le téléphone propose la connexion au réseau en un appui : nom et mot de passe sont inclus dans le QR, rien à taper (scan non compté) |
| Carte de contact | Fichier `.vcf` à ajouter aux contacts |

## Pages de l'application

| Adresse | Page | Accès |
|---|---|---|
| `/` | Page d'accueil | Public |
| `/login`, `/register` | Connexion, inscription | Public |
| `/dashboard` | Tableau de bord | Connecté |
| `/qr` | Mes QR codes | Connecté |
| `/qr/nouveau` | Créer un QR code | Connecté |
| `/qr/:id` | Détail et modification d'un QR code | Connecté |
| `/historique` | Historique des scans | Connecté |
| `/statistiques` | Statistiques | Connecté |
| `/profil` | Profil et sécurité | Connecté |

## API

Toutes les routes sont préfixées par `/api`, sauf la redirection. Les routes protégées demandent l'en-tête `Authorization: Bearer <token>`. En production, l'API est joignable via le proxy same-origin du frontend (`https://scantrack-web.onrender.com/api/...`).

| Méthode | Route | Description | Protégée |
|---|---|---|---|
| POST | `/api/auth/register` | Inscription (renvoie un jeton) | Non |
| POST | `/api/auth/login` | Connexion (renvoie un jeton) | Non |
| GET | `/api/auth/me` | Utilisateur connecté | Oui |
| POST | `/api/auth/logout` | Déconnexion | Oui |
| GET | `/api/profile` | Profil et chiffres clés | Oui |
| PUT, PATCH | `/api/profile` | Modifier nom, nom d'utilisateur, e-mail, mot de passe | Oui |
| GET | `/api/qr` | Liste de mes QR codes | Oui |
| POST | `/api/qr` | Créer un QR code (type, contenu, design, limite) | Oui |
| GET | `/api/qr/{id}` | Détail d'un QR code, logo compris | Oui |
| PATCH | `/api/qr/{id}` | Modifier nom, destination, limite, état, design | Oui |
| GET | `/api/scans` | Historique paginé (filtres : `qr_id`, `from`, `to`, `country`, `city`, `page`) | Oui |
| GET | `/api/scans/stats` | Total, scans par jour et par pays, classement des QR codes (mêmes filtres) | Oui |
| GET | `/api/scans/zones` | Pays et villes disponibles pour les filtres | Oui |
| GET | `/r/{code}` | Scan : compte, enregistre et redirige | Non |

## Stack technique

| Couche | Technologies |
|---|---|
| Backend (API) | PHP 8.4+, Laravel 13, Laravel Sanctum |
| Frontend | React 19 (Vite 8), React Router 7, Axios, JavaScript |
| Base de données | SQLite en développement local, **PostgreSQL (Neon) en production** |
| Graphiques et carte | Recharts (courbes orange corail), Leaflet, OpenStreetMap |
| QR codes | qr-code-styling (rendu et personnalisation en SVG) |
| Géolocalisation par IP | Service ip-api.com (version gratuite) |
| Position GPS du visiteur | API de géolocalisation du navigateur (consentement explicite, HTTPS requis) |
| Géocodage inverse (nom du lieu) | OpenStreetMap Nominatim, secours BigDataCloud (gratuits, sans clé) |
| Conteneurisation | Docker / Docker Compose (backend PHP-FPM-like `artisan serve`, frontend `vite preview` avec proxy) |
| Hébergement | Render (2 services Docker via Blueprint) + Neon |

## Structure du dépôt

```
ScanTrack/
├── render.yaml                 # Blueprint Render (API + web, base Neon externe)
├── docker-compose.yml          # Pile locale complète (backend + frontend, SQLite)
├── backend/                    API Laravel
│   ├── Dockerfile              # PHP 8.4, Composer, entrypoint (migrations auto)
│   ├── entrypoint.sh           # .env depuis l'environnement, clé applicative, migrations
│   ├── app/Http/Controllers/   auth, profil, QR codes, scans, redirection
│   ├── app/Models/             QrCode, Scan, User
│   ├── app/Services/           géolocalisation IP (ip-api) + géocodage inverse (Nominatim/BigDataCloud)
│   ├── database/               migrations, jeu de faux scans
│   └── routes/                 api.php (API), web.php (redirection /r/{code})
├── docs/                       logo, captures d'écran, diagrammes UML, thème/
└── frontend/                   Interface React (Vite)
    ├── Dockerfile              # Node 22 : build + vite preview (proxy /api et /r)
    ├── vite.config.js          # Proxy dev/preview vers le backend (BACKEND_URL)
    └── src/
        ├── api/                client Axios (jeton inclus), session, baseUrl
        ├── components/         composants par écran (auth, create, dashboard,
        │                       history, myqr, profile, qrstyle, search)
        ├── layouts/            mise en page (menu latéral, barre du haut)
        ├── theme.jsx           thème clair/sombre (provider + toggle)
        └── pages/              une page par écran (accueil animée comprise)
```

## Modèle de données

```mermaid
erDiagram
    USERS ||--o{ QR_CODES : "possède"
    QR_CODES ||--o{ SCANS : "reçoit"
    USERS {
        bigint id PK
        string name
        string username UK
        string email UK
    }
    QR_CODES {
        bigint id PK
        bigint user_id FK
        string name
        string type
        string short_code UK
        int max_scans "vide = illimité"
        int scan_count
        boolean is_active
    }
    SCANS {
        bigint id PK
        bigint qr_code_id FK
        string ip_address
        string country
        string city
        datetime scanned_at
    }
```

- **`users`** : `name`, `username` (unique), `email` (unique), `password` (haché)
- **`qr_codes`** : `user_id`, `name`, `type`, `content`, `short_code` (unique), `max_scans` (vide = illimité), `scan_count`, `is_active`, `foreground_color`, `background_color`, `style` (JSON : cadre, formes, marqueurs, dégradé), `logo_data`
- **`scans`** : `qr_code_id`, `ip_address`, `country`, `city`, `latitude`, `longitude`, `device`, `user_agent`, `scanned_at`

## Télécharger et lancer le projet en local

### Prérequis

- **Git**
- **Option A (recommandée) : Docker** avec Docker Compose (Docker Desktop sous Windows/macOS, ou le moteur Docker sous Linux)
- **Option B (manuelle) : PHP 8.4.1+ et Composer, Node.js 22+** — sous Windows, [Laragon](https://laragon.org) installe PHP et Composer en une fois (vérifier la version avec `php -v`)

### 1) Récupérer le dépôt

```bash
git clone https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack.git
cd Projet_6_Groupe12_ScanTrack
```

Sans Git : sur la page du dépôt, bouton vert **Code → Download ZIP**, puis dézippez l'archive.

### 2) Option A — Docker (une commande)

```bash
docker compose up --build -d
```

- Application : **http://localhost:3000** (la vite preview relaie `/api` et `/r` vers le backend)
- API directe : **http://localhost:8000** (`/up` pour la santé)
- Le backend joue automatiquement les migrations sur une base SQLite stockée dans un volume Docker.

Commandes utiles au quotidien :

```bash
docker compose ps                 # état des services
docker compose logs -f backend    # logs de l'API (Ctrl+C pour quitter)
docker compose up --build -d      # reconstruire après un changement de code
docker compose down               # arrêter (données conservées)
docker compose down -v            # arrêter + effacer la base locale (SQLite repart de zéro)
```

> ⚠️ Un premier build télécharge les images de base (PHP, Node) : prévoir quelques minutes et plusieurs Go d'espace disque la première fois.

### 3) Option B — Sans Docker (backend et frontend séparés)

**Backend** (premier terminal, depuis la racine du dépôt) :

```bash
cd backend
composer install
cp .env.example .env        # Windows : copy .env.example .env
php artisan key:generate
php artisan migrate         # accepter la création du fichier SQLite
php artisan serve           # http://127.0.0.1:8000
```

**Frontend** (second terminal, depuis la racine du dépôt) :

```bash
cd frontend
npm install
echo "VITE_USE_MOCK=false" > .env   # Windows/PowerShell : Set-Content .env "VITE_USE_MOCK=false"
npm run dev                        # http://localhost:5173
```

Les appels vers `/api` **et** `/r` sont redirigés automatiquement vers l'API sur le port 8000 (voir `vite.config.js`) : le backend doit donc tourner en même temps. Dans un Codespace, `export XDEBUG_MODE=off` avant `php artisan serve` supprime des messages inutiles et accélère les réponses.

### 4) Utiliser l'application

1. Ouvre http://localhost:5173 (ou http://localhost:3000 en Docker) et **crée ton compte** (page d'inscription) — il n'y a pas de compte pré-créé en local.
2. Crée un QR code (type Lien, par exemple), puis teste le scan :
   - Depuis le même poste : ouvre le lien `/r/{code}` dans le navigateur → redirection + compteur +1.
   - Depuis un téléphone sur le **même réseau Wi-Fi** : en Docker, ouvre d'abord le frontend via l'adresse IP locale de ta machine (`http://192.168.x.x:3000`), crée le QR depuis cette adresse : le lien généré utilisera cette origine et le proxy relayera les scans.
   - En mode manuel (Vite dev) : ajoute `VITE_SCAN_BASE_URL=http://<IP-locale-de-ta-machine>:8000` dans `frontend/.env`, relance `npm run dev`, puis crée un **nouveau** QR code : son lien pointera directement sur ton backend joignable par le téléphone.
3. Bascule le thème clair/sombre avec le bouton ☀/☾ (barre latérale ou page d'accueil).

### Jeu de faux scans (facultatif)

Pour remplir l'historique et les statistiques avec des données d'exemple : `php artisan db:seed --class=ScanDemoSeeder` dans `backend` (nécessite au moins un QR code existant). En Docker : `docker compose exec backend php artisan db:seed --class=ScanDemoSeeder`.

## Déploiement en ligne (Render + Neon)

Le dépôt contient un **Blueprint Render** (`render.yaml`) qui crée deux services Docker gratuits dans la région Francfort :

- **`scantrack-api`** : le backend Laravel (build depuis `backend/Dockerfile`, healthcheck `/up`, migrations automatiques au démarrage via l'entrypoint) ;
- **`scantrack-web`** : le frontend buildé puis servi par `vite preview`, qui relaie `/api` et `/r` vers l'API (même origine pour le navigateur, cookies first-party non concernés — l'authentification se fait par jeton Bearer côté frontend).

La base est un **PostgreSQL Neon gratuit** (persistante, contrairement au SQLite éphémère d'un conteneur). Procédure :

1. Créez un projet sur [Neon](https://neon.tech) (région **AWS Europe Central 1 / Francfort** recommandée) et copiez sa chaîne de connexion.
2. Sur Render : **New → Blueprint**, connectez ce dépôt (branche `main`), et collez la chaîne Neon dans le champ **`DB_URL`** demandé (variable `sync: false` du Blueprint — ne la mettez jamais dans le code).
3. **Deploy Blueprint**, puis attendez le statut **Live** des deux services (dans les logs backend : `[scantrack] configuration de la base via URL détectée` puis les migrations).
4. Testez sur l'URL du service web : inscription → création d'un QR → scan du QR avec un téléphone → le compteur et les statistiques se mettent à jour.

Chaque push sur `main` redéploie automatiquement les deux services. **Attention aux limites gratuites** : les services web se mettent en veille après 15 min d'inactivité (réveil ~1 min) et la base Neon gratuite expire après 30 jours (avec 14 jours de grâce pour passer en offre payante) — pensez à la durée de vie de la démo.

## Variables d'environnement

**Backend** (`backend/.env`, voir `.env.example`) :

| Variable | Rôle |
|---|---|
| `APP_KEY` | Clé de chiffrement Laravel (`php artisan key:generate` ; en production, générée par la plateforme) |
| `DB_CONNECTION` / `DB_URL` | `sqlite` en local ; en production, `pgsql` avec `DB_URL` = chaîne Neon (`postgresql://…?sslmode=require`) |
| `FRONTEND_URL` | Origine du frontend autorisée en CORS (en production, détectée automatiquement via le Blueprint) |
| `APP_ENV` / `APP_DEBUG` | `local`/`true` en dev, `production`/`false` en ligne |

**Frontend** (`frontend/.env`, jamais versionné) :

| Variable | Rôle |
|---|---|
| `VITE_USE_MOCK` | `false` = vraie API ; `true` = données factices (utile sans backend) |
| `VITE_SCAN_BASE_URL` | Optionnel : domaine public utilisé dans les liens des QR codes (défaut : origine du frontend, relayée par le proxy `/r`) |
| `BACKEND_URL` | Cible du proxy dev/preview (`http://localhost:8000` par défaut ; sur Render, le hostname de l'API) |

## Tests

- **CI GitHub Actions** (à chaque push et PR) : tests backend PHPUnit (SQLite en mémoire) + build de production du frontend.
- En local :

```bash
# Backend
cd backend && php artisan test

# Frontend
cd frontend && npm run build
```

Les tests automatiques couvrent aujourd'hui le squelette Laravel (tests d'exemple) : les parcours principaux (inscription, création de QR, scan avec limite) ont été vérifiés manuellement et de bout en bout (voir les captures ci-dessus).

## Limites connues et pistes d'amélioration

- **Authentification à deux facteurs** : prévues dans l'interface (« Bientôt disponible »), pas encore fonctionnelles.
- **Exports CSV et PDF** de l'historique : non réalisés.
- **Tests automatiques métier** : à étoffer (aujourd'hui : squelette + vérifications manuelles et CI de build).
- **Géolocalisation** : par défaut approximative (ville déduite de l'adresse IP via ip-api.com, quota du service gratuit) ; la position GPS exacte n'est disponible qu'avec l'accord explicite du visiteur (HTTPS requis), et le nom du lieu dépend de la couverture cartographique d'OpenStreetMap à cet endroit.
- **QR codes dynamiques** : le visiteur doit avoir accès à Internet, puisque le scan passe par la plateforme (exception faite du WiFi, autonome une fois le QR affiché).
- **QR code WiFi** : connexion directe au scan (les paramètres du réseau sont dans le QR), mais ces scans ne sont pas comptés et la limite de scans ne s'applique pas, puisque le téléphone se connecte sans passer par la plateforme.
- **Position GPS** : fournie uniquement avec l'accord explicite du visiteur (fenêtre de permission du navigateur, HTTPS requis) — jamais en arrière-plan. Les QR codes WiFi directs et les fichiers vCard ne transmettent pas de position.
- **Modification d'un QR code** : les champs des types e-mail, SMS, WhatsApp, WiFi et carte de contact ne sont pas modifiables après création (le nom, le design, la limite et l'état le sont).
- **Hébergement gratuit** : les services Render gratuits se mettent en veille après 15 minutes d'inactivité (réveil automatique en ~1 minute à la visite suivante) et consomment un quota mensuel d'heures d'instance ; la base Neon gratuite, elle, ne supprime pas les projets inactifs (son calcul se met en pause après 5 minutes et redémarre à la requête suivante, données conservées) mais dispose aussi de quotas mensuels (compute, transferts). En cas de dépassement de quota, suspension temporaire jusqu'au mois suivant, sans perte de données. Pour une exploitation durable, passer les services en plans payants avec sauvegardes.

## Organisation de l'équipe

Le groupe est réparti en 5 binômes, chacun livrant une fonctionnalité complète (une personne sur le back, l'autre sur le front).

| Binôme | Responsabilité |
|---|---|
| 1 | Authentification et comptes |
| 2 | Création et personnalisation des QR codes |
| 3 | Moteur de scan et limite de scans |
| 4 | Historique et statistiques |
| 5 | Tableau de bord, exports, documentation, déploiement |

La liste des contributeurs est visible dans l'onglet **Insights → Contributors** du dépôt.

## Contribuer

1. Une branche par personne et par fonctionnalité, sous la forme `feature/<fonction>-back` ou `feature/<fonction>-front` (exemples : `feature/auth-back`, `feature/qr-creation-front`, `feature/stats-back`).
2. Ne jamais pousser directement sur `main` : ouvrir une **Pull Request**, relue par un autre membre avant fusion.
3. Côté front, chacun ne modifie que ses propres fichiers dans `src/pages/` et ses composants, sans toucher à `App.jsx` ni à `package.json`.
4. Le CSS de Vite est global : préfixer ses classes avec le nom de sa page (par exemple `.history-table`) ou utiliser des fichiers `NomDePage.module.css`.
5. Ne jamais modifier une migration déjà poussée : en créer une nouvelle.
6. Ne jamais versionner les fichiers `.env` (seuls les `.env.example` le sont), ni aucune clé ou chaîne de connexion de base de données.

## Jalons

| Date | Objectif | État |
|---|---|---|
| 25 nov. | Squelette backend et frontend sur `main` | Fait |
| 29 nov. | Connexion, mise en page et création de QR codes | Fait |
| 1 déc. | Moteur de scan, gestion des QR codes, API des scans | Fait |
| 2-3 déc. | Types de QR, personnalisation, tableau de bord, profil, page d'accueil, recherche | Fait |
| 4-13 déc. | Finitions : logo, documentation, captures d'écran, vérification de l'installation | Fait |
| 12 déc. | Refonte couleurs/thèmes, déploiement Render + Neon | Fait |
| 14 déc. | Remise du projet | À venir |

## Crédits

Fonds de carte © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright). Projet académique réalisé dans le cadre de la formation en Génie Logiciel de l'IFRI. Aucun fichier de licence n'est inclus : dépôt de projet étudiant, droits réservés à l'équipe du Groupe 12.
