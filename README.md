# Calculadora de IMC

Desafio da Aula 1 de Intelligent Web Development (Pós-Graduação em Engenharia de Software, Faculdade Impacta).

- **Deploy:** _colar o link aqui_

## Como executar

Requer Node.js 20 ou superior. Não há dependências para instalar.

```bash
npm start   # abre em http://localhost:3000
npm test    # executa os testes
```

## Abordagem escolhida: SPA

Em uma Single Page Application, o navegador carrega os arquivos estáticos uma única vez e depois busca só os dados em serviços web. Aqui, `public/` é a parte estática e `POST /api/imc` é o serviço:

1. O usuário preenche peso e altura e envia o formulário.
2. O JavaScript chama a API com `fetch` e `async/await`, sem recarregar a página.
3. O backend valida os dados, calcula o IMC e devolve a classificação em JSON.
4. O JavaScript atualiza apenas o trecho do resultado no DOM.

**Justificativa:**

1. Escolhi SPA porque a aplicação é uma única tela interativa, em que o resultado aparece ao enviar o formulário, sem recarregar a página.
2. SSR geraria o HTML inteiro no servidor a cada cálculo, quando basta trafegar um JSON pequeno com o resultado.
3. SSG serve para conteúdo conhecido no momento do build, e aqui o resultado só existe depois que o usuário informa peso e altura.

Não usei framework porque uma tela com um formulário não justifica o peso adicional.

## API

`POST /api/imc`

| Situação | Status | Corpo |
|---|---|---|
| Envio | | `{ "peso": 70, "altura": 1.75 }` |
| Sucesso | 200 | `{ "imc": 22.857142857142858, "classificacao": "Normal" }` |
| Dados inválidos | 400 | `{ "erros": { "altura": "Informe uma altura entre 1,00 e 2,50 m." } }` |

IMC = Peso / Altura², com as faixas do slide do desafio:

| IMC (kg/m²) | Classificação |
|---|---|
| menor que 18,5 | Magreza |
| de 18,5 a 24,9 | Normal |
| acima de 24,9 até 30 | Sobrepeso |
| maior que 30 | Obesidade |

## Estrutura

| Arquivo | Papel |
|---|---|
| `public/` | Interface: HTML, CSS e JavaScript do navegador |
| `api/imc.js` | Endpoint da API |
| `lib/imc.js` | Regras: cálculo, classificação e validação |
| `scripts/servidor.js` | Servidor para rodar localmente |
| `test/imc.test.js` | Testes das regras e da API |
