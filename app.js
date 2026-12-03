const vowels = [
  { upper: 'A', lower: 'a', name: 'avión', emoji: '✈️', color: '#ef7180', tint: '#fff0f0', shadow: '#f5cbd0', flower: '🌸', words: [{ name: 'avión', emoji: '✈️' }, { name: 'abeja', emoji: '🐝' }, { name: 'árbol', emoji: '🌳' }] },
  { upper: 'E', lower: 'e', name: 'estrella', emoji: '⭐', color: '#e5a52f', tint: '#fff7df', shadow: '#f3ddb0', flower: '🌼', words: [{ name: 'elefante', emoji: '🐘' }, { name: 'estrella', emoji: '⭐' }, { name: 'erizo', emoji: '🦔' }] },
  { upper: 'I', lower: 'i', name: 'isla', emoji: '🏝️', color: '#7b78ca', tint: '#f0efff', shadow: '#d8d6f1', flower: '🪻', words: [{ name: 'isla', emoji: '🏝️' }, { name: 'imán', emoji: '🧲' }, { name: 'iguana', emoji: '🦎' }] },
  { upper: 'O', lower: 'o', name: 'oso', emoji: '🐻', color: '#5e9d73', tint: '#eaf7ed', shadow: '#cde4d1', flower: '🌷', words: [{ name: 'oso', emoji: '🐻' }, { name: 'ojo', emoji: '👁️' }, { name: 'oveja', emoji: '🐑' }] },
  { upper: 'U', lower: 'u', name: 'uva', emoji: '🍇', color: '#aa70b9', tint: '#f8effc', shadow: '#e5d2ec', flower: '🌺', words: [{ name: 'uva', emoji: '🍇' }, { name: 'uno', emoji: '☝️' }, { name: 'unicornio', emoji: '🦄' }] },
];

const grid = document.querySelector('#vowel-grid');
const quizGrid = document.querySelector('#quiz-grid');
const chosen = new Set();
let active = null;
let question = null;
let flowers = 0;
let spanishVoices = [];
let preferredVoiceURI = localStorage.getItem('vowel-voice-uri') || '';

function voiceScore(voice) {
  const name = voice.name.toLowerCase();
  let score = /^es[-_]es$/i.test(voice.lang) ? 30 : 0;
  if (/neural|natural|premium|google|microsoft|apple|m[oó]nica|paulina|jorge|helena|luc[ií]a|elena/.test(name)) score += 100;
  if (voice.default) score += 5;
  return score;
}

function refreshVoices() {
  if (!('speechSynthesis' in window)) return null;
  spanishVoices = window.speechSynthesis.getVoices()
    .filter((voice) => /^es([-_]|$)/i.test(voice.lang))
    .sort((a, b) => voiceScore(b) - voiceScore(a));

  const picker = document.querySelector('#voice-picker');
  const options = [new Option('Automática', '')];
  spanishVoices.forEach((voice) => options.push(new Option(`${voice.name} · ${voice.lang}`, voice.voiceURI)));
  picker.replaceChildren(...options);
  if (spanishVoices.some((voice) => voice.voiceURI === preferredVoiceURI)) {
    picker.value = preferredVoiceURI;
  } else if (spanishVoices.length) {
    preferredVoiceURI = '';
    picker.value = '';
    localStorage.removeItem('vowel-voice-uri');
  }
}

function spanishVoice() {
  if (!spanishVoices.length) refreshVoices();
  return spanishVoices.find((voice) => voice.voiceURI === preferredVoiceURI) || spanishVoices[0] || null;
}

function speak(text, rate = 0.9) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  utterance.rate = rate;
  utterance.pitch = 1;
  const voice = spanishVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function speakVowel(vowel) {
  speak(`${vowel.upper} mayúscula. ${vowel.lower} minúscula. ${vowel.upper}, como ${vowel.name}.`);
}

function selectVowel(vowel) {
  active = vowel;
  document.querySelectorAll('.vowel-card').forEach((card) => card.classList.toggle('selected', card.dataset.letter === vowel.upper));
  document.querySelector('#lesson-icon').textContent = vowel.emoji;
  document.querySelector('#lesson-kicker').textContent = `La vocal ${vowel.upper}`;
  document.querySelector('#lesson-title').textContent = `${vowel.upper} ${vowel.lower} como ${vowel.name}`;
  document.querySelector('#lesson-title').style.color = vowel.color;
  document.querySelector('#lesson-text').textContent = `Mayúscula ${vowel.upper}, minúscula ${vowel.lower}. ¡${vowel.upper} de ${vowel.name}!`;
  document.querySelector('#sound-button').hidden = false;
  speakVowel(vowel);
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
  card.style.setProperty('--card-tint', vowel.tint);
  card.style.setProperty('--card-shadow', vowel.shadow);
  card.setAttribute('aria-label', `${vowel.upper} mayúscula, ${vowel.lower} minúscula, como ${vowel.name}`);
  card.innerHTML = `<span class="flower" aria-hidden="true">${vowel.flower}</span><span class="upper">${vowel.upper}</span><span class="lower">${vowel.lower}</span><span class="name">${vowel.name}</span>`;
  card.addEventListener('click', () => selectVowel(vowel));
  grid.append(card);
});

function newQuestion() {
  const vowel = vowels[Math.floor(Math.random() * vowels.length)];
  const word = vowel.words[Math.floor(Math.random() * vowel.words.length)];
  question = { vowel, word };
  document.querySelector('#word-picture').textContent = word.emoji;
  document.querySelector('#word-label').textContent = word.name.trim();
  document.querySelector('#feedback').textContent = '¡Tú puedes!';
  quizGrid.replaceChildren();
  vowels.forEach((option) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = 'quiz-choice';
    choice.setAttribute('aria-label', `Vocal ${option.upper} mayúscula, ${option.lower} minúscula`);
    choice.innerHTML = `<span>${option.upper}</span><span class="quiz-lower">${option.lower}</span>`;
    choice.addEventListener('click', () => {
      if (option === question.vowel) {
        choice.classList.add('correct');
        document.querySelector('#feedback').textContent = `¡Muy bien! ${question.word.name.trim()} empieza por ${option.upper}. 🎉`;
        speak(`${question.word.name.trim()} empieza por ${option.upper}. ${option.lower} minúscula.`);
        celebrate();
        window.setTimeout(newQuestion, 1800);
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

document.querySelector('#sound-button').addEventListener('click', () => active && speakVowel(active));
document.querySelector('#word-sound').addEventListener('click', () => question && speak(question.word.name.trim(), 0.86));
document.querySelector('#voice-picker').addEventListener('change', (event) => {
  preferredVoiceURI = event.target.value;
  if (preferredVoiceURI) localStorage.setItem('vowel-voice-uri', preferredVoiceURI);
  else localStorage.removeItem('vowel-voice-uri');
  if (active) speakVowel(active);
});
if ('speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
}
newQuestion();
