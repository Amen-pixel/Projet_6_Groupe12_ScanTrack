<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:ff0080,20:ff8c00,40:ffe600,60:00e676,80:00b0ff,100:b620e0&height=260&section=header&text=ScanTrack&fontSize=80&fontColor=ffffff&animation=twinkling&desc=G%C3%A9n%C3%A9rez.%20Partagez.%20Suivez%20chaque%20scan.&descSize=24&descAlignY=68" alt="ScanTrack" width="100%">

**Générez. Partagez. Suivez chaque scan.**

Plateforme web de génération et de gestion de codes QR dynamiques,
avec limite de scans et historique détaillé.
<!-- Présence front : feature/qr-creation-front -->

<br>

<img src="https://img.shields.io/badge/Laravel-13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" height="100" alt="Laravel 13">
<img src="https://img.shields.io/badge/React-Vite-149ECA?style=for-the-badge&logo=react&logoColor=white" height="100" alt="React Vite">
<img src="https://img.shields.io/badge/PHP-8.4+-777BB4?style=for-the-badge&logo=php&logoColor=white" height="100" alt="PHP 8.4+">
<img src="https://img.shields.io/badge/statut-en%20d%C3%A9veloppement-orange?style=for-the-badge" height="100" alt="Statut en développement">

<br><br>

<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https://github.com/Amen-pixel/Projet_6_Groupe12_ScanTrack&color=0b1220&bgcolor=ffffff&margin=10" alt="QR code vers le dépôt ScanTrack" width="220">

<sub>👆 Scannez-moi pour ouvrir le dépôt</sub>

</div>

## Présentation

ScanTrack est le **Projet 6** de la liste des projets web IFRI 2026, réalisé par le **Groupe 12** (10 étudiants en Génie Logiciel, IFRI, Université d'Abomey-Calavi). Remise prévue le **11 décembre 2026**.

Contrairement à un générateur de QR classique, ScanTrack produit des codes **dynamiques** : le QR code ne contient pas l'adresse finale, mais un lien court vers la plateforme. C'est ce qui permet de **compter les scans, de les limiter et de les analyser**, et de modifier la destination ou la limite sans réimprimer le QR.

## Fonctionnalités

| Fonctionnalité | Statut |
|---|---|
| Squelettes Laravel et React, modèle de données (utilisateurs, QR codes, scans) | Fait |
| Authentification : inscription, connexion, déconnexion | Fait |
| Profil : affichage, nom dans le menu | Fait |
| Profil : formulaire de modification (nom, e-mail, mot de passe) | API faite, formulaire à faire |
| Création de QR codes de type URL et texte (formulaire, aperçu, téléchargement PNG) | Fait |
| Création de QR codes : e-mail, SMS, WiFi, vCard | À faire |
| Personnalisation : couleurs, logo | À faire |
| Redirection `/r/{code}` avec limite de scans (modifiable, ou illimitée) | Fait |
| Scan d'un QR de type texte (affichage du texte) | En cours |
| Mes QR codes : liste, modification de la limite, activation et désactivation | Fait |
| Page de détail d'un QR code | À faire |
| Historique des scans : date, adresse IP, pays, ville | Interface faite (données factices), API à faire |
| Filtres par période et par zone géographique | Interface faite (données factices), API à faire |
| Géolocalisation des scans (pays, ville) | À faire |
| Tableau de bord : statistiques, courbe d'évolution, carte des scans | Interface faite (données d'exemple), API en cours |
| Exports CSV et PDF | À faire |

## Comment fonctionne un scan

```mermaid
flowchart LR
    A[Scan du QR code] --> B["GET /r/{code}"]
    B --> C{QR actif ?}
    C -- non --> X[Page QR désactivé]
    C -- oui --> D{Limite atteinte ?}
    D -- oui --> Y[Page limite atteinte]
    D -- non --> E[+1 au compteur et enregistrement du scan]
    E --> F[Redirection vers la destination]
```

L'incrément du compteur est conditionnel (`scan_count < max_scans`) pour que deux scans simultanés ne dépassent jamais la limite.

Les QR de type URL redirigent vers leur adresse. L'affichage des QR de type texte est en cours de fusion, et les autres types (e-mail, SMS, WiFi, vCard) seront gérés plus tard.

## API

Toutes les routes sont préfixées par `/api`, sauf la redirection. Les routes protégées demandent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Description | Protégée |
|---|---|---|---|
| POST | `/api/auth/register` | Inscription (renvoie un jeton) | Non |
| POST | `/api/auth/login` | Connexion (renvoie un jeton) | Non |
| GET | `/api/auth/me` | Utilisateur connecté | Oui |
| POST | `/api/auth/logout` | Déconnexion | Oui |
| PUT, PATCH | `/api/profile` | Modifier nom, e-mail, mot de passe | Oui |
| GET | `/api/qr` | Liste de mes QR codes | Oui |
| POST | `/api/qr` | Créer un QR code (types url et text) | Oui |
| GET | `/api/qr/{id}` | Détail d'un QR code | Oui |
| PATCH | `/api/qr/{id}` | Modifier la limite (`max_scans`, vide = illimité) ou l'état (`is_active`) | Oui |
| GET | `/r/{code}` | Scan : compte, enregistre et redirige | Non |

À venir : les statistiques du tableau de bord (`/api/dashboard/stats`) et l'historique des scans (`/api/scans`, `/api/scans/stats`, `/api/scans/zones`).

## Stack technique

| Couche | Technologies |
|---|---|
| Backend (API) | PHP 8.4+, Laravel 13, Laravel Sanctum |
| Frontend | React (Vite), React Router, Axios, JavaScript |
| Base de données | SQLite en développement |
| Graphiques et carte | Recharts, Leaflet, OpenStreetMap |
| QR codes | qr-code-styling |
| Géolocalisation par IP (prévu) | GeoLite2 |

## Structure du dépôt

```
ScanTrack/
├── backend/             API Laravel
│   ├── app/Http/Controllers/   contrôleurs (auth, profil, QR, redirection)
│   ├── app/Models/      QrCode, Scan, User
│   ├── database/        migrations
│   └── routes/          api.php (API), web.php (redirection /r/{code})
└── frontend/            Interface React (Vite)
    └── src/
        ├── api/         client Axios (jeton d'authentification inclus), session
        ├── components/  composants par écran (auth, create, dashboard, history, myqr)
        ├── layouts/     mise en page (menu latéral)
        └── pages/       une page par écran
```

## Modèle de données

**`qr_codes`** : `user_id`, `name`, `type`, `content`, `short_code` (unique), `max_scans` (vide = illimité), `scan_count`, `is_active`, `foreground_color`, `background_color`, `logo_path`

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

L'API tourne sur `http://127.0.0.1:8000`.

**Frontend** (second terminal, depuis la racine du dépôt) :

```bash
cd frontend
npm install
cp .env.example .env       # active les données factices (VITE_USE_MOCK=true)
npm run dev
```

L'interface est disponible sur `http://localhost:5173`. Les appels vers `/api` sont redirigés automatiquement vers l'API sur le port 8000 (voir `vite.config.js`), donc le backend doit tourner en même temps.

Le fichier `.env` du frontend n'est jamais versionné. Il contient :
- `VITE_USE_MOCK=true` : données factices des pages Historique et Statistiques, tant que l'API des scans n'existe pas ;
- `VITE_SCAN_BASE_URL` (facultatif) : adresse publique du serveur, utilisée dans les liens des QR codes. Pour scanner un QR avec un téléphone, le serveur doit être joignable depuis Internet (par exemple avec un port public dans un Codespace).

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
| 29 nov. | Connexion, layout et création de QR (URL, texte) | Fait |
| 1 déc. | Moteur de scan, gestion des QR (liste, limite, activation) | Fait |
| 6 déc. | Fin des fonctionnalités | À venir |
| 9 déc. | Intégration terminée, corrections uniquement | À venir |
| 11 déc. | Remise du projet | À venir |

## Crédits

Fonds de carte © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright). Projet académique réalisé dans le cadre de la formation en Génie Logiciel de l'IFRI.
