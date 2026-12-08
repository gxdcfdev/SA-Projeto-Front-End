const K = 'agro1', $ = function (s) {
    return document.querySelector(s);
}, fmt = function (c) {
    return (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}, dt = function (d) {
    return new Date(d).toLocaleDateString('pt-BR');
}, esc = function (s) {
    return String(s ?? '').replace(/[&<>"']/g, function (c) {
        return ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        })[c];
    });
}, H = async function (s) {
    return [
        ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('agro$' + s))),
    ]
        .map(function (b) {
        return b.toString(16).padStart(2, '0');
    })
        .join('');
};
const ST = [
    'Aguardando pagamento',
    'Pagamento aprovado',
    'Pedido em preparação',
    'Pedido enviado',
    'Em transporte',
    'Saiu para entrega',
    'Entregue',
    'Cancelado',
];
const CT = [
    'Ferramentas',
    'Sementes',
    'Rações',
    'Medicamentos veterinários',
    'Equipamentos',
    'Acessórios',
    'Fertilizantes',
    'Defensivos',
], CC = [
    '#8a6d3b',
    '#4c9a2a',
    '#c9a227',
    '#2a7f9a',
    '#b5532b',
    '#6b4c9a',
    '#7a5c3a',
    '#a33a3a',
];
let D = null, F = {
    q: '',
    cat: '',
    brand: '',
    max: '',
    stock: 0,
    off: 0,
    sort: 'pop',
    pg: 1,
}, co = { step: 1 }, AT = 'dash', RP = { a: '', b: '' };
function save() {
    try {
        localStorage.setItem(K, JSON.stringify(D));
    }
    catch (e) { }
};
function toast(m) {
    const t = $('#toast');
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(toast.h);
    toast.h = setTimeout(function () {
        return (t.style.display = 'none');
    }, 3500);
};
const U = function () {
    return D.users.find(function (u) {
        return u.id === D.sess;
    });
}, prod = function (id) {
    return D.prods.find(function (p) {
        return p.id == id;
    });
}, pr = function (p) {
    return p.promo || p.price;
}, av = function (p) {
    return !p.off && p.stock > 0;
};
function art(p) {
    const c = CC[p.cat] || '#4c9a2a', n = esc(p.name.length > 27 ? p.name.slice(0, 26) + '…' : p.name), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity=".6"/></linearGradient></defs>
<rect width="400" height="400" fill="#fbf8f1"/><rect width="400" height="400" fill="url(#g)"/>
<circle cx="335" cy="65" r="110" fill="#fff" opacity=".25"/><circle cx="45" cy="350" r="90" fill="#fff" opacity=".2"/>
<ellipse cx="200" cy="292" rx="105" ry="13" fill="#000" opacity=".13"/>
<text x="200" y="260" font-size="180" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${p.ic || '📦'}</text>
<rect y="326" width="400" height="74" fill="${c}"/>
<text x="200" y="360" font-size="23" font-weight="700" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif">${n}</text>
<text x="200" y="384" font-size="16" text-anchor="middle" fill="#fff" opacity=".85" font-family="Inter,Arial,sans-serif">${esc(p.brand)}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
};
function img(p) {
    return p.photo || art(p);
};
function shrink(f) {
    return new Promise(function (ok) {
        const r = new FileReader();
        r.onload = function () {
            const i = new Image();
            i.onload = function () {
                const s = Math.min(1, 640 / i.width), c = document.createElement('canvas');
                c.width = i.width * s;
                c.height = i.height * s;
                c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
                ok(c.toDataURL('image/jpeg', 0.72));
            };
            i.src = r.result;
        };
        r.readAsDataURL(f);
    });
};
const P0 = [
    ['Enxada Larga 2,5 lb', 'Tramontina', 0, 59.9, 0, 40, '⛏️'],
    ['Foice Roçadeira', 'Tramontina', 0, 44.9, 39.9, 25, '🔪'],
    ['Alicate Universal Rural', 'Gedore', 0, 79, 0, 18, '🔧'],
    ['Facão 18 pol.', 'Bellota', 0, 52, 0, 0, '🗡️'],
    ['Sementes de Milho Híbrido 5kg', 'Pioneer', 1, 189, 169, 60, '🌽'],
    ['Sementes de Feijão Carioca 2kg', 'Sementes Vale', 1, 48.5, 0, 35, '🫘'],
    ['Kit Sementes de Hortaliças', 'Isla', 1, 29.9, 24.9, 80, '🥬'],
    ['Sementes de Soja 20kg', 'Brasmax', 1, 320, 0, 12, '🌱'],
    ['Ração Bovinos Engorda 25kg', 'Purina', 2, 98, 0, 50, '🐄'],
    ['Ração Postura Aves 40kg', 'Nutrimentos', 2, 134, 119, 30, '🐔'],
    ['Ração Equinos 20kg', 'Guabi', 2, 112, 0, 22, '🐴'],
    ['Ração Suínos 25kg', 'Socil', 2, 89.9, 0, 3, '🐖'],
    ['Vermífugo Bovino 50ml', 'Ouro Fino', 3, 64, 0, 45, '💉'],
    ['Antibiótico Injetável 100ml', 'Zoetis', 3, 118, 99, 20, '💊'],
    ['Vacina Aftosa 50 doses', 'Vallée', 3, 210, 0, 10, '🧪'],
    ['Mosquicida Spray 500ml', 'Bayer', 3, 36, 0, 70, '🪰'],
    ['Pulverizador Costal 20L', 'Jacto', 4, 349, 299, 15, '🚿'],
    ['Roçadeira a Gasolina 52cc', 'Stihl', 4, 1290, 0, 6, '🚜'],
    ['Eletrificador de Cerca', 'Zebu', 4, 520, 0, 8, '⚡'],
    ['Bebedouro Automático 100L', 'Plasnew', 4, 189, 0, 14, '🚰'],
    ['Botas de Borracha nº 42', 'Vulcabrás', 5, 79.9, 0, 28, '🥾'],
    ['Chapéu Rural', 'Chapéus Brasil', 5, 34.9, 29.9, 40, '👒'],
    ['Luvas de Raspa', 'Kalipso', 5, 22, 0, 90, '🧤'],
    ['Cocho Plástico 30L', 'Plasnew', 5, 68, 0, 0, '🪣'],
];
function opts(cep) {
    const d = Math.abs(+cep[0] - 8), sv = ['1', '8', '9'].includes(cep[0]);
    return {
        sv,
        o: [
            { n: 'Econômica', v: 1800 + d * 300, days: 8 + d * 2 },
            { n: 'Expressa', v: 3200 + d * 400, days: 3 + d },
        ],
    };
}
function coupon(c, sub) {
    c = (c || '').toUpperCase();
    if (!c)
        return { d: 0 };
    if (c === 'AGRO10')
        return sub >= 15000
            ? { d: Math.round(sub * 0.1) }
            : { e: 'AGRO10 exige compra mínima de R$ 150,00.' };
    if (c === 'SAFRA20')
        return sub >= 40000
            ? { d: 2000 }
            : { e: 'SAFRA20 exige compra mínima de R$ 400,00.' };
    return { e: 'Cupom inválido.' };
}
function totals(sub, cep, mi, cp) {
    let sh = 0, f = 0;
    if (cep) {
        const entrega = opts(cep);
        const servicoDisponivel = entrega.sv;
        const opcoesEntrega = entrega.o;
        const metodo = opcoesEntrega[mi];

        if (metodo) {
            f = servicoDisponivel && sub > 30000 && mi == 0;

            if (f) {
                sh = 0;
            } else {
                sh = metodo.v;
            }
        }
    }
    const c = coupon(cp, sub);
    return { sub, sh, f, disc: c.d || 0, err: c.e, total: sub + sh - (c.d || 0) };
}
async function init() {
    try {
        D = JSON.parse(localStorage.getItem(K) || 'null');
    }
    catch (e) { }
    if (!D) {
        const now = Date.now(), day = 864e5;
        D = {
            sess: null,
            cart: [],
            notes: [],
            returns: [],
            nid: 1010,
            users: [
                {
                    id: 1,
                    name: 'Administrador',
                    email: 'admin@agro.com',
                    role: 'admin',
                    h: await H('Admin@123'),
                    addrs: [],
                },
                {
                    id: 2,
                    name: 'Carlos Henrique',
                    cpf: '52998224725',
                    email: 'cliente@agro.com',
                    tel: '(48) 99999-0000',
                    role: 'cliente',
                    h: await H('Cliente@123'),
                    addrs: [
                        {
                            cep: '88300000',
                            rua: 'Estrada Geral',
                            num: '120',
                            comp: 'Sítio',
                            bairro: 'Rural',
                            cidade: 'Itajaí',
                            uf: 'SC',
                        },
                    ],
                },
            ],
            prods: P0.map(function (p, i) {
                return ({
                    id: i + 1,
                    name: p[0],
                    brand: p[1],
                    cat: p[2],
                    price: Math.round(p[3] * 100),
                    promo: Math.round(p[4] * 100),
                    stock: p[5],
                    ic: p[6],
                    off: 0,
                    sold: (i * 37) % 90,
                    desc: `${p[0]} da marca ${p[1]}, indicado para o dia a dia da propriedade rural. Produto fictício de demonstração.`,
                    spec: `Marca: ${p[1]} | Categoria: ${CT[p[2]]} | Garantia: 6 meses | SKU: AGR-${1000 + i}`,
                });
            }),
        };
        const mk = function (id, ago, it, st, pay) {
            const items = it.map(function ([i, q]) {
                return ({ id: i, q, p: pr(prod(i)) });
            }), sub = items.reduce(function (a, x) {
                return a + x.p * x.q;
            }, 0), sh = sub > 30000 ? 0 : 1800;
            D.orders = D.orders || [];
            D.orders.push({
                id,
                uid: 2,
                date: now - ago * day,
                items,
                sub,
                ship: sh,
                disc: 0,
                total: sub + sh,
                pay,
                addr: D.users[1].addrs[0],
                st,
                days: 8,
                deliv: st === 'Entregue' ? now - (ago - 1) * day : 0,
                due: now + 3 * day,
            });
        };
        mk(1001, 9, [
            [5, 2],
            [9, 1],
        ], 'Entregue', 'PIX');
        mk(1002, 5, [[17, 1]], 'Entregue', 'Cartão de crédito');
        mk(1003, 3, [
            [10, 3],
            [13, 2],
        ], 'Em transporte', 'Boleto');
        mk(1004, 2, [
            [1, 2],
            [21, 1],
        ], 'Pedido em preparação', 'PIX');
        mk(1005, 0.05, [[23, 4]], 'Aguardando pagamento', 'Boleto');
        save();
    }
    if (!D.v) {
        D.v = 2;
        const P1 = [
            [
                'Sementes de Sorgo Forrageiro 10kg',
                'Agroceres',
                1,
                98,
                0,
                40,
                '🌾',
                'Ciclo: 110 dias | Peso: 10kg | Uso: silagem',
            ],
            [
                'Sementes de Brachiaria Brizantha 20kg',
                'Sementes Piatã',
                1,
                245,
                219,
                25,
                '🌿',
                'Pureza: 98% | Peso: 20kg | Uso: pastagem',
            ],
            [
                'Sementes de Aveia Preta 25kg',
                'Cooperativa Sul',
                1,
                135,
                0,
                30,
                '🌾',
                'Peso: 25kg | Uso: cobertura e pastejo',
            ],
            [
                'Sementes de Trigo 20kg',
                'Biotrigo',
                1,
                168,
                0,
                18,
                '🌾',
                'Peso: 20kg | Plantio: inverno',
            ],
            [
                'Sementes de Tomate 10g',
                'Feltrin',
                1,
                39.9,
                34.9,
                60,
                '🍅',
                'Peso: 10g | Tipo: hortícola',
            ],
            [
                'Sementes de Cenoura 50g',
                'Feltrin',
                1,
                18.9,
                0,
                75,
                '🥕',
                'Peso: 50g | Tipo: hortícola',
            ],
            [
                'Adubo NPK 04-14-08 50kg',
                'Yara',
                6,
                189,
                0,
                50,
                '🧪',
                'Formulação: NPK 04-14-08 | Saco: 50kg',
            ],
            [
                'Ureia Agrícola 50kg',
                'Fertipar',
                6,
                215,
                199,
                35,
                '🧪',
                'Nitrogênio: 45% | Saco: 50kg',
            ],
            [
                'Cloreto de Potássio KCl 50kg',
                'Mosaic',
                6,
                232,
                0,
                28,
                '🧪',
                'K2O: 58% | Saco: 50kg',
            ],
            [
                'Superfosfato Simples 50kg',
                'Mosaic',
                6,
                128,
                0,
                40,
                '🧪',
                'P2O5: 18% | Saco: 50kg',
            ],
            [
                'Calcário Dolomítico 40kg',
                'Calcário Sul',
                6,
                24.9,
                0,
                200,
                '🪨',
                'Correção de solo | Saco: 40kg',
            ],
            [
                'Fertilizante Foliar Líquido 5L',
                'Stoller',
                6,
                149,
                129,
                22,
                '💧',
                'Aplicação foliar | Volume: 5L',
            ],
            [
                'Húmus de Minhoca 20kg',
                'Minhocultura',
                6,
                59,
                0,
                45,
                '🪱',
                'Orgânico | Saco: 20kg',
            ],
            [
                'Sulfato de Amônio 50kg',
                'Fertipar',
                6,
                139,
                0,
                0,
                '🧪',
                'N: 21% | S: 24% | Saco: 50kg',
            ],
            [
                'Herbicida Glifosato 5L',
                'Nortox',
                7,
                119,
                0,
                30,
                '🌿',
                'Ação: pós-emergente | Volume: 5L',
            ],
            [
                'Inseticida Lambda-cialotrina 1L',
                'Syngenta',
                7,
                98,
                89,
                26,
                '🐛',
                'Ação: contato e ingestão | Volume: 1L',
            ],
            [
                'Fungicida Mancozeb 1kg',
                'Dow',
                7,
                56,
                0,
                40,
                '🍄',
                'Ação: protetor | Peso: 1kg',
            ],
            [
                'Adjuvante Óleo Mineral 1L',
                'Basf',
                7,
                42,
                0,
                34,
                '🛢️',
                'Uso: calda de pulverização | Volume: 1L',
            ],
        ];
        let id = Math.max(...D.prods.map(function (p) {
            return p.id;
        }));
        P1.forEach(function (p, i) {
            return D.prods.push({
                id: ++id,
                name: p[0],
                brand: p[1],
                cat: p[2],
                price: Math.round(p[3] * 100),
                promo: Math.round(p[4] * 100),
                stock: p[5],
                ic: p[6],
                off: 0,
                sold: (i * 53 + 11) % 90,
                desc: `${p[0]} da marca ${p[1]}, para uso na lavoura e na pecuária. Produto fictício de demonstração.`,
                spec: p[7] + ' | Marca: ' + p[1],
            });
        });
        save();
    }
    R();
}
function R() {
    if (!D)
        return;
    D.orders.forEach(function (o) {
        if (o.st === ST[0] && o.due < Date.now())
            setSt(o.id, ST[7], 'Prazo de pagamento expirado (RN04).', 1);
    });
    const [r, a] = (location.hash.slice(1) || 'inicio').split('-');
    $('#app').innerHTML = (V[r] || V.inicio)(a);
    hdr();
    scrollTo(0, 0);
}
addEventListener('hashchange', R);
function add(id, q = 1) {
    const p = prod(id);
    if (!av(p))
        return toast('Produto indisponível (RN07).');
    let c = D.cart.find(function (x) {
        return x.id == id;
    });
    const n = (c ? c.q : 0) + q;
    if (n > p.stock)
        return toast(`Estoque insuficiente: restam ${p.stock} unidade(s) (RN01).`);
    c ? (c.q = n) : D.cart.push({ id, q });
    save();
    hdr();
    toast('Adicionado ao carrinho!');
}
function cq(id, d) {
    const c = D.cart.find(function (x) {
        return x.id == id;
    }), p = prod(id);
    if (c.q + d > p.stock)
        return toast('Quantidade acima do estoque (RN01).');
    c.q += d;
    if (c.q < 1)
        D.cart = D.cart.filter(function (x) {
            return x.id != id;
        });
    save();
    R();
}
function rm(id) {
    D.cart = D.cart.filter(function (x) {
        return x.id != id;
    });
    save();
    R();
}
function cs() {
    return D.cart.reduce(function (a, c) {
        return a + pr(prod(c.id)) * c.q;
    }, 0);
};
function cpf(s) {
    s = (s || '').replace(/\D/g, '');
    if (s.length !== 11 || /^(\d)\1+$/.test(s))
        return 0;
    for (let t = 9; t < 11; t++) {
        let d = 0;
        for (let i = 0; i < t; i++)
            d += s[i] * (t + 1 - i);
        if (((d * 10) % 11) % 10 != s[t])
            return 0;
    }
    return 1;
}
const strong = function (s) {
    return s.length >= 8 && /[a-zA-Z]/.test(s) && /\d/.test(s);
}, gv = function (i) {
    return ($('#' + i) || {}).value || '';
};
function note(uid, m) {
    D.notes.unshift({ uid, m, d: Date.now() });
}
function setSt(id, st, msg, silent) {
    const o = D.orders.find(function (x) {
        return x.id == id;
    });
    if (o.st === st)
        return;
    if (st === ST[7] && o.st !== ST[7])
        o.items.forEach(function (i) {
            return (prod(i.id).stock += i.q);
        });
    o.st = st;
    if (st === 'Entregue')
        o.deliv = Date.now();
    note(o.uid, `Pedido #${id}: ${st}. ${msg || ''}`);
    save();
    if (!silent) {
        toast('Status atualizado. Notificação simulada enviada.');
        R();
    }
}
const V = {
    produto: function (id) {
        const p = prod(id);
        if (!p)
            return '<p>Produto não encontrado.</p>';
        const a = av(p);
        return `<div class="two"><div style="overflow:hidden;border-radius:12px;cursor:zoom-in"><img class="zi" src="${img(p)}" style="width:100%;display:block;transition:transform .12s" alt="${esc(p.name)}" onmousemove="const r=this.getBoundingClientRect();this.style.transformOrigin=((event.clientX-r.left)/r.width*100)+'% '+((event.clientY-r.top)/r.height*100)+'%';this.style.transform='scale(1.8)'" onmouseleave="this.style.transform=''"></div><div class="box"><span class="sm">${esc(p.brand)} · ${CT[p.cat]}</span><h2 style="margin:4px 0">${esc(p.name)}</h2><p>${esc(p.desc)}</p><div>${p.promo ? `<span class="old">${fmt(p.price)}</span> ` : ''}<span class="pr">${fmt(pr(p))}</span></div><p><span class="tag ${a ? '' : 'no'}">${a ? 'Disponível: ' + p.stock + ' un.' : 'Produto indisponível no momento'}</span></p><p class="sm"><b>Informações técnicas:</b><br>${esc(p.spec).replace(/ \| /g, '<br>')}</p>${a ? `<label>Quantidade</label><input id="qt" type="number" min="1" max="${p.stock}" value="1"><button style="width:100%" onclick="add(${p.id},Math.max(1,+gv('qt')))">Adicionar ao carrinho</button>` : '<p class="err">Este produto não pode ser comprado agora.</p>'}</div></div>`;
    },
    login: function () {
        return `<div class="box" style="max-width:420px;margin:auto"><h2 style="margin-top:0">Entrar</h2><label>E-mail</label><input id="e" type="email"><label>Senha</label><input id="s" type="password"><p id="m" class="err"></p><button style="width:100%" onclick="login()">Entrar</button><p><a href="#recuperar">Esqueci a senha</a> · <a href="#cadastro">Criar conta</a></p><p class="sm">Demo: cliente@agro.com / Cliente@123 · admin@agro.com / Admin@123</p></div>`;
    },
    cadastro: function () {
        return `<div class="box" style="max-width:560px;margin:auto"><h2 style="margin-top:0">Criar conta</h2>${[
            ['n', 'Nome completo'],
            ['c', 'CPF'],
            ['e', 'E-mail', 'email'],
            ['t', 'Telefone'],
            ['s', 'Senha (8+, letras e números)', 'password'],
            ['s2', 'Confirmar senha', 'password'],
            ['cep', 'CEP'],
            ['rua', 'Endereço (rua)'],
            ['num', 'Número'],
            ['cid', 'Cidade'],
            ['uf', 'Estado (UF)'],
        ]
            .map(function (f) {
            return `<label>${f[1]}</label><input id="${f[0]}" type="${f[2] || 'text'}">`;
        })
            .join('')}<p id="m" class="err"></p><button style="width:100%" onclick="reg()">Cadastrar</button></div>`;
    },
    recuperar: function () {
        return `<div class="box" style="max-width:420px;margin:auto"><h2 style="margin-top:0">Recuperar senha</h2><label>E-mail cadastrado</label><input id="e"><p id="m"></p><button onclick="rec()">Enviar</button><p class="sm">Simulação: sem servidor de e-mail, a senha temporária aparece aqui.</p></div>`;
    },
    carrinho: function () {
        if (!D.cart.length)
            return '<div class="box"><h2>Carrinho vazio</h2><a class="btn" href="#produtos">Ver produtos</a></div>';
        const s = cs(), f = 30000 - s;
        return `<h2 style="margin-top:0">Carrinho</h2>${D.cart
            .map(function (c) {
            const p = prod(c.id);
            return `<div class="box row" style="margin-bottom:8px"><img src="${img(p)}" style="max-width:80px;border-radius:8px" alt="${esc(p.name)}"><div style="flex:3"><b>${esc(p.name)}</b><div class="sm">${fmt(pr(p))} cada</div></div><div><button onclick="cq(${p.id},-1)">−</button> <b>${c.q}</b> <button onclick="cq(${p.id},1)">+</button></div><b>${fmt(pr(p) * c.q)}</b><button class="r" onclick="rm(${p.id})">Remover</button></div>`;
        })
            .join('')}<div class="box"><p>Subtotal: <b class="pr">${fmt(s)}</b></p><p>${f > 0 ? `Faltam ${fmt(f + 1)} para você ganhar frete grátis!` : '🎉 Você ganhou frete grátis nas regiões atendidas!'}</p><a class="btn" href="#checkout">Finalizar compra</a></div>`;
    },
    checkout: function () {
        const u = U();
        if (!u) {
            return '<div class="box"><p>Faça login para finalizar.</p><a class="btn" href="#login">Entrar</a></div>';
        }
        if (!D.cart.length)
            return V.carrinho();
        const s = co.step, sub = cs(), T = totals(sub, co.addr && co.addr.cep, co.ship, co.cp);
        const stp = ['Endereço', 'Entrega', 'Pagamento', 'Revisão', 'Confirmação'];
        let b = '';
        if (s == 1) {
            const a = co.addr || u.addrs[0] || {};
            b = `<label>Endereços salvos</label><select onchange="fillA(this.value)"><option value="">Novo endereço</option>${u.addrs.map(function (x, i) {
                return `<option value="${i}">${esc(x.rua)}, ${esc(x.num)} – ${esc(x.cidade)}</option>`;
            }).join('')}</select>${[
                ['cep', 'CEP'],
                ['rua', 'Rua'],
                ['num', 'Número'],
                ['comp', 'Complemento'],
                ['bairro', 'Bairro'],
                ['cidade', 'Cidade'],
                ['uf', 'Estado'],
            ]
                .map(function (f) {
                return `<label>${f[1]}</label><input id="${f[0]}" value="${esc(a[f[0]])}">`;
            })
                .join('')}<p id="m" class="err"></p><button onclick="s1()">Continuar</button>`;
        }
        if (s == 2) {
            const { sv, o } = opts(co.addr.cep);
            b = `<p>Entrega para CEP ${esc(co.addr.cep)} ${sv ? '(região atendida)' : '<b>(fora da região de frete grátis)</b>'}</p>${o
                .map(function (m, i) {
                const fr = sv && sub > 30000 && i == 0;
                return `<label class="box" style="display:block;margin-bottom:8px"><input type="radio" name="sh" style="width:auto" ${co.ship === i ? 'checked' : ''} onchange="co.ship=${i}"> <b>${m.n}</b> – ${fr ? '<b>Grátis</b>' : fmt(m.v)} – prazo ${m.days} dias úteis</label>`;
            })
                .join('')}<p id="m" class="err"></p><button class="o" onclick="co.step=1;R()">Voltar</button> <button onclick="if(co.ship==null)return toast('Escolha a entrega.');co.step=3;R()">Continuar</button>`;
        }
        if (s == 3) {
            b = `<div class="tabs">${['PIX', 'Cartão de crédito', 'Boleto'].map(function (x) {
                return `<button class="${co.pay === x ? 'on' : ''}" onclick="co.pay='${x}';R()">${x}</button>`;
            }).join('')}</div>${co.pay === 'PIX' ? '<div class="box">QR Code PIX (simulado)<div style="font-size:90px;line-height:1">▦▩▦</div><p class="sm">Pague e use "Simular aprovação" na próxima etapa.</p></div>' : co.pay === 'Boleto' ? '<div class="box">Boleto simulado, vencimento em 3 dias.<p class="sm">34191.79001 01043.510047 91020.150008 1 99990000010000</p></div>' : co.pay ? '<div class="box"><label>Número do cartão (simulado)</label><input id="cn" maxlength="19" placeholder="4111 1111 1111 1111"><div class="row"><div><label>Validade</label><input id="cv" placeholder="MM/AA"></div><div><label>CVV</label><input id="cc" maxlength="4"></div></div><p class="sm">Nenhum dado é enviado ou salvo.</p></div>' : ''}<p id="m" class="err"></p><button class="o" onclick="co.step=2;R()">Voltar</button> <button onclick="s3()">Revisar pedido</button>`;
        }
        if (s == 4) {
            b = `<table>${D.cart
                .map(function (c) {
                const p = prod(c.id);
                return `<tr><td>${esc(p.name)} × ${c.q}</td><td>${fmt(pr(p) * c.q)}</td></tr>`;
            })
                .join('')}</table><p><label>Cupom (AGRO10 ou SAFRA20)</label><input id="cp" value="${esc(co.cp || '')}"><button class="o" onclick="co.cp=gv('cp');R()">Aplicar cupom</button></p>${T.err ? `<p class="err">${T.err}</p>` : ''}<p>Subtotal ${fmt(T.sub)}<br>Frete ${T.f ? 'Grátis' : fmt(T.sh)}<br>Desconto −${fmt(T.disc)}<br><b class="pr">Total ${fmt(T.total)}</b></p><p class="sm">Entrega: ${esc(co.addr.rua)}, ${esc(co.addr.num)} – ${esc(co.addr.cidade)}/${esc(co.addr.uf)} · Pagamento: ${co.pay}</p><button class="o" onclick="co.step=3;R()">Voltar</button> <button ${T.err ? 'disabled' : ''} onclick="co.step=5;R()">Pagar</button>`;
        }
        if (s == 5) {
            b = `<div class="box"><b>Pagamento simulado – ${co.pay}</b><p>Total: ${fmt(T.total)}</p><p>O pedido só é confirmado após a aprovação (RN03).</p><p id="m" class="err"></p><button onclick="place(1)">✅ Simular pagamento aprovado</button> <button class="r" onclick="place(0)">❌ Simular pagamento recusado</button> ${co.pay !== 'Cartão de crédito' ? '<button class="o" onclick="place(2)">Pagar depois (fica aguardando)</button>' : ''}<p><button class="o" onclick="co.step=4;R()">Voltar</button></p></div>`;
        }
        return `<h2 style="margin-top:0">Checkout</h2><div class="tl">${stp.map(function (x, i) {
            return `<div class="${i < s ? 'd' : ''}">${i + 1}. ${x}</div>`;
        }).join('')}</div><div class="box">${b}</div>`;
    },
    sucesso: function (id) {
        return `<div class="box"><h2 style="margin-top:0">🎉 Pedido #${id} registrado!</h2><p>Você pode acompanhar o andamento em Meus pedidos.</p><a class="btn" href="#pedido-${id}">Acompanhar pedido</a></div>`;
    },
    pedidos: function () {
        const u = U();
        if (!u)
            return V.checkout();
        const L = D.orders.filter(function (o) {
            return o.uid === u.id;
        }).sort(function (a, b) {
            return b.id - a.id;
        });
        return `<h2 style="margin-top:0">Meus pedidos</h2>${L.map(function (o) {
            return `<a class="box" style="display:block;margin-bottom:8px" href="#pedido-${o.id}"><b>#${o.id}</b> · ${dt(o.date)} · ${fmt(o.total)}<br><span class="tag">${o.st}</span></a>`;
        }).join('') || '<p>Nenhum pedido ainda.</p>'}`;
    },
    pedido: function (id) {
        const o = D.orders.find(function (x) {
            return x.id == id;
        }), u = U();
        if (!o || !u || (o.uid !== u.id && u.role !== 'admin'))
            return '<p class="err">Pedido não encontrado ou acesso negado.</p>';
        const i = ST.indexOf(o.st);
        return `<h2 style="margin-top:0">Pedido #${o.id}</h2><div class="box"><div class="tl">${ST.slice(0, 7)
            .map(function (x, k) {
            return `<div class="${i < 7 && k <= i ? 'd' : ''}">${x}</div>`;
        })
            .join('')}</div>${o.st === ST[7] ? '<p class="err">Pedido cancelado.</p>' : ''}<p>Data: ${dt(o.date)} · Pagamento: ${o.pay}<br>Entrega: ${esc(o.addr.rua)}, ${esc(o.addr.num)} – ${esc(o.addr.cidade)}/${esc(o.addr.uf)} (${o.days} dias úteis)</p><table>${o.items.map(function (x) {
            return `<tr><td>${esc(prod(x.id).name)} × ${x.q}</td><td>${fmt(x.p * x.q)}</td></tr>`;
        }).join('')}<tr><td>Frete</td><td>${fmt(o.ship)}</td></tr><tr><td>Desconto</td><td>−${fmt(o.disc)}</td></tr><tr><td><b>Total</b></td><td><b>${fmt(o.total)}</b></td></tr></table></div>`;
    },
    conta: function () {
        const u = U();
        if (!u)
            return V.checkout();
        const mine = D.orders.filter(function (o) {
            return o.uid === u.id &&
                o.st === 'Entregue' &&
                Date.now() - o.deliv <= 7 * 864e5;
        });
        return `<h2 style="margin-top:0">Minha conta</h2><div class="two"><div class="box"><b>Dados cadastrais</b><label>Nome</label><input id="n" value="${esc(u.name)}"><label>Telefone</label><input id="t" value="${esc(u.tel)}"><button onclick="u2()">Salvar dados</button><p><b>Endereços</b></p>${u.addrs.map(function (a) {
            return `<div class="sm">${esc(a.rua)}, ${esc(a.num)} – ${esc(a.cidade)}/${esc(a.uf)} (${esc(a.cep)})</div>`;
        }).join('')}<label>Novo endereço: CEP</label><input id="cep"><label>Rua</label><input id="rua"><label>Nº</label><input id="num"><label>Cidade</label><input id="cidade"><label>UF</label><input id="uf"><button onclick="na()">Adicionar endereço</button></div>
<div class="box"><b>Alterar senha</b><label>Senha atual</label><input id="p0" type="password"><label>Nova senha</label><input id="p1" type="password"><button onclick="pw()">Alterar</button><p><b>Troca ou devolução</b> <span class="sm">(até 7 dias após a entrega)</span></p>${mine.length ? `<select id="ro">${mine.map(function (o) {
            return `<option value="${o.id}">Pedido #${o.id}</option>`;
        }).join('')}</select><select id="rp">${[...new Set(mine.flatMap(function (o) {
                return o.items.map(function (i) {
                    return i.id;
                });
            }))].map(function (i) {
            return `<option value="${i}">${esc(prod(i).name)}</option>`;
        }).join('')}</select><select id="rm"><option>Defeito</option><option>Produto errado</option><option>Arrependimento</option></select><textarea id="rd" placeholder="Descreva o problema"></textarea><button onclick="ret()">Enviar solicitação</button>` : '<p class="sm">Nenhum pedido dentro do prazo.</p>'}${D.returns
            .filter(function (r) {
            return r.uid === u.id;
        })
            .map(function (r) {
            return `<div class="sm">Pedido #${r.o} – ${esc(prod(r.p).name)}: <b>${r.st}</b></div>`;
        })
            .join('')}<p><button class="r" onclick="D.sess=null;save();location.hash='inicio'">Sair</button></p></div></div>
<div class="box"><b>🔔 Notificações (simuladas)</b>${D.notes
            .filter(function (n) {
            return n.uid === u.id;
        })
            .slice(0, 8)
            .map(function (n) {
            return `<div class="sm">${dt(n.d)} – ${esc(n.m)}</div>`;
        })
            .join('') || '<div class="sm">Sem notificações.</div>'}</div>`;
    },
    contato: function () {
        return `<div class="box"><h2 style="margin-top:0">Contato e suporte</h2><p>📞 (47) 3000-0000 · ✉️ suporte@agrocampoforte.example</p><p><b>Privacidade:</b> dados pessoais usados apenas para pedidos. <b>Troca e devolução:</b> até 7 dias após a entrega, pela Minha conta.</p><label>Mensagem</label><textarea id="ms"></textarea><button onclick="gv('ms').trim()?(toast('Mensagem enviada (simulação).'),$('#ms').value=''):toast('Escreva uma mensagem.')">Enviar</button></div>`;
    },
    admin: function () {
        const u = U();
        if (!u || u.role !== 'admin')
            return '<p class="err">Acesso restrito a administradores.</p>';
        const ok = D.orders.filter(function (o) {
            return o.st !== ST[7];
        }), bars = function (L) {
            const m = Math.max(1, ...L.map(function (x) {
                return x[1];
            }));
            return L.map(function (x) {
                return `<div class="bar"><span>${esc(x[0])}</span><i style="width:${(x[1] / m) * 55}%"></i>${x[2] || x[1]}</div>`;
            }).join('');
        };
        const tabs = `<div class="tabs">${[
            ['dash', 'Dashboard'],
            ['prods', 'Produtos'],
            ['ped', 'Pedidos'],
            ['est', 'Estoque'],
            ['rel', 'Relatórios'],
        ]
            .map(function (t) {
            return `<button class="${AT === t[0] ? 'on' : ''}" onclick="AT='${t[0]}';R()">${t[1]}</button>`;
        })
            .join('')}</div>`;
        let b = '';
        if (AT === 'dash') {
            const tv = ok.reduce(function (a, o) {
                return a + o.total;
            }, 0), top = {};
            ok.forEach(function (o) {
                return o.items.forEach(function (i) {
                    return (top[i.id] = (top[i.id] || 0) + i.q);
                });
            });
            const day = {};
            ok.forEach(function (o) {
                const k = dt(o.date);
                day[k] = (day[k] || 0) + o.total;
            });
            b = `<div class="grid6">${[
                ['Vendas', fmt(tv)],
                ['Pedidos', D.orders.length],
                ['Produtos', D.prods.length],
                ['Estoque baixo', D.prods.filter(function (p) {
                        return p.stock <= 5;
                    }).length],
                ['Aguardando pgto', D.orders.filter(function (o) {
                        return o.st === ST[0];
                    }).length],
                [
                    'Em andamento',
                    D.orders.filter(function (o) {
                        return ST.indexOf(o.st) > 0 && ST.indexOf(o.st) < 6;
                    })
                        .length,
                ],
            ]
                .map(function (k) {
                return `<div class="box"><div class="sm">${k[0]}</div><b class="pr">${k[1]}</b></div>`;
            })
                .join('')}</div><div class="two"><div class="box"><b>Vendas por dia</b>${bars(Object.entries(day).map(function ([k, v]) {
                return [k, v, fmt(v)];
            }))}</div><div class="box"><b>Mais vendidos</b>${bars(Object.entries(top)
                .sort(function (a, b) {
                return b[1] - a[1];
            })
                .slice(0, 5)
                .map(function ([i, q]) {
                return [prod(i).name.slice(0, 16), q];
            }))}</div><div class="box"><b>Situação dos pedidos</b>${bars(ST.map(function (s) {
                return [s, D.orders.filter(function (o) {
                        return o.st === s;
                    }).length];
            }))}</div><div class="box"><b>Estoque</b>${bars(D.prods.slice(0, 12).map(function (p) {
                return [p.name.slice(0, 16), p.stock];
            }))}</div></div>`;
        }
        if (AT === 'prods') {
            const e = prod(AT_E) || {};
            b = `<div class="box"><b>${e.id ? 'Editar' : 'Novo'} produto</b><div class="row"><div><label>Nome</label><input id="pn" value="${esc(e.name)}"></div><div><label>Marca</label><input id="pb" value="${esc(e.brand)}"></div><div><label>Categoria</label><select id="pc">${CT.map(function (c, i) {
                return `<option value="${i}" ${e.cat === i ? 'selected' : ''}>${c}</option>`;
            }).join('')}</select></div></div><div class="row"><div><label>Preço (R$)</label><input id="pp" type="number" step="0.01" value="${e.price ? e.price / 100 : ''}"></div><div><label>Promo (R$, opcional)</label><input id="pm" type="number" step="0.01" value="${e.promo ? e.promo / 100 : ''}"></div><div><label>Estoque</label><input id="ps" type="number" value="${e.stock ?? ''}"></div><div><label>Foto do produto</label><input id="pf" type="file" accept="image/*" style="padding:8px"></div></div><label>Descrição</label><input id="pd" value="${esc(e.desc)}"><label><input id="po" type="checkbox" style="width:auto" ${e.off ? 'checked' : ''}> Marcar como indisponível</label><p id="m" class="err"></p><button onclick="sp()">Salvar produto</button></div><div class="box"><b>Fotos em lote</b><p class="sm">Selecione várias fotos nomeadas como o produto (ex.: enxada-larga-2-5-lb.jpg). O site associa pelo nome.</p><input type="file" accept="image/*" multiple onchange="bulk(this.files)"></div><div class="sc"><table>${D.prods.map(function (p) {
                return `<tr><td><img src="${img(p)}" style="width:44px;border-radius:6px;vertical-align:middle" alt=""> ${esc(p.name)}</td><td>${fmt(pr(p))}</td><td>${p.stock}</td><td><button onclick="AT_E=${p.id};R()">Editar</button> <button class="r" onclick="if(confirm('Excluir?')){D.prods=D.prods.filter(function(x){return x.id != ${p.id}});D.cart=D.cart.filter(function(x){return x.id != ${p.id}});save();R()}">Excluir</button></td></tr>`;
            }).join('')}</table></div>`;
        }
        if (AT === 'ped')
            b = `<div class="sc"><table>${[...D.orders]
                .reverse()
                .map(function (o) {
                return `<tr><td><a href="#pedido-${o.id}">#${o.id}</a><br>${dt(o.date)}</td><td>${fmt(o.total)}<br>${o.pay}</td><td>${esc(o.addr.cidade)}/${esc(o.addr.uf)}</td><td><select onchange="setSt(${o.id},this.value)">${ST.map(function (s) {
                    return `<option ${s === o.st ? 'selected' : ''}>${s}</option>`;
                }).join('')}</select></td></tr>`;
            })
                .join('')}</table></div>`;
        if (AT === 'est')
            b = `<div class="sc"><table>${D.prods.map(function (p) {
                return `<tr><td>${esc(p.name)} ${p.stock <= 5 ? '<span class="tag no">baixo</span>' : ''}</td><td><input type="number" min="0" style="width:90px;margin:0" value="${p.stock}" onchange="if(+this.value<0)return toast('Estoque não pode ser negativo.');prod(${p.id}).stock=+this.value;save();toast('Estoque atualizado.')"></td></tr>`;
            }).join('')}</table></div>`;
        if (AT === 'rel') {
            const a = RP.a ? new Date(RP.a).getTime() : 0, z = RP.b ? new Date(RP.b).getTime() + 864e5 : 1e15, L = D.orders.filter(function (o) {
                return o.date >= a && o.date < z;
            }), vv = L.filter(function (o) {
                return o.st !== ST[7];
            }).reduce(function (s, o) {
                return s + o.total;
            }, 0);
            b = `<div class="row"><div><label>De</label><input type="date" value="${RP.a}" onchange="RP.a=this.value;R()"></div><div><label>Até</label><input type="date" value="${RP.b}" onchange="RP.b=this.value;R()"></div></div><div class="box"><p>Pedidos: <b>${L.length}</b> · Vendas (sem cancelados): <b>${fmt(vv)}</b></p><div class="sc"><table>${L.map(function (o) {
                return `<tr><td>#${o.id}</td><td>${dt(o.date)}</td><td>${o.st}</td><td>${fmt(o.total)}</td></tr>`;
            }).join('')}</table></div><p><b>Estoque atual:</b> ${D.prods.map(function (p) {
                return esc(p.name) + ' (' + p.stock + ')';
            }).join(', ')}</p></div>`;
        }
        return `<h2 style="margin-top:0">Painel administrativo</h2>${tabs}${b}`;
    },
};
var AT_E = 0;
async function login() {
    const u = D.users.find(function (x) {
        return x.email === gv('e').trim().toLowerCase();
    });
    if (!u || u.h !== (await H(gv('s'))))
        return ($('#m').textContent = 'E-mail ou senha incorretos.');
    D.sess = u.id;
    save();
    location.hash = u.role === 'admin' ? 'admin' : 'conta';
    R();
}
async function reg() {
    const g = gv, e = g('e').trim().toLowerCase();
    let m = '';
    if (!g('n').trim() || !g('t') || !g('rua') || !g('cid') || !g('uf'))
        m = 'Preencha todos os campos obrigatórios.';
    else if (!cpf(g('c')))
        m = 'CPF inválido.';
    else if (!/^\S+@\S+\.\S+$/.test(e))
        m = 'E-mail inválido.';
    else if (!strong(g('s')))
        m = 'Senha fraca: mínimo 8 caracteres com letras e números.';
    else if (g('s') !== g('s2'))
        m = 'As senhas não coincidem.';
    else if (g('cep').replace(/\D/g, '').length !== 8)
        m = 'CEP inválido.';
    else if (D.users.some(function (u) {
        return u.email === e;
    }))
        m = 'E-mail já cadastrado.';
    if (m)
        return ($('#m').textContent = m);
    const id = Date.now();
    D.users.push({
        id,
        name: g('n').trim(),
        cpf: g('c').replace(/\D/g, ''),
        email: e,
        tel: g('t'),
        role: 'cliente',
        h: await H(g('s')),
        addrs: [
            {
                cep: g('cep').replace(/\D/g, ''),
                rua: g('rua'),
                num: g('num'),
                comp: '',
                bairro: '',
                cidade: g('cid'),
                uf: g('uf'),
            },
        ],
    });
    D.sess = id;
    save();
    toast('Cadastro realizado!');
    location.hash = 'conta';
}
async function rec() {
    const u = D.users.find(function (x) {
        return x.email === gv('e').trim().toLowerCase();
    });
    if (!u)
        return ($('#m').innerHTML =
            '<span class="err">E-mail não encontrado.</span>');
    const t = 'Temp' + Math.floor(1000 + Math.random() * 9000) + 'a';
    u.h = await H(t);
    save();
    $('#m').innerHTML = `E-mail simulado enviado. Senha temporária: <b>${t}</b>`;
}
function u2() {
    const u = U();
    u.name = gv('n') || u.name;
    u.tel = gv('t');
    save();
    toast('Dados atualizados.');
    hdr();
}
function na() {
    const a = {
        cep: gv('cep').replace(/\D/g, ''),
        rua: gv('rua'),
        num: gv('num'),
        comp: '',
        bairro: '',
        cidade: gv('cidade'),
        uf: gv('uf'),
    };
    if (a.cep.length !== 8 || !a.rua || !a.cidade)
        return toast('Preencha CEP, rua e cidade.');
    U().addrs.push(a);
    save();
    R();
}
async function pw() {
    const u = U();
    if (u.h !== (await H(gv('p0'))))
        return toast('Senha atual incorreta.');
    if (!strong(gv('p1')))
        return toast('Nova senha fraca.');
    u.h = await H(gv('p1'));
    save();
    toast('Senha alterada.');
}
function ret() {
    const o = D.orders.find(function (x) {
        return x.id == gv('ro');
    });
    if (!o || o.st !== 'Entregue' || Date.now() - o.deliv > 7 * 864e5)
        return toast('Fora do prazo de 7 dias (RN05).');
    if (!gv('rd').trim())
        return toast('Descreva o problema.');
    D.returns.push({
        uid: U().id,
        o: o.id,
        p: +gv('rp'),
        mt: gv('rm'),
        ds: gv('rd'),
        st: 'Em análise',
    });
    save();
    toast('Solicitação enviada.');
    R();
}
function fillA(i) {
    const a = U().addrs[i] || {};
    ['cep', 'rua', 'num', 'comp', 'bairro', 'cidade', 'uf'].forEach(function (k) {
        return ($('#' + k).value = a[k] || '');
    });
}
function s1() {
    const a = {};
    ['cep', 'rua', 'num', 'comp', 'bairro', 'cidade', 'uf'].forEach(function (k) {
        return (a[k] = gv(k).trim());
    });
    a.cep = a.cep.replace(/\D/g, '');
    if (a.cep.length !== 8 || !a.rua || !a.num || !a.cidade || !a.uf)
        return ($('#m').textContent =
            'Informe CEP (8 dígitos), rua, número, cidade e estado.');
    co.addr = a;
    co.step = 2;
    R();
}
function s3() {
    if (!co.pay)
        return ($('#m').textContent = 'Escolha a forma de pagamento.');
    if (co.pay === 'Cartão de crédito' &&
        (gv('cn').replace(/\D/g, '').length !== 16 ||
            !gv('cv') ||
            gv('cc').length < 3))
        return ($('#m').textContent = 'Dados do cartão incompletos.');
    co.step = 4;
    R();
}
function place(k) {
    if (!k)
        return ($('#m').textContent =
            'Pagamento recusado. O pedido NÃO foi confirmado (RN03). Tente novamente.');
    for (const c of D.cart) {
        const p = prod(c.id);
        if (!p || !av(p) || c.q > p.stock) {
            toast('Estoque mudou: ajuste o carrinho.');
            return (location.hash = 'carrinho');
        }
    }
    const sub = cs(), T = totals(sub, co.addr.cep, co.ship, co.cp);
    if (T.err)
        return ($('#m').textContent = T.err);
    const o = opts(co.addr.cep).o[co.ship], id = ++D.nid, paid = k == 1;
    D.cart.forEach(function (c) {
        return (prod(c.id).stock -= c.q);
    });
    D.orders.push({
        id,
        uid: U().id,
        date: Date.now(),
        items: D.cart.map(function (c) {
            return ({ id: c.id, q: c.q, p: pr(prod(c.id)) });
        }),
        sub,
        ship: T.sh,
        disc: T.disc,
        total: T.total,
        pay: co.pay,
        addr: co.addr,
        st: paid ? ST[1] : ST[0],
        days: o.days,
        deliv: 0,
        due: Date.now() + (co.pay === 'PIX' ? 864e5 : 3 * 864e5),
    });
    note(U().id, `Pedido #${id} ${paid ? 'confirmado: pagamento aprovado' : 'aguardando pagamento'}.`);
    D.cart = [];
    co = { step: 1 };
    save();
    location.hash = 'sucesso-' + id;
}
async function sp() {
    const n = gv('pn').trim(), pc = Math.round(+gv('pp') * 100), pm = Math.round(+gv('pm') * 100), s = parseInt(gv('ps'));
    if (!n || !gv('pb').trim() || !(pc > 0) || !(s >= 0) || (pm && pm >= pc))
        return ($('#m').textContent =
            'Verifique nome, marca, preço (promo menor que o preço) e estoque (não negativo).');
    let p = prod(AT_E);
    if (!p) {
        p = { id: Math.max(0, ...D.prods.map(function (x) {
                return x.id;
            })) + 1, sold: 0 };
        D.prods.push(p);
    }
    Object.assign(p, {
        name: n,
        brand: gv('pb').trim(),
        cat: +gv('pc'),
        price: pc,
        promo: pm,
        stock: s,
        ic: p.ic || '📦',
        desc: gv('pd') || n,
        spec: p.spec || 'Marca: ' + gv('pb') + ' | Garantia: 6 meses',
        off: $('#po').checked ? 1 : 0,
    });
    const f = $('#pf').files[0];
    if (f)
        p.photo = await shrink(f);
    AT_E = 0;
    save();
    toast('Produto salvo.');
    R();
}
function slug(s) {
    return s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '');
};
async function bulk(fs) {
    let n = 0;
    for (const f of fs) {
        const k = slug(f.name.replace(/\.[^.]+$/, '')), p = D.prods.find(function (x) {
            return slug(x.name) === k;
        }) ||
            D.prods.find(function (x) {
                return k.length > 3 && slug(x.name).includes(k);
            });
        if (p) {
            p.photo = await shrink(f);
            n++;
        }
    }
    save();
    toast(n + ' foto(s) associada(s) de ' + fs.length);
    R();
}
function fav(id, b) {
    D.fav = D.fav || [];
    const i = D.fav.indexOf(id);
    i < 0 ? D.fav.push(id) : D.fav.splice(i, 1);
    b.textContent = i < 0 ? '♥' : '♡';
    save();
    toast(i < 0 ? 'Adicionado aos favoritos' : 'Removido dos favoritos');
}
function qv(id) {
    const p = prod(id), a = av(p);
    $('#md').innerHTML =
        `<div class="box"><img src="${img(p)}" style="width:100%;border-radius:8px" alt="${esc(p.name)}"><h3>${esc(p.name)}</h3><div class="sm">${esc(p.brand)}</div><p>${esc(p.desc)}</p><span class="pr">${fmt(pr(p))}</span><div class="row" style="margin-top:10px"><button ${a ? '' : 'disabled'} onclick="add(${p.id});$('#md').style.display='none'">Adicionar ao carrinho</button><a class="btn o" href="#produto-${p.id}" onclick="$('#md').style.display='none'">Detalhes</a><button class="o" onclick="$('#md').style.display='none'">Fechar</button></div></div>`;
    $('#md').style.display = 'flex';
}
function sug(v) {
    const b = $('#sg');
    v = v.trim().toLowerCase();
    const L = v.length < 2
        ? []
        : D.prods.filter(function (p) {
            return p.name.toLowerCase().includes(v);
        }).slice(0, 5);
    b.innerHTML = L.map(function (p) {
        return `<a href="#produto-${p.id}" onclick="$('#sg').style.display='none'">${esc(p.name)} <span class="sm">${fmt(pr(p))}</span></a>`;
    }).join('');
    b.style.display = L.length ? 'block' : 'none';
}
$('#md').onclick = function (e) {
    if (e.target.id === 'md')
        e.currentTarget.style.display = 'none';
};
addEventListener('keydown', function (e) {
    if (e.key === 'Escape')
        $('#md').style.display = 'none';
});
document.addEventListener('click', function (e) {
    if (!e.target.closest('.top form'))
        $('#sg').style.display = 'none';
});
addEventListener('scroll', function () {
    $('#up').style.display = scrollY > 400 ? 'block' : 'none';
});
document.querySelector('header').innerHTML =
    `<div class="top"><button id="mb" onclick="$('nav').classList.toggle('open')" aria-label="Menu">☰</button><a class="logo" href="#inicio">Agro<span>Mais</span></a><form onsubmit="F.q=this.q.value;F.n=6;location.hash='produtos';R();return false"><input name="q" placeholder="Buscar sementes, rações, ferramentas, medicamentos…" aria-label="Buscar" autocomplete="off" oninput="sug(this.value)"><div id="sg"></div></form><a id="ua" href="#login"></a><a id="ca" href="#carrinho"></a></div><nav>${CT.map(function (c, i) {
        return `<a href="#produtos" onclick="F.cs=[${i}];F.cat='';F.off=0;F.n=6">${c}</a>`;
    }).join('')}<a href="#produtos" onclick="F.off=1">Ofertas</a><a href="#pedidos">Meus pedidos</a><a href="#contato">Contato</a></nav>`;
document.querySelector('footer').innerHTML =
    `<div class="fg"><div><div class="logo">Agro<span>Mais</span></div><p>Sua loja virtual de produtos agropecuários.<br>Pagamento: PIX · Cartão de crédito · Boleto bancário (simulados)<br>© AgroMais — Projeto acadêmico SENAI</p></div><div><b>Institucional</b><a href="#contato">Sobre nós</a><a href="#contato">Política de trocas e devoluções</a><a href="#contato">Política de privacidade</a><a href="#contato">Termos de uso</a></div><div><b>Contato</b><span>(47) 3000-0000</span><span>suporte@agromais.example</span><span>Itajaí – SC · Entrega: SP, PR, SC e RS</span></div></div>`;
function hdr() {
    const u = U();
    let n = 0;

    for (let i = 0; i < D.cart.length; i++) {
        n += D.cart[i].q;
    }
    $('#ua').textContent = u
        ? u.role === 'admin'
            ? 'Painel admin'
            : 'Minha conta · ' + u.name.split(' ')[0]
        : 'Entrar / Minha conta';
    $('#ua').href = u ? (u.role === 'admin' ? '#admin' : '#conta') : '#login';
    $('#ca').textContent = 'Carrinho (' + n + ')';
    $('nav').classList.remove('open');
}
function card(p) {
    const a = av(p);
    return `<div class="card"><div class="ph" style="position:relative;overflow:hidden">${p.promo ? '<span class="ofb">OFERTA</span>' : ''}<a href="#produto-${p.id}"><img class="zi" src="${img(p)}" alt="${esc(p.name)}"></a><button class="hb" onclick="fav(${p.id},this)" aria-label="Favoritar">${D.fav && D.fav.includes(p.id) ? '♥' : '♡'}</button><button class="qv" onclick="qv(${p.id})">Espiar</button></div><a class="pn" href="#produto-${p.id}">${esc(p.name)}</a><div class="sm">${esc(p.brand)}</div><div class="${a ? 'ok' : 'bad'}">${a ? 'Em estoque' : 'Sem estoque'}</div><div>${p.promo ? `<span class="old">${fmt(p.price)}</span> ` : ''}<span class="pr">${fmt(pr(p))}</span></div><button class="full" ${a ? '' : 'disabled'} onclick="add(${p.id})">${a ? 'Adicionar ao carrinho' : 'Indisponível'}</button></div>`;
}
V.inicio = function () {
    const g = function (L) {
        return `<div class="grid">${L.map(card).join('')}</div>`;
    }, top = [...D.prods].sort(function (a, b) {
        return b.sold - a.sold;
    });
    return `<section class="hero2"><div><span class="bd">FRETE GRÁTIS</span><h1>Tudo para a sua produção, a um clique</h1><p>Compre sementes, rações, ferramentas e muito mais. Frete grátis em compras acima de R$ 300,00 nas regiões atendidas.</p><a class="btn" href="#produtos" onclick="F.off=1;F.cs=[];F.n=6">Ver ofertas</a></div><div class="big">Banner promocional — foto de lavoura/produtos</div></section><h2>Categorias em destaque</h2><div class="cats">${CT.map(function (c, i) {
        return `<a class="cat" style="--c:${CC[i]}" href="#produtos" onclick="F.cs=[${i}];F.cat='';F.off=0;F.n=6"><span class="ci">${c[0]}</span><b>${c}</b><span class="sm">${CD[i]}</span><span class="ct">${D.prods.filter(function (p) {
            return p.cat === i && av(p);
        }).length} produtos disponíveis →</span></a>`;
    }).join('')}</div><div class="hd"><h2>Mais vendidos</h2><a href="#produtos" onclick="F.cs=[];F.off=0">Ver todos</a></div>${g(top.slice(0, 4))}<div class="hd"><h2>Ofertas</h2><a href="#produtos" onclick="F.off=1;F.cs=[]">Ver todos</a></div>${g(D.prods.filter(function (p) {
        return p.promo && av(p);
    }).slice(0, 4))}<div class="hd"><h2>Sementes e fertilizantes</h2><a href="#produtos" onclick="F.cs=[1,6];F.off=0">Ver todos</a></div>${g(top.filter(function (p) {
        return p.cat == 1 || p.cat == 6;
    }).slice(0, 4))}<h2>Por que comprar na AgroMais</h2><div class="grid">${[
        ['Frete grátis', 'Acima de R$ 300,00 nas regiões atendidas'],
        ['Pagamento seguro', 'Pedido confirmado após aprovação'],
        ['Acompanhe sua entrega', 'Rastreamento do pedido'],
        ['Troca e devolução', 'Conforme a política da loja'],
    ]
        .map(function (x) {
        return `<div class="box"><b>${x[0]}</b><div class="sm">${x[1]}</div></div>`;
    })
        .join('')}</div>`;
};
V.produtos = function () {
    if (F.cat !== '' && F.cat != null) {
        F.cs = [+F.cat];
        F.cat = '';
    }
    F.cs = F.cs || [];
    F.n = F.n || 6;
    const L = D.prods.filter(function (p) {
        return (!F.q || p.name.toLowerCase().includes(F.q.toLowerCase())) &&
            (!F.cs.length || F.cs.includes(p.cat)) &&
            (!F.brand || p.brand === F.brand) &&
            (!F.min || pr(p) >= F.min * 100) &&
            (!F.max || pr(p) <= F.max * 100) &&
            (!F.stock || av(p)) &&
            (!F.off || p.promo);
    });
    L.sort({
        pop: function (a, b) {
            return b.sold - a.sold;
        },
        min: function (a, b) {
            return pr(a) - pr(b);
        },
        max: function (a, b) {
            return pr(b) - pr(a);
        },
        nome: function (a, b) {
            return a.name.localeCompare(b.name);
        },
    }[F.sort || 'pop']);
    const t = F.cs.length == 1 ? CT[F.cs[0]] : F.off ? 'Ofertas' : 'Todos os produtos';
    return `<div class="cg"><aside class="flt box"><b>Filtros</b><b class="sm">Categoria</b>${CT.map(function (c, i) {
        return `<label class="ck"><input type="checkbox" ${F.cs.includes(i) ? 'checked' : ''} onchange="tg(${i})"> ${c}</label>`;
    }).join('')}<b class="sm">Marca</b><select id="fb"><option value="">Selecionar marca</option>${[
        ...new Set(D.prods.map(function (p) {
            return p.brand;
        })),
    ]
        .sort()
        .map(function (b) {
        return `<option ${F.brand === b ? 'selected' : ''}>${b}</option>`;
    })
        .join('')}</select><b class="sm">Preço</b><div class="row"><input id="fmn" type="number" placeholder="R$ mín." value="${F.min || ''}"><input id="fmx" type="number" placeholder="R$ máx." value="${F.max || ''}"></div><label class="ck"><input id="fs" type="checkbox" ${F.stock ? 'checked' : ''}> Somente em estoque</label><button class="full" onclick="ap()">Aplicar filtros</button><button class="o full" onclick="F={q:'',cat:'',cs:[],sort:'pop',n:6};R()">Limpar</button></aside><section><div class="row top2"><span class="sm">Início › ${t} · ${L.length} produtos encontrados${F.q ? ' para "' + esc(F.q) + '"' : ''}</span><select aria-label="Ordenar" onchange="F.sort=this.value;R()">${[
        ['pop', 'Mais populares'],
        ['min', 'Menor preço'],
        ['max', 'Maior preço'],
        ['nome', 'Nome'],
    ]
        .map(function (o) {
        return `<option value="${o[0]}" ${F.sort === o[0] ? 'selected' : ''}>Ordenar: ${o[1]}</option>`;
    })
        .join('')}</select></div><div class="grid3">${L.slice(0, F.n).map(card).join('') || '<p>Nenhum produto encontrado.</p>'}</div>${L.length > F.n ? '<button class="o full" onclick="const y=scrollY;F.n+=6;R();scrollTo(0,y)">Carregar mais produtos</button>' : ''}</section></div>`;
};
const CD = [
    'Enxadas, foices, facões e alicates',
    'Milho, soja, pastagem e hortaliças',
    'Bovinos, aves, equinos e suínos',
    'Vermífugos, vacinas e antibióticos',
    'Pulverizadores, roçadeiras e cercas',
    'Botas, luvas, chapéus e baldes',
    'Adubos NPK, ureia e calcário',
    'Herbicidas, inseticidas e fungicidas',
];
function tg(i) {
    F.cs = F.cs || [];
    const k = F.cs.indexOf(i);
    k < 0 ? F.cs.push(i) : F.cs.splice(k, 1);
    F.n = 6;
    R();
}
function ap() {
    F.brand = gv('fb');
    F.min = gv('fmn');
    F.max = gv('fmx');
    F.stock = $('#fs').checked ? 1 : 0;
    F.n = 6;
    R();
}
init();
