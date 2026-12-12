<div align="center">

<img src="docs/logo-full.png" alt="Logo ScanTrack" width="500">

**Générez. Partagez. Suivez chaque scan.**

Plateforme web de génération, de personnalisation et de suivi de codes QR dynamiques :
limite de scans, destination modifiable, historique et statistiques en temps réel.

<br>

<img src="https://img.shields.io/badge/Laravel-13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" height="100" alt="Laravel 13">
<img src="https://img.shields.io/badge/React-Vite-149ECA?style=for-the-badge&logo=react&logoColor=white" height="100" alt="React Vite">
<img src="https://img.shields.io/badge/PHP-8.4+-777BB4?style=for-the-badge&logo=php&logoColor=white" height="100" alt="PHP 8.4+">
<img src="https://img.shields.io/badge/statut-fonctionnel-10B981?style=for-the-badge" height="100" alt="Statut fonctionnel">

<br><br>

<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack&color=0b1220&bgcolor=ffffff&margin=10" alt="QR code vers le dépôt ScanTrack" width="220">

<sub>👆 Scannez-moi pour ouvrir le dépôt</sub>

<br>

[Présentation](#présentation) ·
[Captures d'écran](#captures-décran) ·
[Cas d'utilisation](#diagramme-de-cas-dutilisation) ·
[Fonctionnalités](#fonctionnalités) ·
[Installation](#installation) ·
[API](#api)

</div>

## Présentation

ScanTrack est le **Projet 6** de la liste des projets web IFRI 2026, réalisé par le **Groupe 12** (10 étudiants en Génie Logiciel, IFRI, Université d'Abomey-Calavi). Remise : **lundi 14 décembre 2026**.

Contrairement à un générateur de QR classique, ScanTrack produit des codes **dynamiques** : le QR code ne contient pas l'adresse finale, mais un lien court vers la plateforme. C'est ce qui permet de **compter les scans, de les limiter et de les analyser**, et de modifier la destination ou la limite sans réimprimer le QR.

## Captures d'écran

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/capture-01-accueil.png" alt="Page d'accueil de ScanTrack" width="100%"><br>
      <sub><b>Page d'accueil</b> : présentation de la plateforme</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/capture-02-tableau-de-bord.png" alt="Tableau de bord" width="100%"><br>
      <sub><b>Tableau de bord</b> : indicateurs, courbe des scans et carte</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/capture-03-creation.png" alt="Création d'un QR code avec aperçu en direct" width="100%"><br>
      <sub><b>Création</b> : cadre, formes, couleurs, logo et aperçu en direct</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/capture-04-detail-qr.png" alt="Détail et modification d'un QR code" width="100%"><br>
      <sub><b>Détail d'un QR code</b> : modification, limite et scans</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/capture-05-historique.png" alt="Historique des scans avec filtres" width="100%"><br>
      <sub><b>Historique</b> : IP, pays, ville, appareil et filtres</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/capture-06-statistiques.png" alt="Statistiques des scans" width="100%"><br>
      <sub><b>Statistiques</b> : scans par jour, par pays et classement</sub>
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
| **Service de géolocalisation** | Acteur externe (ip-api.com) : fournit le pays et la ville déduits de l'adresse IP du scan. |

## Fonctionnalités

**Comptes**
- Inscription, connexion et déconnexion, avec un jeton d'authentification (Laravel Sanctum).
- Profil complet : nom, nom d'utilisateur, adresse e-mail, date d'inscription, nombre de QR codes créés, de scans et de QR codes actifs, changement de mot de passe.
- Chaque utilisateur ne voit et ne modifie que ses propres QR codes.

**Création de QR codes**
- Six types : lien, texte, e-mail, SMS, WiFi et carte de contact (vCard).
- Personnalisation complète avec aperçu en direct : cadre avec texte, forme des points, marqueurs, couleurs, dégradé et logo au centre.
- Téléchargement en PNG et en SVG, cadre et logo compris.
- Limite de scans facultative (vide = illimité).

**Gestion**
- Liste de ses QR codes, modification de la limite, activation et désactivation.
- Page de détail : scans effectués et restants, courbe des scans, dernières adresses, et modification du nom, de la destination (liens et textes) et du design.
- Barre de recherche accessible depuis toutes les pages (touche `/`).

**Suivi**
- Historique de chaque scan : date, adresse IP, pays, ville et appareil, avec filtres par QR code, période et zone.
- Statistiques : scans par jour, par pays et classement des QR codes les plus scannés.
- Tableau de bord : indicateurs, courbe sur 7, 30 ou 90 jours, carte des scans et QR codes récents.

**Site public**
- Page d'accueil qui présente l'application, avec connexion et inscription.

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
    F --> I["Texte, WiFi : page d'affichage"]
    F --> J["E-mail, SMS : bouton d'ouverture"]
    F --> K["Carte de contact : fichier .vcf"]
```

L'incrément du compteur est conditionnel (`scan_count < max_scans`) pour que deux scans simultanés ne dépassent jamais la limite.

| Type | Ce que voit le visiteur au scan |
|---|---|
| Lien | Redirection vers l'adresse |
| Texte | Page qui affiche le texte |
| E-mail | Page avec un bouton qui ouvre la messagerie (message pré-rempli) |
| SMS | Page avec un bouton qui ouvre les messages (texte pré-rempli) |
| WiFi | Page avec le nom du réseau et le mot de passe à copier |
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

Toutes les routes sont préfixées par `/api`, sauf la redirection. Les routes protégées demandent l'en-tête `Authorization: Bearer <token>`.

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
| Frontend | React (Vite), React Router, Axios, JavaScript |
| Base de données | SQLite en développement |
| Graphiques et carte | Recharts, Leaflet, OpenStreetMap |
| QR codes | qr-code-styling (rendu et personnalisation en SVG) |
| Géolocalisation par IP | Service ip-api.com (version gratuite) |

## Structure du dépôt

```
ScanTrack/
├── backend/                    API Laravel
│   ├── app/Http/Controllers/   auth, profil, QR codes, scans, redirection
│   ├── app/Models/             QrCode, Scan, User
│   ├── app/Services/           géolocalisation
│   ├── database/               migrations, jeu de faux scans
│   └── routes/                 api.php (API), web.php (redirection /r/{code})
├── docs/                       logo, captures d'écran, diagramme de cas d'utilisation
└── frontend/                   Interface React (Vite)
    └── src/
        ├── api/                client Axios (jeton inclus), session
        ├── components/         composants par écran (auth, create, dashboard,
        │                       history, myqr, profile, qrstyle, search)
        ├── layouts/            mise en page (menu latéral, barre du haut)
        └── pages/              une page par écran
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

**`users`** : `name`, `username` (unique), `email` (unique), `password` (haché)

**`qr_codes`** : `user_id`, `name`, `type`, `content`, `short_code` (unique), `max_scans` (vide = illimité), `scan_count`, `is_active`, `foreground_color`, `background_color`, `style` (JSON : cadre, formes, marqueurs, dégradé), `logo_data`

**`scans`** : `qr_code_id`, `ip_address`, `country`, `city`, `latitude`, `longitude`, `device`, `user_agent`, `scanned_at`

## Installation

**Prérequis :**
- Git
- **PHP 8.4.1 ou plus récent** (vérifier avec `php -v`) et Composer. Les dépendances Symfony 8 du projet exigent PHP 8.4.1 au minimum.
- **Node.js 22 ou plus récent** (vérifier avec `node -v`)

Sous Windows, [Laragon](https://laragon.org) installe PHP et Composer en une fois : vérifier que la version de PHP est 8.4 ou plus récente. Un GitHub Codespace fonctionne aussi sans rien installer.

```bash
git clone https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack.git
cd Projet_6_Groupe12_ScanTrack
```

**Backend** (premier terminal, depuis la racine du dépôt) :

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate        # accepter la création du fichier SQLite
php artisan serve
```

L'API tourne sur `http://127.0.0.1:8000`. Dans un Codespace, `export XDEBUG_MODE=off` avant `php artisan serve` supprime des messages inutiles et accélère les réponses.

**Frontend** (second terminal, depuis la racine du dépôt) :

```bash
cd frontend
npm install
echo "VITE_USE_MOCK=false" > .env
npm run dev
```

L'interface est disponible sur `http://localhost:5173`. Les appels vers `/api` sont redirigés automatiquement vers l'API sur le port 8000 (voir `vite.config.js`), donc le backend doit tourner en même temps.

Le fichier `.env` du frontend n'est jamais versionné. Variables :
- `VITE_USE_MOCK=false` : utilise la vraie API pour l'historique et les statistiques (`true` active des données factices, utile sans backend) ;
- `VITE_SCAN_BASE_URL` (facultatif) : adresse publique du serveur, utilisée dans les liens des QR codes.

### Déploiement en ligne (Render + Neon)

1. Créez un projet PostgreSQL gratuit sur [Neon](https://neon.tech) et copiez sa chaîne de connexion.
2. Sur Render : **New → Blueprint**, connectez ce dépôt (branche `main`, fichier `render.yaml`), et collez la chaîne Neon dans le champ **`DB_URL`** demandé. Render crée `scantrack-api` (Docker, `backend/`) et `scantrack-web` (Docker, `frontend/`, sert le build Vite et relaie `/api` et `/r` vers l'API).
3. Les migrations sont jouées automatiquement au démarrage de l'API (entrypoint Docker).

En local, la même pile se lance aussi en une commande (SQLite) :

```bash
docker compose up --build   # http://localhost:3000
```

### Scanner un QR code avec un téléphone

Le téléphone doit pouvoir joindre le serveur. Avec un Codespace :
1. Dans l'onglet **Ports**, passer le port **8000** en **Public**.
2. Ajouter l'adresse de ce port dans `frontend/.env`, sans `/` final : `VITE_SCAN_BASE_URL=https://…-8000.app.github.dev`.
3. Relancer `npm run dev`, puis créer un **nouveau** QR code : son lien utilisera cette adresse.

Remettre le port en **Privé** après usage.

### Jeu de faux scans (facultatif)

Pour remplir l'historique et les statistiques avec des données d'exemple : `php artisan db:seed --class=ScanDemoSeeder` dans `backend` (nécessite au moins un QR code).

## Limites connues et pistes d'amélioration

- **Authentification à deux facteurs** : prévue, pas encore disponible.
- **Exports CSV et PDF** de l'historique : non réalisés.
- **Tests automatiques** : non réalisés. Les parcours principaux ont été vérifiés manuellement.
- **Déploiement en ligne** : via le Blueprint Render (`render.yaml` à la racine : API Docker + frontend Docker avec proxy `/api` et `/r`) sur une base **PostgreSQL Neon** gratuite (variable `DB_URL` à saisir lors de la création du Blueprint).
- **Géolocalisation** : approximative, déduite de l'adresse IP, et limitée par le service gratuit utilisé. Une base GeoLite2 hors ligne serait plus robuste.
- **QR codes dynamiques** : le visiteur doit avoir accès à Internet, puisque le scan passe par la plateforme.
- **QR code WiFi** : il affiche le réseau et le mot de passe, mais ne connecte pas le téléphone automatiquement.
- **Modification d'un QR code** : les champs des types e-mail, SMS, WiFi et carte de contact ne sont pas modifiables après création (le nom, le design, la limite et l'état le sont).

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
6. Ne jamais versionner le fichier `.env` (seul `.env.example` l'est).

## Jalons

| Date | Objectif | État |
|---|---|---|
| 25 nov. | Squelette backend et frontend sur `main` | Fait |
| 29 nov. | Connexion, mise en page et création de QR codes | Fait |
| 1 déc. | Moteur de scan, gestion des QR codes, API des scans | Fait |
| 2-3 déc. | Types de QR, personnalisation, tableau de bord, profil, page d'accueil, recherche | Fait |
| 4-13 déc. | Finitions : logo, documentation, captures d'écran, vérification de l'installation | Fait |
| 14 déc. | Remise du projet | À venir |

## Crédits

Fonds de carte © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright). Projet académique réalisé dans le cadre de la formation en Génie Logiciel de l'IFRI.
