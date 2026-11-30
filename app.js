const API = 'https://pick-your-place-ballots.statelybike8.chatgpt.site/ballots';
const names = ['Amir', 'Jack', 'Charbel', 'Julien'];
const positions = ['Président', 'Vice-président', 'Directeur général', 'Secrétaire général'];
const form = document.querySelector('#ballot-form');
const container = document.querySelector('#rankings');
const message = document.querySelector('#message');
const submit = document.querySelector('#submit');
const nameInput = document.querySelector('#name');
let submitted = [];
for (let i = 0; i < 4; i++) {
  const row = document.createElement('div'); row.className = 'rank-row';
  const badge = document.createElement('span'); badge.textContent = i + 1; badge.setAttribute('aria-hidden', 'true');
  const select = document.createElement('select'); select.required = true; select.setAttribute('aria-label', `Pick ${i + 1}`);
  const placeholder = new Option(['First choice', 'Second choice', 'Third choice', 'Fourth choice'][i], ''); select.add(placeholder);
  positions.forEach(position => select.add(new Option(position, position)));
  select.addEventListener('change', refreshChoices); row.append(badge, select); container.append(row);
}
const selections = () => [...container.querySelectorAll('select')];
function refreshChoices() {
  const selected = selections().map(s => s.value).filter(Boolean);
  selections().forEach(select => [...select.options].forEach(option => {if (option.value) option.disabled = selected.includes(option.value) && option.value !== select.value;}));
}
function render(data) {
  submitted = data.submitted;
  document.querySelector('#progress').textContent = `${submitted.length} / 4`;
  document.querySelector('#bar').style.width = `${submitted.length * 25}%`;
  const voters = document.querySelector('#voters'); voters.replaceChildren();
  names.forEach(name => {const chip = document.createElement('span'); chip.className = `voter${submitted.includes(name) ? ' done' : ''}`; chip.textContent = `${submitted.includes(name) ? '✓ ' : ''}${name}`; voters.append(chip)});
  [...nameInput.options].forEach(option => {if (option.value) option.disabled = submitted.includes(option.value)});
  if (data.ballots) {
    const result = findBest(names, positions, data.ballots), section = document.querySelector('#results'); section.hidden = false; section.replaceChildren();
    const step = document.createElement('span'); step.className = 'step'; step.textContent = 'THE RESULTS'; section.append(step);
    const title = document.createElement('h2'); title.textContent = result.matches.length === 1 ? 'Your best fit.' : 'Equally fair options.'; section.append(title);
    const description = document.createElement('p'); description.textContent = `We compared all 24 assignments. First we minimized the lowest individual outcome, then maximized total satisfaction. ${result.matches.length > 1 ? `There are ${result.matches.length} equally good assignments; choose together.` : 'There is one best assignment.'}`; section.append(description);
    result.matches.forEach((match, index) => {if (result.matches.length > 1) {const label = document.createElement('p'); label.textContent = `Option ${index + 1}`; section.append(label)} const grid = document.createElement('div'); grid.className = 'result-grid'; match.forEach(item => {const card = document.createElement('div'); card.className = 'result-item'; const person = document.createElement('strong'); person.textContent = item.name; const role = document.createElement('span'); role.textContent = `${item.position} · choice ${item.rank}`; card.append(person, role); grid.append(card)}); section.append(grid)});
    submit.disabled = true;
  }
}
async function loadStatus() {
  try {const response = await fetch(API, {cache:'no-store'}); if (!response.ok) throw Error(); render(await response.json()); document.querySelector('#submit-note').textContent = 'One ballot per person. Your choices cannot be changed after submitting.'; if (!document.querySelector('#results').hidden) submit.disabled = true; else submit.disabled = false;}
  catch {message.textContent = 'The voting service could not be reached. Please refresh and try again.'; submit.disabled = true;}
}
form.addEventListener('submit', async event => {
  event.preventDefault(); message.textContent = '';
  const ranking = selections().map(s => s.value);
  if (new Set(ranking).size !== 4 || ranking.includes('')) {message.textContent = 'Please choose each position exactly once.'; return}
  submit.disabled = true;
  try {const response = await fetch(API, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nameInput.value, ranking})}); const data = await response.json(); if (!response.ok) throw Error(data.error || 'Unable to submit.'); render(data); form.reset(); refreshChoices(); message.textContent = 'Your ballot has been submitted. Thank you!'; submit.disabled = !document.querySelector('#results').hidden;}
  catch(error) {message.textContent = error.message || 'Unable to submit. Please try again.'; await loadStatus();}
});
submit.disabled = true; loadStatus();
