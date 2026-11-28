import type { Language } from '../i18n/dictionary';

/** Version of the running app (package.json, injected at build time). */
export const APP_VERSION: string = __APP_VERSION__;

export interface ChangelogEntry {
  version: string; // "x.y.z", same as package.json for the latest entry
  date: string; // YYYY-MM-DD
  changes: Record<Language, string[]>;
}

/**
 * What changed in each version, newest first. Shown to parents in the
 * "What's new" window after an update and in Settings.
 * When releasing: bump package.json and add an entry at the top.
 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.15.0',
    date: '2026-11-17',
    changes: {
      fr: [
        'Nouveau : 📖 Histoires. Ajoutez des livres d\'images (fichiers EPUB) dans le Mode Parent ; les enfants les regardent depuis l\'écran d\'accueil ou une fois la routine du soir finie, même sans connexion.',
        'Grandes images, texte lisible, on tourne les pages en glissant le doigt ou avec les flèches.',
        'Les livres restent sur l\'appareil : ils ne sont pas inclus dans les sauvegardes, gardez le fichier .epub.',
      ],
      en: [
        'New: 📖 Stories. Add picture books (EPUB files) in Parent Mode; children look at them from the home screen or once the bedtime routine is done, even offline.',
        'Big pictures, readable text, swipe or use the arrows to turn pages.',
        'Books stay on the device: they are not included in backups, keep the .epub file.',
      ],
    },
  },
  {
    version: '1.14.0',
    date: '2026-11-16',
    changes: {
      fr: [
        'Écran « Qui se prépare ? » plus simple : chaque carte montre seulement la tâche en cours (ou la suivante), les retards et les prochains horaires.',
        'Le temps qui reste sur une tâche chronométrée s\'affiche aussi sur la carte de l\'enfant.',
        'Des images pour les enfants qui ne lisent pas encore : 👉 à faire, 🏃 en cours, ✅ terminé, les mêmes sur le tableau et sur l\'écran d\'accueil.',
        'Les tâches terminées gardent leur nom, en petit, sous leur image.',
        'Étoiles, médailles, tirelire et séries ne sont plus sur cet écran : elles restent sur le tableau de chaque enfant.',
      ],
      en: [
        'Simpler "Who is getting ready?" screen: each card only shows the task in progress (or the next one), late tasks and upcoming times.',
        'The time left on a timed task now shows on the child\'s card too.',
        'Pictures for children who can\'t read yet: 👉 to do, 🏃 doing, ✅ done, the same on the board and on the home screen.',
        'Finished tasks keep their name, in small print, under their picture.',
        'Stars, medals, piggy bank and streaks are no longer on this screen: they stay on each child\'s board.',
      ],
    },
  },
  {
    version: '1.13.1',
    date: '2026-11-13',
    changes: {
      fr: [
        'Les écrans défilent de nouveau sur les tablettes anciennes (navigateur qui ne se met plus à jour) : les listes longues, les paramètres et le Mode Parent restaient bloqués.',
      ],
      en: [
        'Screens scroll again on older tablets (browsers that no longer update): long lists, settings and Parent Mode were stuck.',
      ],
    },
  },
  {
    version: '1.13.0',
    date: '2026-11-13',
    changes: {
      fr: [
        'Nouveau style « Papier » : un écran clair couleur cahier, des cartes comme des feuilles posées et les couleurs des enfants en aquarelle. À choisir dans Paramètres → Style ; le style sombre reste celui par défaut.',
      ],
      en: [
        'New “Paper” style: a light, notebook-colored screen, cards like sheets of paper and the children’s colors as watercolor. Choose it in Settings → Style; the dark style stays the default.',
      ],
    },
  },
  {
    version: '1.12.1',
    date: '2026-11-12',
    changes: {
      fr: [
        'Quand vous enregistrez une première tâche avec une heure ou une durée, l’app propose d’activer les notifications système (une seule fois), au lieu d’avoir à les chercher dans les réglages.',
        'Mes émotions : la lune derrière les chouettes de la grille est de nouveau claire, et non plus gris sombre.',
      ],
      en: [
        'When you save a first task with a time or a duration, the app offers to turn on system notifications (once), instead of having to find them in the settings.',
        'My feelings: the moon behind the owls of the grid is light again, no longer dark grey.',
      ],
    },
  },
  {
    version: '1.12.0',
    date: '2026-11-12',
    changes: {
      fr: [
        'Bouton Retour d’Android : il ferme la fenêtre ouverte, puis revient à l’accueil (depuis le plateau d’un enfant ou le Mode Parent), au lieu de quitter l’app.',
        'Notifications système : boutons « Dans 10 min » et « Arrêter pour ce soir » directement sous la notification.',
        'Appui long sur l’icône de l’app : accès direct au coin calme ou au Mode Parent.',
        'Plus facile à toucher et à lire : boutons d’au moins 48 px, textes plus grands et plus contrastés, zoom possible avec deux doigts.',
        'Mode Parent sur téléphone et tablette : barre de navigation en bas, les autres onglets sous « Plus ».',
        'Petites vibrations quand une tâche est finie, une carte donnée ou un rappel annoncé (désactivables dans Réglages).',
      ],
      en: [
        'Android Back button: it closes the open window, then goes back to the home screen (from a child’s board or Parent Mode), instead of leaving the app.',
        'System notifications: "In 10 min" and "Stop for tonight" buttons right under the notification.',
        'Long press on the app icon: straight to the calm corner or Parent Mode.',
        'Easier to tap and read: buttons of at least 48 px, bigger and higher-contrast text, two-finger zoom allowed.',
        'Parent Mode on phones and tablets: navigation bar at the bottom, the other tabs under "More".',
        'Short vibrations when a task is done, a card is given or a reminder is announced (can be turned off in Settings).',
      ],
    },
  },
  {
    version: '1.11.0',
    date: '2026-11-12',
    changes: {
      fr: [
        'Carte verte : un « bravo » pour un geste gentil ou courageux, donné depuis le plateau de l’enfant avec le code parent. Elle rapporte une étoile vers la prochaine médaille.',
        'Tâches avec une durée maximale (ex. repas en 30 min) : le minuteur démarre quand l’enfant commence la tâche, un disque montre le temps qui reste, et l’app prévient 10 et 5 minutes avant la fin (réglable dans Rappels).',
        'Vacances et jours de repos (Mode Parent → Tâches) : pendant les vacances, les tâches « École » disparaissent et les tâches « Vacances » apparaissent ; un jour de repos arrête les rappels et ne casse pas la série.',
        'Arrêter les rappels pour ce soir (code parent) : depuis le bandeau d’un rappel pour cet enfant, ou depuis l’accueil pour tous, par exemple quand les enfants sont couchés. Tout reprend normalement le lendemain.',
        'Les bandeaux se manient comme les notifications Android : on les fait glisser sur le côté ou on touche ✕ pour les fermer (la voix s’arrête aussi), « Dans 10 min » repousse un rappel, et un message qui se ferme tout seul attend tant qu’on le touche.',
        'Les tâches « vider le cartable », « devoirs » et « préparer le cartable » sont maintenant réservées aux jours d’école.',
      ],
      en: [
        'Green card: a "well done" for a kind or brave gesture, given from the child’s board with the parent PIN. It is worth one star toward the next medal.',
        'Tasks with a maximum duration (e.g. dinner in 30 min): the timer starts when the child starts the task, a disc shows the time left, and the app warns 10 and 5 minutes before the end (set in Reminders).',
        'Holidays and rest days (Parent Mode → Tasks): during holidays, "School" tasks disappear and "Holidays" tasks appear; a rest day stops reminders and doesn’t break the streak.',
        'Stop reminders for tonight (parent PIN): from a reminder banner for that child, or from the home screen for everyone, e.g. once the children are in bed. Everything starts again the next day.',
        'Banners work like Android notifications: swipe them sideways or tap ✕ to dismiss (the voice stops too), "In 10 min" snoozes a reminder, and a message that closes by itself waits while you touch it.',
        'The "empty school bag", "homework" and "pack school bag" tasks are now for school days only.',
      ],
    },
  },
  {
    version: '1.10.0',
    date: '2026-11-11',
    changes: {
      fr: [
        'Une seule récompense : la médaille. Quand 3 étoiles deviennent une médaille, l’enfant choisit son motif (dinosaure, fusée, dauphin…) ; plus de « badge » en plus.',
        'Mon trésor : les trophées ont leur vitrine, avec ceux qui restent à gagner et comment les gagner ; les médailles et leurs collections sont à part.',
        '11 nouveaux trophées : première médaille, 10, 25 et 50 médailles, 100 et 500 étoiles, semaine parfaite, journée complète, week-end, le retour, au lit avant 20 h.',
      ],
      en: [
        'One reward only: the medal. When 3 stars become a medal, the child picks its design (dinosaur, rocket, dolphin…); no extra "badge" anymore.',
        'My treasure: trophies get their own showcase, with the ones still to win and how; medals and their collections are apart.',
        '11 new trophies: first medal, 10, 25 and 50 medals, 100 and 500 stars, perfect week, full day, weekend, comeback, in bed before 8 pm.',
      ],
    },
  },
  {
    version: '1.9.0',
    date: '2026-11-11',
    changes: {
      fr: [
        'Mode Parent → Émotions : ce que chaque enfant a exprimé ces 4 dernières semaines (sans score), les moments difficiles de la journée, le coin calme et ce qui l’aide.',
        'Choisir le niveau de chaque enfant (6, 12 ou 24 émotions) et ajouter vos propres idées à sa boîte à outils.',
        'Des fiches pour accompagner la colère, la peur, la tristesse, la jalousie et la déception, et quand en parler à un professionnel.',
      ],
      en: [
        'Parent Mode → Feelings: what each child expressed over the last 4 weeks (no score), the hard moments of the day, the calm corner and what helps them.',
        'Choose each child’s level (6, 12 or 24 feelings) and add your own ideas to their toolbox.',
        'Guides to support anger, fear, sadness, jealousy and disappointment, and when to talk to a professional.',
      ],
    },
  },
  {
    version: '1.8.0',
    date: '2026-11-11',
    changes: {
      fr: [
        'Nouveau : « Comment je me sens », sous la carte de chaque enfant. La chouette aide à reconnaître son émotion (6, 12 ou 24 selon l’âge), à dire si elle est forte et où on la sent dans le corps, puis propose des idées.',
        'Nouveau : « Ma boîte à outils ». L’enfant garde les idées qui l’aident ; elles lui sont proposées en premier, aussi au coin calme.',
        'Quand la routine du coucher est finie, Kidu propose doucement « Comment s’est passée ta journée ? » (désactivable dans Paramètres → Mes émotions).',
      ],
      en: [
        'New: "How I feel", under each child’s card. The owl helps name the feeling (6, 12 or 24 depending on age), say how strong it is and where it is felt in the body, then offers ideas.',
        'New: "My toolbox". The child keeps the ideas that help them; they come first, in the calm corner too.',
        'When the bedtime routine is done, Kidu gently asks "How was your day?" (can be turned off in Settings → Mes émotions).',
      ],
    },
  },
  {
    version: '1.7.1',
    date: '2026-11-11',
    changes: {
      fr: ['Coin calme : le nuage se gonfle bien quand on inspire (et ses joues aussi), puis se dégonfle en soufflant.'],
      en: ['Calm corner: the cloud now clearly puffs up when breathing in (cheeks too), then shrinks when breathing out.'],
    },
  },
  {
    version: '1.7.0',
    date: '2026-11-11',
    changes: {
      fr: [
        'Nouveau : le Coin calme. Un nuage respire avec l’enfant (4 respirations), puis l’aide à revenir dans la vraie vie : aller voir un adulte, serrer son doudou… Sans code, depuis l’accueil et le tableau de chaque enfant.',
        'Paramètres → Mes émotions : choisir vers qui l’enfant va après le coin calme, ou désactiver le volet.',
      ],
      en: [
        'New: the Calm corner. A cloud breathes with the child (4 breaths), then helps them back to real life: going to see a grown-up, squeezing a cuddly toy… No PIN, from the home screen and each child’s board.',
        'Settings → Mes émotions: choose who the child goes to after the calm corner, or turn it off.',
      ],
    },
  },
  {
    version: '1.6.2',
    date: '2026-11-10',
    changes: {
      fr: [
        'Cocher une tâche reste rapide même après des mois d\'utilisation : l\'app ne relit plus tout l\'historique à chaque geste.',
        'Affichage allégé encore plus léger : sans ombre sous les grands emojis.',
      ],
      en: [
        'Ticking a task stays fast even after months of use: the app no longer rereads the whole history on every tap.',
        'Even lighter lite display: no shadow under the big emojis.',
      ],
    },
  },
  {
    version: '1.6.1',
    date: '2026-11-10',
    changes: {
      fr: ['Glisser-déposer des tâches plus fluide, surtout sur les tablettes anciennes.'],
      en: ['Smoother task drag and drop, especially on older tablets.'],
    },
  },
  {
    version: '1.6.0',
    date: '2026-11-10',
    changes: {
      fr: [
        'Affichage allégé, activé automatiquement sur les tablettes anciennes : plus d\'effet de verre dépoli ni de décors animés en boucle, l\'app est bien plus fluide. Réglable dans Paramètres → Sons et animations.',
        'Le mode « Animations réduites » arrête aussi les étoiles qui clignotent et rebondissent.',
        'La police est intégrée à l\'app : démarrage plus rapide et même apparence sans connexion.',
      ],
      en: [
        'Lite display, turned on automatically on older tablets: no frosted glass and no looping decorations, the app is much smoother. Adjustable in Settings → Sounds & animations.',
        '"Reduced animations" also stops the twinkling and bouncing stars.',
        'The font is built into the app: faster start-up and the same look offline.',
      ],
    },
  },
  {
    version: '1.5.1',
    date: '2026-11-10',
    changes: {
      fr: [
        'L\'écran d\'accueil défile quand il y a beaucoup d\'échéances prévues.',
        'L\'historique des versions défile lorsqu\'il est long, et s\'affiche correctement depuis les Paramètres.',
      ],
      en: [
        'The home screen scrolls when many deadlines are planned.',
        'A long version history now scrolls, and shows correctly from Settings.',
      ],
    },
  },
  {
    version: '1.5.0',
    date: '2026-11-10',
    changes: {
      fr: [
        'Bouton « À propos » sur l\'écran d\'accueil : version de l\'app, historique des versions, recherche de mise à jour et installation.',
        'Invitation à installer l\'app sur l\'écran d\'accueil (Chrome, Edge, Android), et mode d\'emploi sur iPhone et iPad.',
      ],
      en: [
        '"About" button on the home screen: app version, version history, update check and install.',
        'Invitation to install the app on the home screen (Chrome, Edge, Android), with instructions on iPhone and iPad.',
      ],
    },
  },
  {
    version: '1.4.1',
    date: '2026-11-10',
    changes: {
      fr: ['Correction : le bouton « Mettre à jour » recharge bien l\'app, même juste après une première visite ou un rechargement forcé.'],
      en: ['Fix: the "Update" button now reloads the app, even right after a first visit or a hard reload.'],
    },
  },
  {
    version: '1.4.0',
    date: '2026-11-10',
    changes: {
      fr: [
        'Données mieux protégées : l\'app demande au navigateur de ne pas les effacer, et rappelle de faire une sauvegarde au bout de 30 jours.',
        'Date de la dernière sauvegarde et état de la protection dans Paramètres.',
        'Démarrage plus léger : le Mode Parent et les animations se chargent seulement quand on en a besoin.',
        'Accessibilité : cartes de tâche lisibles par les lecteurs d\'écran et utilisables au clavier, focus géré dans les fenêtres, textes plus contrastés.',
      ],
      en: [
        'Better protected data: the app asks the browser not to clear it, and reminds you to back up after 30 days.',
        'Date of the last backup and protection status in Settings.',
        'Lighter start: Parent Mode and animations load only when needed.',
        'Accessibility: task cards readable by screen readers and usable with the keyboard, focus kept in dialogs, higher-contrast texts.',
      ],
    },
  },
  {
    version: '1.3.0',
    date: '2026-11-10',
    changes: {
      fr: [
        'Bouton « Passer l\'étape » (avec le code parent) : un matin manqué ne bloque plus la soirée. Une étape passée peut être reprise.',
        'Une journée compte pour la série dès que les autres étapes sont terminées, même si une étape a été passée.',
        'Les tâches d\'une étape passée ne déclenchent plus de rappel de retard.',
        'Jours par tâche : une tâche peut être limitée à certains jours (ex. cartable et devoirs du lundi au vendredi).',
        'L\'historique montre aussi les journées partielles (ex. 9/12 tâches).',
      ],
      en: [
        '"Skip this step" button (with the parent PIN): a missed morning no longer blocks the evening. A skipped step can be resumed.',
        'A day counts for the streak once the other steps are done, even if a step was skipped.',
        'Tasks of a skipped step no longer trigger late reminders.',
        'Days per task: a task can be limited to some days (e.g. school bag and homework Monday to Friday).',
        'The history also shows partial days (e.g. 9/12 tasks).',
      ],
    },
  },
  {
    version: '1.2.0',
    date: '2026-11-10',
    changes: {
      fr: [
        'Mode Parent mieux protégé : plus de raccourci « maintenir 3 secondes ». En cas d\'oubli du code, une question de calcul pour adulte le remplace.',
        'Après 3 codes faux, le clavier se bloque 30 secondes.',
        'Le Mode Parent invite à remplacer le code 1234 ; le code est masqué dans Paramètres.',
        'Salutation selon l\'heure (Bonjour, Bon après-midi, Bonsoir) et textes adaptés à toute la journée (« jours de suite », « aujourd\'hui »).',
        'Le trophée « Lève-tôt » récompense maintenant l\'étape Matin finie avant 8 h.',
        'Tous les textes de l\'app sont traduits en anglais.',
      ],
      en: [
        'Parent Mode is better protected: no more "hold for 3 seconds" shortcut. If the PIN is forgotten, a grown-up math question replaces it.',
        'After 3 wrong PINs, the keypad locks for 30 seconds.',
        'Parent Mode asks to replace the 1234 PIN; the PIN is hidden in Settings.',
        'Greeting depends on the time of day (Good morning, Good afternoon, Good evening) and texts fit the whole day ("days in a row", "today").',
        'The "Early bird" trophy now rewards finishing the Morning step before 8 am.',
        'Every text of the app is translated into English.',
      ],
    },
  },
  {
    version: '1.1.0',
    date: '2026-11-09',
    changes: {
      fr: [
        'Nouvelle étape « Matin » ☀️ avant l\'école, avec son trophée « Soleil du matin ».',
        'Exemple de journée d\'école complète à la première installation (matin, après l\'école, repas, coucher).',
        'Le carton jaune ou rouge du soir reste visible sur le tableau et l\'écran d\'accueil.',
        'Mises à jour : un bandeau propose la nouvelle version au lieu de recharger l\'app en pleine routine, puis cette fenêtre présente les nouveautés.',
        'Version de l\'app et historique des versions dans Paramètres.',
      ],
      en: [
        'New "Morning" step ☀️ before school, with its "Morning sunshine" trophy.',
        'A full school-day example routine on first install (morning, after school, meal, bedtime).',
        'Tonight\'s yellow or red card stays visible on the board and the home screen.',
        'Updates: a banner offers the new version instead of reloading the app mid-routine, then this window shows what\'s new.',
        'App version and version history in Settings.',
      ],
    },
  },
  {
    version: '1.0.0',
    date: '2026-11-09',
    changes: {
      fr: [
        'Routine en étapes : après l\'école, repas, coucher.',
        'Étoiles, médailles, badges, tirelire, boutique et trésor.',
        'Cartons jaune et rouge.',
        'Rappels des tâches en retard, tâches personnelles, sauvegarde de la configuration.',
      ],
      en: [
        'Step-by-step routine: after school, meal, bedtime.',
        'Stars, medals, badges, piggy bank, shop and treasure.',
        'Yellow and red cards.',
        'Late task reminders, personal tasks, configuration backup.',
      ],
    },
  },
];

/** Version installed before this mechanism existed (no "last seen" version stored). */
export const BASELINE_VERSION = '1.0.0';

function parts(version: string): number[] {
  return version.split('.').map((n) => Number.parseInt(n, 10) || 0);
}

/** Compares two "x.y.z" versions: negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: string, b: string): number {
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Entries newer than `lastSeen`, up to `current`, newest first.
 * Without a `lastSeen` version (fresh install) there is nothing to announce.
 */
export function changesSince(
  lastSeen: string | null | undefined,
  current: string = APP_VERSION,
  changelog: ChangelogEntry[] = CHANGELOG
): ChangelogEntry[] {
  if (!lastSeen) return [];
  return changelog.filter(
    (e) => compareVersions(e.version, lastSeen) > 0 && compareVersions(e.version, current) <= 0
  );
}

/**
 * Version to compare against on startup: the stored one, or — for an install
 * that already had data before versions were tracked — the baseline version.
 * A fresh install returns null (nothing to announce).
 */
export function previousVersion(stored: string | null, freshInstall: boolean): string | null {
  if (stored) return stored;
  return freshInstall ? null : BASELINE_VERSION;
}
