/* Vincula · sessão e dados no servidor
   Carregado no <head> de todas as telas, antes do sistema:
   1. confere o login (sem login → tela de entrada);
   2. baixa os dados da conta do servidor para a tela usar;
   3. tudo o que a tela grava vai automaticamente para o servidor (vale para todos os usuários e aparelhos);
   4. a contabilidade não abre as rotinas privadas das empresas (financeiro, vendas, orçamentos...). */
(function () {
  // ---------------- modo suporte (equipe Vincula dentro da conta do cliente) ----------------
  // Usa o armazenamento só desta aba, para não misturar com a conta da própria equipe.
  if (location.hash.indexOf('#suporte=') === 0) {
    try { sessionStorage.setItem('vincula_sessao_sup', decodeURIComponent(escape(atob(location.hash.slice(9))))); } catch (e) {}
    history.replaceState(null, '', location.pathname);
  }
  var IMP = !!sessionStorage.getItem('vincula_sessao_sup');
  if (IMP) {
    var P = Storage.prototype, ss = window.sessionStorage, ls0 = window.localStorage;
    var g = P.getItem, st = P.setItem, rm = P.removeItem, ky = P.key, ln = Object.getOwnPropertyDescriptor(P, 'length');
    var alvo = function (o) { return o === ls0 ? ss : o; };
    P.getItem = function (k) { return g.call(alvo(this), k); };
    P.setItem = function (k, v) { return st.call(alvo(this), k, v); };
    P.removeItem = function (k) { return rm.call(alvo(this), k); };
    P.key = function (i) { return ky.call(alvo(this), i); };
    Object.defineProperty(P, 'length', { configurable: true, get: function () { return ln.get.call(alvo(this)); } });
  }
  var LS = IMP ? window.sessionStorage : window.localStorage;
  var setOrig = Storage.prototype.setItem, remOrig = Storage.prototype.removeItem;
  var LOCAL = /^vincula_(empresa|modo|menu_.*|favoritos_.*|passos_.*|suporte_.*|servidor|sessao|sessao_sup)$/;
  var ANTIGO = 'http://127.0.0.1:8787';
  var SERV = (LS.getItem('vincula_servidor') || (IMP ? ((JSON.parse(sessionStorage.getItem('vincula_sessao_sup')) || {}).servidor) : '') || ANTIGO).replace(/\/+$/, '');
  var pagina = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var ehCliente = pagina.indexOf('Cliente') === 0;
  var PRIVADAS_CONT = ['PDV', 'NovaVenda', 'CRM', 'Venda', 'PosVenda', 'Expedicao', 'Faturamento', 'Servicos', 'EstoqueMais', 'Precificacao',
    'Compras', 'Producao', 'Financeiro', 'FinanceiroMais', 'Relatorios', 'Indicadores', 'Assistente', 'Integracoes'];
  var COMUNS = ['Acessos', 'Suporte'];

  function ler(k) { try { return JSON.parse(LS.getItem(k) || 'null'); } catch (e) { return null; } }
  var S = IMP ? ler('vincula_sessao_sup') : ler('vincula_sessao');
  function irLogin(motivo) {
    var dest = ehCliente ? 'LoginCliente.html' : 'Login.html';
    location.replace(dest + '?volta=' + encodeURIComponent(location.pathname.split('/').pop() + location.hash) + (motivo ? '&motivo=' + motivo : ''));
    throw new Error('Vincula: redirecionando para o login');
  }
  function telaErro(tipo) {
    // não dá para trocar a página enquanto ela carrega: manda para uma tela que explica
    try { window.stop(); } catch (e) {}
    if (tipo === 'suporte') { remOrig.call(LS, 'vincula_sessao_sup'); location.replace('Suporte.html?encerrado=1'); }
    else location.replace((ehCliente ? 'LoginCliente' : 'Login') + '.html?motivo=servidor');
    throw new Error('Vincula: ' + tipo);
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
    if (r.status === 0) telaErro('servidor');
    if (!r.json || !r.json.logado) { if (IMP) telaErro('suporte'); remOrig.call(LS, 'vincula_sessao'); irLogin('expirou'); }
    var U = r.json.usuario;
    window.VSESSAO = U;
    if (!IMP) setOrig.call(LS, 'vincula_sessao', JSON.stringify({ token: S.token, usuario: U }));

    // cada um no seu lugar
    if (U.equipe && pagina !== 'Suporte') { location.replace('Equipe.html'); throw new Error('Vincula: área da equipe'); }
    var cliente = U.cliente;
    if (COMUNS.indexOf(pagina) < 0) {
      if (cliente && !ehCliente) { location.replace('ClienteInicio.html'); throw new Error('Vincula: área do cliente'); }
      if (!cliente && ehCliente) { location.replace('Main.html'); throw new Error('Vincula: área do escritório'); }
      if (!cliente && PRIVADAS_CONT.indexOf(pagina) >= 0) { location.replace('Main.html#privado'); throw new Error('Vincula: rotina privada da empresa'); }
    }
    if (cliente && U.empresa) setOrig.call(LS, 'vincula_empresa', U.empresa);

    var d = xhr('GET', '/dados');
    if (d.status === 401) { if (IMP) telaErro('suporte'); remOrig.call(LS, 'vincula_sessao'); irLogin('expirou'); }
    if (!d.json || !d.json.ok) telaErro('servidor');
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
    function verSuporte() { fetch(SERV + '/suporte/novos', { headers: { Authorization: 'Bearer ' + S.token } }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { window.VSUP = j; setOrig.call(LS, 'vincula_suporte_novos', String(j.n)); setOrig.call(LS, 'vincula_suporte_ult', String(j.ult || '')); if (window.VinculaAjudaMenu) VinculaAjudaMenu.atualizar(); } }).catch(function () {}); }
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
    if (V.suporte) {
      var f = document.createElement('div');
      f.setAttribute('role', 'status');
      f.style.cssText = 'position:sticky;top:0;z-index:9000;background:#B45309;color:#fff;font-size:14px;font-weight:700;padding:8px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center';
      f.innerHTML = '<span>🛟 Modo suporte · você está na conta de <u></u> como <i></i>. Tudo o que fizer fica registrado para o cliente.</span><button type="button" style="background:#fff;color:#7A3E06;border:0;border-radius:8px;padding:6px 12px;font:inherit;font-weight:700;cursor:pointer">Sair do modo suporte</button>';
      f.querySelector('u').textContent = V.cliente ? (V.empresaNome || V.contaNome) : V.contaNome;
      f.querySelector('i').textContent = V.nome;
      f.querySelector('button').onclick = function () {
        fOrig(SERV + '/auth/sair', { method: 'POST', headers: { Authorization: 'Bearer ' + S.token } }).catch(function () {}).then(function () {
          remOrig.call(LS, 'vincula_sessao_sup'); window.close(); location.href = 'Suporte.html';
        });
      };
      document.body.insertBefore(f, document.body.firstChild);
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
      remOrig.call(LS, IMP ? 'vincula_sessao_sup' : 'vincula_sessao');
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicarTela); else aplicarTela();
})();
