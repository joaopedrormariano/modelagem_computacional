import sympy as sp

x = sp.symbols('x')

expressao = input("Digite f(x) usando 'x' como variável: ")
f_sym = sp.sympify(expressao)
df_sym = sp.diff(f_sym, x)

f = sp.lambdify(x, f_sym, 'numpy')
df = sp.lambdify(x, df_sym, 'numpy')

x = float(input("Chute inicial x₀: "))
tolerancia = float(input("Tolerância (ex: 0.001): "))
max_iter = int(input("Máximo de iterações (ex: 100): "))

arr_x = [x]

for i in range(max_iter):
    if abs(df(x)) < 1e-12:
        print("Derivada próxima de zero, abortando")
        break
    x = x - f(x) / df(x)
    arr_x.append(x)
    erro = 0
    if x != 0:
        erro = ((arr_x[i + 1] - arr_x[i]) / arr_x[i + 1]) * 100
        if abs(erro) < tolerancia:
            break

print(arr_x[-1])