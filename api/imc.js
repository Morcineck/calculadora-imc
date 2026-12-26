// POST /api/imc — recebe { peso, altura } e devolve { imc, classificacao }.
import { alturaEmMetros, calcularIMC, classificar, validar } from '../lib/imc.js';

export async function POST(request) {
  let dados;
  try {
    dados = await request.json();
  } catch {
    return Response.json({ mensagem: 'Envie um JSON válido.' }, { status: 400 });
  }

  const peso = dados?.peso;
  const altura = alturaEmMetros(dados?.altura);
  const erros = validar(peso, altura);
  if (Object.keys(erros).length > 0) {
    return Response.json({ erros }, { status: 400 });
  }

  const imc = calcularIMC(peso, altura);
  return Response.json({ imc, classificacao: classificar(imc) });
}
