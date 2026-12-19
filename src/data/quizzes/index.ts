import type { Quiz } from '../../lib/types';
import accessibilite from './accessibilite';
import claude from './claude';
import copilot from './copilot';
import cyber from './cyber';
import cybersecuriteOperationnelle from './cybersecurite-operationnelle';
import htmlCss from './html-css';
import ia from './ia';
import iaEtTourismeDevisEtConseilsClients from './ia-et-tourisme-devis-et-conseils-clients';
import iaEtTourismeVisuelsEtPublications from './ia-et-tourisme-visuels-et-publications';
import imported from './importes';
import nocode from './nocode';
import photoEtVideoAuSmartphone from './photo-et-video-au-smartphone';
import scrum from './scrum';
import tableur from './tableur';
import uxDesignLesFondamentaux from './ux-design-les-fondamentaux';
import webmarketing from './webmarketing';

export const BUILTIN_QUIZZES: Quiz[] = [cyber, ia, claude, copilot, htmlCss, tableur, scrum, accessibilite, webmarketing, nocode, uxDesignLesFondamentaux, photoEtVideoAuSmartphone, cybersecuriteOperationnelle, iaEtTourismeDevisEtConseilsClients, iaEtTourismeVisuelsEtPublications, ...imported];
