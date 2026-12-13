# Project Tracker

![CI](https://github.com/Pier-12/project-tracker/actions/workflows/ci.yml/badge.svg)

Application de suivi de projets et de tâches : authentification, droits d'accès par projet, tableau de tâches animé et tableau de bord. L'API (Symfony) et l'interface (Next.js) sont dans le même dépôt.

![Tableau de tâches](docs/board.gif)

|                                        |                                         |
| -------------------------------------- | --------------------------------------- |
| ![Tableau de bord](docs/dashboard.png) | ![Liste des projets](docs/projects.png) |

## Fonctionnalités

- Inscription et connexion, avec JWT et refresh token renouvelé automatiquement
- Projets et tâches : trois colonnes (à faire, en cours, terminées), priorités, échéances, retards signalés
- Droits d'accès : chacun ne voit que ses projets et ceux dont il est membre ; un admin voit tout
- Tableau de bord : compteurs, graphiques par statut et par projet, tâches en retard
- Interface animée avec respect de l'option « réduire les animations » du système

## Stack

| Partie    | Technologies                                                                 |
| --------- | ---------------------------------------------------------------------------- |
| API       | Symfony, API Platform, Doctrine ORM, MySQL, LexikJWT, Gesdinet refresh token |
| Interface | Next.js (App Router), TypeScript, Tailwind CSS, Motion, Recharts             |
| Qualité   | PHPUnit (21 tests), GitHub Actions                                           |

## Choix techniques

**JWT dans un cookie `httpOnly`.** Le navigateur ne parle qu'à Next.js, et seul le serveur Next appelle l'API Symfony avec le token. Le JWT n'est donc jamais accessible au JavaScript de la page, et l'API n'a pas besoin de CORS.

**Refresh automatique dans le proxy Next.** Avant chaque requête, le proxy vérifie l'expiration du token et appelle `/api/token/refresh` si besoin. L'utilisateur n'est pas déconnecté au bout d'une heure, et si le refresh token est refusé il est renvoyé au login.

**Droits à deux niveaux.** Un _voter_ Symfony décide si un utilisateur peut voir, modifier ou supprimer un projet (propriétaire, membre ou admin). Une extension Doctrine filtre en plus les listes : un utilisateur ne reçoit que les projets et les tâches auxquels il a accès. L'interface n'est qu'un confort : toutes les règles sont appliquées côté serveur.

**Tests des droits d'accès.** Les 21 tests couvrent l'authentification, les droits (propriétaire, membre, étranger, admin) et les statistiques. Ils tournent dans une base séparée, vidée avant chaque test, et sont rejoués à chaque push par la CI.

**Mises à jour optimistes.** Le tableau de tâches applique un changement tout de suite, puis le serveur confirme. En cas d'échec, la carte revient à sa place avec un message.

## Installation

Prérequis : PHP 8.4, Composer, MySQL 8 (ou MariaDB), Node.js.

### API

```bash
cd api
composer install
```

Crée `api/.env.local` :

```
DATABASE_URL="mysql://root:@127.0.0.1:3306/project_tracker?serverVersion=8.0&charset=utf8mb4"
JWT_PASSPHRASE=ta-passphrase
```

Adapte `serverVersion` à ta base. Puis :

```bash
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate
php bin/console lexik:jwt:generate-keypair
php bin/console doctrine:fixtures:load
php -S 127.0.0.1:8000 -t public
```

Sous Windows, si la génération des clés échoue avec une erreur OpenSSL, génère-les avec la commande `openssl` en ligne de commande (par exemple celle fournie avec Git).

### Interface

```bash
cd web
npm install
```

Crée `web/.env.local` :

```
API_URL=http://127.0.0.1:8000
```

Puis `npm run dev` et ouvre http://localhost:3000.

### Comptes de démonstration

Créés par `doctrine:fixtures:load` (qui vide la base de développement) :

| Compte                | Mot de passe  | Rôle        |
| --------------------- | ------------- | ----------- |
| `demo@example.com`    | `password123` | utilisateur |
| `camille@example.com` | `password123` | utilisateur |
| `admin@example.com`   | `password123` | admin       |

## Tests

Les tests utilisent une base séparée (`project_tracker_test`). Renseigne `DATABASE_URL` et `JWT_PASSPHRASE` dans `api/.env.test.local`, puis :

```bash
cd api
php bin/console --env=test doctrine:database:create
php bin/console --env=test doctrine:migrations:migrate -n
php bin/phpunit
```

## Pistes d'amélioration

- Écrans pour inviter des membres et pour l'administration (l'API gère déjà ces droits, il manque l'interface)
- Confirmation avant suppression et notifications
- Déploiement (conteneurs Docker et hébergement)
