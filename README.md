# Project Tracker

![CI](https://github.com/Pier-12/project-tracker/actions/workflows/ci.yml/badge.svg)

Application de suivi de projets et de tâches avec authentification, droits d'accès par projet et tableau de bord.

![Tableau de bord](docs/dashboard.png)

## Fonctionnalités

- Inscription et connexion (JWT + refresh token)
- Projets et tâches en trois colonnes (à faire, en cours, terminées)
- Droits d'accès : chacun ne voit que ses projets et ceux dont il est membre, l'admin voit tout
- Tableau de bord : compteurs, graphiques par statut et par projet, tâches en retard
- API testée (PHPUnit) et intégration continue (GitHub Actions)

## Stack

- **API** : Symfony, API Platform, Doctrine, MySQL, LexikJWT
- **Front** : Next.js, TypeScript, Tailwind CSS, Recharts
- **Qualité** : PHPUnit, GitHub Actions

## Architecture

Le navigateur ne parle qu'à Next.js. Le JWT est stocké dans un cookie `httpOnly`, et seul le serveur Next appelle l'API Symfony avec le token. Il est donc inaccessible au JavaScript du navigateur.

## Installation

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

Puis :

```bash
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate
php bin/console lexik:jwt:generate-keypair
php -S 127.0.0.1:8000 -t public
```

### Front

```bash
cd web
npm install
```

Crée `web/.env.local` :

```
API_URL=http://127.0.0.1:8000
```

Puis `npm run dev` et ouvre http://localhost:3000.

## Tests

Les tests utilisent une base séparée (`project_tracker_test`) : renseigne `DATABASE_URL` et `JWT_PASSPHRASE` dans `api/.env.test.local`, puis :

```bash
cd api
php bin/console --env=test doctrine:database:create
php bin/console --env=test doctrine:migrations:migrate -n
php bin/phpunit
```
