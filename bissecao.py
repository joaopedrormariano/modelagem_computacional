import sympy as sp

x = sp.symbols('x')

expressao = input("Digite f(x) usando 'x' como variável: ")
f_sym = sp.sympify(expressao)

f = sp.lambdify(x, f_sym, 'numpy')

a = float(input("Digite o limite inferior do intervalo: "))
b = float(input("Digite o limite superior do intervalo: "))
erro = float(input("Digite o valor de ε: "))
max_iter = int(input("Digite o valor máximo de iterações (ex: 100): "))

if f(a) * f(b) >= 0:
    print("Escolha um intervalo válido.")
else:
    xi = (a + b) / 2
    convergiu = False
    for i in range(max_iter):
        xi = (a + b) / 2
        f_xi = f(xi)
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

    if not convergiu:
        print(f"Aviso: não convergiu em {max_iter} iterações.")
    print(f"Raiz aproximada: {xi}")