/* Vincula · central de notificações do sininho (contador e cliente) */
(function () {
  var btn = document.getElementById('vn-btn'); var box = document.getElementById('vn-sino'); var cont = document.getElementById('vn-cont');
  if (!btn || !box) return;
  var arq = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var CLI = arq.indexOf('Cliente') === 0;
  var P = CLI ? 'Cliente' : '';
  function lsr(k, seed) { if (window.VSESSAO && VSESSAO.avulsa) return []; var v = ls(k, null); if (v) return v; return (window.VSESSAO && VSESSAO.conta && !VSESSAO.exemplos) ? [] : seed; }
  function ls(k, d) { try { var v = localStorage.getItem('vincula_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem('vincula_' + k, JSON.stringify(v)); } catch (e) {} }
  function fmt(n) { return 'R$ ' + (Number(n) || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function dias(s) { var m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); if (!m) return null; var d = new Date(+m[3], +m[2] - 1, +m[1]); var h = new Date(); h.setHours(0, 0, 0, 0); return Math.round((d - h) / 86400000); }
  var comp = (typeof DC !== 'undefined' && DC.comp) ? DC.comp : null;
  function seguro(f, d) { try { return f(); } catch (e) { return d; } }

  function avisos() {
    var L = [];
    var emps = comp && comp.lista ? seguro(function () { return comp.lista(); }, []) : ls('empresas', []);
    var atual = comp && comp.empresaId ? seguro(function () { return comp.empresaId(); }, 'ipe') : (ls('empresa', null) || 'ipe');
    if (CLI) atual = 'ipe';
    // 1) por empresa (painel do contador)
    if (!CLI) emps.forEach(function (e) {
      var t = String(e.pendTxt || '');
      if (/rejeitad/i.test(t)) L.push({ id: e.id + ':rej', tipo: 'erro', titulo: 'NF-e rejeitada', txt: 'A SEFAZ recusou uma nota. Veja o motivo e corrija.', emp: e, url: 'Notas.html' });
      if (/extrato/i.test(t)) L.push({ id: e.id + ':ext', tipo: 'aviso', titulo: 'Extrato bancário não enviado', txt: 'Sem o extrato não dá para conciliar o mês.', emp: e, url: 'Pendencias.html' });
      if (/lançamento/i.test(t)) L.push({ id: e.id + ':lan', tipo: 'aviso', titulo: t + ' sem classificação', txt: 'Lançamentos do cliente aguardando conferência.', emp: e, url: 'Contabil.html#lancamentos' });
      if (/vence em/i.test(String(e.cert || ''))) L.push({ id: e.id + ':cert', tipo: 'erro', titulo: 'Certificado digital ' + String(e.cert).toLowerCase(), txt: 'Sem certificado válido a empresa não emite notas.', emp: e, url: 'Configuracoes.html' });
    });
    var E = emps.filter(function (x) { return x.id === atual; })[0] || { id: atual, nome: '' };
    // 2) empresa atual: financeiro
    if (comp && comp.contasTodas && comp.baixasTodas && comp.contaRest) {
      var bx = seguro(function () { return comp.baixasTodas(); }, {});
      var ab = seguro(function () { return comp.contasTodas(); }, []).filter(function (c) { return comp.contaRest(c, bx) > 0; });
      var venc = ab.filter(function (c) { var d = dias(c.venc); return d != null && d < 0; });
      var prox = ab.filter(function (c) { var d = dias(c.venc); return c.tipo === 'Despesa' && d != null && d >= 0 && d <= 5; });
      if (CLI && venc.length) L.push({ id: E.id + ':venc:' + venc.length, tipo: 'erro', titulo: venc.length + ' conta(s) vencida(s)', txt: venc.slice(0, 3).map(function (c) { return c.desc + ' ' + fmt(comp.contaRest(c, bx)); }).join(' · '), emp: E, url: P + 'Financeiro.html' });
      if (CLI && prox.length) L.push({ id: E.id + ':prox:' + prox.length, tipo: 'aviso', titulo: prox.length + ' conta(s) a pagar nos próximos 5 dias', txt: prox.slice(0, 3).map(function (c) { return c.desc + ' · ' + c.venc; }).join(' · '), emp: E, url: P + 'Financeiro.html' });
    }
    // 3) estoque abaixo do mínimo
    if (comp && comp.produtos && comp.saldo) {
      var rep = seguro(function () { return comp.produtos().filter(function (p) { return p.ctrl && comp.saldo(p) < (p.min || 0); }); }, []);
      if (CLI && rep.length) L.push({ id: E.id + ':rep:' + rep.length, tipo: 'aviso', titulo: rep.length + ' produto(s) abaixo do estoque mínimo', txt: rep.map(function (p) { return p.nome; }).join(', '), emp: E, url: P + 'Compras.html#sugestao' });
    }
    // 4) módulos novos
    var g = ls('m_guias_' + E.id, null);
    var guias = (g || [{ guia: 'DAS', comp: '11/2026', valor: 598.2, venc: '20/12/2026', status: 'A pagar' }]).filter(function (x) { return x.status === 'A pagar'; });
    if (guias.length) L.push({ id: E.id + ':guia:' + guias.length, tipo: 'info', titulo: guias.length + ' guia(s) de imposto para pagar', txt: guias.map(function (x) { return x.guia + ' ' + fmt(x.valor) + ' · vence ' + x.venc; }).join(' · '), emp: E, url: P + 'Fiscal.html#guias' });
    var oc = ls('m_ordens_' + E.id, null); var apr = (oc || [{ status: 'Aguardando aprovação' }]).filter(function (o) { return o.status === 'Aguardando aprovação'; });
    if (CLI && apr.length) L.push({ id: E.id + ':oc:' + apr.length, tipo: 'info', titulo: apr.length + ' ordem(ns) de compra aguardando aprovação', txt: 'Acima do limite do comprador.', emp: E, url: P + 'Compras.html#ordens' });
    var mf = ls('m_manifesto_' + E.id, null); var pm = (mf || [{ status: 'Pendente' }, { status: 'Pendente' }]).filter(function (m) { return m.status === 'Pendente'; });
    if (pm.length) L.push({ id: E.id + ':mf:' + pm.length, tipo: 'info', titulo: pm.length + ' nota(s) emitida(s) contra o CNPJ para manifestar', txt: 'Confirme ou desconheça na SEFAZ.', emp: E, url: P + 'Fiscal.html#manifesto' });
    var cb = ls('m_cobranca_' + E.id, null); var qb = (cb || []).filter(function (c) { return c.etapa === 'Promessa quebrada' || (c.etapa === 'Promessa de pagamento' && dias(c.promessa) < 0); });
    if (!cb) qb = [1];
    if (CLI && qb.length) L.push({ id: E.id + ':cb:' + qb.length, tipo: 'erro', titulo: 'Promessa de pagamento quebrada', txt: 'Cliente não pagou na data combinada.', emp: E, url: P + 'CRM.html#cobranca' });
    var pq = (ls('m_perguntas_' + E.id, null) || [1, 1]).filter(function (q) { return q === 1 || q.status === 'Pendente'; });
    if (CLI && pq.length) L.push({ id: E.id + ':pq:' + pq.length, tipo: 'info', titulo: pq.length + ' pergunta(s) de compradores sem resposta', txt: 'Mercado Livre e outros canais.', emp: E, url: P + 'Integracoes.html#perguntas' });
    // suporte Vincula
    var sn = +(localStorage.getItem('vincula_suporte_novos') || 0);
    if (sn) L.push({ id: 'sup:' + sn + ':' + (localStorage.getItem('vincula_suporte_ult') || ''), tipo: 'info', titulo: 'O suporte Vincula respondeu ' + (sn > 1 ? sn + ' chamados' : 'seu chamado'), txt: 'Veja a resposta em Suporte Vincula.', emp: null, url: 'Suporte.html' });
    // 5) comunicação contador <-> cliente
    var sol = lsr('m_solicitacoes_escritorio', [{ id: 'sp1', empresaId: 'ipe', empresa: 'Marcenaria Ipê Ltda', pedido: 'Extrato bancário (OFX) do mês', prazo: '05/12/2026', status: 'Pendente' }, { id: 'sp2', empresaId: 'trigo', empresa: 'Padaria Trigo Bom', pedido: 'Extrato bancário (OFX) do mês', prazo: '28/11/2026', status: 'Pendente' }]);
    if (CLI) sol.filter(function (s) { return s.empresaId === E.id && s.status === 'Pendente'; }).forEach(function (s) { L.push({ id: 'sol:' + s.id, tipo: 'aviso', titulo: 'Sua contabilidade pediu: ' + s.pedido, txt: 'Prazo ' + s.prazo + '. ' + (/SPED|Gerar|Corrigir/i.test(s.pedido) ? 'Gere em Impostos e guias › Obrigações do regime.' : 'Envie em Minha contabilidade.'), emp: E, url: /SPED|Gerar|Corrigir/i.test(s.pedido) ? 'ClienteFiscal.html#obrigacoes' : 'ClienteIntegracao.html' }); });
    var chs = lsr('m_chamados_escritorio', [{ id: 'ch1', num: '#501', empresaId: 'ipe', assunto: 'Dúvida sobre imposto', status: 'Respondido' }, { id: 'ch2', num: '#502', empresaId: 'trigo', empresa: 'Padaria Trigo Bom', assunto: 'Folha / funcionários', status: 'Aberto' }]);
    if (CLI) chs.filter(function (c) { return c.empresaId === E.id && c.status === 'Respondido'; }).forEach(function (c) { L.push({ id: 'chr:' + c.id, tipo: 'info', titulo: 'Contabilidade respondeu o chamado ' + c.num, txt: c.assunto, emp: E, url: 'ClienteAtendimento.html#chamados' }); });
    else { var ab2 = chs.filter(function (c) { return c.status === 'Aberto'; }); if (ab2.length) L.push({ id: 'cha:' + ab2.length + ':' + ab2[0].id, tipo: 'aviso', titulo: ab2.length + ' chamado(s) de clientes para responder', txt: ab2.slice(0, 3).map(function (c) { return (c.empresa || '') + ' · ' + c.assunto; }).join(' · '), emp: null, url: 'Atendimento.html#chamados' }); }
    var cms = lsr('m_comunicados_escritorio', [{ id: 'cm1', titulo: 'Documentos de dezembro até o dia 5' }]);
    if (CLI && cms.length) L.push({ id: 'cm:' + cms[0].id, tipo: 'info', titulo: 'Comunicado da contabilidade', txt: cms[0].titulo, emp: E, url: 'ClienteAtendimento.html#comunicados' });
    if (!CLI) {
      var rc = lsr('m_recebidos_escritorio', [{ status: 'Recebido', obrig: 'EFD ICMS/IPI', empresa: 'Comercial Boa Vista Ltda' }, { status: 'Recebido', obrig: 'DeSTDA', empresa: 'Padaria Trigo Bom' }]).filter(function (x) { return x.status === 'Recebido'; });
      if (rc.length) L.unshift({ id: 'rc:' + rc.length + ':' + (rc[0].id || ''), tipo: 'info', titulo: rc.length + ' arquivo(s) novo(s) enviados pelos clientes', txt: rc.slice(0, 3).map(function (x) { return (x.obrig || 'SPED') + (x.empresa ? ' · ' + x.empresa : ''); }).join(' · ') || 'SPEDs e declarações para conferir.', emp: null, url: 'Recebidos.html' });
      var tf = lsr('m_tarefas_escritorio', [{ etapa: 'Aguardando cliente', prazo: '28/11/2026' }]).filter(function (t) { return t.etapa !== 'Concluída' && dias(t.prazo) < 0; });
      if (tf.length) L.push({ id: 'tf:' + tf.length, tipo: 'erro', titulo: tf.length + ' tarefa(s) do escritório atrasada(s)', txt: tf.slice(0, 2).map(function (t) { return (t.tarefa || 'Tarefa') + (t.empresa ? ' · ' + t.empresa : ''); }).join(' · '), emp: null, url: 'Rotina.html' });
      var hv = lsr('m_titulos_escritorio', [{ tipo: 'Receber', status: 'Em aberto', venc: '10/11/2026' }]).filter(function (t) { return t.tipo === 'Receber' && t.status !== 'Pago' && dias(t.venc) < 0; });
      if (hv.length) L.push({ id: 'hv:' + hv.length, tipo: 'aviso', titulo: hv.length + ' honorário(s) em atraso', txt: 'Veja a cobrança no Financeiro do escritório.', emp: null, url: 'FinEscritorio.html#cobranca' });
    }
    else L.push({ id: 'ipe:msg', tipo: 'info', titulo: 'Nova mensagem de Marcenaria Ipê', txt: '"Enviei as notas de compra de novembro."', emp: emps.filter(function (x) { return x.id === 'ipe'; })[0] || E, url: 'Integracao.html' });
    return L;
  }

  var lidas = ls('notif_lidas', []);
  var aberto = false;
  var painel = document.createElement('div');
  painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Notificações');
  painel.style.cssText = 'display:none;position:absolute;right:0;top:48px;width:380px;max-width:calc(100vw - 24px);max-height:70vh;overflow:auto;background:#fff;border:1px solid #E4E9EE;border-radius:12px;box-shadow:0 12px 32px rgba(11,34,57,.18);z-index:50;text-align:left';
  box.appendChild(painel);
  var COR = { erro: ['#FBE9E5', '#A33A1F', '!'], aviso: ['#FFF4DE', '#8A5300', '•'], info: ['#E6F4F1', '#0A5F52', 'i'] };

  function contar() { var n = avisos().filter(function (a) { return lidas.indexOf(a.id) < 0; }).length; cont.textContent = n > 9 ? '9+' : String(n); cont.style.display = n ? 'block' : 'none'; btn.setAttribute('aria-label', 'Notificações' + (n ? ' (' + n + ' não lidas)' : '')); }
  function ir(a) {
    if (lidas.indexOf(a.id) < 0) { lidas.push(a.id); lsSet('notif_lidas', lidas); }
    if (!CLI && a.emp && a.emp.id) { try { localStorage.setItem('vincula_empresa', a.emp.id); } catch (e) {} }
    var alvo = a.url.split('#')[0];
    if (alvo === arq + '.html') { location.hash = a.url.split('#')[1] || ''; location.reload(); }
    else location.href = a.url;
  }
  function desenhar() {
    var L = avisos(); painel.innerHTML = '';
    var topo = document.createElement('div'); topo.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #EEF1F4;position:sticky;top:0;background:#fff';
    topo.innerHTML = '<strong style="font-size:15px;color:#14212B">Notificações</strong>';
    var tudo = document.createElement('button'); tudo.textContent = 'Marcar todas como lidas'; tudo.style.cssText = 'background:transparent;border:0;color:#0E7C6B;font-weight:600;font-size:12px;cursor:pointer;min-height:32px';
    tudo.onclick = function (ev) { ev.stopPropagation(); L.forEach(function (a) { if (lidas.indexOf(a.id) < 0) lidas.push(a.id); }); lsSet('notif_lidas', lidas); contar(); desenhar(); };
    topo.appendChild(tudo); painel.appendChild(topo);
    if (!L.length) { var v = document.createElement('p'); v.textContent = 'Nenhuma notificação. Tudo em ordem ✔'; v.style.cssText = 'padding:16px;margin:0;color:#5A6B78;font-size:14px'; painel.appendChild(v); }
    L.forEach(function (a) {
      var lida = lidas.indexOf(a.id) >= 0; var c = COR[a.tipo] || COR.info;
      var it = document.createElement('button'); it.type = 'button';
      it.style.cssText = 'display:flex;gap:10px;width:100%;text-align:left;padding:12px 14px;border:0;border-bottom:1px solid #F1F4F6;background:' + (lida ? '#fff' : '#F7FBFA') + ';cursor:pointer;font-family:inherit';
      it.innerHTML = '<span style="flex:none;width:26px;height:26px;border-radius:50%;background:' + c[0] + ';color:' + c[1] + ';font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center">' + c[2] + '</span>' +
        '<span style="flex:1;min-width:0"><span style="display:block;font-size:13px;font-weight:' + (lida ? '600' : '800') + ';color:#14212B">' + a.titulo + '</span>' +
        '<span style="display:block;font-size:12px;color:#5A6B78;margin-top:2px">' + a.txt + '</span>' +
        (!CLI && a.emp && a.emp.nome ? '<span style="display:inline-block;margin-top:6px;font-size:11px;font-weight:700;color:#0B2239;background:#EEF2F5;border-radius:6px;padding:2px 6px">' + a.emp.nome + '</span>' : '') +
        '</span><span style="flex:none;color:#0E7C6B;font-size:12px;font-weight:700;align-self:center">Abrir →</span>';
      it.onclick = function (ev) { ev.stopPropagation(); ir(a); };
      painel.appendChild(it);
    });
    if (!CLI) { var pe = document.createElement('a'); pe.href = 'Pendencias.html'; pe.textContent = 'Ver pendências de todas as empresas'; pe.style.cssText = 'display:block;padding:12px 14px;font-size:13px;font-weight:600;color:#0E7C6B;text-decoration:none'; painel.appendChild(pe); }
  }
  function abrir(s) { aberto = s; painel.style.display = s ? 'block' : 'none'; btn.setAttribute('aria-expanded', s ? 'true' : 'false'); if (s) desenhar(); }
  btn.addEventListener('click', function (ev) { ev.stopPropagation(); abrir(!aberto); });
  document.addEventListener('click', function (ev) { if (aberto && !box.contains(ev.target)) abrir(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && aberto) { abrir(false); btn.focus(); } });
  contar();
  setInterval(contar, 15000);
})();
