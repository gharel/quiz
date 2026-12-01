import { curseur, ordre, qcm, quiz, saisie, vf } from '../build';

export default quiz('ux-design-les-fondamentaux', 'graphisme', 'UX design : les fondamentaux',
  'Design Thinking, personas, journey map, positionnement, idéation, prototypage, utilisabilité et tests : vérifiez les bases de la démarche UX.', [
  qcm('Quel est le périmètre du UX design, comparé à celui du UI design ?', [
    'Les écrans, les couleurs et la typographie',
    'La cohérence visuelle des écrans',
    '*Tout le parcours, en ligne et hors ligne',
    'Les maquettes et le design system',
  ], { explanation: 'Le UI design se demande à quoi ressemble l’interface. Le UX design vérifie que le produit répond au besoin, sur tout le parcours.' }),
  ordre('Après l’empathie, remettez dans l’ordre les étapes du Design Thinking.', [
    'Définition',
    'Idéation',
    'Prototype',
    'Test',
  ], { explanation: 'Empathie, définition, idéation, prototype, test. La démarche n’est pas linéaire : un test renvoie souvent à l’empathie ou à l’idéation.' }),
  vf('Un persona est une personne réelle, choisie parmi les utilisateurs interrogés.', false, { explanation: 'Le persona est un utilisateur fictif, construit à partir de données réelles, qui représente un groupe d’utilisateurs aux besoins proches.' }),
  qcm('Dans une user journey map, que représentent les points bas de la courbe d’émotions ?', [
    'Les étapes à retirer du parcours',
    '*Les opportunités d’amélioration',
    'Les étapes les moins utilisées',
    'Les moments sans interaction',
  ], { explanation: 'Les creux de la courbe sont les moments où le persona souffre : ce sont les opportunités à améliorer en priorité.' }),
  qcm('Qu’est-ce que le positionnement d’un produit ?', [
    'Son classement dans les moteurs de recherche',
    'Son prix comparé à celui des concurrents',
    'Sa place dans les boutiques d’applications',
    '*Sa place dans l’esprit de ses utilisateurs',
  ], { explanation: 'Le positionnement est la place que le produit veut occuper dans l’esprit de ses utilisateurs, par rapport aux solutions qu’ils connaissent déjà.' }),
  saisie('Comment s’appelle l’exercice qui consiste à dessiner huit variantes d’une idée en huit minutes ?', ['Crazy 8', 'Crazy 8s', 'Crazy eight', 'Crazy eights'], { explanation: 'Une feuille A4 pliée en 8 cases, un minuteur de 8 minutes, une variante par case : on explore vite, sans juger.' }),
  vf('Dans le Design Sprint, chacun esquisse ses idées seul avant que le groupe choisisse.', true, { explanation: 'On produit seul, on choisit ensemble : le Crazy 8 et l’œuvre se font seul, en silence, puis le groupe expose, vote et décide.' }),
  qcm('Que teste-t-on en priorité avec un prototype basse fidélité ?', [
    'Les couleurs et la typographie',
    'Les transitions entre écrans',
    'Le ressenti et les détails',
    '*Le parcours et la structure',
  ], { explanation: 'La basse fidélité (papier, wireframe en gris) valide le parcours et la structure en quelques minutes. On monte en fidélité une fois le parcours validé.' }),
  qcm('Quels sont les trois critères qui définissent l’utilisabilité d’un produit ?', [
    '*L’efficacité',
    'L’accessibilité',
    '*L’efficience',
    '*La satisfaction',
  ], { explanation: 'Efficacité : l’utilisateur atteint-il son but ? Efficience : avec quel effort, en combien de temps ? Satisfaction : comment le vit-il ?' }),
  curseur('En combien de zones l’empathy map synthétise-t-elle ce qu’on a appris d’un utilisateur ?', {
    min: 2, max: 8, step: 1, answer: 4, tolerance: 0,
  }, { explanation: 'Dit, Pense, Fait, Ressent. Les contradictions entre ce que l’utilisateur dit et ce qu’il fait sont les plus riches.' }),
]);
