# Industrial Intelligence

Le guide Markdown et la vue « Tableau de bord — Vue d’ensemble » de l’export Stitch déterminent la charte. Les directions A, B et C sont des variantes exploratoires. Les onze captures renseignent la navigation, les tableaux et les écrans métier. Les fichiers de composants mentionnés par le guide sont absents du ZIP. La page publique est distincte du tableau de bord.

## Fondations

- Les variables de src/style.css alimentent Tailwind via @theme. La classe dark sur html sélectionne la palette sombre.
- Action orange #FF5C00 sur texte carbone #0B0D10. Survol #E65000. Liens clairs #C2410C.
- Fond clair #F5F6F8, carte blanche, bord #E5E7EB. Fond sombre #0B0D10, carte #16191F, bord #2A303B.
- Space Grotesk pour les titres et chiffres clés, Inter pour l’interface, IBM Plex Mono pour les identifiants. Chiffres tabulaires et montants en TND.
- Grille de 8 px, demi-pas de 4 px. Barre latérale de 248 ou 76 px. Bandeau de 68 px. Marges de 16 à 32 px.

## Composants

Les classes card, primary, field, icon, row, link et caption regroupent les styles partagés. Modal s’appuie sur dialog. Depot synchronise les filtres. Rows associe les valeurs aux libellés et aux statuts textuels. Chart utilise trois séries et une comparaison facultative.

Sur petit écran, la navigation passe en tiroir. Les indicateurs passent de une à deux puis quatre colonnes. À partir de 1280 px, le graphique et les priorités occupent huit et quatre colonnes sur douze. Les transitions Motion suivent la préférence de réduction des animations.
