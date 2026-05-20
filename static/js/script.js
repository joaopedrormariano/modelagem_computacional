// ===== Navegação de Tabs =====
const tabs = document.querySelectorAll('.tab-btn');
const sections = document.querySelectorAll('.princess-section');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(target).classList.add('active');
    });
});

// ===== Helpers =====
function formatNumero(n) {
    if (typeof n !== 'number') return n;
    if (Number.isInteger(n)) return n.toString();
    return n.toFixed(6).replace(/\.?0+$/, '');
}

function mostrarErro(container, mensagem) {
    container.innerHTML = `<div class="erro">⚠️ ${mensagem}</div>`;
}

function mostrarLoading(botao) {
    const original = botao.innerHTML;
    botao.disabled = true;
    botao.innerHTML = `<span class="loading"></span><span>Conjurando magia...</span>`;
    return () => {
        botao.disabled = false;
        botao.innerHTML = original;
    };
}

// ===== BISSEÇÃO (Cinderela) =====
document.getElementById('form-bissecao').addEventListener('submit', async (e) => {
    e.preventDefault();
    const container = document.getElementById('resultado-bissecao');
    const btn = e.target.querySelector('button[type=submit]');
    const restaurar = mostrarLoading(btn);

    const payload = {
        expressao: document.getElementById('bi-funcao').value,
        a: document.getElementById('bi-a').value,
        b: document.getElementById('bi-b').value,
        erro: document.getElementById('bi-erro').value,
        max_iter: document.getElementById('bi-iter').value,
    };

    try {
        const resp = await fetch('/api/bissecao', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await resp.json();
        restaurar();

        if (!data.sucesso) {
            mostrarErro(container, data.mensagem);
            return;
        }

        const linhas = data.iteracoes.map(it => `
            <tr>
                <td>${it.iteracao}</td>
                <td>${formatNumero(it.a)}</td>
                <td>${formatNumero(it.b)}</td>
                <td>${formatNumero(it.xi)}</td>
                <td>${formatNumero(it.f_xi)}</td>
                <td>${formatNumero(it.intervalo)}</td>
            </tr>
        `).join('');

        const avisoNaoConvergiu = !data.convergiu
            ? `<div class="aviso">🕛 O relógio bateu meia-noite antes da convergência — não convergiu em ${data.total_iteracoes} iterações.</div>`
            : '';

        container.innerHTML = `
            <div class="resultado-card">
                <h3>👠 O Sapatinho Encaixou</h3>
                <p style="margin-bottom:0.5rem;"><strong>f(x) =</strong> <code>${data.funcao}</code></p>
                ${avisoNaoConvergiu}
                <div class="resultado-final">
                    <div class="label">Raiz Aproximada</div>
                    <div class="valor">${formatNumero(data.raiz)}</div>
                </div>
                <p style="margin-top:0.8rem;"><strong>Total de iterações:</strong> ${data.total_iteracoes}</p>
                <div class="tabela-wrapper">
                    <table class="tabela-iteracoes">
                        <thead>
                            <tr>
                                <th>n</th><th>a</th><th>b</th><th>xᵢ</th><th>f(xᵢ)</th><th>b − a</th>
                            </tr>
                        </thead>
                        <tbody>${linhas}</tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (err) {
        restaurar();
        mostrarErro(container, 'Erro de conexão com o servidor: ' + err.message);
    }
});

// ===== NEWTON-RAPHSON (Bela) =====
document.getElementById('form-newton').addEventListener('submit', async (e) => {
    e.preventDefault();
    const container = document.getElementById('resultado-newton');
    const btn = e.target.querySelector('button[type=submit]');
    const restaurar = mostrarLoading(btn);

    const payload = {
        expressao: document.getElementById('nr-funcao').value,
        x0: document.getElementById('nr-x0').value,
        tolerancia: document.getElementById('nr-tol').value,
        max_iter: document.getElementById('nr-iter').value,
    };

    try {
        const resp = await fetch('/api/newton-raphson', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await resp.json();
        restaurar();

        if (!data.sucesso) {
            mostrarErro(container, data.mensagem);
            return;
        }

        const linhas = data.iteracoes.map(it => `
            <tr>
                <td>${it.iteracao}</td>
                <td>${formatNumero(it.x_n)}</td>
                <td>${formatNumero(it.f_x)}</td>
                <td>${formatNumero(it.df_x)}</td>
                <td>${formatNumero(it.x_novo)}</td>
                <td>${formatNumero(it.erro)}%</td>
            </tr>
        `).join('');

        const avisoDerivada = data.derivada_zero
            ? `<div class="aviso">🌹 A rosa perdeu uma pétala: derivada próxima de zero, o método foi interrompido.</div>`
            : '';

        container.innerHTML = `
            <div class="resultado-card">
                <h3>🌹 A Rosa Revelou a Resposta</h3>
                <p><strong>f(x) =</strong> <code>${data.funcao}</code></p>
                <p style="margin-top:0.3rem;"><strong>f'(x) =</strong> <code>${data.derivada}</code></p>
                ${avisoDerivada}
                <div class="resultado-final">
                    <div class="label">Raiz Aproximada</div>
                    <div class="valor">${formatNumero(data.raiz)}</div>
                </div>
                <p style="margin-top:0.8rem;"><strong>Total de iterações:</strong> ${data.total_iteracoes}</p>
                <div class="tabela-wrapper">
                    <table class="tabela-iteracoes">
                        <thead>
                            <tr>
                                <th>n</th><th>xₙ</th><th>f(xₙ)</th><th>f'(xₙ)</th><th>xₙ₊₁</th><th>Erro</th>
                            </tr>
                        </thead>
                        <tbody>${linhas}</tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (err) {
        restaurar();
        mostrarErro(container, 'Erro de conexão com o servidor: ' + err.message);
    }
});

// ===== GAUSS (Rapunzel) =====
const btnGerarMatriz = document.getElementById('btn-gerar-matriz');
const matrizContainer = document.getElementById('matriz-container');

function gerarMatriz() {
    const n = parseInt(document.getElementById('ga-tamanho').value);
    if (isNaN(n) || n < 2 || n > 10) {
        alert('Escolha um número entre 2 e 10.');
        return;
    }
    matrizContainer.innerHTML = '';
    for (let i = 0; i < n; i++) {
        const linha = document.createElement('div');
        linha.className = 'matriz-linha';
        for (let j = 0; j < n; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.step = 'any';
            input.className = 'matriz-cell';
            input.placeholder = `a${i+1}${j+1}`;
            input.dataset.row = i;
            input.dataset.col = j;
            linha.appendChild(input);
        }
        const sep = document.createElement('span');
        sep.className = 'matriz-bar';
        sep.textContent = '|';
        linha.appendChild(sep);

        const inputB = document.createElement('input');
        inputB.type = 'number';
        inputB.step = 'any';
        inputB.className = 'matriz-cell b-column';
        inputB.placeholder = `b${i+1}`;
        inputB.dataset.row = i;
        inputB.dataset.col = n;
        linha.appendChild(inputB);

        matrizContainer.appendChild(linha);
    }
}

btnGerarMatriz.addEventListener('click', gerarMatriz);
gerarMatriz();

document.getElementById('ga-tamanho').addEventListener('change', gerarMatriz);

function matrizParaHTML(matriz) {
    return matriz.map(linha => {
        const cells = linha.map((v, i) => {
            const cls = i === linha.length - 1 ? 'num b' : 'num';
            return `<span class="${cls}">${formatNumero(v)}</span>`;
        }).join('');
        return `<div class="linha-mat">${cells}</div>`;
    }).join('');
}

document.getElementById('form-gauss').addEventListener('submit', async (e) => {
    e.preventDefault();
    const container = document.getElementById('resultado-gauss');
    const btn = e.target.querySelector('button[type=submit]');
    const restaurar = mostrarLoading(btn);

    const n = parseInt(document.getElementById('ga-tamanho').value);
    const matriz = [];
    let preenchidoOk = true;

    for (let i = 0; i < n; i++) {
        const linha = [];
        for (let j = 0; j <= n; j++) {
            const cell = matrizContainer.querySelector(`input[data-row="${i}"][data-col="${j}"]`);
            const val = parseFloat(cell.value);
            if (isNaN(val)) {
                preenchidoOk = false;
                break;
            }
            linha.push(val);
        }
        if (!preenchidoOk) break;
        matriz.push(linha);
    }

    if (!preenchidoOk) {
        restaurar();
        mostrarErro(container, 'Preencha todos os campos da matriz antes de continuar.');
        return;
    }

    try {
        const resp = await fetch('/api/gauss', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ matriz })
        });
        const data = await resp.json();
        restaurar();

        if (!data.sucesso) {
            mostrarErro(container, data.mensagem);
            return;
        }

        const etapasHtml = data.etapas.map(et => `
            <div>
                <div class="etapa-titulo">→ ${et.descricao}</div>
                <div class="matriz-display">${matrizParaHTML(et.matriz)}</div>
            </div>
        `).join('');

        const solucaoHtml = data.substituicoes.map(s => `
            <div class="solucao-item">
                <div class="var">${s.variavel.replace(/x(\d+)/, 'x<sub>$1</sub>')}</div>
                <div class="val">${formatNumero(s.valor)}</div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="resultado-card">
                <h3>🗼 A Torre Foi Desvendada</h3>
                <div class="solucao-lista">${solucaoHtml}</div>
                <h4 style="margin-top:1.5rem; font-family:'Dancing Script',cursive; font-size:1.4rem; color:var(--r-primaria);">
                    ✨ Passos da Eliminação
                </h4>
                ${etapasHtml}
            </div>
        `;
    } catch (err) {
        restaurar();
        mostrarErro(container, 'Erro de conexão com o servidor: ' + err.message);
    }
});
