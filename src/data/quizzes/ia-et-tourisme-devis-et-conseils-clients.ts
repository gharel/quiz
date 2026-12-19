import { curseur, ordre, qcm, quiz, saisie, vf } from '../build';

export default quiz('ia-et-tourisme-devis-et-conseils-clients', 'ia', 'IA & tourisme : devis et conseils clients',
  'Prompts structurés, recherche web, consigne d’assistant, trame de devis et conseil sourcé : vérifiez vos acquis pour rédiger des devis fiables avec l’IA.', [
  vf('Pour vérifier l’horaire d’un ferry donné par l’IA, il suffit de lui demander si elle est sûre d’elle.', false, { explanation: 'L’IA confirme volontiers ce qu’elle vient d’inventer. Un horaire, un prix ou une condition se vérifie toujours à la source, chez l’opérateur.' }),
  qcm('Une agence vous demande les formalités d’entrée d’un pays. Quelle fonction utilisez-vous d’abord ?', [
    'Une recherche approfondie',
    'Une tâche planifiée',
    '*Une recherche web',
    'La mise en tableau',
  ], { explanation: 'Pour une question précise et datée, la recherche web suffit. On ouvre ensuite la source citée, par exemple la fiche Conseils aux voyageurs.' }),
  qcm('Dans un prompt en quatre blocs, lequel protège le mieux contre les prix ou services inventés ?', [
    'Le contexte',
    'Le format',
    'La tâche',
    '*Les contraintes',
  ], { explanation: 'Le bloc Contraintes dit à l’IA ce qu’elle ne doit pas faire ni inventer, par exemple « aucun prix ajouté ».' }),
  saisie('Quel repère la consigne « Assistant devis » fait-elle écrire quand une information manque dans le dossier ?', ['À COMPLÉTER', '[À COMPLÉTER]', 'a completer'], { explanation: 'Le repère [À COMPLÉTER] laisse un trou visible plutôt qu’une invention : l’IA signale le manque au lieu de le combler.' }),
  ordre('Remettez dans l’ordre ces rubriques de la trame commune du devis.', [
    'La demande reformulée',
    'Le voyage proposé',
    'Le prix fourni',
    'La prochaine étape',
  ], { explanation: 'La trame suit six rubriques : demande, voyage proposé, prix fourni, conditions, conseil, prochaine étape.' }),
  qcm('Une même erreur revient dans plusieurs devis rédigés par l’assistant. Où la corriger durablement ?', [
    '*Dans la consigne du projet',
    'Dans chaque devis, à la main',
    'Dans l’outil de réservation',
    'En changeant d’assistant',
  ], { time: 50, explanation: 'Une règle ajoutée à la consigne s’applique à tous les dossiers suivants, pour toute l’équipe. Corriger le devis seul ne suffit pas : l’erreur reviendrait.' }),
  vf('Avant de coller un dossier dans un outil grand public, on retire le nom et le passeport du voyageur.', true, { explanation: 'Règle de l’équipe : anonymiser avant de coller. Ni nom de voyageur, ni passeport, ni coordonnées dans un outil grand public.' }),
  qcm('Cochez les trois qualités d’un conseil « coup de cœur ».', [
    '*Personnalisé',
    'Promotionnel',
    '*Sourcé',
    '*Prudent',
  ], { explanation: 'Le conseil est lié au profil du voyageur, appuyé sur une fiche officielle, et signale le point à confirmer.' }),
  curseur('Combien de minutes par mois suffisent pour suivre l’essentiel des nouveautés des assistants ?', {
    min: 0, max: 60, step: 5, answer: 15, tolerance: 0, unit: 'min',
  }, { explanation: 'Quinze minutes par mois suffisent : une tâche planifiée résume les nouveautés, on teste une fonction sur un vrai dossier, on partage une astuce en réunion.' }),
  qcm('L’IA juge un hôtel « idéal pour les enfants ». Qu’est-ce qui permet de garder ce conseil dans le devis ?', [
    'Une bonne note sur un site d’avis',
    'La confirmation de l’IA elle-même',
    '*Une phrase de la fiche officielle',
    'Le récit d’un blog de voyage',
  ], { time: 50, explanation: 'Un conseil engage l’agence : sans phrase vérifiable dans la fiche officielle, il ne part pas dans le devis. Un avis ou un blog n’est pas une source suffisante.' }),
]);
