import { curseur, ordre, qcm, quiz, saisie, vf } from '../build';

export default quiz('cybersecurite-operationnelle', 'web', 'Cybersécurité opérationnelle',
  'Mise en production, vulnérabilités, segmentation, gestion de crise et accès physiques : vérifiez vos réflexes d’administrateur système et réseau.', [
  qcm('Vous préparez la mise en production d’un service. Quelle question vous posez-vous en premier ?', [
    'Le service est-il couvert par une sauvegarde ?',
    'Le service est-il relié à la supervision ?',
    'Le service est-il à jour de ses correctifs ?',
    '*Le service est-il exposé sur Internet ?',
  ], { time: 50, explanation: 'Interne ou exposé sur Internet : cette réponse définit le périmètre et décide du reste. Sauvegarde, supervision et correctifs se contrôlent ensuite.' }),
  qcm('Avant une mise en production, quelle règle appliquer au compte de service d’une application ?', [
    'Mot de passe sans expiration, connu de l’équipe',
    'Compte nominatif prêté par un administrateur',
    '*Secret en coffre, connexion interactive interdite',
    'Droits élevés, retirés après la mise en production',
  ], { time: 50, explanation: 'Le secret est rangé dans un coffre et personne n’ouvre de session avec ce compte. Les administrateurs, eux, ont chacun un compte nominatif avec MFA.' }),
  curseur('À partir de quel score CVSS une vulnérabilité est-elle considérée comme élevée ?', {
    min: 0, max: 10, step: 1, answer: 7, tolerance: 0,
  }, { explanation: 'Un score de 7 et plus est élevé ou critique. Il ne suffit pas à fixer la priorité : l’exposition et l’exploitation active comptent aussi.' }),
  qcm('Quatre vulnérabilités sont signalées le même jour. Laquelle corrigez-vous en premier ?', [
    'CVSS 9,8, sans attaque connue, poste de test isolé',
    '*CVSS 7,5, exploitée, messagerie sur Internet',
    'CVSS 8,1, sans attaque connue, service segmenté',
    'CVSS 5,3, sans attaque connue, serveur interne',
  ], { time: 50, explanation: 'Le score seul ne suffit pas : croisez exposition, exploitation active (catalogue CISA KEV) et valeur de l’actif.' }),
  saisie('Comment appelle-t-on le découpage du réseau en zones entre lesquelles seuls les flux nécessaires passent ?', ['segmentation', 'la segmentation', 'segmentation réseau', 'segmentation du réseau', 'segmenter'], { explanation: 'La segmentation sépare postes, serveurs, administration, sauvegardes et invités. Les flux sont autorisés un par un, tout le reste est refusé.' }),
  ordre('Remettez dans l’ordre les premiers gestes face à un ransomware.', [
    'Isoler les machines touchées',
    'Préserver les journaux',
    'Qualifier l’étendue de l’attaque',
    'Décider de la restauration',
  ], { explanation: 'On coupe le réseau sans éteindre les machines, on garde les preuves, on mesure l’étendue, on protège les sauvegardes, puis on restaure une fois l’entrée comprise.' }),
  qcm('Un compte Microsoft 365 a été compromis. Pourquoi lancer la commande Get-InboxRule ?', [
    'Pour révoquer les sessions encore ouvertes',
    'Pour retrouver les adresses de connexion',
    'Pour verrouiller le compte dans l’annuaire',
    '*Pour repérer un transfert de messages',
  ], { explanation: 'Get-InboxRule liste les règles de messagerie, dont les transferts. Revoke-MgUserSignInSession révoque les sessions et Disable-ADAccount verrouille le compte.' }),
  vf('Face à une attaque DDoS, le premier interlocuteur à contacter est l’opérateur ou l’hébergeur.', true, { explanation: 'Le trafic se filtre en amont, chez l’opérateur ou l’hébergeur. Redémarrer ne stoppe pas un DDoS.' }),
  qcm('Un technicien demande l’accès à la salle serveur. Quels signaux évoquent un faux prestataire ?', [
    '*Il refuse d’être accompagné',
    '*Il invoque une urgence imprévue',
    'Il accepte de signer le registre',
    '*Il veut brancher une clé USB',
  ], { explanation: 'Urgence, demande d’accès seul et clé USB sont des signaux faibles à remonter. Signer le registre fait partie de la procédure normale.' }),
  vf('Un nouvel arrivant reçoit le kit d’accueil cyber une fois ses accès ouverts.', false, { explanation: 'Le kit est remis dès le premier jour, avant les accès : règles de base, contacts utiles et façon de signaler un incident.' }),
], 2);
