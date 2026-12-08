const fs = require('node:fs');
const path = require('node:path');

const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const rowPattern = /^(\d{12})\s+(.+?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(Aprovado(?:\s+(?:PcD|Negro))*)\s+(\d+)\D*$/i;
const careers = new Map();
const registrations = new Set();
const csvRows = [];
const document = JSON.parse(fs.readFileSync(0, 'utf8'));

if (document.total !== 13 || document.pages.length !== 13) throw new Error('O documento final esperado possui 13 páginas.');

for (const [index, page] of document.pages.entries()) {
  if (page.num !== index + 1) throw new Error('Páginas ausentes ou fora de ordem.');
  const lines = page.text.split('\n').map(line => line.trim()).filter(Boolean);
  const title = lines.find(line => /^(ANALISTA DE CONTROLE EXTERNO|ANALISTA DE GESTAO|AUDITOR DE CONTROLE EXTERNO)/.test(normalize(line)));
  if (!title) throw new Error(`Cargo não encontrado na página ${page.num}.`);
  if (!careers.has(title)) careers.set(title, new Set());
  const entries = lines.filter(line => /^\d{12}\s/.test(line));
  if (!entries.length) throw new Error(`Nenhum resultado encontrado na página ${page.num}.`);

  for (const entry of entries) {
    const match = entry.match(rowPattern);
    if (!match) throw new Error(`Linha de resultado não reconhecida na página ${page.num}.`);
    const [, registration, name, birth, ...fields] = match;
    const [objective, discursive, final] = fields.slice(0, 3).map(value => Number(value.replace(',', '.')));
    const situation = fields[3];
    const rank = Number(fields[4]);
    if (registrations.has(registration)) throw new Error(`Inscrição duplicada na página ${page.num}.`);
    if (![objective, discursive, final, rank].every(Number.isFinite) || objective < 0 || objective > 100 || discursive < 0 || discursive > 20 || rank < 1) {
      throw new Error(`Nota ou classificação inválida na página ${page.num}.`);
    }
    if (Math.abs(objective + discursive - final) > 0.005) throw new Error(`Nota final inconsistente na página ${page.num}.`);
    if (careers.get(title).has(rank)) throw new Error(`Classificação duplicada na página ${page.num}.`);
    registrations.add(registration);
    careers.get(title).add(rank);
    csvRows.push([title, page.num, registration, name, birth, fields[0], fields[1], fields[2], situation, rank]);
  }
}

if (careers.size !== 4 || registrations.size !== 687) throw new Error(`Quantidade inesperada de cargos ou resultados: ${registrations.size}.`);
for (const [title, ranks] of careers) {
  for (let rank = 1; rank <= ranks.size; rank++) {
    if (!ranks.has(rank)) throw new Error(`Classificação ausente em ${title}.`);
  }
}

const headers = ['Cargo / Área', 'Página do PDF', 'Inscrição', 'Nome', 'Nascimento', 'Nota objetiva', 'Nota discursiva', 'Nota final', 'Situação', 'Classificação oficial'];
const escapeCsv = value => `"${String(value).replace(/"/g, '""')}"`;
const csv = [headers, ...csvRows].map(row => row.map(escapeCsv).join(';')).join('\r\n');
fs.writeFileSync(
  path.join(__dirname, '..', 'csv', 'resultado-final-reaplicacao-2025.csv'),
  `\uFEFF${csv}\r\n`,
  { encoding: 'utf8', flag: 'wx' }
);
console.log(Array.from(careers, ([title, ranks]) => `${title}: ${ranks.size}`).join('\n'));
