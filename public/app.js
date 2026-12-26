// Interface: envia o formulário para a API e mostra a resposta. O cálculo fica no backend.

const VISUAL = {
  Magreza: { cor: '#3b82f6', icone: '↓' },
  Normal: { cor: '#22c55e', icone: '✓' },
  Sobrepeso: { cor: '#f59e0b', icone: '↑' },
  Obesidade: { cor: '#ef4444', icone: '!' },
};
const ESCALA = { min: 12, max: 42 }; // limites visuais da barra

const form = document.querySelector('#form-imc');
const botao = document.querySelector('#calcular');
const resultado = document.querySelector('#resultado');
const falha = document.querySelector('#falha');

// Aceita vírgula ou ponto; campo vazio ou texto vira NaN, que a API recusa.
function lerNumero(texto) {
  const limpo = texto.trim().replace(',', '.');
  return limpo === '' ? NaN : Number(limpo);
}

async function consultarIMC(peso, altura) {
  const resposta = await fetch('/api/imc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ peso, altura }),
  });
  const corpo = await resposta.json();
  if (!resposta.ok && !corpo.erros) throw new Error(`Erro HTTP: ${resposta.status}`);
  return corpo;
}

function mostrarErros(erros) {
  for (const campo of ['peso', 'altura']) {
    document.querySelector(`#erro-${campo}`).textContent = erros[campo] ?? '';
    document.querySelector(`#${campo}`).setAttribute('aria-invalid', String(campo in erros));
  }
  const primeiro = Object.keys(erros)[0];
  if (primeiro) document.querySelector(`#${primeiro}`).focus();
}

function mostrarResultado({ imc, classificacao }) {
  const { cor, icone } = VISUAL[classificacao];
  const posicao = ((imc - ESCALA.min) / (ESCALA.max - ESCALA.min)) * 100;

  resultado.style.setProperty('--cor', cor);
  document.querySelector('#icone').textContent = icone;
  document.querySelector('#classificacao').textContent = classificacao;
  document.querySelector('#valor').textContent = imc.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  document.querySelector('#marcador').style.left = `${Math.min(100, Math.max(0, posicao))}%`;
  resultado.hidden = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // SPA: nada de recarregar a página
  falha.textContent = '';
  resultado.hidden = true;
  botao.disabled = true;

  try {
    const resposta = await consultarIMC(lerNumero(form.peso.value), lerNumero(form.altura.value));
    mostrarErros(resposta.erros ?? {});
    if (!resposta.erros) mostrarResultado(resposta);
  } catch (error) {
    console.error('Falha ao consultar a API:', error);
    mostrarErros({});
    falha.textContent = 'Não foi possível calcular agora. Tente novamente.';
  } finally {
    botao.disabled = false;
  }
});
