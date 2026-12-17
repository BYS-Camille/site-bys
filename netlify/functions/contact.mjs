/* ==========================================================================
   BYS – Formulaire de contact → Notion
   Reçoit les données du formulaire (contact.html) et les enregistre dans le
   tableau Notion « Prospects & clients » (page « QG BYS – Équipe IA »).

   - Nouvelle adresse e-mail : une fiche est créée (Étape « À qualifier »,
     Source « Site internet »).
   - Adresse e-mail déjà présente : la fiche existante est mise à jour
     (dernier contact, source, message ajouté aux notes) au lieu d'un doublon.

   Variable d'environnement à définir dans Netlify
   (Site configuration › Environment variables) :
   - NOTION_TOKEN : clé secrète de l'intégration Notion (commence par ntn_)
   L'intégration doit avoir accès au tableau « Prospects & clients »
   (dans Notion : ••• › Connexions › ajouter l'intégration).
   ========================================================================== */

// Tableau « Prospects & clients » (QG BYS – Équipe IA)
const ID_TABLEAU = '437da34e4384812998dfd4064040b939';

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

const texte = (valeur) => [{ type: 'text', text: { content: valeur.slice(0, 2000) } }];
const lireTexte = (prop) => (prop?.rich_text || []).map((t) => t.plain_text).join('');

// Date du jour à Paris, au format AAAA-MM-JJ et JJ/MM/AAAA
const aujourdhui = () => {
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
  const [a, m, j] = iso.split('-');
  return { iso, fr: `${j}/${m}/${a}` };
};

const appelNotion = (token, chemin, methode, corps) =>
  fetch(`https://api.notion.com/v1/${chemin}`, {
    method: methode,
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(corps),
  });

export default async (req) => {
  if (req.method !== 'POST') return repondre(405, { erreur: 'Méthode non autorisée' });

  const { NOTION_TOKEN } = process.env;
  if (!NOTION_TOKEN) {
    console.error('NOTION_TOKEN manquant');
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

  const jour = aujourdhui();
  const note =
    `[${jour.fr}] Demande via le formulaire du site (accord RGPD donné).` +
    (d.commentaire ? `\nMessage : ${d.commentaire}` : '');

  // Une fiche existe-t-elle déjà avec cette adresse e-mail ?
  const recherche = await appelNotion(NOTION_TOKEN, `databases/${ID_TABLEAU}/query`, 'POST', {
    filter: { property: 'Adresse e-mail', email: { equals: d.email } },
    page_size: 1,
  });
  if (!recherche.ok) {
    console.error('Erreur Notion (recherche)', recherche.status, await recherche.text());
    return repondre(502, { erreur: 'Enregistrement impossible' });
  }
  const existante = (await recherche.json()).results?.[0];

  let reponse;
  if (existante) {
    // Mise à jour de la fiche existante, sans écraser ce qui est déjà renseigné
    const p = existante.properties;
    const sources = (p['Source']?.multi_select || []).map((s) => ({ name: s.name }));
    if (!sources.some((s) => s.name === 'Site internet')) sources.push({ name: 'Site internet' });
    const anciennesNotes = lireTexte(p['Notes']);
    const proprietes = {
      'Source': { multi_select: sources },
      'Dernier contact': { date: { start: jour.iso } },
      'Prochaine action': { rich_text: texte('Répondre à la demande reçue via le site') },
      'Date prochaine action': { date: { start: jour.iso } },
      'Notes': { rich_text: texte(anciennesNotes ? `${anciennesNotes}\n\n${note}` : note) },
    };
    if (!p['Numéro de téléphone']?.phone_number) proprietes['Numéro de téléphone'] = { phone_number: d.telephone };
    if (!lireTexte(p['Nom'])) proprietes['Nom'] = { rich_text: texte(d.nom) };
    if (!lireTexte(p['Prénom'])) proprietes['Prénom'] = { rich_text: texte(d.prenom) };
    if (!lireTexte(p['Ville'])) proprietes['Ville'] = { rich_text: texte(d.ville) };
    reponse = await appelNotion(NOTION_TOKEN, `pages/${existante.id}`, 'PATCH', { properties: proprietes });
  } else {
    // Nouvelle fiche prospect
    reponse = await appelNotion(NOTION_TOKEN, 'pages', 'POST', {
      parent: { database_id: ID_TABLEAU },
      properties: {
        "Nom de l'entreprise": { title: texte(d.entreprise) },
        'Nom': { rich_text: texte(d.nom) },
        'Prénom': { rich_text: texte(d.prenom) },
        'Ville': { rich_text: texte(d.ville) },
        'Adresse e-mail': { email: d.email },
        'Numéro de téléphone': { phone_number: d.telephone },
        'Source': { multi_select: [{ name: 'Site internet' }] },
        'Étape': { status: { name: 'À qualifier' } },
        'Dernier contact': { date: { start: jour.iso } },
        'Prochaine action': { rich_text: texte('Répondre à la demande reçue via le site') },
        'Date prochaine action': { date: { start: jour.iso } },
        'Notes': { rich_text: texte(note) },
      },
    });
  }

  if (!reponse.ok) {
    console.error('Erreur Notion', reponse.status, await reponse.text());
    return repondre(502, { erreur: 'Enregistrement impossible' });
  }
  return repondre(200, { ok: true });
};
