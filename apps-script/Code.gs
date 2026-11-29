/**
 * Coleta de métricas do site de treinamentos (Google Apps Script).
 * Cole este código em Extensões > Apps Script de uma planilha do Google.
 * Passo a passo completo: veja o README do repositório ou a aba "Métricas" da página admin.html.
 */

// >>> TROQUE a senha abaixo. Ela é pedida na página de administração para ver as métricas.
const CHAVE_ADMIN = "TROQUE-ESTA-SENHA";

const ABA = "eventos";
const TIPOS = ["visita", "pagina", "video_aberto", "video_marco", "video_concluido", "aula_concluida", "material", "busca"];
const MAX_LINHAS_LEITURA = 30000;

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(ABA);
  if (!s) {
    s = ss.insertSheet(ABA);
    s.appendRow(["data", "uid", "nome", "tipo", "item", "detalhe", "dispositivo"]);
    s.setFrozenRows(1);
  }
  return s;
}

// limpa o texto recebido (tamanho máximo e proteção contra fórmulas na planilha)
function lim_(v, n) {
  let t = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").slice(0, n);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function saida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// recebe os eventos enviados pelo site
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (TIPOS.indexOf(d.tipo) < 0) return saida_({ ok: false });
    lock.waitLock(10000);
    aba_().appendRow([new Date(), lim_(d.uid, 40), lim_(d.nome, 60), d.tipo, lim_(d.item, 150), lim_(d.detalhe, 150), lim_(d.disp, 20)]);
    return saida_({ ok: true });
  } catch (err) {
    return saida_({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* sem trava */ }
  }
}

// entrega os eventos para a página de administração (só com a senha certa)
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.acao === "ping") return saida_({ ok: true });
  if (CHAVE_ADMIN === "TROQUE-ESTA-SENHA") return saida_({ erro: "senha_padrao" });
  if (p.chave !== CHAVE_ADMIN) return saida_({ erro: "chave" });
  const s = aba_();
  const ultima = s.getLastRow();
  if (ultima < 2) return saida_({ eventos: [] });
  const ini = Math.max(2, ultima - MAX_LINHAS_LEITURA + 1);
  const vals = s.getRange(ini, 1, ultima - ini + 1, 7).getValues();
  return saida_({
    eventos: vals.map(function (r) { return [r[0] instanceof Date ? r[0].toISOString() : String(r[0]), r[1], r[2], r[3], r[4], r[5], r[6]]; }),
  });
}
