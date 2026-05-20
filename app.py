from flask import Flask, render_template, request, jsonify
import sympy as sp
import numpy as np

app = Flask(__name__)


@app.route('/')
def index():
    return render_template('index.html')


# ===== BISSEÇÃO =====
@app.route('/api/bissecao', methods=['POST'])
def bissecao():
    try:
        data = request.get_json()
        expressao = data['expressao']
        a = float(data['a'])
        b = float(data['b'])
        erro = float(data['erro'])
        max_iter = int(data['max_iter'])

        x = sp.symbols('x')
        f_sym = sp.sympify(expressao)
        f = sp.lambdify(x, f_sym, 'numpy')

        if f(a) * f(b) >= 0:
            return jsonify({
                'sucesso': False,
                'mensagem': 'Escolha um intervalo válido.'
            })

        iteracoes = []
        xi = (a + b) / 2
        convergiu = False
        for i in range(max_iter):
            xi = (a + b) / 2
            f_xi = f(xi)

            iteracoes.append({
                'iteracao': i + 1,
                'a': round(float(a), 8),
                'b': round(float(b), 8),
                'xi': round(float(xi), 8),
                'f_xi': round(float(f_xi), 8),
                'intervalo': round(float(b - a), 8)
            })

            if f(a) * f_xi < 0:
                b = xi
            elif f(a) * f_xi > 0:
                a = xi
            else:
                convergiu = True
                break
            if (b - a) < erro:
                convergiu = True
                break

        return jsonify({
            'sucesso': True,
            'raiz': round(float(xi), 8),
            'iteracoes': iteracoes,
            'convergiu': convergiu,
            'total_iteracoes': len(iteracoes),
            'funcao': str(f_sym)
        })

    except Exception as e:
        return jsonify({'sucesso': False, 'mensagem': f'Erro: {str(e)}'})


# ===== NEWTON-RAPHSON =====
@app.route('/api/newton-raphson', methods=['POST'])
def newton_raphson():
    try:
        data = request.get_json()
        expressao = data['expressao']
        x0 = float(data['x0'])
        tolerancia = float(data['tolerancia'])
        max_iter = int(data['max_iter'])

        x = sp.symbols('x')
        f_sym = sp.sympify(expressao)
        df_sym = sp.diff(f_sym, x)

        f = sp.lambdify(x, f_sym, 'numpy')
        df = sp.lambdify(x, df_sym, 'numpy')

        x = x0

        arr_x = [x]
        iteracoes = []
        derivada_zero = False

        for i in range(max_iter):
            if abs(df(x)) < 1e-12:
                derivada_zero = True
                break
            x_anterior = x
            f_x = f(x)
            df_x = df(x)
            x = x - f(x) / df(x)
            arr_x.append(x)
            erro = 0
            if x != 0:
                erro = ((arr_x[i + 1] - arr_x[i]) / arr_x[i + 1]) * 100

            iteracoes.append({
                'iteracao': i + 1,
                'x_n': round(float(x_anterior), 8),
                'f_x': round(float(f_x), 8),
                'df_x': round(float(df_x), 8),
                'x_novo': round(float(x), 8),
                'erro': round(float(abs(erro)), 8)
            })

            if x != 0:
                if abs(erro) < tolerancia:
                    break

        return jsonify({
            'sucesso': True,
            'raiz': round(float(arr_x[-1]), 8),
            'iteracoes': iteracoes,
            'derivada_zero': derivada_zero,
            'total_iteracoes': len(iteracoes),
            'funcao': str(f_sym),
            'derivada': str(df_sym)
        })

    except Exception as e:
        return jsonify({'sucesso': False, 'mensagem': f'Erro: {str(e)}'})


# ===== ELIMINAÇÃO DE GAUSS =====
@app.route('/api/gauss', methods=['POST'])
def gauss():
    try:
        data = request.get_json()
        matriz_input = data['matriz']

        matriz = []
        for linha_input in matriz_input:
            if isinstance(linha_input, str):
                linha = list(map(float, linha_input.split()))
            else:
                linha = [float(v) for v in linha_input]
            matriz.append(linha)

        np_matriz = np.array(matriz, dtype=float)

        etapas = [{
            'descricao': 'Matriz aumentada inicial',
            'matriz': np_matriz.round(6).tolist()
        }]

        for etapa in range(len(np_matriz) - 1):
            linha_pivo = np_matriz[etapa]
            pivo = linha_pivo[etapa]

            idx_max = etapa
            valor_max = pivo
            for idx_linha in range(etapa + 1, len(np_matriz)):
                if abs(np_matriz[idx_linha, etapa]) > abs(valor_max):
                    valor_max = np_matriz[idx_linha, etapa]
                    idx_max = idx_linha

            houve_troca = idx_max != etapa
            np_matriz[[etapa, idx_max]] = np_matriz[[idx_max, etapa]]
            linha_pivo = np_matriz[etapa]
            pivo = linha_pivo[etapa]

            if houve_troca:
                etapas.append({
                    'descricao': f'Pivoteamento parcial: trocando linha {etapa + 1} com linha {idx_max + 1}',
                    'matriz': np_matriz.round(6).tolist()
                })

            for idx_linha in range(etapa + 1, len(np_matriz)):
                multiplicador = np_matriz[idx_linha, etapa] / pivo
                np_matriz[idx_linha] = np_matriz[idx_linha] - multiplicador * linha_pivo

            etapas.append({
                'descricao': f'Eliminação na coluna {etapa + 1}',
                'matriz': np_matriz.round(6).tolist()
            })

        x = np.zeros(len(np_matriz))
        substituicoes = []
        for idx_linha in range(len(np_matriz) - 1, -1, -1):
            multiplicada = np_matriz[idx_linha, :-1] * x
            soma = np.sum(multiplicada)
            x[idx_linha] = (np_matriz[idx_linha, -1] - soma) / np_matriz[idx_linha, idx_linha]
            substituicoes.append({
                'variavel': f'x{idx_linha + 1}',
                'valor': round(float(x[idx_linha]), 8)
            })

        substituicoes.reverse()

        return jsonify({
            'sucesso': True,
            'solucao': [round(float(v), 8) for v in x],
            'etapas': etapas,
            'substituicoes': substituicoes
        })

    except Exception as e:
        return jsonify({'sucesso': False, 'mensagem': f'Erro: {str(e)}'})


if __name__ == '__main__':
    app.run(debug=True, port=5000)
