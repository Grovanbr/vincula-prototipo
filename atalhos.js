/* Vincula · atalhos de teclado (nos dois sistemas)
   Alt+1…9 abre os grupos do menu, Alt+letra vai direto para a rotina, "?" mostra a lista, "/" busca, Esc fecha. */
(function () {
  var cli = (location.pathname.split('/').pop() || '').indexOf('Cliente') === 0;
  var LETRAS = cli ? [
    ['I', 'ClienteInicio', 'Início'], ['V', 'ClientePDV', 'Vender no caixa (PDV)'], ['O', 'ClienteNovaVenda', 'Orçamento / pedido de venda'],
    ['N', 'ClienteNotas', 'Notas fiscais'], ['P', 'ClienteCadastros', 'Produtos e cadastros'], ['K', 'ClienteEstoque', 'Estoque'],
    ['G', 'ClienteFinanceiro', 'Financeiro (contas a pagar e receber)'], ['C', 'ClienteCompras', 'Compras'], ['R', 'ClienteRelatorios', 'Relatórios'],
    ['M', 'ClienteFiscal', 'Impostos e envio à contabilidade'], ['U', 'Acessos', 'Logins de acesso'], ['S', 'Suporte', 'Suporte Vincula']
  ] : [
    ['I', 'Main', 'Início'], ['P', 'Pendencias', 'Pendências de todas'], ['T', 'Rotina', 'Tarefas e prazos'], ['R', 'Recebidos', 'Arquivos recebidos dos clientes'],
    ['A', 'Atendimento', 'Atendimento aos clientes'], ['M', 'Fiscal', 'Apuração, guias e obrigações'], ['N', 'Notas', 'Notas fiscais'],
    ['C', 'Contabil', 'Lançamentos e balanços'], ['H', 'EmpresaHome', 'Visão da empresa'], ['G', 'FinEscritorio', 'Financeiro do escritório'],
    ['U', 'Acessos', 'Logins de clientes e equipe'], ['S', 'Suporte', 'Suporte Vincula']
  ];
  function digitando(e) { var t = e.target; return t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable); }
  function grupos() { return Array.prototype.slice.call(document.querySelectorAll('.vn-nav > .vn-g')).filter(function (b) { return b.title !== 'Sair'; }); }
  function marcar() { grupos().forEach(function (b, i) { if (i < 9) b.title = (b.title || '').replace(/ \(Alt\+\d\)$/, '') + ' (Alt+' + (i + 1) + ')'; }); }
  var painel = null;
  function fechar() { if (painel) { painel.remove(); painel = null; } }
  function abrirPainel() {
    if (painel) return fechar();
    var lin = function (k, t) { return '<tr><td style="padding:6px 12px 6px 0;white-space:nowrap"><kbd style="display:inline-block;min-width:22px;text-align:center;background:#F3F6F9;border:1px solid #CBD4DB;border-bottom-width:2px;border-radius:6px;padding:2px 7px;font:700 12px Inter,system-ui">' + k + '</kbd></td><td style="padding:6px 0">' + t + '</td></tr>'; };
    var g = grupos().slice(0, 9).map(function (b, i) { return lin('Alt+' + (i + 1), (b.querySelector('.vn-l') || b).textContent.replace(/ \(Alt\+\d\)$/, '')); }).join('');
    var l = LETRAS.map(function (x) { return lin('Alt+' + x[0], x[2]); }).join('');
    painel = document.createElement('div');
    painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Atalhos de teclado');
    painel.style.cssText = 'position:fixed;inset:0;background:rgba(11,34,57,.45);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px';
    painel.innerHTML = '<div style="background:#fff;border-radius:14px;max-width:720px;width:100%;max-height:86vh;overflow:auto;padding:22px;box-sizing:border-box;font-family:Inter,system-ui;color:#14212B">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><b style="font-size:18px">Atalhos de teclado</b><button data-x style="margin-left:auto;border:1px solid #CBD4DB;background:#fff;border-radius:8px;padding:8px 12px;font:600 14px Inter,system-ui;cursor:pointer">Fechar (Esc)</button></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;font-size:14px">' +
      '<div><div style="font-weight:700;color:#5A6B78;font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">Ir direto para</div><table>' + l + '</table></div>' +
      '<div><div style="font-weight:700;color:#5A6B78;font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">Abrir grupo do menu</div><table>' + g + '</table>' +
      '<div style="font-weight:700;color:#5A6B78;font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin:12px 0 4px">Na tela</div><table>' + lin('/', 'Buscar telas e funções') + lin('F2', 'Novo registro') + lin('?', 'Mostrar esta lista') + lin('Esc', 'Fechar janelas e menus') + '</table></div></div></div>';
    painel.addEventListener('click', function (e) { if (e.target === painel || e.target.closest('[data-x]')) fechar(); });
    document.body.appendChild(painel);
    painel.querySelector('[data-x]').focus();
  }
  window.VinculaAtalhos = abrirPainel;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (painel) { fechar(); e.preventDefault(); } return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      var k = (e.code || '').replace(/^(Key|Digit|Numpad)/, '').toUpperCase();
      if (/^[1-9]$/.test(k)) { var b = grupos()[+k - 1]; if (b) { e.preventDefault(); b.click(); var sub = document.querySelector('.vn-sub.vn-on a'); if (sub) sub.focus(); } return; }
      var m = LETRAS.find(function (x) { return x[0] === k; });
      if (m) { e.preventDefault(); location.href = m[1] + '.html'; }
      return;
    }
    if (digitando(e) || e.ctrlKey || e.metaKey) return;
    if (e.key === '?') { e.preventDefault(); abrirPainel(); }
    if (e.key === 'F2') { var n = document.querySelector('[data-vn-novo], .vn-novo, button[aria-label*="Novo registro"]'); if (n) { e.preventDefault(); n.click(); } }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', marcar); else marcar();
})();
