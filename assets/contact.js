{
  // La réponse s'adapte à la phrase composée par le visiteur
  const LIEU = { fenetre: 'Sur un rebord de fenêtre, un pot percé et du terreau suffisent.', balcon: 'Sur un balcon, choisissez des pots d’au moins 20 cm de profondeur.', jardin: 'Au jardin, commencez petit : un carré d’un mètre sur un mètre, c’est déjà bien.' };
  const SOLEIL = { plein: { manger: 'Avec autant de soleil, les tomates et les haricots se plairont.', fleurs: 'Avec autant de soleil, les cosmos fleuriront longtemps.', simple: 'Avec autant de soleil, essayez un pied de tomate cerise.' },
    demi: { manger: 'Avec quelques heures de soleil, pensez aux salades et aux radis.', fleurs: 'Avec quelques heures de soleil, les capucines s’en sortent bien.', simple: 'Avec quelques heures de soleil, les radis donnent un résultat rapide.' },
    ombre: { manger: 'Avec peu de soleil, misez sur la menthe et le persil.', fleurs: 'Avec peu de soleil, les fougères et les impatiens sont de bons choix.', simple: 'Avec peu de soleil, la menthe est presque impossible à rater.' } };
  const $ = i => document.getElementById(i);
  const dis = () => { $('reponse').textContent = `${LIEU[$('lieu').value]} ${SOLEIL[$('soleil').value][$('envie').value]} On en parle au téléphone.`; };
  document.querySelector('.phrase form').addEventListener('change', dis);
  document.querySelector('.phrase form').addEventListener('submit', e => e.preventDefault());
  dis();
}
