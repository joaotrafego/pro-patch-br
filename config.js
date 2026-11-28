/* Pro Patch BR — configuração comum da página e do quiz. Troque aqui e vale para os dois. */
var WHATS = '5521982573225'; // WhatsApp ligado à Página Pro Patch BR no Gerenciador (confirmar)
/* ===================== PREÇOS (R$, no Pix) =====================
   base = preço do pacote Básico. "patch" = já tem o jogo · "combo" = patch + jogo, tudo pronto.
   CONFIRMAR: custo de cada opção e se existe "patch + jogo" no PC (por ora igual ao PS). */
var PRECOS = {
  // 28/11: -25% sobre a tabela anterior, arredondado para terminar em 9
  PS: { 'FC 27': {patch: 89, combo: 209}, 'FC 26': {patch: 59, combo: 109}, 'FC 25': {patch: 39, combo: 69} },
  PC: { 'FC 27': {patch: 49, combo: 209}, 'FC 26': {patch: 39, combo: 109}, 'FC 25': {patch: 29, combo: 69} },
};

/* ===================== PACOTES (3 por versão) =====================
   extra = quanto o pacote soma ao preço base. O do meio é o recomendado. */
var PACOTES = [
  { id: 'basico',   nome: 'Básico',   extra: {'FC 27': 0,  'FC 26': 0,  'FC 25': 0},
    itens: ['Patch Brasileirão com escudos, uniformes e faces', 'Passo a passo pelo WhatsApp'] },
  { id: 'completo', nome: 'Completo', extra: {'FC 27': 20, 'FC 26': 10, 'FC 25': 10}, destaque: 'Mais escolhido',
    itens: ['Tudo do Básico', 'Atualizações da temporada: janelas de transferência e faces novas', 'Suporte prioritário no WhatsApp'] },
  { id: 'torcedor', nome: 'Torcedor', extra: {'FC 27': 40, 'FC 26': 30, 'FC 25': 30},
    itens: ['Tudo do Completo', 'Séries B, C e D + estaduais', 'Sua entrega na frente da fila'] },
];

/* ===================== ADICIONAIS (order bump) =====================
   aparecem como caixinha antes do "Finalizar"; nunca vêm marcados. CONFIRMAR se dá para entregar cada um. */
var ADICIONAIS = [
  { id: 'amigo', nome: '2ª conta para o seu parceiro de sofá', desc: 'o patch em mais uma conta ou console (ele precisa ter o jogo)',
    preco: function (c) { return arred9(PRECOS[c.pk][c.ed].patch * 0.5); }, mostra: function () { return true; } },
  { id: 'atualiz', nome: 'Atualizações da temporada', desc: 'janelas de transferência e faces novas até o fim da temporada',
    preco: function (c) { return c.ed === 'FC 27' ? 19 : 15; }, mostra: function (c) { return c.pacote === 'basico'; } },
  { id: 'series', nome: 'Séries B, C e D + estaduais', desc: 'os times das Séries B, C e D e dos estaduais',
    preco: function () { return 15; }, mostra: function (c) { return c.pacote !== 'torcedor'; } },
];

function arred9(x) { return Math.max(15, Math.round(x / 10) * 10 - 1); }
function chavePlat(plat) { return /PC/i.test(plat) ? 'PC' : 'PS'; }
/* c = {plat, ed, tipo:'patch'|'combo', pacote, adicionais:[ids]} → {base, pacote, extras:[{nome,preco}], total} */
function calcular(c) {
  c.pk = chavePlat(c.plat);
  var base = PRECOS[c.pk][c.ed][c.tipo];
  var pac = PACOTES.find(function (p) { return p.id === c.pacote; }) || PACOTES[1];
  var precoPac = base + pac.extra[c.ed];
  var extras = ADICIONAIS.filter(function (a) { return (c.adicionais || []).indexOf(a.id) >= 0 && a.mostra(c); })
    .map(function (a) { return { id: a.id, nome: a.nome, preco: a.preco(c) }; });
  return { base: base, pacote: pac, precoPac: precoPac, extras: extras,
           total: precoPac + extras.reduce(function (s, e) { return s + e.preco; }, 0) };
}
function mensagemPedido(c, r, extra) {
  var tipo = c.tipo === 'patch' ? 'só o patch (já tenho o jogo)' : 'patch + jogo';
  return 'Oi! ' + (extra || '') + 'Quero o ' + c.ed + ' — pacote ' + r.pacote.nome + ' — ' + tipo + ' — para ' + c.plat + '.' +
    (c.time ? ' Meu time: ' + c.time + '.' : '') +
    (r.extras.length ? ' Adicionais: ' + r.extras.map(function (e) { return e.nome + ' (R$ ' + e.preco + ')'; }).join(', ') + '.' : '') +
    ' Total R$ ' + r.total + '.';
}
var CLUBES = { // sigla e cores do escudo (só visual)
  'Santos':['SAN','#ffffff','#111111'],'Flamengo':['FLA','#c4161c','#111111'],'Palmeiras':['PAL','#006437','#0b4d2c'],
  'Corinthians':['COR','#111111','#f2f2f2'],'São Paulo':['SPF','#e1251b','#111111'],'Atlético-MG':['CAM','#111111','#f2f2f2'],
  'Grêmio':['GRE','#0d80bf','#111111'],'Fluminense':['FLU','#7a0026','#00613a'],'Cruzeiro':['CRU','#003da5','#1e57c7'],
  'Botafogo':['BOT','#111111','#f2f2f2'],'Internacional':['INT','#e30613','#b8000b'],'Vasco':['VAS','#111111','#e30613'],'Vasco da Gama':['VAS','#111111','#e30613'],
  'Athletico-PR':['CAP','#c8102e','#111111'],'RB Bragantino':['RBB','#f2f2f2','#d50032'],'Bragantino':['RBB','#f2f2f2','#d50032'],
  'Fortaleza':['FOR','#0b3b8c','#e30613'],'Sport':['SPT','#d71920','#111111'],'Remo':['REM','#0b2f6b','#13408f'],
  'Vitória':['VIT','#e30613','#111111'],'Bahia':['BAH','#005ca9','#e30613'],'Juventude':['JUV','#0e7a3c','#f2f2f2'],
  'Coritiba':['CFC','#0e6b3a','#f2f2f2'],'Ceará':['CEA','#111111','#f2f2f2'],'Mirassol':['MIR','#f5d200','#0a7a3b'],
  'Chapecoense':['CHA','#0a8a3a','#f2f2f2'],
};

/* Escudo estilizado (formato de escudo + listras nas cores do clube; não é o escudo oficial).
   [padrão, cor1, cor2, cor3]  padrões: liso, hlist (listras horizontais), vlist (verticais), vlist3, hlist3, faixa, diag */
var ESCUDOS = {
  'Flamengo':['hlist','#c4161c','#111111'], 'Palmeiras':['liso','#006437','#ffffff'], 'Santos':['vlist','#ffffff','#111111'],
  'Corinthians':['liso','#f2f2f2','#111111'], 'São Paulo':['faixa','#ffffff','#e1251b','#111111'], 'Atlético-MG':['vlist','#111111','#ffffff'],
  'Grêmio':['vlist3','#0d80bf','#111111','#ffffff'], 'Fluminense':['vlist3','#7a0026','#00613a','#ffffff'], 'Cruzeiro':['liso','#003da5','#ffffff'],
  'Botafogo':['vlist','#111111','#ffffff'], 'Internacional':['liso','#e30613','#ffffff'], 'Vasco da Gama':['diag','#111111','#ffffff'],
  'Vasco':['diag','#111111','#ffffff'], 'Bahia':['hlist3','#005ca9','#e30613','#ffffff'], 'RB Bragantino':['faixa','#ffffff','#d50032','#d50032'],
  'Fortaleza':['hlist3','#0b3b8c','#e30613','#ffffff'], 'Sport':['hlist','#d71920','#111111'], 'Remo':['liso','#0b2f6b','#ffffff'],
  'Juventude':['vlist','#0e7a3c','#ffffff'],
};
var _escN = 0;
function escudoSVG(nome){
  var e = ESCUDOS[nome] || ['liso', (CLUBES[nome]||[])[1] || '#1e2632', '#ffffff'];
  var sig = (CLUBES[nome]||[nome.slice(0,3).toUpperCase()])[0];
  var id = 'esc' + (++_escN), t = e[0], a = e[1], b = e[2], c = e[3] || e[2], r = '';
  var R = function(x,y,w,h,f){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>'; };
  r += R(0,0,100,120,a);
  if (t==='hlist') for (var i=1;i<8;i+=2) r += R(0,i*15,100,15,b);
  if (t==='vlist') for (var i=1;i<7;i+=2) r += R(i*14.3,0,14.3,120,b);
  if (t==='vlist3') for (var i=0;i<7;i++) r += R(i*14.3,0,14.3,120,[a,b,c][i%3]);
  if (t==='hlist3') { r += R(0,40,100,40,b); r += R(0,80,100,40,c); }
  if (t==='faixa') { r += R(0,34,100,12,b); r += R(0,46,100,12,c); }
  if (t==='diag') r += '<polygon points="-10,30 30,-10 110,80 70,120" fill="'+b+'"/>';
  var p = 'M50 3 L95 15 V55 C95 87 74 105 50 116 C26 105 5 87 5 55 V15 Z';
  return '<svg viewBox="0 0 100 120" aria-hidden="true"><defs><clipPath id="'+id+'"><path d="'+p+'"/></clipPath>'+
    '<linearGradient id="'+id+'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
    '<g clip-path="url(#'+id+')">'+r+'<path d="'+p+'" fill="url(#'+id+'g)"/></g>'+
    '<path d="'+p+'" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="4"/>'+
    '<rect x="20" y="64" width="60" height="25" rx="7" fill="rgba(6,8,11,.78)"/>'+
    '<text x="50" y="83" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="19" fill="#fff" letter-spacing=".5">'+sig+'</text></svg>';
}

/* ===================== PIXEL / CHECKOUT ===================== */
var PIXEL_ID = '1577240526677819';   // Pixel Pro Patch BR (conta 686008104603545)

/* Checkout (RisePay ou outro). Enquanto estiver vazio, o botão manda o pedido pronto para o WhatsApp.
   Chave: "PS|FC 27|combo|completo"  (plataforma PS ou PC | versão | patch ou combo | basico, completo ou torcedor)
   No checkout, configure lá mesmo os adicionais (order bump) e a página de obrigado:
   https://SEU-SITE/obrigado.html?v={valor}&p={produto}   ← dispara o Purchase no Pixel */
var CHECKOUT = {
  // 'PS|FC 27|combo|completo': 'https://pay.risepay.com.br/Pay/xxxx',
};
function linkCheckout(c) {
  return CHECKOUT[[chavePlat(c.plat), c.ed, c.tipo, c.pacote].join('|')] || null;
}
/* origem do visitante (vem do link sorteador go.html: ?v=P1 / ?v=QUIZ) */
function origem(padrao) {
  try { var q = new URLSearchParams(location.search).get('v'); if (q) { sessionStorage.setItem('pp_v', q); return q; }
        return sessionStorage.getItem('pp_v') || padrao; } catch (e) { return padrao; }
}
