# Kirving Wiki

Wiki d'équipe Kirving, inspiré de Confluence, aux couleurs de la charte Kirving
(Bleu profond `#006CA3`, Orange `#C07229`, Montserrat + Inter).

Le contenu de l'espace Confluence `kirving.atlassian.net` (pages, live docs, dossiers,
tableaux blancs, arborescence, auteurs, dates, statuts) est importé dans `data/seed.json`.

## Fonctionnalités

- **Espaces** : création, couleur, description ; espace Kirving et espaces personnels importés.
- **Arborescence** de pages et dossiers dans la barre latérale, sous-pages, déplacement, duplication.
- **Éditeur riche** : titres, gras/italique/souligné/barré, code, listes, listes de tâches,
  tableaux (ajout/suppression de lignes et colonnes), panneaux info / note / avertissement /
  succès / erreur, blocs de code, citations, sections repliables, statuts colorés, date,
  sommaire automatique, liens vers des pages du wiki, images (copier-coller ou import).
- **Menu « / »** pour insérer un bloc, et raccourcis Markdown (`#`, `##`, `-`, `1.`, `[]`, `>`, ```` ``` ````).
- **Modèles Kirving** : compte rendu de réunion, fiche ticket (format Kirving avec déploiement),
  article de base de connaissance, fiche client, formation, documentation technique, décision.
- **Recherche plein texte** (titres, contenu, étiquettes, sans tenir compte des accents) avec
  filtres par espace et type, et palette rapide `Ctrl K` / `/`.
- **Commentaires**, **historique des versions** (voir, restaurer), **corbeille** (restaurer).
- Favoris, pages récentes, sommaire latéral, brouillons enregistrés automatiquement.
- Statut, étiquettes et icône de page. Lien « Ouvrir dans Confluence » pour chaque page importée.
- Thème clair et sombre, responsive (téléphone, tablette, bureau).

Raccourcis : `Ctrl K` recherche · `E` modifier la page · `Ctrl S` publier · `Ctrl K` dans l'éditeur : lien.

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
| `src/app.html` | source de l'application (HTML, CSS, JS) |
| `data/seed.json` | contenu Confluence importé |
| `build/build.py` | convertit l'export Confluence en `data/seed.json` et génère `index.html` |
| `build/icons.json` | icônes (Lucide, licence ISC) |
| `import/` | export brut Confluence : inventaire, Markdown et métadonnées de chaque page |

## Mettre à jour

```bash
pip install markdown
python3 build/build.py
```

Les macros Confluence non convertibles en Markdown (certains panneaux, Jira, pièces jointes)
sont perdues à l'import ; le lien « voir l'original » mène à la page Confluence.
