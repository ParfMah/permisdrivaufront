# 🚗 DriveEU — Frontend v4 (Complet)

Site statique HTML/CSS/JS — **28 pages** · Responsive · Autonome · Prêt à déployer.

## ✅ État final

### Pages (28 au total)
| Page | Statut |
|------|--------|
| index.html | ✅ Complet + responsive |
| dashboard.html | ✅ Espace client complet (cours, évals, profil, OTP) |
| admin.html | ✅ CMS admin complet (16 sections) |
| formation-code.html | ✅ |
| formation-pratique.html | ✅ |
| formation-distance.html | ✅ |
| coaching.html | ✅ |
| simulateur.html | ✅ |
| types-permis.html | ✅ |
| je-sais-conduire.html | ✅ |
| tarifs.html | ✅ |
| reservation.html | ✅ |
| suivi-dossier.html | ✅ |
| blog.html | ✅ |
| faq.html | ✅ |
| temoignages.html | ✅ |
| a-propos.html | ✅ |
| partenaires.html | ✅ |
| contact.html | ✅ |
| support.html | ✅ |
| connexion.html | ✅ |
| inscription.html | ✅ |
| reset-password.html | ✅ |
| politique-confidentialite.html | ✅ |
| mentions-legales.html | ✅ |
| conditions-generales.html | ✅ |
| cookies.html | ✅ (toggles de préférences) |
| accessibilite.html | ✅ (déclaration WCAG) |

### Qualité
- ✅ **Zéro lien interne brisé** (28 pages vérifiées)
- ✅ **Responsive** : 360px → 1920px (breakpoints 360 / 480 / 640 / 768 / 900 / 1024px)
- ✅ **Logo SVG** sur toutes les pages (nav + footer)
- ✅ **Touche Retour** : fix pageshow/bfcache
- ✅ **Polices** : Plus Jakarta Sans + Inter
- ✅ **Meta descriptions** sur toutes les pages
- ✅ **Titres** incluant "DriveEU" sur toutes les pages
- ✅ **CTAs** présents sur toutes les pages de contenu
- ✅ **Centrage** global via CSS safety rules

## 🚀 Déploiement Render (Static Site)

1. Pousser `frontend/` sur GitHub
2. Render → **New → Static Site**
   - Root Directory : `frontend`
   - Build Command : *(vide)*
   - Publish Directory : `.`
3. **Create Static Site** ✅

## ⚙️ Configuration API (avant déploiement)
Dans `js/main.js` ou via variable d'environnement :
```js
window.DRIVEEU_API_BASE = 'https://votre-backend.onrender.com/api/v1';
window.STRIPE_PK = 'pk_live_...';
```
