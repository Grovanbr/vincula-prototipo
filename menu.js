/* Vincula · menu: lateral (estilo Conta Azul) ou superior (estilo Bling), configurável */
(function () {
  var nav = document.querySelector('nav.vn-nav'); if (!nav) return;
  var arq = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var CLI = arq.indexOf('Cliente') === 0;
  function get(k, d) { try { var v = localStorage.getItem('vincula_' + k); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem('vincula_' + k, v); } catch (e) {} }
  var estilo = get('menu_estilo', 'lateral');

  // ---------- menu lateral ----------
  var aberto = null;
  function fechar() { if (!aberto) return; var s = nav.querySelector('[data-vn-sub="' + aberto + '"]'); var b = nav.querySelector('[data-vn-grupo="' + aberto + '"]'); if (s) s.classList.remove('vn-on'); if (b) { b.classList.remove('vn-aberto'); b.setAttribute('aria-expanded', 'false'); } aberto = null; }
  function abrir(g) { var mesmo = aberto === g; fechar(); if (mesmo) return; var s = nav.querySelector('[data-vn-sub="' + g + '"]'); var b = nav.querySelector('[data-vn-grupo="' + g + '"]'); if (!s) return; s.classList.add('vn-on'); b.classList.add('vn-aberto'); b.setAttribute('aria-expanded', 'true'); aberto = g; var l = s.querySelector('a'); if (l && document.activeElement === b) l.focus(); }
  nav.querySelectorAll('[data-vn-grupo]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); abrir(b.getAttribute('data-vn-grupo')); }); });
  nav.querySelectorAll('[data-vn-fechar]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var g = aberto; fechar(); var gb = nav.querySelector('[data-vn-grupo="' + g + '"]'); if (gb) gb.focus(); }); });
  document.addEventListener('click', function (e) { if (aberto && !nav.contains(e.target)) fechar(); });
  var rec = nav.querySelector('[data-vn-recolher]');
  function mini(on) { nav.classList.toggle('vn-mini', on); if (rec) { rec.setAttribute('aria-label', on ? 'Expandir menu' : 'Recolher menu'); var t = rec.querySelector('.vn-rt'); if (t) t.textContent = on ? 'Expandir menu' : 'Recolher menu'; } }
  mini(get('menu_mini', '0') === '1');
  if (rec) rec.addEventListener('click', function () { var on = !nav.classList.contains('vn-mini'); set('menu_mini', on ? '1' : '0'); fechar(); mini(on); });


  // ---------- favoritos ----------
  function favs() { try { return JSON.parse(localStorage.getItem('vincula_favoritos_' + (CLI ? 'cli' : 'cont')) || '[]'); } catch (e) { return []; } }
  function setFavs(l) { try { localStorage.setItem('vincula_favoritos_' + (CLI ? 'cli' : 'cont'), JSON.stringify(l)); } catch (e) {} }
  var STAR = '<svg width="15" height="15" viewBox="0 0 24 24" fill="FILL" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>';
  var stFav = document.createElement('style');
  stFav.textContent = '.vn-sub .vn-li{display:flex;align-items:center;gap:4px}.vn-sub .vn-li a{flex:1}.vn-star{flex:none;width:30px;height:30px;border:0;border-radius:7px;background:transparent;color:#7F97A6;cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:.55}.vn-li:hover .vn-star,.vn-star.vn-fav{opacity:1}.vn-star.vn-fav{color:#F5B941}.vn-star:hover{background:#163C61;color:#F5B941}';
  document.head.appendChild(stFav);
  nav.querySelectorAll('.vn-sub').forEach(function (s) {
    s.querySelectorAll(':scope > a').forEach(function (a) {
      var w = document.createElement('div'); w.className = 'vn-li'; a.parentNode.insertBefore(w, a); w.appendChild(a);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'vn-star';
      var href = a.getAttribute('href'); var nome = a.childNodes[0].textContent.trim();
      function pinta() { var on = favs().some(function (f) { return f.href === href; }); b.classList.toggle('vn-fav', on); b.innerHTML = STAR.replace('FILL', on ? 'currentColor' : 'none'); b.setAttribute('aria-label', (on ? 'Remover dos favoritos: ' : 'Adicionar aos favoritos: ') + nome); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      b.addEventListener('click', function (e) { e.stopPropagation(); var l = favs(); var i = l.findIndex(function (f) { return f.href === href; }); if (i >= 0) l.splice(i, 1); else l.push({ href: href, nome: nome }); setFavs(l); pinta(); montarFavs(); });
      pinta(); w.appendChild(b);
    });
  });
  var favBtn = document.createElement('button'); favBtn.type = 'button'; favBtn.className = 'vn-g'; favBtn.setAttribute('data-vn-grupo', 'favoritos'); favBtn.setAttribute('aria-expanded', 'false'); favBtn.title = 'Favoritos';
  favBtn.innerHTML = '<span class="vn-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg></span><span class="vn-l">Favoritos</span><svg class="vn-ch" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var favSub = document.createElement('div'); favSub.className = 'vn-sub'; favSub.setAttribute('data-vn-sub', 'favoritos');
  function montarFavs() {
    var l = favs(); favSub.innerHTML = '<button type="button" class="vn-volta" data-vn-fechar><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>Favoritos</span></button>' + (l.length ? l.map(function (f) { return '<a href="' + f.href + '"' + (f.href === arq + '.html' ? ' class="on"' : '') + '>' + f.nome + '</a>'; }).join('') : '<p style="color:#9FB6C6;font-size:13px;margin:4px 12px;line-height:1.5">Clique na estrela ☆ ao lado de qualquer tela dentro dos grupos para fixá-la aqui.</p>');
    favSub.querySelector('[data-vn-fechar]').addEventListener('click', function (e) { e.stopPropagation(); fechar(); });
  }
  montarFavs();
  var primeiro = nav.querySelector('a.vn-g, button.vn-g');
  if (primeiro && primeiro.nextSibling) nav.insertBefore(favBtn, primeiro.nextSibling); nav.appendChild(favSub);
  favBtn.addEventListener('click', function (e) { e.stopPropagation(); abrir('favoritos'); });

  // ---------- botão + Novo registro ----------
  (function () {
    var sino = document.getElementById('vn-sino'); if (!sino) return;
    var P = CLI ? 'Cliente' : '';
    var itens = [['Venda ou orçamento', P + 'NovaVenda.html'], ['Venda no caixa (PDV)', P + 'PDV.html'], ['Conta a pagar ou receber', P + 'Financeiro.html'], ['Produto, cliente ou fornecedor', P + 'Cadastros.html'], ['Nota fiscal', P + 'Notas.html'], ['Ordem de compra', P + 'Compras.html#ordens'], ['Ordem de serviço', P + 'Servicos.html#os'], ['Documento para a IA ler', P + 'Importacoes.html#fila']];
    if (!CLI) itens = [['Tarefa do escritório', 'Rotina.html#tarefas'], ['Pedido de documento ao cliente', 'Rotina.html#solicitacoes'], ['Lançamento contábil', 'Contabil.html#lancamentos'], ['Nota fiscal', 'Notas.html'], ['Produto (cadastro fiscal)', 'Cadastros.html'], ['Documento para a IA ler', 'Importacoes.html#fila'], ['Chamado no suporte Vincula', 'Suporte.html']];
    var w = document.createElement('div'); w.style.position = 'relative';
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-vn-novo', ''); b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.style.cssText = 'display:flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:9px;border:0;background:#0E7C6B;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer';
    b.innerHTML = '<span aria-hidden="true" style="font-size:18px;line-height:1">+</span><span class="vn-novo-t">Novo registro</span>';
    var d = document.createElement('div'); d.setAttribute('role', 'menu'); d.style.cssText = 'display:none;position:absolute;right:0;top:48px;min-width:260px;background:#fff;border:1px solid #E4E9EE;border-radius:12px;box-shadow:0 12px 32px rgba(11,34,57,.18);padding:6px;z-index:60';
    d.innerHTML = itens.map(function (i) { return '<a role="menuitem" href="' + i[1] + '" style="display:block;padding:10px 12px;border-radius:8px;color:#14212B;text-decoration:none;font-size:14px;font-weight:600" onmouseover="this.style.background=\'#F3F6F9\'" onmouseout="this.style.background=\'\'">' + i[0] + '</a>'; }).join('');
    b.addEventListener('click', function (e) { e.stopPropagation(); var on = d.style.display !== 'block'; d.style.display = on ? 'block' : 'none'; b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) { d.style.display = 'none'; b.setAttribute('aria-expanded', 'false'); } });
    w.appendChild(b); w.appendChild(d); sino.parentNode.insertBefore(w, sino);
    var mq = document.createElement('style'); mq.textContent = '@media (max-width:760px){.vn-novo-t{display:none}}'; document.head.appendChild(mq);
  })();

  // ---------- menu superior ----------
  var barra = null; var aberta = null;
  function montarBarra() {
    var header = document.querySelector('header'); if (!header) return null;
    var st = document.createElement('style');
    st.textContent = '.vn-top{position:relative;z-index:35;background:#0B2239;display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:5px 12px;box-sizing:border-box}' +
      '.vn-top .vn-tb{display:flex;align-items:center;gap:4px;padding:8px 9px;white-space:nowrap;border:0;border-radius:8px;background:transparent;color:#E3ECF2;font:inherit;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;min-height:38px}' +
      '.vn-top .vn-tb:hover{background:#13304B;color:#fff}.vn-top .vn-tb.vn-atual{background:#13304B;color:#fff;box-shadow:inset 0 -3px 0 #2BB89A}.vn-top .vn-tb.vn-aberto{background:#0E7C6B;color:#fff;box-shadow:none}' +
      '.vn-drop{display:none;position:absolute;top:100%;min-width:300px;max-width:calc(100vw - 24px);background:#1B2733;border-radius:0 0 12px 12px;box-shadow:0 18px 40px rgba(0,0,0,.35);padding:18px 22px;box-sizing:border-box;z-index:45}' +
      '.vn-drop.vn-on{display:block}.vn-drop h3{margin:0 0 10px;color:#fff;font-size:15px}.vn-drop a{display:block;padding:9px 0;color:#E3ECF2;text-decoration:none;font-size:14px;font-weight:600}.vn-drop a:hover{color:#2BB89A}.vn-drop a.on{color:#2BB89A}' +
      '.vn-top .vn-troca{margin-left:auto;font-size:12px;color:#9FB6C6;font-weight:600;background:transparent;border:1px solid #2A4A66;border-radius:8px;padding:7px 10px;cursor:pointer;min-height:34px}.vn-top .vn-troca:hover{color:#fff}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.className = 'vn-top'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Menu principal');
    var filhos = nav.children;
    for (var i = 0; i < filhos.length; i++) {
      var el = filhos[i];
      if (el.matches('a.vn-g')) { var a = document.createElement('a'); a.className = 'vn-tb' + (el.classList.contains('vn-atual') ? ' vn-atual' : ''); a.href = el.getAttribute('href'); a.textContent = el.querySelector('.vn-l').textContent; if (a.textContent === 'Sair') continue; bar.appendChild(a); }
      if (el.matches('button[data-vn-grupo]')) {
        (function (b) {
          var g = b.getAttribute('data-vn-grupo'); var sub = nav.querySelector('[data-vn-sub="' + g + '"]');
          var t = document.createElement('button'); t.type = 'button'; t.className = 'vn-tb' + (b.classList.contains('vn-atual') ? ' vn-atual' : ''); t.setAttribute('aria-expanded', 'false');
          t.innerHTML = b.querySelector('.vn-l').textContent + ' <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
          var d = document.createElement('div'); d.className = 'vn-drop'; d.innerHTML = '<h3>' + b.querySelector('.vn-l').textContent + '</h3>';
          var links = sub.querySelectorAll('a'); var col = document.createElement('div'); col.style.cssText = 'display:grid;grid-template-columns:repeat(' + (links.length > 5 ? 2 : 1) + ',minmax(220px,1fr));column-gap:28px';
          links.forEach(function (l) { var x = document.createElement('a'); x.href = l.getAttribute('href'); x.textContent = l.childNodes[0].textContent.trim(); if (l.classList.contains('on')) x.className = 'on'; col.appendChild(x); });
          d.appendChild(col);
          function abreT() { if (aberta && aberta !== d) { aberta.classList.remove('vn-on'); aberta._b.classList.remove('vn-aberto'); aberta._b.setAttribute('aria-expanded', 'false'); } d.style.left = Math.max(8, Math.min(t.offsetLeft, bar.clientWidth - d.offsetWidth - 8)) + 'px'; d.classList.add('vn-on'); d.style.left = Math.max(8, Math.min(t.offsetLeft, bar.clientWidth - d.offsetWidth - 8)) + 'px'; t.classList.add('vn-aberto'); t.setAttribute('aria-expanded', 'true'); aberta = d; }
          function fechaT() { d.classList.remove('vn-on'); t.classList.remove('vn-aberto'); t.setAttribute('aria-expanded', 'false'); if (aberta === d) aberta = null; }
          d._b = t;
          t.addEventListener('click', function (e) { e.stopPropagation(); if (aberta === d) fechaT(); else abreT(); });
          t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) abreT(); });
          bar.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches && aberta === d) fechaT(); });
          bar.appendChild(t); bar.appendChild(d);
        })(el);
      }
    }
    var tr = document.createElement('button'); tr.type = 'button'; tr.className = 'vn-troca'; tr.textContent = 'Menu lateral'; tr.title = 'Trocar para o menu lateral'; tr.addEventListener('click', function () { aplicar('lateral'); }); bar.appendChild(tr);
    header.parentNode.insertBefore(bar, header.nextSibling);
    document.addEventListener('click', function (e) { if (aberta && !bar.contains(e.target)) { aberta.classList.remove('vn-on'); aberta._b.classList.remove('vn-aberto'); aberta = null; } });
    return bar;
  }
  function aplicar(e) {
    estilo = e; set('menu_estilo', e);
    if (e === 'superior') { if (!barra) barra = montarBarra(); if (barra) barra.style.display = ''; nav.style.display = 'none'; }
    else { if (barra) barra.style.display = 'none'; nav.style.display = ''; }
    desenharOpcao();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fechar(); if (aberta) { aberta.classList.remove('vn-on'); aberta._b.classList.remove('vn-aberto'); aberta._b.focus(); aberta = null; } } });

  // ---------- opção em Configurações ----------
  var ehConfig = arq === 'Config' || arq === 'ClienteConfiguracoes';
  var root = document.getElementById('dc-root');
  function desenharOpcao() {
    if (!ehConfig || !root) return;
    var c = document.getElementById('vn-op-menu');
    if (!c) { c = document.createElement('section'); c.id = 'vn-op-menu'; c.setAttribute('data-externo', ''); c.style.cssText = 'background:#fff;border:1px solid #E4E9EE;border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:12px'; }
    var card = function (val, tit, desc, img) { var on = estilo === val; return '<label style="flex:1 1 240px;display:flex;gap:12px;align-items:flex-start;border:2px solid ' + (on ? '#0E7C6B' : '#E4E9EE') + ';border-radius:10px;padding:12px;cursor:pointer;background:' + (on ? '#F2FAF8' : '#fff') + '"><input type="radio" name="vn-estilo" value="' + val + '"' + (on ? ' checked' : '') + ' style="margin-top:3px;width:18px;height:18px;min-height:0;accent-color:#0E7C6B">' + img + '<span><strong style="display:block;font-size:14px">' + tit + '</strong><span style="font-size:13px;color:#5A6B78">' + desc + '</span></span></label>'; };
    var mLat = '<svg width="64" height="44" viewBox="0 0 64 44" aria-hidden="true" style="flex:none"><rect width="64" height="44" rx="6" fill="#EEF2F5"/><rect width="18" height="44" rx="6" fill="#0B2239"/><rect x="4" y="8" width="10" height="3" rx="1.5" fill="#2BB89A"/><rect x="4" y="15" width="10" height="3" rx="1.5" fill="#7F97A6"/><rect x="4" y="22" width="10" height="3" rx="1.5" fill="#7F97A6"/><rect x="18" y="0" width="16" height="44" fill="#0F2E4D"/><rect x="21" y="8" width="10" height="3" rx="1.5" fill="#E3ECF2"/><rect x="21" y="15" width="10" height="3" rx="1.5" fill="#E3ECF2"/></svg>';
    var mSup = '<svg width="64" height="44" viewBox="0 0 64 44" aria-hidden="true" style="flex:none"><rect width="64" height="44" rx="6" fill="#EEF2F5"/><rect width="64" height="10" rx="6" fill="#0B2239"/><rect x="6" y="4" width="9" height="3" rx="1.5" fill="#2BB89A"/><rect x="18" y="4" width="9" height="3" rx="1.5" fill="#7F97A6"/><rect x="30" y="4" width="9" height="3" rx="1.5" fill="#7F97A6"/><rect x="16" y="10" width="30" height="20" rx="3" fill="#1B2733"/><rect x="20" y="15" width="10" height="2.5" rx="1.2" fill="#E3ECF2"/><rect x="20" y="21" width="10" height="2.5" rx="1.2" fill="#E3ECF2"/><rect x="33" y="15" width="10" height="2.5" rx="1.2" fill="#E3ECF2"/></svg>';
    c.innerHTML = '<div><h2 style="margin:0;font-size:17px">Estilo do menu</h2><p style="margin:4px 0 0;color:#5A6B78;font-size:13px">Escolha como o menu aparece em todas as telas' + (CLI ? '' : ' do escritório') + '. Fica salvo neste navegador.</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px">' + card('lateral', 'Menu lateral', 'Grupos na lateral com ícones; ao clicar abre um painel ao lado. Pode recolher para só ícones (estilo Conta Azul).', mLat) + card('superior', 'Menu superior', 'Barra no topo com menus suspensos em colunas (estilo Bling). Mais espaço para as telas.', mSup) + '</div>';
    c.querySelectorAll('input[name=vn-estilo]').forEach(function (r) { r.addEventListener('change', function () { aplicar(r.value); }); });
    if (root.firstChild !== c) root.insertBefore(c, root.firstChild);
  }
  if (ehConfig && root && window.MutationObserver) new MutationObserver(function () { if (!document.getElementById('vn-op-menu') || root.firstChild.id !== 'vn-op-menu') desenharOpcao(); }).observe(root, { childList: true });
  aplicar(estilo);
})();
