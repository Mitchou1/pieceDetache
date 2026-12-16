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

## Composants de phase 2

- PageHeader, StatCard, StatusBadge, StockIndicator et FilterBar réutilisent les surfaces, bordures et couleurs sémantiques.
- DataTable fournit l’en-tête fixe, la pagination 20 ou 50 lignes, le tri déclaré par colonne et les poignées de largeur lorsque la préférence est activée. Les petites largeurs utilisent le défilement interne du tableau.
- ProductSearch, BarcodeInput, ProductThumbnail, DateRangePicker, WarehouseSelector, QuantityInput et CurrencyInput partagent les champs à bordure fine. Le stockage des devises reste en millimes.
- EmptyState, LoadingSkeleton, ConfirmationDialog, SlideOverPanel et ActivityTimeline couvrent les états fréquents. Le panneau latéral peut s’agrandir à toute la page.
- ExportMenu et ImportWizard résident dans features/Import. KeyboardShortcutsDialog est rattaché à la caisse.
- La caisse utilise deux colonnes 65/35 sur grand écran et une pile sur petit écran. Les animations suivent MotionConfig. Les photos absentes ont une icône neutre.

Le rendu statique et la présence des classes responsive compilées sont vérifiés automatiquement. La comparaison visuelle en navigateur reste ouverte.


## Phase 3

Les écrans utilisent Register pour la recherche, les colonnes et les exports, SlideOverPanel pour les détails, MoneyInput pour les millimes et les badges distincts pour document et règlement. Conserver le contraste carbone et orange dans les deux thèmes. Pour les PDF, contrôler Corporate, Industrial et Minimal sur plusieurs pages avec en-têtes répétés.
