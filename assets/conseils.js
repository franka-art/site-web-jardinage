{
  // Test du doigt : l'état de la terre change la plante et le conseil
  const ETATS = [
    { chute: 1, teint: '#a9a63f', sol: '#c79a6a', t: 'Arrosez tout de suite', d: 'La terre est claire et se décolle du pot. Versez lentement, attendez dix minutes, puis recommencez : une terre très sèche boit mal du premier coup.' },
    { chute: .5, teint: '#6fb044', sol: '#9a6b41', t: 'Arrosez aujourd’hui', d: 'Le doigt ressort propre et sec. Arrosez au pied, sans mouiller les feuilles, tôt le matin ou en fin de journée.' },
    { chute: 0, teint: '#3fae49', sol: '#6b4326', t: 'Tout va bien, attendez', d: 'La terre est fraîche et colle un peu au doigt. Votre plante a ce qu’il lui faut. Revenez voir demain.' },
    { chute: .15, teint: '#4fae45', sol: '#4a2d1b', t: 'N’arrosez pas', d: 'La terre est encore mouillée. Laissez-la respirer quelques jours et videz la soucoupe sous le pot.' },
    { chute: .85, teint: '#d3bf3a', sol: '#2c2a2a', t: 'Stop, elle se noie', d: 'Trop d’eau empêche les racines de respirer : les feuilles jaunissent et tombent. Videz la soucoupe, vérifiez que le pot est percé, et laissez sécher.' },
  ];
  const eau = document.getElementById('terre'), scene = document.querySelector('.potscene'), verdict = document.getElementById('verdict');
  function montre() {
    const e = ETATS[eau.value];
    scene.dataset.etat = eau.value;
    scene.style.setProperty('--chute', e.chute); scene.style.setProperty('--teint', e.teint); scene.style.setProperty('--sol', e.sol);
    verdict.querySelector('strong').textContent = e.t; verdict.querySelector('span').textContent = e.d;
    eau.setAttribute('aria-valuetext', e.t);
  }
  eau.addEventListener('input', montre); montre();

  // Tri des sachets selon la place disponible
  document.querySelector('.choix').addEventListener('change', e => {
    for (const s of document.querySelectorAll('.sachet')) s.classList.toggle('non', e.target.value !== 'tout' && !s.dataset.lieu.includes(e.target.value));
  });
}
