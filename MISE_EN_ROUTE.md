# Site AECO — mise en route

## Comment ça marche

```
Espace d'administration (/admin)  →  commit dans GitHub  →  GitHub Actions construit le site  →  Azure Static Web Apps le publie
```

- Les contenus sont des fichiers texte dans `src/content/` (actualités, références, offres) et `src/data/site.json` (coordonnées, chiffres clés, labels).
- Les images ajoutées depuis l'admin vont dans `public/uploads/`.
- Chaque enregistrement dans l'admin met le site à jour en 1 à 2 minutes. L'historique complet reste dans GitHub : tout peut être annulé.

## À faire une seule fois (par vous)

### 1. GitHub
1. Créez un compte GitHub (ou une organisation, par ex. `cabinet-aeco`) sur https://github.com.
2. Créez un dépôt **privé** nommé `site-aeco`, vide (sans README).
3. Envoyez-moi l'adresse du dépôt : je mets le code dedans et je règle `public/admin/config.yml`.

### 2. Azure Static Web Apps
1. Portail Azure → Créer une ressource → **Static Web App**, offre **Gratuite**, source de déploiement **Autre**.
2. Ouvrez la ressource → **Gérer le jeton de déploiement** → copiez le jeton.
3. Dans GitHub : dépôt `site-aeco` → Settings → Secrets and variables → Actions → **New repository secret**
   - Nom : `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Valeur : le jeton copié.

### 3. Connexion GitHub de l'admin (application OAuth)
1. GitHub → photo de profil → Settings → Developer settings → **OAuth Apps** → New OAuth App
   (pour une organisation : Settings de l'organisation → Developer settings).
   - Application name : `Admin site AECO`
   - Homepage URL : l'adresse du site (d'abord l'adresse `…azurestaticapps.net`, puis `https://www.cabinetaeco.fr`)
   - Authorization callback URL : la même adresse suivie de `/api/callback`
2. Copiez le **Client ID**, puis générez et copiez un **Client secret**.
3. Azure → votre Static Web App → **Variables d'environnement** → ajoutez :
   - `GITHUB_CLIENT_ID` = Client ID
   - `GITHUB_CLIENT_SECRET` = Client secret

> L'adresse `base_url` dans `public/admin/config.yml` doit être celle à laquelle vous ouvrez `/admin`.
> Je la règle sur l'adresse Azure pour la phase de test, puis sur `https://www.cabinetaeco.fr` à la bascule.

### 4. Donner accès à vos collaborateurs
GitHub → dépôt `site-aeco` → Settings → Collaborators → **Add people** (rôle *Write*).
Chacun se connecte ensuite à l'admin avec son propre compte GitHub.

### 5. Bascule du nom de domaine (à la toute fin)
1. Azure → Static Web App → **Domaines personnalisés** → ajouter `www.cabinetaeco.fr`.
2. Chez OVH, zone DNS de `cabinetaeco.fr` : enregistrement **CNAME** `www` → l'adresse `…azurestaticapps.net` indiquée par Azure.
3. OVH → redirection de `cabinetaeco.fr` vers `https://www.cabinetaeco.fr`.
4. Les anciennes adresses `/projets/`, `/missions/` et `/economie/` redirigent déjà vers les nouvelles pages.

## Utilisation au quotidien

1. Ouvrez `https://www.cabinetaeco.fr/admin/` → **Se connecter avec GitHub**.
2. Choisissez **Actualités**, **Références**, **Offres d'emploi** ou **Réglages du site**.
3. **Créer**, remplissez, puis **Publier → Publier maintenant**.
4. Pour retirer une offre sans la supprimer : décochez **Offre ouverte**.
5. Pour mettre une référence sur la page d'accueil : cochez **Afficher sur la page d'accueil** (les 3 premières selon l'ordre d'affichage).

## Travailler en local (développeur)

```
npm install
npm run dev      # site sur http://localhost:4321
npm run cms      # dans un 2e terminal : admin locale sur http://localhost:4321/admin/
```
En local, l'admin modifie directement les fichiers du projet, sans GitHub.
