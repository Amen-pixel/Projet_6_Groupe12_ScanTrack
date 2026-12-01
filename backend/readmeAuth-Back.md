# ScanTrack — Documentation Back-end Auth, Profil & Gestion QR (`feature/auth-back`)

- **Auteur** : Mahutin Daniel Dieu-Donne
- **Branche** : `feature/auth-back` (PR **#14**)
- **Stack** : Laravel 13, PHP 8.6, SQLite
- **Authentification** : Laravel Sanctum (`Bearer <token>`)
- **Langue des messages de validation / erreur** : Français (`fr`)

---

## 1. Tâches réalisées et résultats obtenus

- **Authentification Sanctum (`AuthController`)** :
  - Inscription (`POST /api/auth/register`), connexion (`POST /api/auth/login`), consultation du profil courant (`GET /api/auth/me`) et révocation du jeton courant (`POST /api/auth/logout`).
  - Limitation du débit sur `POST /api/auth/login` via `throttle:login` (5 requêtes / minute configurées dans `AppServiceProvider`), retournant `429` en français en cas de dépassement.
- **Mise à jour du profil (`ProfileController`)** :
  - Modification du nom, de l'e-mail (avec vérification d'unicité et réinitialisation de `email_verified_at` si l'e-mail change) et du mot de passe (avec contrôle de `current_password`).
  - Validé manuellement sur le compte **Jean Dilan** (`jeandil@gmail.com`) : mise à jour du nom et de l'e-mail (`200`), changement de mot de passe (`"Profil mis à jour avec succès."`) et reconnexion réussie avec le nouveau mot de passe.
- **Création et gestion des QR codes (`QrCodeController`, `QrManageController`)** :
  - Création de QR codes (`url` avec validation `http`/`https` ou `text`, génération d'un `short_code` unique sur 8 caractères, limite `max_scans` optionnelle).
  - Isolation stricte par utilisateur connecté (`$request->user()->qrCodes()`) : l'accès ou la modification d'un QR code appartenant à un autre compte renvoie `404`.
- **Localisation en français & résolution de conflit** :
  - Messages d'erreur et de validation (`401`, `422`, `429`) traduits en français.
  - Conflit de fusion dans `backend/routes/api.php` résolu proprement et poussé sur `feature/auth-back`.
- **Tests automatisés (`php artisan test`)** :
  - Ajout de `tests/Feature/AuthApiTest.php` et `tests/Feature/ProfileAndQrApiTest.php` (5 tests sur `AuthApiTest` validés avec 28 assertions, suivis des tests profil et isolation QR).

---

## 2. Routes API disponibles

> **En-têtes communs** :
> - `Accept: application/json`
> - `Content-Type: application/json`
> - `Authorization: Bearer <token>` (pour les routes protégées)

### Authentification
- `POST /api/auth/register` *(Public)* — Inscription (`name`, `email`, `password`, `password_confirmation`) -> `201` (`message`, `user`, `token`, `token_type: "Bearer"`).
- `POST /api/auth/login` *(Public, `throttle:login`)* — Connexion (`email`, `password`) -> `200` (`message`, `user`, `token`, `token_type: "Bearer"`), `401` si identifiants invalides, `429` si limite dépassée.
- `GET /api/auth/me` *(Protégé `auth:sanctum`)* — Retourne `{ "authenticated": true, "user": ... }` -> `200`.
- `POST /api/auth/logout` *(Protégé `auth:sanctum`)* — Révoque le token courant -> `200` (`"Déconnexion réussie."`).

### Profil
- `PUT /api/profile` et `PATCH /api/profile` *(Protégé `auth:sanctum`)* — Met à jour `name`, `email` et/ou `password` (avec `current_password` et `password_confirmation`) -> `200` (`"Profil mis à jour avec succès."`), `422` en français si validation échouée ou `current_password` incorrect.

### QR Codes
- `POST /api/qr` *(Protégé `auth:sanctum`)* — Crée un QR code (`name`, `type` : `url` ou `text`, `content`, `max_scans` optionnel) -> `201`.
- `GET /api/qr` *(Protégé `auth:sanctum`)* — Liste les QR codes de l'utilisateur connecté -> `200`.
- `GET /api/qr/{id}` *(Protégé `auth:sanctum`)* — Détail d'un QR code appartenant à l'utilisateur -> `200` (ou `404` si absent ou appartient à un autre compte).
- `PATCH /api/qr/{id}` *(Protégé `auth:sanctum`)* — Modifie `max_scans` (entier `>= 1` ou `null`) et/ou `is_active` (`true`/`false`) -> `200` (ou `404` si absent ou appartient à un autre compte).

---

## 3. Commandes utiles & règles de travail

```bash
cd backend
php artisan test