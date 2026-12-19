# Dashboard Sales ETL
```
bmvc-bi-etl-js-svg
```

Aplicação web leve de **Business Intelligence (BI)** com pipeline **ETL (Extract, Transform, Load)** no lado do cliente, construída exclusivamente com **HTML5, CSS3, JavaScript Vanilla e SVG nativo** — sem frameworks ou bibliotecas externas.

Consome dados em **CSV** e **JSON**, processa transformações e agregações diretamente no navegador e renderiza dashboards interativos com gráficos vetoriais responsivos.

---

## ✨ Funcionalidades

- **Pipeline ETL Modular (`etl-engine.js`)**:
  - **Extract**: Parser nativo para arquivos `.csv` e leitura de `.json` (datasets ou metas).
  - **Transform**: Normalização de campos, tipagem numérica, geração de coluna derivada de mês (`YYYY-MM`) e cálculo automático de totais (`quantidade * valor_unitario`).
  - **Load**: Agregações dinâmicas para KPIs e séries de dados (por categoria, região e evolução mensal).
- **Renderização SVG Nativa (`charts-svg.js`)**:
  - Gráfico de **Barras** (Faturamento por Categoria).
  - Gráfico de **Rosca / Donut** (Participação por Região).
  - Gráfico de **Linhas** (Evolução Mensal: Realizado vs. Meta).
- **Filtros Interativos**: Filtragem em tempo real por **Categoria** e **Região**, atualizando KPIs, gráficos e tabela simultaneamente.
- **Importação Dinâmica**: Upload de novos arquivos `.csv` ou `.json` via `FileReader` sem necessidade de recarregar a página.
- **Execução Simples no Windows**: Acompanha script auxiliar `start.bat` para subir um servidor HTTP local leve e evitar bloqueios de CORS (`file://`).

---

## 📁 Estrutura de Arquivos

```text
bmvc-bi-etl-js-svg/
├── index.html          # Estrutura semântica da interface e containers SVG
├── style.css           # Layout responsivo em CSS Grid/Flexbox e tema escuro
├── etl-engine.js       # Motor ETL (parseCSV, transform, aggregate)
├── charts-svg.js       # Renderizador nativo de gráficos em SVG
├── app.js              # Controlador da UI, filtros, eventos e upload de arquivos
├── start.bat           # Script auxiliar para iniciar servidor local no Windows
└── data/
    ├── vendas.csv      # Fonte de dados exemplo (CSV)
    └── metas.json      # Fonte de metas mensais exemplo (JSON)
```

---

## 🚀 Como Executar

Por questões de segurança dos navegadores (política de *Same-Origin / CORS*), requisições `fetch()` para arquivos locais (`data/vendas.csv` e `data/metas.json`) não funcionam abrindo o `index.html` diretamente via `file://`.

### Opção 1: Usando o `start.bat` (Recomendado no Windows)
1. Clone ou baixe o repositório.
2. Dê um duplo clique no arquivo **`start.bat`**.
3. O script iniciará um servidor HTTP local e abrirá o dashboard automaticamente no navegador.

### Opção 2: Servidor Local Manual
Você pode usar qualquer servidor estático na raiz do projeto:

**Python:**
```bash
python -m http.server 8080
# Acesse: http://127.0.0.1:8080
```

**PHP:**
```bash
php -S localhost:8080
# Acesse: http://localhost:8080
```

**VS Code:**
Utilize a extensão **Live Server** clicando com o botão direito em `index.html` → *Open with Live Server*.

---

## 📊 Formato das Fontes de Dados

### `data/vendas.csv`
Deve conter o cabeçalho padrão separado por vírgula:

```csv
data,categoria,produto,quantidade,valor_unitario,regiao
2026-01-15,Software,Licenca Web,5,450.00,Norte
2026-01-20,Consultoria,Setup ETL,2,1200.00,Sul
```

### `data/metas.json`
Define as metas mensais comparadas com o faturamento realizado no gráfico de linhas:

```json
{
  "meta_mensal": {
    "2026-01": 4500,
    "2026-02": 5500,
    "2026-03": 6000,
    "2026-04": 8000
  },
  "categorias_alvo": ["Software", "Consultoria", "Suporte"]
}
```

> **Dica:** Você também pode importar um arquivo `.json` contendo um **array de objetos** no mesmo formato das linhas do CSV para substituir o dataset principal.

---

## 🛠️ Arquitetura para Desenvolvedores

### 1. `ETLEngine` (`etl-engine.js`)
Expõe três funções puras em escopo global:
- `ETLEngine.parseCSV(text)` → Converte texto CSV em array de objetos.
- `ETLEngine.transform(rawRows)` → Limpa registros inválidos, converte strings numéricas (suporta vírgula decimal) e adiciona os campos `mes` e `total`.
- `ETLEngine.aggregate(rows, metasObj)` → Retorna `{ kpis, byCategoria, byRegiao, serieMensal }`.

### 2. `ChartsSVG` (`charts-svg.js`)
Cria elementos vetoriais diretamente no DOM usando `document.createElementNS('http://www.w3.org/2000/svg', tag)` com `viewBox` responsivo:
- `ChartsSVG.renderBar(container, data)`
- `ChartsSVG.renderDonut(container, data)`
- `ChartsSVG.renderLine(container, serie)`

### 3. `app.js`
Orquestra o ciclo de vida da aplicação:
1. Carrega `data/vendas.csv` e `data/metas.json` via `fetch()` em paralelo (`Promise.all`).
2. Popula os `<select>` de filtro dinamicamente com base nos valores únicos do dataset.
3. Reexecuta `ETLEngine.aggregate()` e redesenha os SVGs e a tabela sempre que um filtro ou arquivo é alterado.

---

## 💡 Próximos Passos / Ideias de Evolução

- [ ] Tooltips interativos ao passar o mouse (`hover`) sobre barras, fatias e pontos dos gráficos SVG.
- [ ] Mapeamento dinâmico de colunas CSV para aceitar planilhas com nomes de cabeçalho diferentes.
- [ ] Exportação do dataset filtrado de volta para CSV ou JSON.
- [ ] Persistência do último arquivo importado via `localStorage`.

---

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se à vontade para usar, modificar e distribuir.
