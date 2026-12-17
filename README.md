# Kirving Wiki

Wiki d'équipe Kirving, inspiré de Confluence, aux couleurs de la charte Kirving
(Bleu profond `#006CA3`, Orange `#C07229`, Montserrat + Inter).

Le contenu de l'espace Confluence `kirving.atlassian.net` (pages, live docs, dossiers,
tableaux blancs, arborescence, auteurs, dates, statuts) est importé dans `data/seed.json`.

## Fonctionnalités

Accéder au contenu :

- **Accueil par rayons** : chaque grand dossier est une porte colorée qui affiche ses dernières
  pages et ses sous-dossiers ; activité récente, clients et création rapide en dessous.
- **Collections automatiques** : base de connaissance, tickets, réunions, formations et
  documentation sont reconnus d'après le titre et l'emplacement des pages. Chaque collection
  s'ouvre en liste + lecteur côte à côte, avec filtre par mot-clé, par client ou par série
  de réunions, et navigation au clavier (`↑` `↓` ou `j` `k`, `Entrée` pour ouvrir).
- **Clients** : une page par client rassemble sa fiche, ses tickets, ses articles et ses
  comptes rendus, où qu'ils soient rangés.
- **Explorateur en colonnes** : l'arborescence se parcourt colonne par colonne, avec l'aperçu
  de la page sélectionnée à droite.
- **Recherche rapide avec aperçu** (`Ctrl K` ou `/`) : pages, clients, sections et actions,
  et recherche plein texte sans tenir compte des accents.
- **Lecture** : pages voisines du dossier à gauche, sommaire à droite, précédent / suivant,
  « aussi sur ce client », barre de progression.

Créer et modifier :

- **Éditeur riche** : titres, gras/italique/souligné/barré, code, listes, listes de tâches,
  tableaux (ajout/suppression de lignes et colonnes), panneaux info / note / avertissement /
  succès / erreur, blocs de code, citations, sections repliables, statuts colorés, date,
  sommaire automatique, liens vers des pages du wiki, images (copier-coller ou import).
- **Menu « / »** pour insérer un bloc, et raccourcis Markdown (`#`, `##`, `-`, `1.`, `[]`, `>`).
- **Modèles Kirving** : compte rendu de réunion, fiche ticket (format Kirving avec déploiement),
  article de base de connaissance, fiche client, formation, documentation technique, décision.
- Espaces, dossiers, sous-pages, déplacement, duplication, statut, étiquettes, icône de page.
- **Commentaires**, **historique des versions** (voir, restaurer), **corbeille** (restaurer),
  favoris, brouillons enregistrés automatiquement.
- Thème clair et sombre, responsive (téléphone, tablette, bureau).

Raccourcis : `Ctrl K` recherche · `E` modifier la page · `Ctrl S` publier.

## Lancer en local

Le wiki est une page statique : servez le dossier avec n'importe quel serveur web.

```bash
python3 -m http.server 8000
```

Puis ouvrez <http://localhost:8000>. (Ouvrir `index.html` directement en `file://` ne charge pas
`data/seed.json`.) Le dossier peut aussi être publié tel quel sur GitHub Pages.

En local, les modifications sont enregistrées dans le navigateur (`localStorage`).
Dans la version artefact Claude, elles sont partagées en temps réel entre les membres de l'équipe.

## Structure

| Chemin | Rôle |
| --- | --- |
| `index.html` | application générée (ne pas modifier à la main) |
| `src/shell.html` | squelette HTML de l'application |
| `src/css/` | styles (base, composants, vues) |
| `src/js/` | code : données, vues, éditeur, fenêtres, navigation, actions |
| `data/seed.json` | contenu Confluence importé |
| `build/build.py` | convertit l'export Confluence en `data/seed.json` et assemble `src/` en `index.html` |
| `build/icons.json` | icônes (Lucide, licence ISC) |
| `assets/hero.jpg` | photo de l'accueil (massif alpin vu du ciel, photo Unsplash reprise du thème Minimal Mistakes) |
| `import/` | export brut Confluence : inventaire, Markdown et métadonnées de chaque page |

## Mettre à jour

```bash
pip install markdown
python3 build/build.py
```

Les macros Confluence non convertibles en Markdown (certains panneaux, Jira, pièces jointes)
sont perdues à l'import ; le lien « voir l'original » mène à la page Confluence.
