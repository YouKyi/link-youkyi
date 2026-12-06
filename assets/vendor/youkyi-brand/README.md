# youkyi · identité 4

Copie partielle de `youkyi-brand` (commit `e0c6a05`, design system 4.2.0). Les fichiers sont recopiés tels quels ; les adaptations vivent dans `src/input.css` et `build/generate.mjs`.

| Fichier | Source dans youkyi-brand |
|---|---|
| `tokens.css` | `tokens/tokens.css` |
| `fonts/*.woff2`, `fonts/OFL-*.txt` | `design-system/project/fonts/`, licences de `assets/polices/` |
| `logo/logo-y-bleu-sombre.svg` | `assets/logo/` : Y bleu clair, nom en blanc, pour fond sombre |
| `logo/favicon.svg`, `logo/favicon-32.png`, `logo/avatar-sombre-800.png` | `assets/logo/` |
| `icones/e-mail.svg` | `design-system/televersement/Icones/` (Lucide, licence ISC) ; le générateur remplace l'encre fixe par `currentColor` |

Page en thème sombre seul (`data-theme="sombre"`). Exceptions décidées par Alexandre, hors de la charte : le fond 3D animé (recoloré en bleu, sans orange) et les cartes de liens en verre.
