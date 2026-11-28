const list = document.querySelector('#jobs-list');
const count = document.querySelector('#count');
const feedback = document.querySelector('#feedback');
const search = document.querySelector('#search');
const mode = document.querySelector('#mode');
const modal = document.querySelector('#modal');
const modalTitle = document.querySelector('#modal-title');
const modalSubtitle = document.querySelector('#modal-subtitle');
const modalContent = document.querySelector('#modal-content');
let jobs = [];

function notify(text, error = false) {
  feedback.textContent = text;
  feedback.classList.toggle('error', error);
}
function openModal(title, subtitle) {
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalContent.replaceChildren();
  if (!modal.open) modal.showModal();
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function showEmpty(title, description) {
  const empty = element('div', 'empty');
  empty.append(element('strong', '', title), document.createTextNode(description));
  list.append(empty);
}
function renderJobs() {
  const query = search.value.trim().toLocaleLowerCase('pt-BR');
  const visible = jobs.filter(job => [job.titulo, job.empresa, job.localidade, job.descricao].some(value => value.toLocaleLowerCase('pt-BR').includes(query)) && (!mode.value || job.modalidade === mode.value));
  list.replaceChildren();
  count.textContent = visible.length;
  if (!visible.length) {
    showEmpty(jobs.length ? 'Nenhuma vaga encontrada' : 'Seu próximo passo começa aqui', jobs.length ? 'Experimente outra busca ou modalidade.' : 'Ainda não há vagas publicadas. Empresas podem adicionar a primeira oportunidade.');
    return;
  }
  visible.forEach(job => {
    const card = element('article', 'job-card');
    const top = element('div', 'job-top');
    top.append(element('div', 'company-icon', job.empresa.charAt(0).toLocaleUpperCase('pt-BR')), element('span', 'job-mode', job.modalidade.toLocaleUpperCase('pt-BR')));
    const meta = element('div', 'job-meta');
    meta.append(element('span', '', job.localidade), element('span', '', job.salario));
    const actions = element('div', 'job-actions');
    const candidates = element('button', '', 'Ver candidaturas ↗');
    candidates.type = 'button';
    candidates.addEventListener('click', () => showCandidates(job));
    const apply = element('button', 'apply', 'Candidatar-se ↗');
    apply.type = 'button';
    apply.addEventListener('click', () => showApply(job));
    actions.append(candidates, apply);
    card.append(top, element('h4', '', job.titulo), element('div', 'company', job.empresa), element('p', 'job-description', job.descricao), meta, actions);
    list.append(card);
  });
}
async function loadJobs() {
  try {
    const response = await fetch('/vagas');
    if (!response.ok) throw new Error();
    jobs = await response.json();
    renderJobs();
  } catch {
    count.textContent = '—';
    list.replaceChildren();
    showEmpty('Não foi possível carregar as vagas', 'Verifique a conexão e atualize a página.');
    notify('Não foi possível conectar ao servidor.', true);
  }
}
function setupForm(form, endpoint, success) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(data)) data[key] = data[key].trim();
    if (Object.entries(data).some(([key, value]) => key !== 'salario' && !value)) {
      form.querySelector('.form-error').textContent = 'Preencha todos os campos obrigatórios.';
      return;
    }
    if ('salario' in data && !data.salario) data.salario = 'A combinar';
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    form.querySelector('.form-error').textContent = '';
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!response.ok) throw new Error();
      modal.close();
      notify(success);
      await loadJobs();
    } catch {
      form.querySelector('.form-error').textContent = 'Não foi possível enviar. Confira os dados e tente novamente.';
    } finally {
      button.disabled = false;
    }
  });
}
function showPublish() {
  openModal('Publique uma vaga', 'Conte um pouco sobre a oportunidade para encontrar novos talentos.');
  modalContent.append(document.querySelector('#publish-template').content.cloneNode(true));
  setupForm(document.querySelector('#publish-form'), '/vagas', 'Vaga publicada com sucesso!');
}
function showApply(job) {
  openModal('Candidate-se à vaga', `${job.titulo} · ${job.empresa}`);
  modalContent.append(document.querySelector('#apply-template').content.cloneNode(true));
  setupForm(document.querySelector('#apply-form'), `/vagas/${job.id}/candidaturas`, 'Candidatura enviada com sucesso!');
}
async function showCandidates(job) {
  openModal('Candidaturas recebidas', `${job.titulo} · ${job.empresa}`);
  modalContent.append(element('p', 'form-note', 'Demonstração sem acesso restrito. As candidaturas são visíveis para qualquer visitante.'));
  const results = element('div', 'candidates', 'Carregando...');
  modalContent.append(results);
  try {
    const response = await fetch(`/vagas/${job.id}/candidaturas`);
    if (!response.ok) throw new Error();
    const candidates = await response.json();
    results.replaceChildren();
    if (!candidates.length) results.append(element('p', 'form-note', 'Ainda não há candidaturas para esta vaga.'));
    candidates.forEach(candidate => {
      const row = element('div', 'applicant');
      row.append(element('b', '', candidate.nome), element('span', '', candidate.email), element('p', '', candidate.mensagem));
      results.append(row);
    });
  } catch {
    results.textContent = 'Não foi possível carregar as candidaturas.';
  }
}
document.querySelectorAll('.publish').forEach(button => button.addEventListener('click', showPublish));
document.querySelector('#close-modal').addEventListener('click', () => modal.close());
search.addEventListener('input', renderJobs);
mode.addEventListener('change', renderJobs);
document.querySelector('#search-button').addEventListener('click', renderJobs);
loadJobs();
