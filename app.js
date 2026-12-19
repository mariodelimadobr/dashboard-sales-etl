let rawData = [];
let metasData = { meta_mensal: {} };

const fmtBRL = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function setStatus(msg) {
 document.getElementById('etlStatus').textContent = msg;
}

function populateFilters(rows) {
 const catSel = document.getElementById('filterCategoria');
 const regSel = document.getElementById('filterRegiao');
 const cats = Array.from(new Set(rows.map(r => r.categoria))).sort();
 const regs = Array.from(new Set(rows.map(r => r.regiao))).sort();

 catSel.innerHTML = '<option value="TODAS">Todas</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
 regSel.innerHTML = '<option value="TODAS">Todas</option>' + regs.map(r => `<option value="${r}">${r}</option>`).join('');
}

function render() {
 const cat = document.getElementById('filterCategoria').value;
 const reg = document.getElementById('filterRegiao').value;

 const filtered = rawData.filter(r =>
  (cat === 'TODAS' || r.categoria === cat) &&
  (reg === 'TODAS' || r.regiao === reg)
 );

 const agg = ETLEngine.aggregate(filtered, metasData);

 document.getElementById('kpiFaturamento').textContent = fmtBRL(agg.kpis.totalFaturamento);
 document.getElementById('kpiQuantidade').textContent = agg.kpis.totalQuantidade;
 document.getElementById('kpiTicket').textContent = fmtBRL(agg.kpis.ticketMedio);
 document.getElementById('kpiRegistros').textContent = agg.kpis.registros;

 ChartsSVG.renderBar(document.getElementById('chartBar'), agg.byCategoria);
 ChartsSVG.renderDonut(document.getElementById('chartDonut'), agg.byRegiao);
 ChartsSVG.renderLine(document.getElementById('chartLine'), agg.serieMensal);

 const tbody = document.querySelector('#dataTable tbody');
 tbody.innerHTML = filtered.map(r => `
    <tr>
      <td>${r.data}</td>
      <td>${r.mes}</td>
      <td>${r.categoria}</td>
      <td>${r.produto}</td>
      <td>${r.regiao}</td>
      <td>${r.quantidade}</td>
      <td>${fmtBRL(r.valor_unitario)}</td>
      <td>${fmtBRL(r.total)}</td>
    </tr>
  `).join('');
}

async function loadDefaults() {
 try {
  const [csvRes, jsonRes] = await Promise.all([
   fetch('data/vendas.csv'),
   fetch('data/metas.json')
  ]);
  const csvText = await csvRes.text();
  metasData = await jsonRes.json();
  rawData = ETLEngine.transform(ETLEngine.parseCSV(csvText));
  populateFilters(rawData);
  render();
  setStatus(`ETL concluído: ${rawData.length} registros carregados.`);
 } catch (err) {
  setStatus('Aviso: user o arquivo start.bat para executar o APP ou use um servidor local (ex: PHP/Live Server).');
 }
}

document.getElementById('filterCategoria').addEventListener('change', render);
document.getElementById('filterRegiao').addEventListener('change', render);
document.getElementById('btnReload').addEventListener('click', loadDefaults);

document.getElementById('uploadCsv').addEventListener('change', e => {
 const file = e.target.files[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = ev => {
  rawData = ETLEngine.transform(ETLEngine.parseCSV(ev.target.result));
  populateFilters(rawData);
  render();
  setStatus(`CSV importado: ${file.name} (${rawData.length} linhas)`);
 };
 reader.readAsText(file);
});

document.getElementById('uploadJson').addEventListener('change', e => {
 const file = e.target.files[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = ev => {
  const parsed = JSON.parse(ev.target.result);
  if (Array.isArray(parsed)) {
   rawData = ETLEngine.transform(parsed);
   populateFilters(rawData);
   setStatus(`JSON importado como dataset: ${rawData.length} registros.`);
  } else {
   metasData = parsed;
   setStatus(`JSON de metas atualizado: ${file.name}`);
  }
  render();
 };
 reader.readAsText(file);
});

loadDefaults();
