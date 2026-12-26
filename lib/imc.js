// Regras de negócio do backend: funções puras, sem rede.

// Faixas do enunciado (Aula 1, slide 48), em ordem crescente.
const FAIXAS = [
  { classificacao: 'Magreza', pertence: (imc) => imc < 18.5 },
  { classificacao: 'Normal', pertence: (imc) => imc <= 24.9 },
  { classificacao: 'Sobrepeso', pertence: (imc) => imc <= 30 },
  { classificacao: 'Obesidade', pertence: () => true },
];

// Quem digita 175 quis dizer centímetros; 1,75 já está em metros.
export function alturaEmMetros(altura) {
  return altura > 3 ? altura / 100 : altura;
}

// Devolve as mensagens de erro por campo; vazio significa dados válidos.
export function validar(peso, altura) {
  const erros = {};
  if (typeof peso !== 'number' || !(peso >= 20 && peso <= 400)) {
    erros.peso = 'Informe um peso entre 20 e 400 kg.';
  }
  if (typeof altura !== 'number' || !(altura >= 1 && altura <= 2.5)) {
    erros.altura = 'Informe uma altura entre 1,00 e 2,50 m.';
  }
  return erros;
}

// IMC = Peso / Altura²
export function calcularIMC(peso, altura) {
  return peso / altura ** 2;
}

export function classificar(imc) {
  return FAIXAS.find((faixa) => faixa.pertence(imc)).classificacao;
}
