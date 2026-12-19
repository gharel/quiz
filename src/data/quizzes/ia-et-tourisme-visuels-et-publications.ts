import { curseur, ordre, qcm, quiz, saisie, vf } from '../build';

export default quiz('ia-et-tourisme-visuels-et-publications', 'ia', 'IA & tourisme : visuels et publications',
  'Images générées, retouche, recette de prompt, mise en forme dans Canva et droits : vérifiez vos acquis pour produire affiches et publications avec l’IA.', [
  qcm('Pourquoi une image IA d’un monument connu peut-elle montrer des coupoles inexactes ?', [
    'Elle copie une photo ancienne',
    '*Elle compose une image plausible',
    'Elle manque de résolution',
    'Elle assemble deux vraies photos',
  ], { time: 50, explanation: 'Le modèle a appris sur des millions d’images légendées : il compose une image vraisemblable, il ne photographie rien. D’où les lieux approximatifs.' }),
  vf('La photo de voyage envoyée par un client est une donnée personnelle : il faut son accord écrit pour la publier.', true, { explanation: 'Une photo de client est une donnée personnelle : accord écrit pour la publication, et option d’entraînement réglée avant de l’envoyer dans un outil.' }),
  qcm('Quel outil sert de référence pour appliquer la charte, le kit de marque et des textes modifiables ?', [
    'ChatGPT',
    'Gemini',
    '*Canva',
    'Adobe Firefly',
  ], { explanation: 'ChatGPT et Gemini génèrent les images, jusqu’à une ébauche d’affiche ; Canva met en forme : charte, logo officiel, textes modifiables, impression.' }),
  saisie('Quelle fonction de Canva sépare une image importée en éléments modifiables ?', ['calques magiques', 'les calques magiques', 'calque magique'], { explanation: 'Les calques magiques séparent textes, objets et fond : le prix dessiné et le faux logo se remplacent par les vrais.' }),
  ordre('Remettez dans l’ordre les premiers ingrédients de la recette d’un prompt d’image.', [
    'Sujet',
    'Lieu',
    'Moment',
    'Cadrage',
  ], { explanation: 'La recette suit cet ordre : sujet, lieu, moment et lumière, cadrage, puis style et format.' }),
  qcm('Une image fait « cliché IA ». Quelle méthode de correction la grille recommande-t-elle ?', [
    'Tout regénérer dans un nouveau chat',
    'Ajouter dix détails d’un coup',
    'Passer aussitôt à un autre outil',
    '*Corriger un seul critère à la fois',
  ], { time: 50, explanation: 'Quand une image fait « IA », on corrige un seul critère (lumière, personnes, lieu, style) puis on regénère, en restant dans la même conversation.' }),
  curseur('À quelle distance l’accroche d’une affiche vitrine doit-elle rester lisible ?', {
    min: 1, max: 10, step: 1, answer: 3, tolerance: 0, unit: 'm',
  }, { explanation: 'Une affiche vitrine se lit en passant : l’accroche, la plus grande, se lit à 3 mètres. On fait le test au fond de la salle.' }),
  qcm('Cochez les contrôles à faire avant de diffuser une affiche.', [
    '*Couleurs et logo conformes à la charte',
    '*Prix identiques à l’offre validée',
    'Accroche et prix écrits directement dans l’image générée',
    '*Aucun détail aberrant dans l’image',
  ], { explanation: 'Le contrôle avant diffusion porte sur la charte, la lisibilité, l’exactitude et l’image. Le texte reste dans des blocs Canva, jamais dans l’image.' }),
  vf('Un hôtel vendu peut être illustré par une image générée, dès lors qu’elle lui ressemble.', false, { explanation: 'Une image générée illustre une ambiance ; un hôtel vendu se montre avec ses photos officielles.' }),
  qcm('Une offre tourne autour d’un match des All Blacks. Que faut-il pour mettre le logo de l’équipe sur l’affiche ?', [
    '*Leur accord ou leur kit presse',
    'Le faire générer par l’IA',
    'Une capture de leur site web',
    'Une version redessinée dans Canva',
  ], { time: 50, explanation: 'Le nom et le logo d’une équipe sont des marques protégées : sans accord ou kit presse officiel, ils ne vont pas sur l’affiche.' }),
]);
