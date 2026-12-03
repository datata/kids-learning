const vowels = [
  { upper: 'A', lower: 'a', name: 'avión', emoji: '✈️', color: '#ef7180', shadow: '#f5cbd0', flower: '🌸' },
  { upper: 'E', lower: 'e', name: 'estrella', emoji: '⭐', color: '#e5a52f', shadow: '#f3ddb0', flower: '🌼' },
  { upper: 'I', lower: 'i', name: 'iglesia', emoji: '⛪', color: '#7b78ca', shadow: '#d8d6f1', flower: '🪻' },
  { upper: 'O', lower: 'o', name: 'oso', emoji: '🐻', color: '#5e9d73', shadow: '#cde4d1', flower: '🌷' },
  { upper: 'U', lower: 'u', name: 'uva', emoji: '🍇', color: '#aa70b9', shadow: '#e5d2ec', flower: '🌺' },
];

const grid = document.querySelector('#vowel-grid');
const quizGrid = document.querySelector('#quiz-grid');
const chosen = new Set();
let active = null;
let answer = vowels[Math.floor(Math.random() * vowels.length)];
let flowers = 0;

function speak(letter) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(letter);
  voice.lang = 'es-ES';
  voice.rate = 0.72;
  voice.pitch = 1.15;
  window.speechSynthesis.speak(voice);
}

function selectVowel(vowel) {
  active = vowel;
  document.querySelectorAll('.vowel-card').forEach((card) => card.classList.toggle('selected', card.dataset.letter === vowel.upper));
  document.querySelector('#lesson-icon').textContent = vowel.emoji;
  document.querySelector('#lesson-kicker').textContent = `La vocal ${vowel.upper}`;
  document.querySelector('#lesson-title').innerHTML = `<span style="color:${vowel.color};font-size:25px">${vowel.upper} ${vowel.lower}</span> como ${vowel.name}`;
  document.querySelector('#lesson-text').textContent = `Mayúscula ${vowel.upper}, minúscula ${vowel.lower}. ¡${vowel.upper} de ${vowel.name}!`;
  document.querySelector('#sound-button').hidden = false;
  speak(vowel.upper);
  if (!chosen.has(vowel.upper)) {
    chosen.add(vowel.upper);
    flowers += 1;
    document.querySelector('#flower-count').textContent = `🌼 ${flowers}`;
  }
}

vowels.forEach((vowel) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'vowel-card';
  card.dataset.letter = vowel.upper;
  card.style.setProperty('--card-color', vowel.color);
  card.style.setProperty('--card-shadow', vowel.shadow);
  card.setAttribute('aria-label', `${vowel.upper} mayúscula, ${vowel.lower} minúscula, como ${vowel.name}`);
  card.innerHTML = `<span class="flower" aria-hidden="true">${vowel.flower}</span><span class="upper">${vowel.upper}</span><span class="lower">${vowel.lower}</span><span class="name">${vowel.name}</span>`;
  card.addEventListener('click', () => selectVowel(vowel));
  grid.append(card);
});

function newQuestion() {
  answer = vowels[Math.floor(Math.random() * vowels.length)];
  document.querySelector('#challenge-letter').textContent = answer.upper;
  document.querySelector('#feedback').textContent = '¡Tú puedes!';
  quizGrid.replaceChildren();
  vowels.forEach((vowel) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = 'quiz-choice';
    choice.textContent = vowel.lower;
    choice.setAttribute('aria-label', `Vocal ${vowel.lower} minúscula`);
    choice.addEventListener('click', () => {
      if (vowel === answer) {
        choice.classList.add('correct');
        document.querySelector('#feedback').textContent = '¡Sííí! ¡Encontraste la vocal! 🎉';
        speak(answer.upper);
        celebrate();
        window.setTimeout(newQuestion, 1450);
      } else {
        choice.classList.add('wrong');
        document.querySelector('#feedback').textContent = '¡Prueba otra vez! 💛';
      }
    });
    quizGrid.append(choice);
  });
}

function celebrate() {
  const layer = document.querySelector('#confetti');
  const pieces = ['🌼', '✨', '🌸', '💛', '🍃'];
  for (let i = 0; i < 17; i += 1) {
    const piece = document.createElement('span');
    piece.textContent = pieces[i % pieces.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    layer.append(piece);
    window.setTimeout(() => piece.remove(), 1700);
  }
}

document.querySelector('#sound-button').addEventListener('click', () => active && speak(active.upper));
newQuestion();
