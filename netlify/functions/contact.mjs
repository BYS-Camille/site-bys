/* ==========================================================================
   BYS – Formulaire de contact → Notion
   Reçoit les données du formulaire (contact.html) et crée une ligne dans le
   tableau Notion « Formulaire de contact » (page « BYS - Prospection »).

   Variables d'environnement à définir dans Netlify
   (Site configuration › Environment variables) :
   - NOTION_TOKEN       : clé secrète de l'intégration Notion (commence par ntn_)
   - NOTION_DATABASE_ID : identifiant du tableau Notion
   ========================================================================== */

const LIMITES = {
  nom: 100, prenom: 100, entreprise: 150, ville: 100,
  email: 200, telephone: 30, commentaire: 2000,
};
const OBLIGATOIRES = ['nom', 'prenom', 'entreprise', 'ville', 'email', 'telephone'];

const repondre = (status, corps) =>
  new Response(JSON.stringify(corps), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

const texte = (valeur) => [{ type: 'text', text: { content: valeur } }];

export default async (req) => {
  if (req.method !== 'POST') return repondre(405, { erreur: 'Méthode non autorisée' });

  const { NOTION_TOKEN, NOTION_DATABASE_ID } = process.env;
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID) {
    console.error('NOTION_TOKEN ou NOTION_DATABASE_ID manquant');
    return repondre(500, { erreur: 'Configuration manquante' });
  }

  let brut;
  try {
    brut = await req.json();
  } catch {
    return repondre(400, { erreur: 'Données illisibles' });
  }

  // Piège anti-robots : ce champ invisible doit rester vide
  if (brut.site_web) return repondre(200, { ok: true });

  // Nettoyage et contrôle des champs
  const d = {};
  for (const [cle, max] of Object.entries(LIMITES)) {
    d[cle] = String(brut[cle] ?? '').trim().slice(0, max);
  }
  const manquants = OBLIGATOIRES.filter((c) => !d[c]);
  if (manquants.length) return repondre(400, { erreur: 'Champs manquants', champs: manquants });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return repondre(400, { erreur: 'E-mail invalide' });
  if (!/^[0-9 +().-]{6,30}$/.test(d.telephone)) return repondre(400, { erreur: 'Téléphone invalide' });
  if (brut.rgpd !== true && brut.rgpd !== 'oui') return repondre(400, { erreur: 'Accord RGPD requis' });

  const reponse = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${NOTION_TOKEN}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parent: { database_id: NOTION_DATABASE_ID },
      properties: {
        'Nom': { title: texte(d.nom) },
        'Prénom': { rich_text: texte(d.prenom) },
        'Entreprise': { rich_text: texte(d.entreprise) },
        'Ville': { rich_text: texte(d.ville) },
        'E-mail': { email: d.email },
        'Téléphone': { phone_number: d.telephone },
        'Commentaire': { rich_text: d.commentaire ? texte(d.commentaire) : [] },
        'Accord RGPD': { checkbox: true },
        'Statut': { status: { name: 'Nouveau' } },
      },
    }),
  });

  if (!reponse.ok) {
    console.error('Erreur Notion', reponse.status, await reponse.text());
    return repondre(502, { erreur: 'Enregistrement impossible' });
  }
  return repondre(200, { ok: true });
};
