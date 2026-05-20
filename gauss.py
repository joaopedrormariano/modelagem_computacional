import numpy as np

matriz = []
print("Digite os elementos da linha separados por espaço.")
print("Pressione 'Enter' em uma linha vazia para encerrar.")

while True:
    linha_input = input("Linha: ")
    if not linha_input:
        break
    linha = list(map(float, linha_input.split()))
    matriz.append(linha)

np_matriz = np.array(matriz, dtype = float)

for etapa in range(len(np_matriz) - 1):
    linha_pivo = np_matriz[etapa]
    pivo = linha_pivo[etapa]

    idx_max = etapa
    valor_max = pivo
    for idx_linha in range(etapa + 1, len(np_matriz)):
        if abs(np_matriz[idx_linha, etapa]) > abs(valor_max):
            valor_max = np_matriz[idx_linha, etapa]
            idx_max = idx_linha
    np_matriz[[etapa, idx_max]] = np_matriz[[idx_max, etapa]]
    linha_pivo = np_matriz[etapa]
    pivo = linha_pivo[etapa]

    for idx_linha in range(etapa + 1, len(np_matriz)):
        multiplicador = np_matriz[idx_linha, etapa] / pivo
        np_matriz[idx_linha] = np_matriz[idx_linha] - multiplicador * linha_pivo

x = np.zeros(len(np_matriz))
for idx_linha in range(len(np_matriz) - 1, -1, -1):
    multiplicada = np_matriz[idx_linha, :-1] * x
    soma = np.sum(multiplicada)
    x[idx_linha] = (np_matriz[idx_linha, -1] - soma) / np_matriz[idx_linha, idx_linha]

print(x)