// =========================================================================
// CLUBE GESTOR FC — SINCRONIZAÇÃO AUTOMÁTICA COM GOOGLE DRIVE (GOOGLE SHEETS)
// =========================================================================
// Como configurar (leva menos de 2 minutos, 100% gratuito):
// 1. Crie uma nova Planilha no seu Google Drive (sheets.new).
// 2. No menu superior, clique em: Extensões -> Apps Script.
// 3. Apague o código que vier no editor e cole TUDO abaixo.
// 4. Clique em Salvar (ícone de disquete).
// 5. Clique em "Implantar" (topo direito) -> "Nova implantação".
//    - Tipo: "App da Web"
//    - Executar como: "Eu"
//    - Quem pode acessar: "Qualquer pessoa"
// 6. Clique em "Implantar", autorize o acesso à sua planilha e copie a
//    "URL do app da Web" (termina com /exec).
// 7. Cole essa URL no "Painel do Professor" do jogo e gere o Link da Turma!
// =========================================================================

const SHEET_NAME = "Turma";
const HEADERS = [
  "Chave", "AtualizadoEm", "Turma", "Gestor", "Clube",
  "Rodada", "PosicaoLiga", "PontosLiga", "Copa",
  "Caixa", "Divida", "Patrimonio", "Socios", "Moral",
  "Situacao", "Score", "PayloadJSON"
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const snap = JSON.parse(raw);
    if (!snap || !snap.club || !snap.manager) {
      return jsonResponse_({ ok: false, error: "Dados incompletos." });
    }

    const sheet = getOrCreateSheet_();
    const key = (String(snap.seed || "") + "|" + String(snap.manager) + "|" + String(snap.club)).toLowerCase();
    const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
    const prog = snap.bankrupt ? "Falido" : snap.finished ? "Finalizado" : ("R" + snap.round + "/" + snap.totalRounds);

    const rowValues = [
      key,
      nowStr,
      snap.seed || "",
      snap.manager || "",
      snap.club || "",
      prog,
      (snap.pos || "-") + "º",
      snap.pts || 0,
      snap.cup || "—",
      snap.cash || 0,
      snap.debt || 0,
      snap.assets || 0,
      snap.members || 0,
      (snap.morale || 0) + "%",
      snap.statusLabel || "",
      snap.score || 0,
      JSON.stringify(snap)
    ];

    const lastRow = sheet.getLastRow();
    let targetRow = -1;
    if (lastRow > 1) {
      const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < keys.length; i++) {
        if (String(keys[i][0]).toLowerCase() === key) {
          targetRow = i + 2;
          break;
        }
      }
    }

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return jsonResponse_({ ok: true, updatedAt: nowStr });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    const records = [];
    if (lastRow > 1) {
      const data = sheet.getRange(2, 17, lastRow - 1, 1).getValues();
      for (let i = 0; i < data.length; i++) {
        const cell = data[i][0];
        if (!cell) continue;
        try {
          const obj = JSON.parse(cell);
          if (obj && obj.club) records.push(obj);
        } catch (parseErr) {
          // ignora linha malformada
        }
      }
    }
    return jsonResponse_({ ok: true, count: records.length, records: records });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
