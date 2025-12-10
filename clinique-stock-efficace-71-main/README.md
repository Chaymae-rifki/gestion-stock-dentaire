# Clinique Stock Efficace 

## Description du Projet

Ce projet est une application web de gestion de stock conçue spécifiquement pour les cabinets dentaires. Son objectif principal est de remplacer la gestion manuelle des matériels, source d'erreurs, de ruptures de stock et de gaspillage, par un système moderne.

La solution consiste à centraliser et automatiser le suivi des stocks. L'application offre une fonction clé de scan par code-barres pour mettre à jour les stocks de manière rapide et précise. Elle fournit un tableau de bord pour une visibilité complète en temps réel et génère des alertes automatiques lorsque les produits atteignent un seuil d'urgence. Ces alertes permettent d'éviter les ruptures et de faciliter le processus de commande auprès des fournisseurs.

Techniquement, l'interface utilisateur (frontend) est construite avec React et JavaScript pour garantir une application dynamique et réactive. La logique métier (backend), gérant la base de données et les règles, est mise en place pour supporter toutes ces fonctionnalités. En résumé, ce système apporte un gain de temps considérable, réduit les erreurs humaines et fiabilise l'approvisionnement en matériels essentiels.

##  Fonctionnalités Principales

- **Scan Code-Barres**  Scanner des codes QR/barres avec la caméra pour mise à jour rapide des stocks
- **Tableau de Bord**  Vue d'ensemble complète des inventaires en temps réel
- **Alertes Automatiques**  Notifications lorsque les seuils d'urgence sont atteints
- **Gestion des Articles**  Ajouter, modifier et supprimer les articles de l'inventaire
- **Gestion des Fournisseurs**  Centraliser les informations des fournisseurs
- **Gestion des Commandes**  Créer et suivre les commandes auprès des fournisseurs
- **Filtres Avancés**  Recherche et filtrage sophistiqué pour trouver rapidement les articles
- **Mode Sombre**  Interface adaptée à tous les environnements lumineux

##  Stack Technologique

### Frontend
- **React** ^18.3.1  Framework UI moderne et performant
- **TypeScript** ^5.5.3  Typage statique pour une meilleure robustesse
- **Vite** ^5.4.1  Build tool ultra-rapide
- **Tailwind CSS** ^3.4.11  Framework CSS utility-first
- **shadcn/ui**  Composants UI accessibles et modernes
- **React Hook Form** ^7.53.0  Gestion des formulaires performante
- **Zod** ^3.23.8  Validation de schémas TypeScript

### Scanning & Caméra
- **@zxing/library** ^0.21.3  Scanning de codes QR et codes-barres

### État & Données
- **TanStack Query (React Query)** ^5.56.2  Gestion du cache et synchronisation
- **React Context API**  Gestion du state local

### Visualisation
- **Recharts** ^2.12.7  Graphiques et analytics
- **Lucide React** ^0.462.0  Icônes SVG de qualité

### Utilitaires
- **date-fns** ^4.1.0  Manipulation de dates
- **Sonner** ^1.5.0  Toast notifications élégantes
- **next-themes** ^0.3.0  Gestion du dark/light mode

##  Installation

### Prérequis
- Node.js (v16 ou supérieur)
- npm ou yarn

### Étapes d'installation

ash
# 1. Cloner le repository
git clone <YOUR_GIT_URL>
cd clinique-stock-efficace-71-main

# 2. Installer les dépendances
npm install --legacy-peer-deps

# 3. Lancer le serveur de développement
npm run dev


L'application sera accessible à **http://localhost:8080/**

##  Scripts Disponibles

ash
# Démarrer le serveur de développement
npm run dev

# Générer une build de production
npm run build

# Générer une build en mode développement
npm run build:dev

# Tester l'application en production localement
npm run preview

# Vérifier le code avec ESLint
npm run lint


##  Structure du Projet


src/
 components/              # Composants réutilisables
    ui/                 # Composants shadcn/ui
    Dashboard.tsx       # Tableau de bord principal
    LoginForm.tsx       # Authentification
    CameraScanner.tsx   # Scanner caméra pour codes-barres
    AddItemDialog.tsx   # Dialog d'ajout d'article
    AddSupplierDialog.tsx
    CreateOrderDialog.tsx
    AdvancedFiltersDialog.tsx
 pages/                  # Pages principales
    Index.tsx          # Accueil
    Inventory.tsx      # Gestion d'inventaire
    Orders.tsx         # Gestion des commandes
    Suppliers.tsx      # Gestion des fournisseurs
    NotFound.tsx       # Page 404
 contexts/              # React Context
    InventoryContext.tsx
 hooks/                 # Custom Hooks
    use-mobile.tsx
 lib/                   # Utilitaires et helpers
    utils.ts
 types/                 # Types TypeScript
    inventory.ts
 App.tsx               # Composant racine
 main.tsx              # Entry point


##  Points Clés de l'Architecture

- **Scanning en temps réel**  Intégration webcam avec @zxing/library pour décoder codes QR/barres
- **State management**  Utilisation du Context API + TanStack Query pour un state robuste
- **Validation des formulaires**  React Hook Form + Zod pour une validation type-safe
- **Accessibilité**  Primitives Radix UI pour des composants accessibles
- **Performance**  Vite avec SWC compiler pour des builds ultra-rapides

##  Responsive Design

L'application est entièrement responsive et adaptée à tous les appareils :
- Desktop
- Tablettes
- Smartphones

##  Thème Sombre/Clair

L'application supporte automatiquement le dark mode via 
ext-themes.

##  Notes de Développement

- Pour développer localement, assurez-vous que Node.js est installé
- L'application utilise --legacy-peer-deps lors de l'installation en raison de compatibilités de versions
- Les variables d'environnement peuvent être définies dans un fichier .env.local

##  Licence

Ce projet est développé à titre éducatif/professionnel.

---

**Développé avec  pour optimiser la gestion de stock des cabinets dentaires**
