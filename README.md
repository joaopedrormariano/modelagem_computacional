# Modelagem Computacional

Projeto final da disciplina de Cálculo 4. Implementei três métodos numéricos: Bisseção, Newton-Raphson e Eliminação de Gauss.

Primeiro escrevi cada método em Python, como um script simples de terminal (`bissecao.py`, `newton_raphson.py` e `gauss.py`). Depois de testar os três, montei um frontend com a temática que a professora pediu: princesas. Cada método ficou associado a uma princesa:

- Cinderela: Bisseção
- Bela: Newton-Raphson
- Rapunzel: Eliminação de Gauss

## Os métodos

### Bisseção

Procura a raiz de uma função dentro de um intervalo `[a, b]`. É preciso que `f(a)` e `f(b)` tenham sinais opostos. A cada iteração o intervalo é dividido ao meio e o programa fica com a metade que contém a raiz. Para quando o intervalo fica menor que a tolerância ou quando chega ao número máximo de iterações.

Entradas: a função, os limites `a` e `b`, a tolerância e o máximo de iterações.

### Newton-Raphson

Procura a raiz a partir de um chute inicial `x₀`, usando a fórmula

```
x(n+1) = x(n) - f(x(n)) / f'(x(n))
```

A derivada é calculada pelo SymPy, então só é preciso digitar a função. O critério de parada é o erro relativo percentual entre duas iterações seguidas. Se a derivada chegar perto de zero, o método para.

Entradas: a função, o chute inicial, a tolerância (em %) e o máximo de iterações.

### Eliminação de Gauss

Resolve sistemas lineares a partir da matriz aumentada `[A | b]`. O escalonamento usa pivoteamento parcial (troca as linhas para usar o maior pivô da coluna) e, no final, a solução sai por substituição regressiva.

Entrada: a matriz aumentada do sistema. No site dá para escolher de 2 a 10 equações.

## Estrutura

```
bissecao.py          método da Bisseção (terminal)
newton_raphson.py    método de Newton-Raphson (terminal)
gauss.py             Eliminação de Gauss (terminal)
app.py               backend em Flask
templates/index.html página do site
static/css/style.css estilo
static/js/script.js  lógica do frontend
requirements.txt     dependências
```

Os scripts de terminal leem os dados com `input()` e mostram só o resultado final. No `app.py` reaproveitei a mesma lógica em três rotas de API (`/api/bissecao`, `/api/newton-raphson` e `/api/gauss`). Essa versão também devolve as iterações de cada método, que aparecem no site em tabelas. No caso de Gauss, o site mostra a matriz depois de cada troca de linha e de cada eliminação.

## Tecnologias

- Python, com SymPy (para ler e derivar a função) e NumPy (para os cálculos e as matrizes)
- Flask no backend
- HTML, CSS e JavaScript no frontend

## Como rodar

Instale as dependências, de preferência num ambiente virtual:

```bash
python -m venv venv
venv\Scripts\activate        # no Windows
source venv/bin/activate     # no Linux ou macOS
pip install -r requirements.txt
```

Para abrir o site:

```bash
python app.py
```

e acesse http://localhost:5000.

Para usar a versão de terminal, rode o script do método que quiser:

```bash
python bissecao.py
python newton_raphson.py
python gauss.py
```

As funções seguem a sintaxe do Python: `**` para potência e `*` para multiplicação. Por exemplo, `x**3 - 4*x - 9`.

## Exemplos para testar

| Método | Entrada | Resultado |
|---|---|---|
| Bisseção | `x**3 - 4*x - 9`, a = 2, b = 3, tolerância 0.001 | aprox. 2,7065 |
| Newton-Raphson | `x**2 - 2`, x₀ = 1.5, tolerância 0.001 | aprox. 1,41421 |
| Gauss | 2x + y - z = 8, -3x - y + 2z = -11, -2x + y + 2z = -3 | x = 2, y = 3, z = -1 |

No `gauss.py`, o sistema acima é digitado uma linha por vez, com os números separados por espaço, e uma linha vazia no final:

```
2 1 -1 8
-3 -1 2 -11
-2 1 2 -3
```
