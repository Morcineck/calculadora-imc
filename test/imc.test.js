import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { classificar } from '../lib/imc.js';
import { servidor } from '../scripts/servidor.js';

let url;
before(async () => {
  await new Promise((pronto) => servidor.listen(0, pronto));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => {
  servidor.close();
  servidor.closeAllConnections();
});

async function enviar(dados) {
  const resposta = await fetch(`${url}/api/imc`, { method: 'POST', body: JSON.stringify(dados) });
  return { status: resposta.status, corpo: await resposta.json() };
}

test('classifica nos limites definidos no enunciado', () => {
  const casos = [
    [18.49, 'Magreza'], [18.5, 'Normal'], [24.9, 'Normal'], [24.91, 'Sobrepeso'],
    [30, 'Sobrepeso'], [30.01, 'Obesidade'],
  ];
  for (const [imc, esperado] of casos) assert.equal(classificar(imc), esperado);
});

test('a API calcula o IMC pela fórmula peso / altura²', async () => {
  const { status, corpo } = await enviar({ peso: 70, altura: 1.75 });
  assert.equal(status, 200);
  assert.equal(corpo.imc.toFixed(2), '22.86');
  assert.equal(corpo.classificacao, 'Normal');
});

test('a API aceita altura em centímetros', async () => {
  const { corpo } = await enviar({ peso: 70, altura: 175 });
  assert.equal(corpo.imc.toFixed(2), '22.86');
});

test('a API recusa dados inválidos com status 400', async () => {
  for (const dados of [{}, null, { peso: '70', altura: 'abc' }, { peso: 0, altura: 0 }]) {
    const { status, corpo } = await enviar(dados);
    assert.equal(status, 400);
    assert.deepEqual(Object.keys(corpo.erros), ['peso', 'altura']);
  }
});

test('a API só aceita POST', async () => {
  assert.equal((await fetch(`${url}/api/imc`)).status, 405);
});
