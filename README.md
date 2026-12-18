# ⚽ Clube Gestor FC 2.0 — Fut-Empreenda

Simulador interativo completo de gestão de clube de futebol criado para aulas de **Empreendedorismo, Educação Financeira e Administração**. Funciona **100% no navegador** (sem instalação e sem login para os alunos), com **5 temas visuais**, **4 modos de jogo** e acompanhamento em tempo real pelo **Painel do Professor** integrado ao Google Drive.

---

## 📱 Acesso Rápido para os Alunos

Acesse diretamente pelo link ou escaneie o QR Code abaixo (também disponível dentro do botão **📱 QR Code** na tela inicial do jogo):

🔗 **https://felipefdo.github.io/Fut-Empreenda/**

<p align="center">
  <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https://felipefdo.github.io/Fut-Empreenda/" alt="QR Code para acessar o Clube Gestor FC" width="220" height="220" />
</p>

---

## 🎮 4 Modos de Jogo

1. **🏆 Desafio em Turma (14 rodadas):** modo rápido e padronizado para aulas — todos os alunos começam com o mesmo cenário, orçamento e adversários competindo pelo maior **Score Empreendedor (0–1000)**.
2. **🚀 Carreira Rápida (Séries D → A • 14 rodadas):** 32 clubes em 4 divisões vivas com acesso, rebaixamento, Copa do Brasil, Libertadores e Mundial de Clubes. Também permite jogar em **Ligas Europeias** (*Espanha — La Liga, Inglaterra — Premier League, Itália — Serie A*).
3. **🇧🇷 Brasileirão Completo 2026 (38 rodadas):** **80 clubes reais** (20 em cada uma das Séries A, B, C e D) com turno e returno completos, Top 4 sobem / 4 últimos caem, Copa do Brasil, Libertadores, Mundial de Clubes e elenco de até **50 jogadores**.
4. **🌍 Copa do Mundo de Seleções (Avulsa ou a cada 4 temporadas):** 16 seleções em mata-mata com convocação dos atletas atuais do clube (sem Lendas!), bônus FIFA, campinho 2D, escolha de esquema e banco de reservas.

---

## 🎯 O que os alunos praticam na aula

- **💰 Finanças, DRE & Gestão de Crise:** bilheteria, sócio-torcedor (com meta dinâmica), empréstimos (8%/rodada), folha salarial progressiva (salários sobem com a evolução dos atletas), opção de **atrasar salários** ou **cortar 50% da manutenção do CT** para salvar o caixa (com impacto real no vestiário e em campo!).
- **⚖️ Recuperação Judicial & Falência:** caixa abaixo de `-R$ 500.000` gera perda de 3 pontos por Fair Play Financeiro; 2 rodadas seguidas assim (ou caixa abaixo de `-R$ 800.000`) decretam **Falência**.
- **🤝 Patrocínios por Espaço & Naming Rights:** além do Master, os alunos negociam **Manga, Costas, Calção/Placas** e **Naming Rights do Estádio** (que muda o nome oficial da arena em todos os jogos e no mapa!).
- **🗺️ Mapa do Brasil & Logística de Viagens:** mapa vetorial real com os **27 estados**; jogos fora de casa calculam distância em km, custo logístico e desgaste extra de energia conforme o estado sede do clube e do adversário.
- **⚽ Partida 2D 11×11 & Decisões ao Vivo:** campinho animado com as formações reais dos 22 jogadores, bola circulando entre atletas, eventos aleatórios no meio do jogo e **Decisão Tática no Intervalo (45')**.
- **📊 Jogadores Profundos & Mercado com Negociação:** 6 atributos técnicos/físicos, especialidades, estatísticas por temporada (gols, assistências, chutes, dribles, desarmes, defesas), janela de transferências, pesquisa de mercado e **Mesa de Negociação de Contrato** (com contraproposta!), além de **⭐ Estrelas** e **🏛️ Hall da Fama (Lendas)**.
- **📋 Comissão Técnica Viva (18 Técnicos + 7 Cargos):** técnicos fictícios e reais que evoluem por vitórias, têm exigências de divisão/CT e autonomia opcional, além de 7 especialistas com salários proporcionais ao porte do clube.
- **🏟️ Construtor Modular do Estádio, Planta do CT & Sala de Troféus:** monte o estádio setor por setor (Norte, Sul, Leste, Oeste, Cobertura, estilo visual e cor das cadeiras), construa prédios físicos no CT (Academia, Piscina/Crioterapia, Hotel, Alojamento da Base, Sala de Vídeo) e colecione taças em SVG na **🏛️ Sala de Troféus**.
- **🎭 Moral Dupla & Torcida Organizada:** equilíbrio entre **Moral da Torcida**, **Moral Interna do Vestiário** e a pressão da **🥁 Torcida Organizada** (protestos no CT ou festa na arquibancada!).

---

## 👨‍🏫 Guia Passo a Passo para Outros Professores

Você pode usar o simulador com a sua turma de **duas formas**: conectando sua própria planilha do Google Drive em 2 minutos (sem programar) ou fazendo uma cópia (Fork) no seu próprio GitHub.

### Passo 1 — Conectar sua Planilha no Google Drive (acompanhamento ao vivo)

1. Crie uma nova planilha no seu Google Drive acessando **[sheets.new](https://sheets.new)** e dê um nome (ex.: `Clube Gestor FC - Turma`).
2. No menu superior da planilha, clique em **Extensões → Apps Script**.
3. Apague o código inicial do editor e cole todo o conteúdo do arquivo [`google-apps-script.gs`](./google-apps-script.gs) deste repositório.
4. Clique em **Salvar** (ícone de disquete).
5. No canto superior direito, clique em **Implantar → Nova implantação**:
   - Clique na engrenagem e selecione **App da Web**.
   - **Executar como:** `Eu`
   - **Quem pode acessar:** `Qualquer pessoa`
6. Clique em **Implantar**, autorize o acesso à sua própria planilha e copie a **URL do app da Web** (termina em `/exec`).

---

### Passo 2 — Gerar o Link da sua Turma

#### Opção A: Sem precisar de conta no GitHub (mais rápido!)
1. Abra **[https://felipefdo.github.io/Fut-Empreenda/](https://felipefdo.github.io/Fut-Empreenda/)**.
2. Na tela inicial, clique em **👨‍🏫 Painel do Professor**.
3. Preencha o **Código da Turma** (ex.: `3A-2026` — todos os alunos com o mesmo código recebem o mesmo cenário inicial).
4. Cole a **URL do App da Web (`/exec`)** que você copiou no Passo 1.
5. Clique em **🔗 Copiar Link da Turma** e envie esse link para os alunos (ou projete o **📱 QR Code** na tela inicial).

> Quando os alunos abrirem o **Link da Turma**, o jogo já configura automaticamente o Código da Turma e envia o progresso de cada rodada direto para a sua planilha!

#### Opção B: Hospedar uma cópia própria no seu GitHub Pages
1. Clique em **Fork** no topo deste repositório para copiar o projeto para a sua conta do GitHub.
2. Abra o arquivo `game.js` e substitua o valor de `DEFAULT_SYNC_URL` pela URL `/exec` do seu Google Apps Script.
3. No seu repositório, vá em **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` e pasta `/ (root)` → clique em **Save**.
4. Em ~1 minuto, sua versão personalizada estará no ar em `https://<seu-usuario>.github.io/<nome-do-repo>/`.

---

### Passo 3 — Acompanhar os alunos e projetar o Pódio

1. Ao final de cada rodada (ou ao clicar em **📤 Progresso → ☁️ Enviar Automático**), a linha da equipe é criada/atualizada automaticamente na aba **`Turma`** da sua planilha no Google Drive.
2. Para ver o **Ranking ao vivo ou projetar o 🏆 Pódio**, abra **👨‍🏫 Painel do Professor** no jogo e clique em **🔄 Puxar do Google Drive**:
   - Filtre o ranking por liga (`Todas`, `🇧🇷 Brasil`, `🇪🇸 Espanha`, `🏴 Inglaterra`, `🇮🇹 Itália`), acompanhe a situação financeira (**🟢 Saudável**, **🟡 Caixa Negativo**, **🟠 Rec. Judicial**, **🔴 Falido**) e exporte em **⬇️ CSV**.
3. **Troca de computador entre aulas:** os alunos podem salvar via **💾 Baixar Save (.json)** ou **🔑 Copiar Código de Save** em **📤 Progresso**, e restaurar na tela inicial.

---

### Passo 4 — Incorporar no Google Sites (opcional)

1. No editor do **Google Sites**, clique em **Inserir → Incorporar → Por URL**.
2. Cole o link do jogo (ou o seu Link da Turma).
3. Escolha **Página inteira** e redimensione o quadro para ocupar toda a largura da página.

---

## 📁 Estrutura Modular dos Arquivos

- `index.html` — Menu Principal, Assistente de 4 Modos, abas do jogo, modais e Painel do Professor.
- `styles.css` — Layout responsivo (desktop e celular) + 5 temas visuais (*Original, Almanaque, Transmissão TV, Clássico Brasfoot e Prancheta*).
- `game.js` — Motor principal do simulador, ligas, copas, finanças/DRE, salvamento, nuvem e Debug Menu.
- `game-data.js` — Catálogos base, ligas internacionais, Lendas, 18 técnicos, 7 cargos da comissão, dilemas e geradores SVG (escudos, bandeiras, taças).
- `data-br2026.js` — Catálogo dos **80 clubes reais do Brasileirão 2026** (Séries A, B, C e D) com UF e estádios.
- `data-brazil-map.js` — Mapa vetorial oficial dos **27 estados do Brasil** + cálculo de distâncias (km), custos e desgaste de viagens.
- `match-2d.js` — Motor visual 2D 11×11 em campo com movimentação de bola e eventos aleatórios de partida.
- `stadium-ct-builder.js` — Construtor modular do Estádio (setores, cobertura, estilo e cores) e Planta Arquitetônica do CT (5 módulos físicos).
- `finances-management.js` — Patrocínios extras, Naming Rights do Estádio e avaliação de negociações de contrato.
- `google-apps-script.gs` — Script pronto para conectar a uma Planilha do Google Drive.
- `mapa_brasil_uf.json` / `temas.html` — Arquivos de backup/referência do mapa vetorial e da prévia de temas.
