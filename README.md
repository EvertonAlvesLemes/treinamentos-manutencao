# Treinamentos de Manutenção

Site da equipe de manutenção com a aula de UEFI vs BIOS Legado, os 6 bônus de bancada e os 100 mapas de diagnóstico de placas.

## Publicar no GitHub Pages
1. Envie todos os arquivos desta pasta para a raiz do repositório (branch `main`).
2. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main / (root) → Save**.
3. Em 1 a 2 minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Estrutura
- `index.html`: o site (layout no estilo EstoquePro).
- `data.json`: lista dos materiais, texto de cada página (para a busca) e títulos dos mapas.
- `admin.html`: página de administração dos vídeos (precisa da chave do GitHub).
- `materiais.json`: lista dos PDFs e arquivos de apoio (página Materiais).
- `esquemas.json`: catálogo independente de esquemas elétricos de notebooks.
- `esquemas/`: arquivos de esquemas enviados pela administração.
- `materiais/`: arquivos enviados pela página de administração.
- `config.json`: endereço da coleta de métricas (preenchido pela aba Métricas da administração).
- `apps-script/Code.gs`: script do Google que grava os acessos numa planilha.
- `videos.json`: lista das vídeo-aulas (veja abaixo).
- `pg/`: páginas em imagem (WebP). `th/`: miniaturas.
- O progresso de leitura fica salvo no navegador de cada pessoa.

## Como adicionar vídeo-aulas
**Jeito fácil:** abra `/admin.html` no site (ex.: `https://evertonalveslemes.github.io/treinamentos-manutencao/admin.html`), entre com a chave do GitHub e use o formulário. Dá para colar links de vídeo, enviar arquivos, anexar PDFs e planilhas a cada aula, publicar materiais avulsos (aba Materiais) e adicionar vários esquemas de uma vez (aba Esquemas). Na fila dos esquemas, é possível remover itens antes de publicar; isso não apaga os arquivos do computador. O repositório é público: publique apenas arquivos autorizados para compartilhamento. Também é possível editar, reordenar e excluir itens.

Na aba **Esquemas**, envie somente arquivos que podem ser publicados: o repositório e o site são públicos. Informe fabricante e modelo; o código da placa e as tags são opcionais. A página **Esquemas de notebooks** permite buscar por marca, modelo ou código. Esses arquivos usam um catálogo separado de `materiais.json`.

Cada esquema aparece com uma capa ilustrada automaticamente, identificada pela marca, modelo e código da placa. As imagens são ilustrações representativas, não fotografias dos equipamentos.

Para abrir PDFs e Boardviews `.tvw`, `.brd` e `.cad` que ainda estão no computador, a página oferece o [BoardRipper Lite](https://www.ripperdoc.de/boardripper/web/). Ele funciona no navegador com seleção local de arquivos; segundo o projeto, o modo Lite não envia os arquivos para um servidor.

**Jeito manual:** Edite o arquivo `videos.json` (pode ser direto no site do GitHub, pelo lápis ✏️) e acrescente um bloco para cada vídeo:

```json
{
  "videos": [
    {
      "titulo": "UEFI na prática: como identificar o modo de boot",
      "descricao": "Passo a passo para conferir se o Windows está em UEFI ou BIOS Legado.",
      "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
      "duracao": "12:30",
      "data": "2026-11-27",
      "tags": ["UEFI", "Aula"],
      "capitulos": [
        { "t": "00:00", "titulo": "Introdução" },
        { "t": "01:30", "titulo": "Identificando o modo" }
      ]
    }
  ]
}
```
Só `titulo` e `url` são obrigatórios. Separe os vídeos por vírgula.

**Onde hospedar o vídeo (cole o link em `url`):**
- **YouTube como "Não listado"** (recomendado): grátis, abre rápido no celular e só quem tem o link vê. Aceita links `youtube.com/watch`, `youtu.be` e `shorts`.
- **Vimeo**: link normal da página do vídeo.
- **Google Drive**: link de compartilhamento (`.../file/d/ID/view`) com acesso para quem tiver o link. Não suporta capítulos.
- **Arquivo `.mp4` no próprio repositório**: coloque em uma pasta `videos/` e use `"url": "videos/aula-01.mp4"`. O GitHub aceita no máximo **100 MB por arquivo** (e o repositório deve ficar abaixo de ~1 GB), então só serve para vídeos curtos. Esse formato lembra onde a pessoa parou.

Se um bloco estiver com link ou título inválido, ele é ignorado e o resto do site continua funcionando.

## Nome e progresso de cada pessoa
Na primeira visita o site pergunta o nome. O nome aparece na saudação e no topo da página, e o botão com o nome abre **Seu progresso** (vídeos assistidos, páginas lidas, aulas concluídas e avaliações). Para liberar a prova final e o certificado, é necessário concluir e aprovar a aula **UEFI vs BIOS Legado** e as apostilas **Partes 01–05**, com nota mínima de 7/10 em cada avaliação. Bônus, mapas, vídeos e o manual de Windows são opcionais e não bloqueiam o certificado. Em PDFs e vídeos, a pessoa confirma que concluiu o conteúdo antes de iniciar a avaliação. Cada prova tem 10 questões, mostra uma questão por vez e permite avançar e voltar. Reprovações não apagam o progresso nem as aprovações das outras unidades. Tudo fica salvo apenas no navegador de cada pessoa (`localStorage`); não há servidor, então quem administra não vê o progresso da equipe.

## Métricas de uso (opcional)
A aba **Métricas de uso** da página `admin.html` mostra quem acessa o site: pessoas, últimos acessos, vídeos abertos e concluídos, páginas lidas, materiais abertos, buscas e acessos por dia (com exportação em CSV). Os acessos são gravados numa planilha do Google da sua conta por um script (`apps-script/Code.gs`). Para ativar, siga o passo a passo da própria aba (cerca de 5 minutos). Enquanto o `config.json` estiver com `"coleta": ""`, o site não envia nada.

Quando ativo, o site avisa na tela de boas-vindas e na página "Seu progresso" que o acesso é registrado. São registrados: nome informado, um identificador anônimo do aparelho, tipo de aparelho (celular/computador), páginas e vídeos abertos, marcos de 25/50/75% e conclusão de vídeos, materiais abertos, termos pesquisados, resultados das avaliações e emissão de certificado. Para apagar os dados, apague as linhas da planilha.
