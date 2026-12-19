const ETLEngine = (() => {
 // EXTRACT: Parser CSV simples e seguro
 function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
   const cols = line.split(',').map(c => c.trim());
   const obj = {};
   headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
   return obj;
  });
 }

 // TRANSFORM: Normalização, tipagem e colunas calculadas
 function transform(rawRows) {
  return rawRows
   .filter(r => r.data && r.categoria)
   .map(r => {
    const quantidade = Number(r.quantidade) || 0;
    const valorUnit = Number(String(r.valor_unitario).replace(',', '.')) || 0;
    const total = quantidade * valorUnit;
    const mes = String(r.data).slice(0, 7); // YYYY-MM
    return {
     data: String(r.data),
     mes,
     categoria: String(r.categoria).trim(),
     produto: String(r.produto || 'N/A').trim(),
     regiao: String(r.regiao || 'N/A').trim(),
     quantidade,
     valor_unitario: valorUnit,
     total
    };
   });
 }

 // LOAD: Agregações para KPIs e Gráficos
 function aggregate(rows, metasObj = { meta_mensal: {} }) {
  const totalFaturamento = rows.reduce((s, r) => s + r.total, 0);
  const totalQuantidade = rows.reduce((s, r) => s + r.quantidade, 0);
  const ticketMedio = rows.length ? totalFaturamento / rows.length : 0;

  const byCategoria = {};
  const byRegiao = {};
  const byMes = {};

  rows.forEach(r => {
   byCategoria[r.categoria] = (byCategoria[r.categoria] || 0) + r.total;
   byRegiao[r.regiao] = (byRegiao[r.regiao] || 0) + r.total;
   byMes[r.mes] = (byMes[r.mes] || 0) + r.total;
  });

  const meses = Array.from(new Set([
   ...Object.keys(byMes),
   ...Object.keys(metasObj.meta_mensal || {})
  ])).sort();

  const serieMensal = meses.map(m => ({
   mes: m,
   realizado: byMes[m] || 0,
   meta: (metasObj.meta_mensal && metasObj.meta_mensal[m]) || 0
  }));

  return {
   kpis: { totalFaturamento, totalQuantidade, ticketMedio, registros: rows.length },
   byCategoria: Object.entries(byCategoria).map(([label, value]) => ({ label, value })),
   byRegiao: Object.entries(byRegiao).map(([label, value]) => ({ label, value })),
   serieMensal
  };
 }

 return { parseCSV, transform, aggregate };
})();
