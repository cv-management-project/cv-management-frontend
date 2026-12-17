# cv-management-frontend

Interface web de l'application de gestion de CV, développée avec Vue 3 et Bootstrap 5.

## Prérequis

- Node.js 22.18 ou supérieur
- Le backend `cv-management-backend` démarré

## Installation

```sh
npm install
```

## Lancement

```sh
npm run dev
```

L'application est disponible sur http://localhost:5173.

## Adresse du backend

Par défaut, les appels à `/api` sont transmis au backend sur http://localhost:8080.

Pour utiliser une autre adresse, créer un fichier `.env.local` :

```
VITE_API_BASE_URL=http://localhost:8081/api
```
