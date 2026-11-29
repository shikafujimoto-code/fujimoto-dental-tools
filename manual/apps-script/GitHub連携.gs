/**
 * ふじもと歯科 マニュアル帳 ― GitHub Pages 連携用
 *
 * GitHub Pages に置いた index.html（config.js に GAS のURLを設定したもの）から
 * 届く通信を受け取り、Code.gs の関数（getAll・saveManual など）をそのまま呼び出します。
 * Code.gs の中身は書き換えずに使えます。
 *
 * 使い方：
 *   1. GAS の画面左の「ファイル」の「＋」→「スクリプト」で「GitHub連携」というファイルを作り、
 *      この内容をすべて貼り付けて保存する。
 *   2. Code.gs に、すでに「function doPost」がある場合は、そちらを消す（二重になるため）。
 *   3. 「デプロイ」→「デプロイを管理」→ 鉛筆マーク →「新バージョン」→「デプロイ」。
 *      URL は変わりません。
 */

// GitHub 側から呼び出してよい関数だけをここに並べます（これ以外は呼び出せません）
var API_ALLOW = [
  'getAll', 'getAllAdmin', 'checkPassword',
  'saveManual', 'deleteManual', 'importManuals', 'uploadFile',
  'saveTerm', 'deleteTerm',
  'askQuestion', 'answerQuestion', 'deleteQuestion'
];

function doPost(e) {
  var out;
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var fn = String(body.fn || '');
    var args = Array.isArray(body.args) ? body.args : [];
    if (API_ALLOW.indexOf(fn) < 0) throw new Error('この操作はできません：' + fn);
    var f = globalThis[fn];
    if (typeof f !== 'function') throw new Error('Code.gs に「' + fn + '」が見つかりません。');
    out = { ok: true, result: f.apply(null, args) };
  } catch (err) {
    out = { ok: false, error: (err && err.message) ? err.message : String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

/** 動作確認用：GASの画面でこの関数を選んで「実行」すると、マニュアルの件数がログに出ます */
function testGitHubApi() {
  var res = doPost({ postData: { contents: JSON.stringify({ fn: 'getAll', args: [] }) } });
  var j = JSON.parse(res.getContent());
  Logger.log(j.ok ? ('OK：マニュアル ' + ((j.result && j.result.manuals) ? j.result.manuals.length : '?') + ' 件') : ('エラー：' + j.error));
}
