

const CHAVE = 'prioridades';
const listaCard = document.getElementById('listaPrioridades');
const listaEdicao = document.getElementById('listaEdicao');
const inputNova = document.getElementById('novaPrioridade');
const modalEl = document.getElementById('modalPrioridades');

let prioridades = carregar(); // dados salvos
let rascunho = [];            // cópia usada enquanto o modal está aberto

function carregar() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) ?? [];
    } catch {
        return [];
    }
}

function salvar() {
    localStorage.setItem(CHAVE, JSON.stringify(prioridades));
}

// Desenha os itens no card
function renderizarCard() {
    listaCard.innerHTML = '';

    prioridades.forEach((texto, i) => {
        const item = document.createElement('div');
        item.className = 'border rounded d-flex align-items-center px-2 me-0 ms-0';
        item.style.height = '70px';
        item.style.borderRadius = '10px';
        item.style.backgroundColor = 'rgb(205, 92, 92)';

        const span = document.createElement('span');
        span.textContent = `${i + 1}. ${texto}`; // textContent evita injeção de HTML

        item.appendChild(span);
        listaCard.appendChild(item);
    });
}

// Desenha os itens editáveis dentro do modal
function renderizarEdicao() {
    listaEdicao.innerHTML = '';

    rascunho.forEach((texto, i) => {
        const grupo = document.createElement('div');
        grupo.className = 'input-group';

        const numero = document.createElement('span');
        numero.className = 'input-group-text';
        numero.textContent = i + 1;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'form-control';
        input.value = texto;
        input.addEventListener('input', () => { rascunho[i] = input.value; });

        const subir = criarBotao('↑', 'btn-outline-secondary', () => mover(i, -1));
        const descer = criarBotao('↓', 'btn-outline-secondary', () => mover(i, 1));
        const remover = criarBotao('✕', 'btn-outline-danger', () => {
            rascunho.splice(i, 1);
            renderizarEdicao();
        });

        subir.disabled = i === 0;
        descer.disabled = i === rascunho.length - 1;

        grupo.append(numero, input, subir, descer, remover);
        listaEdicao.appendChild(grupo);
    });
}

function criarBotao(texto, classe, aoClicar) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn ${classe}`;
    btn.textContent = texto;
    btn.addEventListener('click', aoClicar);
    return btn;
}

function mover(indice, direcao) {
    const novo = indice + direcao;
    [rascunho[indice], rascunho[novo]] = [rascunho[novo], rascunho[indice]];
    renderizarEdicao();
}

function adicionar() {
    const texto = inputNova.value.trim();
    if (!texto) return;
    rascunho.push(texto);
    inputNova.value = '';
    renderizarEdicao();
    inputNova.focus();
}

// Eventos
modalEl.addEventListener('show.bs.modal', () => {
    rascunho = [...prioridades]; // trabalha numa cópia; só vale se clicar em Salvar
    renderizarEdicao();
});

document.getElementById('btnAdicionar').addEventListener('click', adicionar);

inputNova.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') adicionar();
});

document.getElementById('btnSalvar').addEventListener('click', () => {
    prioridades = rascunho.map(t => t.trim()).filter(t => t !== ''); // remove vazios
    salvar();
    renderizarCard();
    bootstrap.Modal.getInstance(modalEl).hide();
});

// Primeira renderização ao carregar a página
renderizarCard();