import { curseur, ordre, qcm, quiz, saisie, vf } from '../build';

export default quiz('photo-et-video-au-smartphone', 'graphisme', 'Photo et vidéo au smartphone',
  'Réglages, composition, lumière, son et montage : vérifiez les bases pour photographier et filmer avec votre téléphone.', [
  vf('Sur iPhone, le format Haute efficacité (HEIF) donne des photos plus lourdes que le format JPEG.', false, { explanation: 'C’est l’inverse : HEIF pèse environ deux fois moins que JPEG. JPEG reste le format lu partout.' }),
  qcm('Dans l’appareil photo, que produit un appui long sur le sujet, à l’écran ?', [
    'Il active le mode portrait',
    'Il lance une rafale de photos en continu',
    '*Il verrouille netteté et exposition',
    'Il affiche la grille et le niveau',
  ], { time: 50, explanation: '« Verrouillage AE/AF » s’affiche : netteté et exposition restent fixes, puis on glisse le doigt pour éclaircir ou assombrir.' }),
  saisie('Quel réglage de l’appareil photo découpe l’écran en neuf cases égales pour placer le sujet ?', ['grille', 'la grille', 'quadrillage', 'grille des tiers', 'lignes de grille'], { explanation: 'La grille s’active dans Réglages > Appareil photo sur iPhone, ou dans les paramètres de l’appareil photo sur Android. Elle sert à appliquer la règle des tiers.' }),
  qcm('Une rivière serpente du premier plan jusqu’à l’horizon. Quel schéma de composition illustre-t-elle ?', [
    'La diagonale',
    'La pyramide',
    'La composition en L',
    '*La courbe en S',
  ], { explanation: 'La courbe en S promène le regard le long d’un chemin, d’une route ou d’une rivière, du premier plan vers le fond.' }),
  vf('En contre-plongée, le téléphone filme le sujet d’en bas : il paraît plus grand, plus imposant.', true, { explanation: 'La hauteur du téléphone change la perception : vu d’en bas, le sujet grandit ; vu d’en haut, en plongée, il paraît petit.' }),
  qcm('Lesquels de ces éléments peuvent servir de lignes directrices pour mener l’œil au sujet ?', [
    '*Une route',
    '*Un quai',
    'Un ciel uniforme',
    '*Une rambarde',
  ], { explanation: 'Route, quai ou rambarde forment des lignes qui conduisent le regard vers le sujet. Un ciel uniforme n’en contient aucune.' }),
  qcm('Pour donner du relief et de la texture à un visage, d’où doit venir la lumière ?', [
    'De face',
    '*De côté',
    'Du dessus, à midi',
    'De derrière le sujet',
  ], { explanation: 'La lumière de côté crée des ombres qui sculptent le visage. De face, il paraît plat ; sous le soleil de midi, les ombres sont dures.' }),
  curseur('De combien de décibels la voix baisse-t-elle chaque fois que vous doublez la distance au micro ?', {
    min: 0, max: 20, step: 1, answer: 6, tolerance: 0, unit: 'dB',
  }, { explanation: 'Doubler la distance fait perdre 6 dB à la voix, alors que l’écho et le bruit de fond restent : rapprochez le téléphone de la bouche.' }),
  qcm('Dans la séquence en 5 plans, que montre le plan « par-dessus l’épaule » ?', [
    '*Ce que voit la personne',
    'Où se passe l’action',
    'Qui fait l’action',
    'Le détail du geste, en gros plan',
  ], { explanation: 'Filmé derrière la personne, ce plan montre ce qu’elle voit. Les mains montrent le geste, le visage qui agit, le plan large où l’on se trouve.' }),
  ordre('Remettez dans l’ordre les étapes du montage sur le téléphone.', [
    'Trier les rushes',
    'Couper serré',
    'Mixer le son',
    'Sous-titrer et exporter',
  ], { explanation: 'On trie d’abord (favoris), on coupe pour tenir la durée, on équilibre voix, ambiance et musique, puis on sous-titre avant d’exporter.' }),
]);
