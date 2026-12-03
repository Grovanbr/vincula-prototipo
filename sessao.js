/* Vincula · sessão e dados no servidor
   Carregado no <head> de todas as telas, antes do sistema:
   1. confere o login (sem login → tela de entrada);
   2. baixa os dados da conta do servidor para a tela usar;
   3. tudo o que a tela grava vai automaticamente para o servidor (vale para todos os usuários e aparelhos);
   4. a contabilidade não abre as rotinas privadas das empresas (financeiro, vendas, orçamentos...). */
(function () {
  var LS = window.localStorage;
  var setOrig = Storage.prototype.setItem, remOrig = Storage.prototype.removeItem;
  var LOCAL = /^vincula_(empresa|modo|menu_.*|favoritos_.*|passos_.*|suporte_.*|servidor|sessao)$/;
  var ANTIGO = 'http://127.0.0.1:8787';
  var SERV = (LS.getItem('vincula_servidor') || ANTIGO).replace(/\/+$/, '');
  var pagina = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var ehCliente = pagina.indexOf('Cliente') === 0;
  var PRIVADAS_CONT = ['PDV', 'NovaVenda', 'CRM', 'Venda', 'PosVenda', 'Expedicao', 'Faturamento', 'Servicos', 'EstoqueMais', 'Precificacao',
    'Compras', 'Producao', 'Financeiro', 'FinanceiroMais', 'Relatorios', 'Indicadores', 'Assistente', 'Integracoes'];
  var COMUNS = ['Acessos', 'Suporte'];

  function ler(k) { try { return JSON.parse(LS.getItem(k) || 'null'); } catch (e) { return null; } }
  var S = ler('vincula_sessao');
  function irLogin(motivo) {
    var dest = ehCliente ? 'LoginCliente.html' : 'Login.html';
    location.replace(dest + '?volta=' + encodeURIComponent(location.pathname.split('/').pop() + location.hash) + (motivo ? '&motivo=' + motivo : ''));
    throw new Error('Vincula: redirecionando para o login');
  }
  function telaErro(titulo, texto) {
    try { window.stop(); } catch (e) {}
    document.open();
    document.write('<!doctype html><meta charset="utf-8"><title>Vincula</title><body style="margin:0;font-family:system-ui,sans-serif;background:#0B2239;min-height:100vh;display:flex;align-items:center;justify-content:center">' +
      '<div style="background:#fff;border-radius:16px;padding:32px;max-width:460px;margin:16px;display:flex;flex-direction:column;gap:14px;color:#14212B">' +
      '<div style="font-weight:800;font-size:20px">' + titulo + '</div><div style="font-size:15px;line-height:1.5;color:#3D4D59">' + texto + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button onclick="location.reload()" style="background:#0E7C6B;color:#fff;border:0;border-radius:8px;padding:12px 18px;font-weight:700;font-size:15px;cursor:pointer">Tentar de novo</button>' +
      '<button onclick="localStorage.removeItem(\'vincula_sessao\');location.href=\'' + (ehCliente ? 'LoginCliente' : 'Login') + '.html\'" style="background:#fff;color:#14212B;border:1px solid #CBD4DB;border-radius:8px;padding:12px 18px;font-weight:600;font-size:15px;cursor:pointer">Voltar ao login</button></div></div></body>');
    document.close();
    throw new Error('Vincula: ' + titulo);
  }
  function xhr(metodo, caminho, corpo) {
    var x = new XMLHttpRequest();
    x.open(metodo, SERV + caminho, false);
    if (S && S.token) x.setRequestHeader('Authorization', 'Bearer ' + S.token);
    if (corpo) x.setRequestHeader('Content-Type', 'application/json');
    try { x.send(corpo ? JSON.stringify(corpo) : null); } catch (e) { return { status: 0 }; }
    var j = null; try { j = JSON.parse(x.responseText); } catch (e) {}
    return { status: x.status, json: j };
  }

  if (!S) irLogin();

  // ---------------- modo demonstração (só neste navegador) ----------------
  if (S.demo) {
    window.VSESSAO = { demo: true, nome: 'Demonstração', avulsa: false };
  } else {
    // ---------------- confere o login e baixa os dados ----------------
    var r = xhr('GET', '/auth/estado');
    if (r.status === 0) telaErro('Servidor do Vincula desligado', 'Não consegui falar com o servidor (' + SERV + ').<br><br>No computador do servidor, abra <b>INICIAR-SERVIDOR.bat</b> e deixe a janela aberta. Depois clique em "Tentar de novo".');
    if (!r.json || !r.json.logado) { remOrig.call(LS, 'vincula_sessao'); irLogin('expirou'); }
    var U = r.json.usuario;
    window.VSESSAO = U;
    setOrig.call(LS, 'vincula_sessao', JSON.stringify({ token: S.token, usuario: U }));

    // cada um no seu lugar
    var cliente = U.cliente;
    if (COMUNS.indexOf(pagina) < 0) {
      if (cliente && !ehCliente) { location.replace('ClienteInicio.html'); throw new Error('Vincula: área do cliente'); }
      if (!cliente && ehCliente) { location.replace('Main.html'); throw new Error('Vincula: área do escritório'); }
      if (!cliente && PRIVADAS_CONT.indexOf(pagina) >= 0) { location.replace('Main.html#privado'); throw new Error('Vincula: rotina privada da empresa'); }
    }
    if (cliente && U.empresa) setOrig.call(LS, 'vincula_empresa', U.empresa);

    var d = xhr('GET', '/dados');
    if (d.status === 401) { remOrig.call(LS, 'vincula_sessao'); irLogin('expirou'); }
    if (!d.json || !d.json.ok) telaErro('Não consegui carregar os dados', 'O servidor respondeu com erro. Tente de novo em instantes.');
    // troca os dados deste navegador pelos da conta (evita misturar contas no mesmo computador)
    var apagar = [];
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.indexOf('vincula_') === 0 && !LOCAL.test(k)) apagar.push(k); }
    apagar.forEach(function (k) { remOrig.call(LS, k); });
    Object.keys(d.json.itens).forEach(function (k) { if (d.json.itens[k] != null) setOrig.call(LS, 'vincula_' + k, d.json.itens[k]); });
    var desde = d.json.agora;

    // ---------------- envia ao servidor o que a tela grava ----------------
    var fila = {}, agendado = false;
    function enviar() {
      agendado = false;
      var itens = fila; fila = {};
      var corpo = JSON.stringify({ itens: itens });
      if (corpo.length < 60000) {
        fetch(SERV + '/dados', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.token }, body: corpo })
          .then(function (r) { return r.json(); }).then(function (j) { if (j && j.recusadas && j.recusadas.length) console.warn('Vincula: sem permissão para gravar', j.recusadas); })
          .catch(function () { Object.keys(itens).forEach(function (k) { if (!(k in fila)) fila[k] = itens[k]; }); setTimeout(agendar, 3000); });
      } else {
        var x = xhr('POST', '/dados', { itens: itens });
        if (x.status !== 200) { Object.keys(itens).forEach(function (k) { if (!(k in fila)) fila[k] = itens[k]; }); setTimeout(agendar, 3000); }
      }
    }
    function agendar() { if (!agendado) { agendado = true; setTimeout(enviar, 0); } }
    Storage.prototype.setItem = function (k, v) {
      setOrig.call(this, k, v);
      if (this === LS && typeof k === 'string' && k.indexOf('vincula_') === 0 && !LOCAL.test(k)) { fila[k.slice(8)] = String(v); agendar(); }
    };
    Storage.prototype.removeItem = function (k) {
      remOrig.call(this, k);
      if (this === LS && typeof k === 'string' && k.indexOf('vincula_') === 0 && !LOCAL.test(k)) { fila[k.slice(8)] = null; agendar(); }
    };
    window.addEventListener('pagehide', function () { if (Object.keys(fila).length) enviar(); });

    // ---------------- respostas do suporte Vincula (para o sininho) ----------------
    function verSuporte() { fetch(SERV + '/suporte/novos', { headers: { Authorization: 'Bearer ' + S.token } }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { setOrig.call(LS, 'vincula_suporte_novos', String(j.n)); setOrig.call(LS, 'vincula_suporte_ult', String(j.ult || '')); } }).catch(function () {}); }
    verSuporte(); setInterval(verSuporte, 60000);

    // ---------------- recebe o que outras pessoas mudaram ----------------
    setInterval(function () {
      fetch(SERV + '/dados?desde=' + desde, { headers: { Authorization: 'Bearer ' + S.token } }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) return;
        desde = j.agora;
        var mudou = false;
        Object.keys(j.itens).forEach(function (k) { if (!(k in fila)) { setOrig.call(LS, 'vincula_' + k, j.itens[k]); mudou = true; } });
        (j.apagados || []).forEach(function (k) { remOrig.call(LS, 'vincula_' + k); mudou = true; });
        var ativo = document.activeElement;
        var digitando = ativo && /INPUT|TEXTAREA|SELECT/.test(ativo.tagName);
        if (mudou && !digitando && window.DC && DC.render) { try { DC.render(); } catch (e) {} }
      }).catch(function () {});
    }, 15000);
  }

  // ---------------- chamadas ao servidor levam o login ----------------
  var fOrig = window.fetch;
  window.fetch = function (url, op) {
    if (typeof url === 'string' && (url.indexOf(ANTIGO) === 0 || url.indexOf(SERV) === 0)) {
      url = SERV + url.slice(url.indexOf(ANTIGO) === 0 ? ANTIGO.length : SERV.length);
      op = Object.assign({}, op || {});
      var h = Object.assign({}, op.headers || {});
      if (S && S.token) h.Authorization = 'Bearer ' + S.token;
      op.headers = h;
    }
    return fOrig.call(this, url, op);
  };
  window.VSERVIDOR = SERV;

  // ---------------- ajustes de tela ----------------
  function aplicarTela() {
    var V = window.VSESSAO || {};
    var css = '';
    if (V.avulsa) css += '[data-vn-grupo="contabilidade"],#vn-sub-contabilidade{display:none!important}';
    if (css) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
    // empresa (cliente) ou escritório (contador) no topo
    var rc = document.querySelector('header rect[x="4"][y="3"]');
    var chip = rc && rc.closest('div') && rc.closest('div').querySelector('span');
    if (chip && !V.demo) chip.textContent = V.cliente ? (V.empresaNome || '') : (V.contaNome || '');
    // nome de quem está usando, no topo
    var a = document.querySelector('header div[style*="margin-left:auto"] > a:last-of-type');
    if (a && V.nome && !V.demo) {
      var sp = a.querySelectorAll('span');
      var ini = String(V.nome).split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase();
      if (sp[0]) sp[0].textContent = ini;
      if (sp[2]) sp[2].textContent = V.nome;
      if (sp[3]) sp[3].textContent = V.cliente ? (V.empresaNome || '') : (V.contaNome || '');
      if (V.avulsa) { a.href = 'Acessos.html'; a.title = 'Minha conta'; }
    }
    if (V.demo) {
      var b = document.createElement('div');
      b.textContent = 'Modo demonstração · os dados ficam só neste navegador';
      b.style.cssText = 'background:#FFF3E0;color:#7A3E06;font-size:12px;font-weight:700;text-align:center;padding:4px';
      document.body.insertBefore(b, document.body.firstChild);
    }
    if (location.hash === '#privado') {
      var m = document.createElement('div');
      m.setAttribute('role', 'alert');
      m.textContent = 'Esta rotina é privada da empresa (financeiro, vendas e orçamentos). A contabilidade não tem acesso.';
      m.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:#0B2239;color:#fff;padding:12px 18px;border-radius:10px;font-size:14px;font-weight:600;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.25)';
      document.body.appendChild(m);
      setTimeout(function () { m.remove(); history.replaceState(null, '', location.pathname); }, 5000);
    }
    // sair de verdade
    document.addEventListener('click', function (ev) {
      var l = ev.target.closest && ev.target.closest('a[href="Login.html"],a[href="LoginCliente.html"]');
      if (!l) return;
      if (S && S.token) fOrig(SERV + '/auth/sair', { method: 'POST', keepalive: true, headers: { Authorization: 'Bearer ' + S.token } }).catch(function () {});
      remOrig.call(LS, 'vincula_sessao');
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicarTela); else aplicarTela();
})();
