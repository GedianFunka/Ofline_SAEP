// Projetos do aluno exibidos como seções da documentação (pasta projetos/).
//
// projetos/<id>/projeto.json  -> nome, descrição e lista de páginas
// projetos/<id>/<arquivos>    -> código, SQL, imagens, markdown ou HTML
//
// São materiais próprios, NÃO são documentação oficial. O servidor só os carrega
// fora do modo prova (veja server.js).

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const PROJETOS_DIR = path.join(__dirname, '..', 'projetos');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function urlArquivo(id, arquivo) {
  return `/projetos-files/${encodeURIComponent(id)}/${arquivo.split('/').map(encodeURIComponent).join('/')}`;
}

function downloadBox(id, download) {
  if (!download) return '';
  const nome = path.basename(download);
  return `<p><a href="${urlArquivo(id, download)}" download>Baixar o arquivo original (${esc(nome)})</a></p>`;
}

// Gera o HTML da página a partir do arquivo do projeto.
function renderPagina(id, pagina) {
  const arquivo = path.join(PROJETOS_DIR, id, pagina.arquivo);
  const ext = path.extname(pagina.arquivo).toLowerCase();
  if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'].includes(ext)) {
    return `<p><img src="${urlArquivo(id, pagina.arquivo)}" alt="${esc(pagina.titulo)}"></p>${downloadBox(id, pagina.download)}`;
  }
  const texto = fs.readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n');
  if (ext === '.md') return marked.parse(texto);
  if (pagina.arquivo.endsWith('.html') && pagina.arquivo.startsWith('_gerado/')) {
    return downloadBox(id, pagina.download) + texto;
  }
  // Código-fonte: mostra o arquivo inteiro, sem alterar.
  return `<p>Arquivo: <code>${esc(pagina.arquivo.replace(/^Gedian_Funka\//, ''))}</code></p><pre><code>${esc(texto)}</code></pre>`;
}

/**
 * Lê o projeto.json de cada pasta de projetos/ e devolve { techs, pages } no mesmo formato da biblioteca.
 * localPath(techId, slug) monta o endereço local de cada página.
 */
function carregar(localPath) {
  const techs = [];
  const pages = new Map();
  if (!fs.existsSync(PROJETOS_DIR)) return { techs, pages };

  for (const d of fs.readdirSync(PROJETOS_DIR, { withFileTypes: true })) {
    const manifestFile = path.join(PROJETOS_DIR, d.name, 'projeto.json');
    if (!d.isDirectory() || !fs.existsSync(manifestFile)) continue;
    let projeto;
    try {
      projeto = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    } catch (e) {
      console.warn(`projetos/${d.name}/projeto.json inválido: ${e.message}`);
      continue;
    }
    const id = projeto.id || d.name;
    const lista = [];
    const categorias = [];
    (projeto.paginas || []).forEach((p, i) => {
      if (!fs.existsSync(path.join(PROJETOS_DIR, d.name, p.arquivo))) {
        console.warn(`projetos/${d.name}: arquivo não encontrado: ${p.arquivo}`);
        return;
      }
      const page = {
        techId: id,
        slug: p.slug,
        title: p.titulo,
        category: p.categoria,
        order: i,
        href: localPath(id, p.slug),
        arquivo: p.arquivo,
        projeto: true,
        renderHtml: () => renderPagina(d.name, p),
      };
      lista.push(page);
      pages.set(`${id}/${p.slug}`, page);
      let cat = categorias.find((c) => c.name === p.categoria);
      if (!cat) categorias.push((cat = { name: p.categoria, pages: [] }));
      cat.pages.push(page);
    });
    if (lista.length === 0) continue;
    techs.push({
      id,
      name: projeto.name || id,
      description: projeto.description || '',
      sourceLabel: `Projeto do aluno${projeto.autor ? ` (${projeto.autor})` : ''} — não é documentação oficial`,
      homepage: `projetos/${d.name}/`,
      downloadedAt: fs.statSync(manifestFile).mtime.toISOString(),
      version: null,
      projeto: true,
      pages: lista,
      totalPages: lista.length,
      ptCount: 0,
      categories: categorias,
    });
  }
  return { techs, pages };
}

module.exports = { carregar, PROJETOS_DIR };
