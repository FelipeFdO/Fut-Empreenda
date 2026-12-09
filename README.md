# ⚽ Clube Gestor FC — Fut-Empreenda

Simulador interativo de gestão de clube de futebol criado para aulas de **Empreendedorismo, Educação Financeira e Administração**. Funciona 100% no navegador (sem instalação e sem login para os alunos) e pode ser jogado em **Modo Desafio em Turma**, onde todas as equipes começam com o mesmo orçamento, elenco e adversários.

---

## 📱 Acesso Rápido para os Alunos

Acesse diretamente pelo link ou escaneie o QR Code abaixo:

🔗 **https://felipefdo.github.io/Fut-Empreenda/**

<p align="center">
  <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https://felipefdo.github.io/Fut-Empreenda/" alt="QR Code para acessar o Clube Gestor FC" width="220" height="220" />
</p>

---

## 🎯 O que os alunos praticam na aula

- **💰 Finanças & DRE por Rodada:** receitas de bilheteria, sócio-torcedor (receita recorrente), patrocínios (fixo seguro vs. bônus por desempenho), empréstimos (juros de 8%/rodada), folha salarial e custos fixos.
- **⚖️ Recuperação Judicial & Falência:** caixa abaixo de `-R$ 500.000` gera perda de 3 pontos por Fair Play Financeiro; 2 rodadas seguidas assim (ou caixa abaixo de `-R$ 800.000`) decretam **Falência**.
- **⚽ Elenco, Esquema Tático & Banco de Reservas:** campinho visual 2D (`4-4-2`, `4-3-3`, `3-5-2`, `4-5-1`, `3-4-3`), gestão de energia e impacto do banco de reservas no 2º tempo.
- **📋 Gestão de Pessoas (RH):** contratação de Técnico e Comissão Técnica (Preparador Físico, Analista de Desempenho e Chefe de Scout).
- **🔄 Mercado & Categoria de Base:** equilíbrio entre comprar reforços prontos e formar/vender jovens da base com alto ROI.
- **🏟️ Estádio, Marketing & CT Setorizado:** curva de demanda no preço do ingresso, campanhas de sócios e investimentos no Estádio, CT Geral ou setores específicos (Defesa, Meio-Campo e Ataque).
- **🏆 Campeonato + 🇧🇷 Copa do Brasil:** 14 rodadas de Liga + mata-mata paralelo (Quartas, Semifinal e Final com pênaltis e premiações altas).
- **📊 Score Empreendedor (0–1000):** Esportivo (30%), Saúde Financeira (30%), Patrimônio (20%) e Torcida & Marca (20%).

---

## 👨‍🏫 Guia Passo a Passo para Outros Professores

Você pode usar o simulador com a sua turma de **duas formas**: conectando sua própria planilha do Google Drive em 2 minutos (sem programar) ou fazendo uma cópia (Fork) no seu próprio GitHub.

### Passo 1 — Conectar sua Planilha no Google Drive (para acompanhar a turma ao vivo)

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
5. Clique em **🔗 Copiar Link da Turma** e envie esse link para os alunos (ou gere um QR Code com ele).

> Quando os alunos abrirem o **Link da Turma**, o jogo já configura automaticamente o Código da Turma e envia o progresso de cada rodada direto para a sua planilha!

#### Opção B: Hospedar uma cópia própria no seu GitHub Pages
1. Clique em **Fork** no topo deste repositório para copiar o projeto para a sua conta do GitHub.
2. Abra o arquivo `game.js` e substitua o valor de `DEFAULT_SYNC_URL` (linha 5) pela URL `/exec` do seu Google Apps Script.
3. No seu repositório, vá em **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` e pasta `/ (root)` → clique em **Save**.
4. Em ~1 minuto, sua versão personalizada estará no ar em `https://<seu-usuario>.github.io/<nome-do-repo>/`.

---

### Passo 3 — Acompanhar os alunos durante a aula

1. Os alunos jogam normalmente — ao final de cada rodada (ou ao clicar em **📤 Progresso → ☁️ Enviar Automático**), a linha da equipe é criada/atualizada automaticamente na aba **`Turma`** da sua planilha no Google Drive.
2. Para ver o **Ranking ao vivo na projeção da sala**, abra **👨‍🏫 Painel do Professor** no jogo e clique em **🔄 Puxar do Google Drive**:
   - Você verá o escudo de cada equipe, rodada atual, posição na Liga e na Copa, caixa, dívida, situação financeira (**🟢 Saudável**, **🟡 Caixa Negativo**, **🟠 Rec. Judicial**, **🔴 Falido**) e o **Score Empreendedor**.
   - Também é possível exportar tudo clicando em **⬇️ Exportar CSV**.
3. **Troca de computador entre aulas:** peça aos alunos para clicarem em **📤 Progresso → 💾 Baixar Save (.json)** ao fim da aula; na aula seguinte, basta clicar em **📂 Carregar Save (.json)** na tela inicial.

---

### Passo 4 — Incorporar no Google Sites (opcional)

1. No editor do **Google Sites**, clique em **Inserir → Incorporar → Por URL**.
2. Cole o link do jogo (ou o seu Link da Turma).
3. Escolha **Página inteira** e redimensione o quadro para ocupar toda a largura da página.

---

## 📁 Estrutura dos Arquivos

- `index.html` — Interface do jogo, Criador de Escudo, Campinho Tático e Painel do Professor.
- `styles.css` — Estilização responsiva e visual dos componentes.
- `game-data.js` — Clubes rivais, elenco inicial padronizado, formações, técnicos, CT, patrocínios, dilemas e gerador de escudos SVG.
- `game.js` — Motor da Liga, Copa do Brasil, finanças (DRE), Recuperação Judicial/Falência, salvamento local e sincronização com Google Drive.
- `google-apps-script.gs` — Script pronto para conectar a uma Planilha do Google Drive.
