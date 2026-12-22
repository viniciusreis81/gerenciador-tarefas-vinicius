import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const arquivoSeed = fileURLToPath(new URL('db.seed.json', raiz));
const arquivoDb = fileURLToPath(new URL('db.json', raiz));

if (process.argv.includes('--se-ausente') && existsSync(arquivoDb)) {
  console.log('db.json já existe: mantendo os dados atuais (use "npm run api:reset" para recriar).');
  process.exit(0);
}

const hoje = new Date();
const dia = (deslocamento) =>
  new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + deslocamento);

const dataLocal = (data) =>
  [data.getFullYear(), data.getMonth() + 1, data.getDate()]
    .map((parte) => String(parte).padStart(2, '0'))
    .join('-');

const { tarefas } = JSON.parse(readFileSync(arquivoSeed, 'utf8'));

const db = {
  tarefas: tarefas.map(({ prazoEmDias, criadaHaDias, concluidaHaDias, ...tarefa }) => ({
    ...tarefa,
    descricao: tarefa.descricao ?? null,
    prazo: prazoEmDias === undefined ? null : dataLocal(dia(prazoEmDias)),
    criadaEm: dia(-criadaHaDias).toISOString(),
    concluidaEm: concluidaHaDias === undefined ? null : dia(-concluidaHaDias).toISOString(),
  })),
};

writeFileSync(arquivoDb, `${JSON.stringify(db, null, 2)}\n`);
console.log(`db.json gerado com ${db.tarefas.length} tarefas (hoje: ${dataLocal(hoje)}).`);