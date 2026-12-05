# Contexto do projeto: Central de Treinamentos de Manutenção

> Documento de continuidade para o **Google Gemini** (ou qualquer outro assistente/desenvolvedor) assumir este projeto.
> O Gemini CLI carrega automaticamente este arquivo (`GEMINI.md`) como contexto quando é executado na pasta do repositório.
> Se estiver usando o Gemini no navegador (gemini.google.com), cole o **PROMPT INICIAL** (seção 12) e anexe/cole os arquivos `index.html`, `admin.html`, `videos.json` e `config.json`.

---

## 1. O que é o projeto

Site estático, em português do Brasil, usado como **central de treinamento da equipe de manutenção de notebooks**. Hospedado no **GitHub Pages**, sem servidor próprio.

- **Site publicado:** https://evertonalveslemes.github.io/treinamentos-manutencao/
- **Página de administração:** https://evertonalveslemes.github.io/treinamentos-manutencao/admin.html
- **Repositório (público):** https://github.com/EvertonAlvesLemes/treinamentos-manutencao (branch `main`, publicação pela raiz)
- **Dono:** Everton Alves Lemes. É instrutor, **não programador**: explique tudo em passos simples, em português, e evite pedir que edite código à mão.

### O que o site oferece
| Área | Descrição |
|---|---|
| Início | Saudação com nome, resumo, "Continuar de onde parou", vídeos assistidos, bônus e mapas |
| Aulas e bônus | 1 aula (UEFI vs BIOS Legado, 13 págs) + 6 bônus (67 págs), lidas como imagens de página |
| Mapas de placas | 100 mapas de diagnóstico (+1 capa) com filtro por marca e por modelo |
| Vídeo-aulas | Vídeos do YouTube/Vimeo/Drive/.mp4 com capítulos clicáveis, retomada e "assistido" automático |
| Materiais | PDFs e arquivos para baixar, com filtro por tag |
| Busca | Procura no texto de todas as páginas, nos vídeos e nos materiais |
| Seu progresso | Nome do visitante, vídeos assistidos, páginas lidas, aulas concluídas, avaliações e certificado |
| Administração | Cadastro de vídeos/materiais por formulário e painel de métricas de uso |

---

## 2. Regras de ouro (leia antes de mexer)

1. **Sem build, sem framework, sem dependências.** Tudo é HTML + CSS + JavaScript puro em `index.html` e `admin.html`. Não introduza npm, bundlers, React etc.
2. **Sem servidor.** Qualquer dado compartilhado vive em arquivos JSON do repositório (alterados pela página admin via API do GitHub) ou na planilha do Google (métricas). Dados individuais ficam no `localStorage` do navegador.
3. **Tudo em português do Brasil** (interface, mensagens de erro, commits, comentários).
4. **Nunca coloque segredos no repositório** (ele é público): nada de tokens do GitHub, senha das métricas, chaves de API.
5. **Segurança de HTML:** todo texto vindo de JSON passa por `esc()` antes de entrar em `innerHTML`; URLs de arquivos só são aceitas se começarem com `https://`, `materiais/` ou `videos/` (`urlSegura`). Mantenha esse padrão.
6. **Visual:** manter o estilo existente (azul institucional `#0b62b3`, verde `#8cc63f`, vidro fosco, sidebar em pílula, tema claro/escuro). Use as variáveis CSS (`--primary`, `--glass`, etc.) em vez de cores soltas.
7. **Não quebre o que funciona:** `videos.json`, `materiais.json` e `config.json` são **opcionais** para o site (se faltarem ou tiverem erro, o site continua). Preserve isso.
8. **O dono edita `videos.json`/`materiais.json` pela página admin.** Você pode receber `git push` rejeitado por isso: veja a seção 10.

---

## 3. Estrutura do repositório

```
index.html            Site inteiro (HTML + CSS + JS), ~880 linhas
admin.html            Página de administração (login com token, vídeos, materiais, métricas), ~570 linhas
data.json             Conteúdo das aulas/bônus/mapas (títulos, textos por página para a busca)
videos.json           Lista das vídeo-aulas        { "videos": [ ... ] }
materiais.json        Lista de materiais/arquivos  { "materiais": [ ... ] }
config.json           Config pública               { "coleta": "<URL do Apps Script>" }  ("" = métricas desligadas)
apps-script/Code.gs   Script do Google Apps Script que grava as métricas numa planilha
pg/                   Páginas das aulas/mapas em imagem WebP (ex.: pg/aula-uefi-001.webp, pg/mapas-005.webp)
th/                   Miniaturas das mesmas páginas
materiais/            (criada pela admin) PDFs e arquivos enviados
videos/               (criada pela admin) .mp4 e capas enviados
thumb.jpg             Imagem de compartilhamento (og:image)
README.md             Resumo e instruções de uso
.nojekyll             Desliga o Jekyll no GitHub Pages
```

### Esquemas de dados

**`data.json`**
```json
{
  "docs": [{ "slug": "aula-uefi", "tipo": "aula|bonus|mapas", "num": "Aula|Bônus 01|...", "titulo": "...", "sub": "...",
             "tags": ["UEFI"], "paginas": 13, "w": 1076, "h": 1522, "texto": ["texto da pág 1", "..."] }],
  "mapas": [{ "p": 2, "titulo": "DELL INSPIRON 5520 ... — LA-8241P", "marca": "Dell|Acer|Asus|HP|Lenovo|Positivo|Samsung|Complementar|Capa" }]
}
```
Slugs usados: `aula-uefi`, `bonus-01` ... `bonus-06`, `mapas`. Imagens: `pg/<slug>-<NNN>.webp` e `th/<slug>-<NNN>.webp` (3 dígitos). `docs[].texto` tem 1 item por página (usado na busca).

**`videos.json`** (só `titulo` e `url` são obrigatórios)
```json
{ "videos": [{
  "titulo": "…", "descricao": "…", "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  "duracao": "12:30", "data": "2026-11-27", "tags": ["UEFI"],
  "capitulos": [{ "t": "01:30", "titulo": "…" }],
  "materiais": [{ "nome": "Apostila.pdf", "url": "materiais/apostila.pdf" }],
  "thumb": "videos/capa.jpg"
}]}
```
`url` aceita YouTube (watch/youtu.be/shorts/embed), Vimeo, Google Drive (`/file/d/ID/`) ou arquivo `.mp4/.webm/.m4v` (`https://…` ou `videos/…`). O `id` do vídeo é gerado do título (`slugify`).

**`materiais.json`**
```json
{ "materiais": [{ "titulo": "…", "descricao": "…", "url": "materiais/arquivo.pdf", "ext": "pdf", "tamanho": 2411724, "tags": ["Apostila"], "data": "2026-11-27" }] }
```

**`config.json`**: `{ "coleta": "https://script.google.com/macros/s/<ID>/exec" }`. Só é aceito se bater com `^https://script.google.com/macros/s/[\w-]+/exec$`.

---

## 4. Arquitetura do `index.html`

Um único `<script>` dentro de uma IIFE. Seções (em ordem), todas marcadas com comentários `// ----…`:

1. Helpers: `$`, `$$`, `esc`, `pad`, `pgImg`, `thImg`, `ICON` (SVGs), `toast`.
2. `LS` (wrapper de `localStorage` com try/catch), **estado do nome** (`nome`, `primeiroNome`), **métricas** (`COLETA`, `uid`, `DISP`, `track()`), progresso das aulas (`prog`, `pr`, `pct`).
3. Tema claro/escuro (`trein_tema`), menu lateral.
4. **Roteamento por hash** (`rota()`): `#inicio`, `#aulas`, `#mapas`, `#videos`, `#materiais`, `#perfil`, `#busca`, `#ler-<slug>-<pág>` (leitor de páginas) e `#video-<id>` (player).
5. Páginas: `inicio()`, `aulas()`, `mapas()`, `busca()`, leitor `leitor(slug,n)` (zoom, arrastar, teclado ←/→, tela cheia).
6. **Perfil:** `perfil()`, `pedirNome()`, `renderChip()` (modal de nome na primeira visita), avaliações por unidade e certificado imprimível.
7. **Materiais:** `prepararMateriais`, `matCard`, `materiais()`, `urlSegura`.
8. **Vídeos:** `midiaVideo(url)` (detecta o tipo), `prepararVideos`, `vidCard`, `videos()`, `embedHtml`, `videoPlayer(id)`, `ligarYT()` (escuta o player do YouTube via `postMessage` com `enablejsapi=1` para marcar "assistido" aos 90% e salvar o ponto de retomada).
9. Inicialização no fim: `fetch("data.json")` → `Promise.all([videos.json, materiais.json, config.json])` (os três com `?t=Date.now()` e `cache:"no-store"`) → `prepararVideos`, `prepararMateriais`, define `COLETA`, `renderChip(); rota();`, abre o modal de nome na primeira visita e envia o evento `visita` (1 por sessão).

### `localStorage` (chaves)
`trein_nome`, `trein_nome_skip`, `trein_uid` (id anônimo do aparelho), `trein_prog` (aulas: páginas vistas/última/concluída), `trein_videos` (vídeos: `{visto, t}` por id), `trein_avaliacoes` (notas, tentativas e aprovação de cada unidade e da prova final), `trein_ultimo`, `trein_ultimo_video`, `trein_tema`, `trein_zoom`. No admin: `trein_admin_token` (token do GitHub), `trein_admin_senha` (senha das métricas). `sessionStorage`: `trein_sess`.

### Trilha obrigatória e avaliações

Para a prova final/certificado, são obrigatórios exatamente `aula:aula-uefi` e os materiais identificados pelas URLs `materiais/parte-01-seguranca-e-fundamentos.pdf` até `materiais/parte-05-conectores-placas-e-diagnostico.pdf`. A lista é definida por IDs/URLs exatos, nunca por tags genéricas. Bônus, pack de mapas, vídeos, anexos e manual do Windows são opcionais.

Uma avaliação de unidade só abre depois de a conclusão ser marcada no fluxo do conteúdo. A leitura da aula usa o botão de conclusão do leitor; PDFs e vídeos exigem confirmação explícita, separada de abrir/assistir. Cada prova tem 10 questões, uma por tela, navegação anterior/próxima e aprovação em 7/10. Reprovar preserva páginas, conclusão e demais aprovações. Registros existentes em `trein_avaliacoes` não são apagados; avaliações antigas aprovadas continuam aprovadas.

---

## 5. Arquitetura do `admin.html`

Também um único arquivo, sem dependências.

- **Login:** o usuário cola um **token fine-grained do GitHub** (`github_pat_…`) com acesso **somente** ao repositório `treinamentos-manutencao` e permissão **Contents: Read and write**. O token fica só no navegador dele (`localStorage`).
- **API usada:** `GET/PUT https://api.github.com/repos/EvertonAlvesLemes/treinamentos-manutencao/contents/<arquivo>` (função `gh()`); conteúdo em base64 UTF-8 (`paraB64`/`deB64`); o `sha` do arquivo é guardado para evitar conflitos (erros 409/422 viram a mensagem "o arquivo mudou, recarregue").
- **Abas:**
  1. **Vídeo-aulas:** formulário (link ou upload de .mp4 até 50 MB, título, descrição, tags, duração, capítulos "mm:ss Título", capa, **materiais da aula** com vários arquivos) + lista com editar/reordenar/excluir. Botão "Buscar título automaticamente" usa `noembed.com`.
  2. **Materiais:** upload de PDF/Office/ZIP/imagem (extensões permitidas em `EXT_OK`, até 50 MB) ou link externo.
  3. **Métricas de uso:** assistente de ativação (grava `config.json`) e painel (KPIs, gráfico de acessos por dia em SVG com tooltip, tabela de pessoas com histórico, vídeos, aulas, materiais mais abertos, buscas, exportar CSV).
- Todas as gravações geram um commit com mensagem em português ("Adiciona vídeo: …", "Remove material: …").
- Erros 403/404 em gravação = token sem permissão de escrita (mensagem específica já implementada).

---

## 6. Métricas de uso (Google Apps Script + Planilha)

**Fluxo:** o site (`track()`) → `POST` (text/plain, `no-cors`) para a URL do Apps Script → `doPost` grava uma linha na aba `eventos` da planilha. A página admin lê com `GET ?acao=eventos&chave=<senha>` → `doGet` devolve JSON → o painel calcula tudo no navegador.

**Colunas da planilha:** `data, uid, nome, tipo, item, detalhe, dispositivo`.

**Tipos de evento:** `visita`, `pagina` (item = aula/“Mapas de placas”, detalhe = nº ou título do mapa), `video_aberto`, `video_marco` (detalhe = 25%/50%/75%), `video_concluido` (detalhe = auto/manual/avaliação), `aula_concluida`, `material`, `busca`, `avaliacao` (detalhe = nota de 0 a 10) e `certificado`.

**Privacidade:** quando a coleta está ativa o site avisa no modal de boas-vindas e na página "Seu progresso". Mantenha esses avisos. Dados individuais coletados: nome digitado, id anônimo do aparelho, tipo de aparelho, páginas/vídeos/materiais abertos, termos buscados, notas das avaliações e emissão do certificado. Pessoas com o mesmo nome são somadas como uma só no painel.

**Segurança do script:** ver os dados exige `CHAVE_ADMIN` (constante no topo de `Code.gs`, definida pelo dono; o código recusa a senha padrão `TROQUE-ESTA-SENHA`). Escrever é aberto (qualquer um com a URL pode enviar eventos falsos). Valores são limitados em tamanho e protegidos contra injeção de fórmula (`lim_`).

---

## 7. Estado atual (28–29/11/2026)

**Pronto e testado (em Chrome headless com GitHub/Google simulados):**
- Site completo, vídeo-aulas, materiais, perfil/progresso, busca, tema escuro, responsivo.
- Avaliações objetivas de 10 questões por unidade (mínimo 7/10), prova final após todas as aprovações e certificado imprimível; estado individual em `trein_avaliacoes`.
- Página admin (vídeos, materiais, métricas) com edição/reordenação/exclusão.
- Botão de engrenagem na sidebar leva à administração.
- Marcação automática de "assistido" no YouTube via `postMessage`.

**Conteúdo atual:** 4 vídeos cadastrados (2 do canal Manual do Mundo, série #ManualMaker, Lição 2; 1 de título ainda provisório; e 1 sobre limpeza de notebook cadastrado pelo próprio dono pela admin), 0 materiais. Nenhum deles é gravação do dono ainda.
Obs.: o terceiro vídeo está com o título provisório **"Vídeo-aula 3"** (não foi possível ler o título); o dono pode trocar pela página admin. O dono ainda vai gravar aulas próprias.

**Pendente / em andamento: ativar as métricas.**
O dono criou a planilha e o script e obteve esta URL de implantação:
`https://script.google.com/macros/s/AKfycbzCy3Ika0o8rFK4E9RWp7eCGfxXTMDoQkxUZQD20vmmbbpijgXG0vvRk5jtfZJtLbVE5A/exec`
Ao testar `…/exec?acao=ping`, o Google **redirecionou para o login** (302 → accounts.google.com). Ou seja: a implantação **não está com acesso "Qualquer pessoa"**. Correção: Apps Script → Implantar → Gerenciar implantações → lápis → *Quem pode acessar* = **Qualquer pessoa** (não "com Conta do Google"), *Executar como* = **Eu** → Versão **Nova versão** → Implantar. A URL não muda. O teste correto devolve `{"ok":true}` numa aba anônima. Depois disso, na admin → aba Métricas → colar a URL → "Salvar e ativar" (grava `config.json`). Confirme também que a senha padrão foi trocada em `Code.gs`.

---

## 8. Como testar (sem depender de internet externa)

- Servir localmente: `python3 -m http.server 8000` na pasta do projeto e abrir `http://localhost:8000/index.html`.
- Dá para testar o admin simulando a API do GitHub e do Apps Script com **Playwright** (`page.route("https://api.github.com/**", …)` e `page.route("https://script.google.com/**", …)`); foi assim que o projeto foi validado. Vídeos do YouTube não carregam sem internet, mas as mensagens do player podem ser simuladas com `window.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({event:"infoDelivery",info:{currentTime:560,duration:600,playerState:1}}), origin:"https://www.youtube-nocookie.com", source: document.querySelector("#vFrame iframe").contentWindow }))`.
- Validar sintaxe do JS: extrair o conteúdo de `<script>` e rodar `node --check`.
- Depois de publicar, o GitHub Pages leva **1–2 min** e o navegador pode guardar cache: recarregar com **Ctrl+Shift+R**. Os JSONs já são lidos com cache desligado.

---

## 9. Backlog sugerido (ideias já discutidas ou naturais)

1. Ativar e validar as métricas de ponta a ponta com a planilha real (item 7).
2. Cadastrar as **aulas gravadas pelo próprio instrutor** (YouTube "Não listado" é o recomendado; .mp4 no GitHub só para vídeos curtos por causa do limite de 100 MB/arquivo).
3. Reclassificar os mapas: 70 dos 100 estão como "Complementar" e só 30 têm marca; isso deixa o filtro por marca pouco útil (editar `data.json` → `mapas[].marca`).
4. Reduzir o peso (~47 MB de imagens): converter/otimizar WebP, carregar miniaturas sob demanda.
5. Metadados de compartilhamento: `og:url` e `og:image` com URL absoluta (prévia no WhatsApp).
6. Acessibilidade: `alt` das páginas usando o texto já extraído em `data.json`.
7. Modo offline (service worker) para uso na bancada.
8. Implementado: avaliações objetivas de 10 questões por unidade (aprovação a partir de 7/10), prova final após aprovar todas as unidades e certificado imprimível; o estado individual fica no `localStorage`.
9. Opcional: login real por equipe (hoje o nome é só digitado, sem autenticação).

---

## 10. Fluxo de trabalho com Git (importante)

- Branch única: `main`. O dono também publica direto pela página admin (cada gravação vira um commit), então **antes de empurrar, sempre atualize**:
  ```
  git pull --rebase origin main
  ```
  Em clone raso: `git fetch --depth=50 origin main` e depois `git rebase origin/main`.
- Conflitos mais prováveis: `videos.json`, `materiais.json`, `config.json`. Em caso de dúvida, **preserve a versão do remoto** e reaplique sua mudança.
- Commits em português, no imperativo curto ("Adiciona …", "Corrige …").
- O nome canônico do repositório tem maiúsculas: `EvertonAlvesLemes` (o GitHub redireciona a variante minúscula).
- Não apague arquivos em `pg/`, `th/`, `materiais/`, `videos/` sem pedir confirmação ao dono.

---

## 11. Como se comunicar com o dono

- Fale em português simples, **passos numerados curtos**, sem jargão. Ele não é programador.
- Entregue sempre o resultado pronto (arquivo alterado e publicado), e diga em 1 ou 2 frases o que mudou e como ele pode conferir (ex.: "recarregue com Ctrl+Shift+R").
- Quando precisar de algo na conta dele (Google, GitHub), explique **onde clicar** e o que deve aparecer na tela.
- Seja claro sobre o que foi **testado de verdade** e o que só foi simulado.
- Antes de ações irreversíveis (apagar arquivos, mudar permissões, publicar dados de pessoas), confirme.

---

## 12. PROMPT INICIAL (cole no Gemini ao começar)

```
Você vai assumir a continuidade de um projeto: a "Central de Treinamentos de Manutenção", um site estático (HTML/CSS/JS puro, sem framework e sem build) hospedado no GitHub Pages, usado por uma equipe de manutenção de notebooks.

Repositório: https://github.com/EvertonAlvesLemes/treinamentos-manutencao (branch main)
Site: https://evertonalveslemes.github.io/treinamentos-manutencao/
Administração: .../admin.html

O dono (Everton) é instrutor e NÃO é programador. Responda sempre em português do Brasil, com passos curtos e numerados, e entregue o código pronto.

Antes de qualquer alteração, leia o arquivo GEMINI.md do repositório (ele descreve a arquitetura, os esquemas de dados, as regras de ouro, o estado atual e o backlog). Principais regras:
- Sem dependências, sem build, sem servidor. Dados compartilhados vivem em videos.json, materiais.json e config.json (alterados pela página admin via API do GitHub); dados individuais ficam no localStorage.
- Nunca coloque tokens/senhas no repositório (ele é público).
- Todo texto vindo de JSON passa por esc() antes de innerHTML; URLs de arquivos só https://, materiais/ ou videos/.
- Mantenha o visual existente (variáveis CSS) e a interface em português.
- Antes de dar push: git pull --rebase origin main (o dono publica pela admin).

Tarefa atual (prioridade 1): ativar as métricas de uso. O Apps Script já foi implantado, mas a implantação está pedindo login do Google (precisa estar com "Quem pode acessar = Qualquer pessoa"). Me guie nesse ajuste, depois ajude a validar o fluxo completo: config.json com a URL, eventos chegando na planilha e o painel da aba "Métricas de uso" lendo os dados.

Depois, siga o backlog da seção 9 do GEMINI.md, perguntando qual item priorizar.
```
