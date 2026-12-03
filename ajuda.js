/* Vincula · busca de telas no topo + ajuda de cada tela + primeiros passos */
(function () {
  var arq = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var CLI = arq.indexOf('Cliente') === 0; var base = CLI ? arq.replace('Cliente', '') : arq; if (arq === 'ClienteInicio') base = 'Inicio';
  var P = CLI ? 'Cliente' : '';
  var AJ = {
    Main: ['Visão geral do escritório', ['Veja todas as empresas e o que cada uma tem pendente.', 'Clique em "Abrir empresa" para trabalhar nela: o topo passa a mostrar a empresa escolhida.', 'Use o sininho para ir direto aos problemas e "+ Novo registro" para criar tarefas e pedidos.']],
    Inicio: ['Início da sua empresa', ['Os números do mês ficam em cima: vendas, a receber, a pagar e contas vencidas.', '"Precisa da sua atenção" mostra o que resolver hoje, com botão para a tela certa.', 'Use os atalhos (Nova venda, Abrir PDV, Emitir nota) para o dia a dia.']],
    Pendencias: ['Pendências de todas as empresas', ['Lista o que falta em cada empresa: notas rejeitadas, extratos, lançamentos.', 'Clique na pendência para abrir a empresa já na tela do problema.']],
    Recebidos: ['Arquivos dos clientes', ['Tudo o que os clientes geram (SPED, DAS, declarações) chega na Caixa de entrada.', 'Baixe, confira e marque como Transmitido. O cliente vê na hora.', 'Use "Devolver" para pedir correção e "Cobrar todos os pendentes" no painel.']],
    Rotina: ['Rotina e tarefas do escritório', ['Organize as tarefas da equipe no Kanban: A fazer → Em andamento → Concluída.', 'Na Agenda de vencimentos, "Gerar tarefas do mês" cria tudo pelo regime de cada empresa.', 'Quando o cliente envia o arquivo, a tarefa da obrigação é concluída sozinha.']],
    FinEscritorio: ['Financeiro do escritório', ['Cadastre o honorário de cada cliente uma vez.', 'Todo mês: "Gerar cobranças" em Boletos e recibos.', 'Acompanhe quem pagou no Kanban de cobrança e chame no WhatsApp quem atrasou.']],
    Usuarios: ['Usuários e permissões', ['Cadastre quem usa o sistema e escolha o perfil (o que cada um pode ver e fazer).', 'Na Auditoria você vê tudo o que foi feito, por quem e quando.']],
    Config: ['Configurações do escritório', ['Preencha nome, CNPJ, CRC e envie a logo: aparecem para os clientes.', 'Escolha o estilo do menu (lateral ou superior).']],
    Configuracoes: ['Certificado e emissão', ['Envie o certificado A1 (.pfx) da empresa e a senha.', 'Teste a conexão com a SEFAZ antes de emitir.']],
    EmpresaHome: ['Visão da empresa', ['Resumo da empresa escolhida e os 5 passos do fechamento do mês.']],
    Empresa: ['Cadastro e regime', ['Informe CNPJ, UF e o regime tributário: o regime define impostos, notas e obrigações.']],
    Naturezas: ['Naturezas de operação', ['Cada natureza diz o CFOP e os impostos de um tipo de venda ou entrada.', 'Use "Copiar" para criar parecida e só ajustar.']],
    Documentos: ['Documentos', ['Arquivos trocados com o cliente: guias, holerites, XMLs. Baixe ou envie.']],
    Exportacao: ['Exportação contábil', ['Escolha o layout do seu sistema contábil e baixe o arquivo do mês.']],
    Contabil: ['Contabilidade', ['"Integração automática" transforma o financeiro e as notas em lançamentos.', 'Veja Balancete, DRE e Balanço. No fim do mês, feche o período em Encerramento.']],
    Fiscal: [CLI ? 'Impostos e obrigações' : 'Fiscal e obrigações', CLI ? ['Em "Obrigações do regime" aparecem só os arquivos que sua empresa precisa gerar.', 'Clique em "Gerar e enviar à contabilidade": o arquivo chega no seu contador.', 'Em Guias: baixe, pague e envie o comprovante. Guia vencida? Peça o recálculo.'] : ['Apuração do mês mostra os impostos a recolher.', 'Obrigações do regime: confira o que o cliente gerou e marque como transmitido.', 'Guias: gere e envie ao cliente; recálculos pedidos chegam em Arquivos dos clientes.']],
    PDV: ['Frente de caixa (PDV)', ['Abra o caixa com o troco inicial.', 'Busque o produto, escolha a forma de pagamento e finalize: sai a NFC-e.', 'No fim do dia, feche o caixa em "Caixa do dia".']],
    Notas: ['Notas fiscais', ['"Vendas aguardando nota": emita a NF-e de cada venda com um clique.', 'Também emite NFS-e, CT-e e MDF-e, e faz carta de correção e cancelamento.']],
    NovaVenda: ['Orçamento / pedido de venda', ['Escolha o cliente (ou cadastre na hora), adicione os itens e a forma de pagamento.', 'Salve como orçamento ou pedido. Depois, emita a nota em Notas fiscais.']],
    CRM: ['Funil e Kanban', ['Cada cartão é uma negociação: mova entre as colunas conforme avança.', '"Liberado para faturamento" cria o pedido de venda sozinho.', 'No Kanban de cobrança, registre promessas e chame no WhatsApp.']],
    Venda: ['Passo a passo da venda', ['Mostra o caminho completo: orçamento → aprovação → nota → envio, com os impostos de cada etapa.']],
    PosVenda: ['Devoluções e crediário', ['Registre a devolução: o produto volta ao estoque e o estorno é lançado.', 'No crediário, defina o limite de cada cliente e lance compras e pagamentos.']],
    Expedicao: ['Separação e entregas', ['Mova o pedido: separar → conferir → em rota → entregue.', 'Em Roteirização, gere a ficha do motorista com a ordem das entregas.']],
    Faturamento: ['Faturamento e notas', ['Junte vários pedidos do mesmo cliente numa nota só (faturamento agrupado).', 'Ajuste séries, modelos de e-mail e regras de emissão.']],
    Servicos: ['Serviços e contratos', ['Abra a OS, conclua e clique em Faturar: vira conta a receber.', 'Contratos mensais: "Gerar cobrança" cria a conta do mês.']],
    Cadastros: ['Cadastros', ['Produtos, clientes e fornecedores. Use "Buscar na Receita" para preencher pelo CNPJ.']],
    Estoque: ['Estoque', ['Veja o saldo de cada produto e faça entradas, saídas e inventário.']],
    EstoqueMais: ['Lotes, grade e depósitos', ['Controle lote e validade, variações (cor, medida), kits, depósitos e curva ABC.']],
    Precificacao: ['Preços e campanhas', ['Use a Calculadora: informe o custo e a margem, ela dá o preço com impostos do seu regime.', 'Crie tabelas (atacado, marketplace) e campanhas com desconto.']],
    Compras: ['Compras', ['Crie a ordem de compra (ou use a Sugestão de compra).', 'Acima do limite, alguém aprova. Ao Receber, o estoque entra e a conta a pagar é criada.']],
    Producao: ['Produção', ['Cadastre a Ficha técnica (do que o produto é feito).', 'Abra a ordem, inicie e conclua: o produto entra e os materiais saem do estoque.']],
    Financeiro: ['Financeiro', ['Lance contas a pagar e receber e dê baixa quando pagar.', 'Importe o extrato (OFX) e confirme as sugestões de conciliação.']],
    FinanceiroMais: ['Fluxo, custos e cobrança', ['Fluxo projetado mostra o saldo dos próximos dias.', 'Aprovações: contas acima do limite esperam o responsável aprovar.', 'Boletos/Pix, DDA, centros de custo e remessas também ficam aqui.']],
    Relatorios: ['Relatórios', ['Escolha o relatório, filtre o período e exporte para planilha ou PDF.']],
    Indicadores: ['Indicadores e metas', ['Rankings, metas e previsões. O Modo TV mostra os números grandes para deixar numa TV.']],
    Assistente: ['Assistente IA', ['Pergunte em português: "o que está vencendo?", "o que repor?". Ele responde com os dados do sistema.']],
    Integracoes: ['Integrações', ['Conecte marketplaces e loja virtual. Pedidos entram sozinhos; clique em Faturar.']],
    Importacoes: ['Importações com IA', ['Envie a foto, PDF ou XML: a IA lê e preenche.', 'Confira e clique em "Aprovar e lançar".']],
    Integracao: [CLI ? 'Minha contabilidade' : 'O que o cliente vê', ['Fechamento do mês, pedidos da contabilidade, guias e chat com o escritório.']],
    Atendimento: [CLI ? 'Atendimento e comunicados' : 'Atendimento aos clientes', CLI ? ['Abra um chamado para falar com o contador e acompanhe a resposta.', 'Os comunicados do escritório aparecem aqui e no sininho.'] : ['Responda os chamados dos clientes e envie comunicados para todos de uma vez.']]
  };
  var PASSOS = CLI ? [['Cadastre seus produtos e clientes', 'ClienteCadastros.html'], ['Envie o certificado digital', 'ClienteConfiguracoes.html'], ['Faça a primeira venda', 'ClienteNovaVenda.html'], ['Lance uma conta a pagar', 'ClienteFinanceiro.html'], ['Gere as obrigações do mês', 'ClienteFiscal.html#obrigacoes']]
    : [['Preencha os dados do escritório e a logo', 'Config.html'], ['Cadastre o honorário de cada cliente', 'FinEscritorio.html'], ['Gere as tarefas do mês', 'Rotina.html#agenda'], ['Confira os arquivos recebidos', 'Recebidos.html'], ['Envie um comunicado aos clientes', 'Atendimento.html#comunicados']];
  function ls(k, d) { try { var v = localStorage.getItem('vincula_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem('vincula_' + k, JSON.stringify(v)); } catch (e) {} }
  var st = document.createElement('style');
  st.textContent = '#vn-aj-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:99px;border:0;background:#0B2239;color:#fff;font:inherit;font-size:14px;font-weight:700;box-shadow:0 8px 24px rgba(11,34,57,.3);cursor:pointer}' +
    '#vn-aj{display:none;position:fixed;right:18px;bottom:72px;z-index:70;width:360px;max-width:calc(100vw - 36px);max-height:70vh;overflow:auto;background:#fff;border:1px solid #E4E9EE;border-radius:14px;box-shadow:0 16px 40px rgba(11,34,57,.22);padding:18px}' +
    '#vn-aj h2{margin:0 0 10px;font-size:17px}#vn-aj ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.5;color:#3D4D59}#vn-aj .vn-pp{margin-top:16px;border-top:1px solid #EEF1F4;padding-top:14px}#vn-aj .vn-pp a{display:flex;gap:10px;align-items:center;padding:8px 0;color:#14212B;text-decoration:none;font-size:14px;font-weight:600}' +
    '#vn-busca-res{display:none;position:absolute;left:0;right:0;top:46px;background:#fff;border:1px solid #E4E9EE;border-radius:12px;box-shadow:0 12px 32px rgba(11,34,57,.18);padding:6px;z-index:65;max-height:60vh;overflow:auto}#vn-busca-res a{display:block;padding:9px 12px;border-radius:8px;color:#14212B;text-decoration:none;font-size:14px}#vn-busca-res a small{display:block;color:#5A6B78;font-size:12px}#vn-busca-res a.vn-sel,#vn-busca-res a:hover{background:#F3F6F9}' +
    '@media (max-width:760px){#vn-aj-btn span{display:none}#vn-aj-btn{padding:0 14px}}';
  document.head.appendChild(st);
  // ---------- ajuda flutuante ----------
  var a = AJ[base];
  var btn = document.createElement('button'); btn.id = 'vn-aj-btn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg><span>Ajuda desta tela</span>';
  var pn = document.createElement('div'); pn.id = 'vn-aj'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Ajuda desta tela');
  var feitos = ls('passos_' + (CLI ? 'cli' : 'cont'), []);
  function desenha() {
    var h = '';
    if (a) h += '<h2>' + a[0] + '</h2><ol>' + a[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    else h += '<h2>Como usar</h2><p style="margin:0;font-size:14px;color:#3D4D59">Use o menu para escolher a tela e a busca do topo para achar qualquer coisa pelo nome.</p>';
    var n = PASSOS.filter(function (p) { return feitos.indexOf(p[1]) >= 0; }).length;
    h += '<div class="vn-pp"><strong style="font-size:14px">Primeiros passos · ' + n + ' de ' + PASSOS.length + '</strong><div style="height:6px;background:#EEF1F4;border-radius:99px;margin:8px 0 4px"><div style="height:6px;width:' + Math.round(n / PASSOS.length * 100) + '%;background:#0E7C6B;border-radius:99px"></div></div>' +
      PASSOS.map(function (p) { var ok = feitos.indexOf(p[1]) >= 0; return '<a href="' + p[1] + '" data-passo="' + p[1] + '"><span aria-hidden="true" style="width:22px;height:22px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;' + (ok ? 'background:#0E7C6B;color:#fff">✓' : 'border:2px solid #CBD4DB;color:#5A6B78">') + '</span><span style="' + (ok ? 'color:#5A6B78;text-decoration:line-through' : '') + '">' + p[0] + '</span></a>'; }).join('') + '</div>' +
      '<p style="margin:12px 0 0;font-size:12px;color:#5A6B78">Atalhos: tecle <strong>/</strong> para buscar qualquer tela e <strong>?</strong> para ver todos os atalhos.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><a href="Suporte.html?novo=1&origem=' + encodeURIComponent((document.title || '').split(' · ')[0]) + '" style="flex:1;text-align:center;background:#0E7C6B;color:#fff;text-decoration:none;border-radius:8px;padding:10px;font-weight:700;font-size:14px">Falar com o suporte</a><a href="Suporte.html#ajuda" style="flex:1;text-align:center;border:1px solid #CBD4DB;color:#14212B;text-decoration:none;border-radius:8px;padding:10px;font-weight:600;font-size:14px">Central de ajuda</a></div>';
    pn.innerHTML = h;
    pn.querySelectorAll('[data-passo]').forEach(function (l) { l.addEventListener('click', function () { var p = l.getAttribute('data-passo'); if (feitos.indexOf(p) < 0) { feitos.push(p); lsSet('passos_' + (CLI ? 'cli' : 'cont'), feitos); } }); });
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); var on = pn.style.display !== 'block'; if (on) desenha(); pn.style.display = on ? 'block' : 'none'; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  document.addEventListener('click', function (e) { if (pn.style.display === 'block' && !pn.contains(e.target) && e.target !== btn) { pn.style.display = 'none'; btn.setAttribute('aria-expanded', 'false'); } });
  if (arq !== 'Login' && arq !== 'LoginCliente' && arq !== 'index') { document.body.appendChild(pn); document.body.appendChild(btn); }
  // marca passo como feito ao visitar a tela
  PASSOS.forEach(function (p) { if (p[1].split('#')[0] === arq + '.html' && feitos.indexOf(p[1]) < 0) { feitos.push(p[1]); lsSet('passos_' + (CLI ? 'cli' : 'cont'), feitos); } });
  // ---------- busca do topo: acha qualquer tela ----------
  var inp = document.querySelector('header input[aria-label="Buscar"]'); if (!inp) return;
  var telas = [];
  document.querySelectorAll('nav.vn-nav a[href]').forEach(function (l) { var h = l.getAttribute('href'); if (!/\.html/.test(h) || /Login/.test(h)) return; var t = (l.querySelector('.vn-l') || l).textContent.trim().replace(/\s*\d+$/, ''); var g = l.closest('.vn-sub'); var grupo = g ? (g.querySelector('.vn-volta span') || {}).textContent : ''; var b2 = h.replace('.html', '').replace(/^Cliente/, ''); var aj = AJ[b2 === 'Inicio' && !CLI ? 'Main' : b2]; if (!telas.some(function (x) { return x.h === h; })) telas.push({ h: h, t: t, g: grupo || '', k: (t + ' ' + (grupo || '') + ' ' + (aj ? aj[0] + ' ' + aj[1].join(' ') : '')).toLowerCase() }); });
  var EXTRA = [['boleto', 'FinanceiroMais.html#boletos'], ['pix', 'FinanceiroMais.html#boletos'], ['dda', 'FinanceiroMais.html#dda'], ['sped', 'Fiscal.html#obrigacoes'], ['das', 'Fiscal.html#guias'], ['guia', 'Fiscal.html#guias'], ['ofx', 'Financeiro.html'], ['extrato', 'Financeiro.html'], ['certificado', 'Configuracoes.html'], ['nfc-e', 'PDV.html'], ['cupom', 'PDV.html'], ['nf-e', 'Notas.html'], ['nfs-e', 'Notas.html'], ['ct-e', 'Notas.html'], ['curva abc', 'EstoqueMais.html#abc'], ['inventário', 'EstoqueMais.html#inventario'], ['comissão', 'Precificacao.html#comissoes'], ['markup', 'Precificacao.html#calc'], ['dre', CLI ? 'FinanceiroMais.html#sintetico' : 'Contabil.html#dre'], ['honorário', 'FinEscritorio.html'], ['chamado', 'Atendimento.html'], ['comunicado', 'Atendimento.html#comunicados'], ['frete', 'Expedicao.html#frete'], ['lote', 'EstoqueMais.html#lotes'], ['funcionário', 'Usuarios.html#funcionarios']];
  var res = document.createElement('div'); res.id = 'vn-busca-res'; res.setAttribute('role', 'listbox');
  var cx = inp.parentNode; cx.style.position = 'relative'; cx.appendChild(res);
  inp.setAttribute('placeholder', 'Buscar tela ou função (ex.: boleto, SPED, estoque)… tecle /'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-autocomplete', 'list');
  var sel = 0; var achados = [];
  function sem(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function buscar() {
    var q = sem(inp.value.trim().toLowerCase()); if (!q) { res.style.display = 'none'; inp.setAttribute('aria-expanded', 'false'); return; }
    var pal = q.split(/\s+/);
    achados = telas.filter(function (x) { var k = sem(x.k); return pal.every(function (p) { return k.indexOf(p) >= 0; }); });
    EXTRA.forEach(function (e) { if (sem(e[0]).indexOf(q) >= 0 || q.indexOf(sem(e[0])) >= 0) { var h = (CLI && e[1] !== 'FinEscritorio.html' ? 'Cliente' : '') + e[1]; var t = telas.find(function (x) { return x.h === h.split('#')[0]; }); if (t && !achados.some(function (x) { return x.h === h; })) achados.unshift({ h: h, t: t.t + ' › ' + e[0].toUpperCase(), g: t.g }); } });
    achados = achados.slice(0, 8); sel = 0;
    res.innerHTML = achados.length ? achados.map(function (x, i) { return '<a role="option" href="' + x.h + '"' + (i === 0 ? ' class="vn-sel" aria-selected="true"' : '') + '>' + x.t + (x.g ? '<small>' + x.g + '</small>' : '') + '</a>'; }).join('') : '<p style="margin:8px 12px;color:#5A6B78;font-size:14px">Nada encontrado. Tente outra palavra.</p>';
    res.style.display = 'block'; inp.setAttribute('aria-expanded', 'true');
  }
  inp.addEventListener('input', buscar);
  inp.addEventListener('keydown', function (e) {
    var ls2 = res.querySelectorAll('a'); if (!ls2.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ls2[sel].classList.remove('vn-sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : ls2.length - 1)) % ls2.length; ls2[sel].classList.add('vn-sel'); }
    if (e.key === 'Enter') { e.preventDefault(); location.href = ls2[sel].getAttribute('href'); }
    if (e.key === 'Escape') { res.style.display = 'none'; }
  });
  document.addEventListener('click', function (e) { if (!cx.contains(e.target)) res.style.display = 'none'; });
  document.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); inp.focus(); } });
})();
