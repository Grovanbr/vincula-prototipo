/* Vincula · botão de ajuda no topo (igual ao do Bling):
   central de ajuda, centro de atendimento, atalhos e o "usuário de suporte" (libera o acesso da equipe Vincula). */
(function () {
  var sino = document.getElementById('vn-sino');
  if (!sino || document.getElementById('vn-ajuda-topo')) return;
  var V = window.VSESSAO || {}, SERV = window.VSERVIDOR;
  var titulo = (document.title || '').split(' · ')[0];
  var w = document.createElement('div'); w.id = 'vn-ajuda-topo'; w.style.position = 'relative';
  var b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', 'Ajuda e suporte'); b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.title = 'Ajuda e suporte';
  b.style.cssText = 'position:relative;width:40px;height:40px;border-radius:9px;border:1px solid #E4E9EE;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer';
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D4D59" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg><span data-ponto style="display:none;position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:#16A34A;border:2px solid #fff"></span>';
  var p = document.createElement('div');
  p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Ajuda e suporte');
  p.style.cssText = 'position:absolute;right:0;top:48px;width:min(380px,92vw);background:#fff;border:1px solid #E4E9EE;border-radius:14px;box-shadow:0 16px 40px rgba(11,34,57,.22);padding:12px;z-index:9500;display:none;flex-direction:column;gap:10px;font-family:Inter,system-ui,sans-serif;color:#14212B;box-sizing:border-box';
  w.appendChild(b); w.appendChild(p); sino.parentNode.insertBefore(w, sino);

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var data = function (t) { var d = new Date(t * 1000); return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR').slice(0, 5); };
  var linha = function (href, ic, t, d, extra) { return '<a href="' + href + '"' + (extra || '') + ' style="display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid #E4E9EE;border-radius:10px;text-decoration:none;color:#14212B"><span style="font-size:22px;width:30px;text-align:center" aria-hidden="true">' + ic + '</span><span style="flex:1"><b style="display:block;font-size:14px">' + t + '</b><span style="font-size:12px;color:#5A6B78">' + d + '</span></span><span aria-hidden="true" style="color:#5A6B78">›</span></a>'; };
  var btnP = 'display:inline-flex;align-items:center;gap:6px;background:#fff;color:#14212B;border:1px solid #BFE5DD;border-radius:8px;padding:8px 12px;font:inherit;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer;min-height:38px';

  function desenhar() {
    var S = window.VSUP || {}, A = S.acesso, C = S.canais || {};
    var h = linha('Suporte.html#ajuda', '❓', 'Central de ajuda', 'Artigos e passo a passo das rotinas');
    h += '<div style="background:#E6F4F1;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><div><b style="font-size:14px;color:#0A5F52">🛟 Centro de atendimento</b><div style="font-size:12px;color:#0A5F52">Fale com a equipe do Vincula' + (C.horario ? ' · ' + esc(C.horario) : '') + '</div></div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<a style="' + btnP + '" href="Suporte.html?novo=1&origem=' + encodeURIComponent(titulo) + '">📝 Abrir chamado</a><a style="' + btnP + '" href="Suporte.html">💬 Meus chamados' + (S.n ? ' <span style="background:#0E7C6B;color:#fff;border-radius:99px;padding:0 7px">' + S.n + '</span>' : '') + '</a>' +
      (C.whatsapp ? '<a style="' + btnP + '" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(C.whatsapp).replace(/\D/g, '')) + '">WhatsApp</a>' : '') + (C.telefone ? '<a style="' + btnP + '" href="tel:' + esc(String(C.telefone).replace(/[^\d+]/g, '')) + '">📞 ' + esc(C.telefone) + '</a>' : '') + '</div></div>';
    h += linha('#', '⌨️', 'Atalhos de teclado', 'Aperte ? em qualquer tela', ' data-atalhos');
    h += linha('#', '📘', 'Ajuda desta tela e primeiros passos', 'Passo a passo de ' + esc(titulo), ' data-ajudatela');
    if (S.equipe) h += linha('Suporte.html', '🧑‍💻', 'Painel do suporte', 'Fila de chamados de todos os clientes');
    else if (V.demo) h += '<p style="margin:0;font-size:12px;color:#5A6B78">Na demonstração não há chamados nem usuário de suporte.</p>';
    else if (V.suporte) h += '<p style="margin:0;font-size:13px;color:#7A3E06;background:#FFF3E0;border-radius:8px;padding:8px">Você está no modo suporte. Só o cliente muda esta permissão.</p>';
    else if (A) {
      var on = A.ativo;
      h += '<div style="border:1px solid ' + (on ? '#0E7C6B' : '#E4E9EE') + ';background:' + (on ? '#F0FAF8' : '#fff') + ';border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px">' +
        '<label style="display:flex;gap:12px;align-items:center;cursor:pointer"><span style="font-size:22px" aria-hidden="true">🛡️</span><span style="flex:1"><b style="display:block;font-size:14px">Ativar o usuário de suporte</b><span style="font-size:12px;color:#5A6B78">Libere o acesso para nossos especialistas resolverem o seu chamado</span></span>' +
        '<input type="checkbox" role="switch" data-acesso ' + (on ? 'checked' : '') + ' style="width:44px;height:24px;accent-color:#0E7C6B;cursor:pointer" aria-label="Ativar o usuário de suporte"></label>' +
        (on ? '<div style="font-size:12px;color:#0A5F52;font-weight:600">Ligado' + (A.ate && A.ate - Date.now() / 1000 < 300 * 86400 ? ' até ' + data(A.ate) : ' até você desligar') + (A.por ? ' · por ' + esc(A.por) : '') + '</div>'
          : '<label style="font-size:12px;color:#3D4D59;display:flex;gap:6px;align-items:center">Ao ligar, liberar por <select data-horas style="font:inherit;font-size:12px;padding:4px;border:1px solid #CBD4DB;border-radius:6px"><option value="24">24 horas</option><option value="72">3 dias</option><option value="168" selected>7 dias</option><option value="8760">até eu desligar</option></select></label>') +
        '<div style="font-size:11px;color:#5A6B78">O suporte entra vendo o mesmo que você. Tudo fica registrado em Suporte Vincula.</div></div>';
    }
    p.innerHTML = h;
    var ponto = b.querySelector('[data-ponto]');
    ponto.style.display = (A && A.ativo) || S.n ? 'block' : 'none';
    ponto.style.background = S.n ? '#0E7C6B' : '#16A34A';
  }
  function aberto() { return p.style.display !== 'none'; }
  function abrir(sim) { p.style.display = sim ? 'flex' : 'none'; b.setAttribute('aria-expanded', sim); if (sim) { desenhar(); var f = p.querySelector('a,input'); if (f) f.focus(); } }
  b.onclick = function (e) { e.stopPropagation(); abrir(!aberto()); };
  document.addEventListener('click', function (e) { if (aberto() && !w.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aberto()) { abrir(false); b.focus(); } });
  p.addEventListener('click', function (e) {
    if (e.target.closest('[data-atalhos]')) { e.preventDefault(); abrir(false); if (window.VinculaAtalhos) VinculaAtalhos(); }
    if (e.target.closest('[data-ajudatela]')) { e.preventDefault(); abrir(false); var bt = Array.prototype.find.call(document.querySelectorAll('button'), function (x) { return /Ajuda desta tela/.test(x.textContent); }); if (bt) bt.click(); }
  });
  p.addEventListener('change', function (e) {
    var t = e.target; if (!t.matches('[data-acesso]')) return;
    var horas = (p.querySelector('[data-horas]') || {}).value || 168;
    t.disabled = true;
    fetch(SERV + '/suporte/acesso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ativo: t.checked, horas: +horas }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) { alert(j.erro || 'Não foi possível.'); } else { window.VSUP = Object.assign({}, window.VSUP, { acesso: j }); } desenhar(); })
      .catch(function () { alert('Sem resposta do servidor.'); desenhar(); });
  });
  window.VinculaAjudaMenu = { atualizar: function () { desenhar(); }, abrir: function () { abrir(true); } };
  desenhar();
})();
