/* הג'יני של ה-AI — קוד משותף לטלפון ולמסך המדריך: נתונים, ציור באנימציה, ערוץ לייב */
var GENIE = (function () {
  var TOPIC = 'elior-genie-r7q2kx9w';
  var NTFY = 'https://ntfy.sh/';
  var KEYS = ['subj', 'act', 'place', 'det', 'style'];

  /* ---------------- נתונים ---------------- */
  var PLACES = [['space', '🪐', 'בחלל'], ['beach', '🏖️', 'על חוף הים'], ['forest', '🌲', 'ביער קסום'], ['city', '🏙️', 'בעיר']];
  var STYLES = [['cartoon', '🖍️', 'בסגנון מצויר'], ['pencil', '✏️', 'בציור עיפרון'], ['pixel', '👾', 'בסגנון פיקסלים'], ['water', '🎨', 'בצבעי מים']];
  var ACTS = [['ice', '🍦', 'אוכל גלידה'], ['guitar', '🎸', 'מנגן בגיטרה'], ['surf', '🏄', 'גולש על גל'], ['book', '📖', 'קורא ספר']];
  var WEAR = [['crown', '👑', 'עם כתר זהב'], ['glasses', '🕶️', 'עם משקפי שמש'], ['hat', '🎩', 'עם כובע קוסמים'], ['scarf', '🧣', 'עם צעיף אדום']];
  var COLORS = [['red', '🟥', 'בצבע אדום'], ['blue', '🟦', 'בצבע כחול'], ['yellow', '🟨', 'בצבע צהוב'], ['purple', '🟪', 'בצבע סגול']];
  var DECOR = [['flag', '🚩', 'עם דגל'], ['stars', '⭐', 'עם כוכבים'], ['rainbow', '🌈', 'עם קשת בענן'], ['balloons', '🎈', 'עם בלונים']];
  function blocks(subjT, subj, actT, act, det) {
    return { subj: { t: subjT, o: subj }, act: { t: actT, o: act }, place: { t: 'איפה?', o: PLACES }, det: { t: 'פרט מיוחד', o: det }, style: { t: 'באיזה סגנון?', o: STYLES } };
  }
  var TYPES = {
    animal: { t: 'חיה', e: '🐾', def: 'חיה', b: blocks('מי?', [['dragon', '🐲', 'דרקון קטן'], ['cat', '🐱', 'חתול'], ['dog', '🐶', 'כלב'], ['uni', '🦄', 'חד-קרן']], 'מה הוא עושה?', ACTS, WEAR) },
    robot: { t: 'רובוט', e: '🤖', def: 'רובוט', b: blocks('איזה רובוט?', [['boxbot', '🤖', 'רובוט מרובע'], ['roundbot', '🟡', 'רובוט עגול'], ['bigbot', '🦾', 'רובוט ענק'], ['tinybot', '🔩', 'רובוט זעיר']], 'מה הוא עושה?', ACTS, WEAR) },
    vehicle: { t: 'רכב', e: '🚗', def: 'רכב', b: blocks('איזה רכב?', [['car', '🚗', 'מכונית'], ['rocket', '🚀', 'חללית'], ['boat', '⛵', 'סירה'], ['bus', '🚌', 'אוטובוס']], 'באיזה צבע?', COLORS, DECOR) },
    house: { t: 'בית', e: '🏠', def: 'בית', b: blocks('איזה בית?', [['house', '🏠', 'בית קטן'], ['castle', '🏰', 'טירה'], ['treehouse', '🌳', 'בית על עץ'], ['tower', '🗼', 'מגדלור']], 'באיזה צבע?', COLORS, DECOR) }
  };
  var TARGET = { type: 'animal', subj: 'dragon', act: 'ice', place: 'beach', det: 'glasses', style: 'pencil' };
  var DEMO = { type: 'animal', subj: 'cat', act: 'guitar', place: 'space', det: 'crown', style: 'cartoon' };

  function TY(s) { return TYPES[s && s.type] || TYPES.animal; }
  function opt(s, k) {
    var v = s && s[k]; if (!v) return null;
    var o = TY(s).b[k].o; for (var i = 0; i < o.length; i++) if (o[i][0] === v) return o[i];
    return null;
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) {
    s = s || {}; var o = { type: TYPES[s.type] ? s.type : 'animal' };
    KEYS.forEach(function (k) { var t = { type: o.type }; t[k] = s[k]; if (opt(t, k)) o[k] = s[k]; });
    return o;
  }
  function promptText(s) {
    var p = KEYS.map(function (k) { var o = opt(s, k); return o ? o[2] : null; });
    var t = 'צייר לי ' + (p[0] || TY(s).def);
    if (p[1]) t += ' ' + p[1]; if (p[2]) t += ' ' + p[2]; if (p[3]) t += ', ' + p[3]; if (p[4]) t += ', ' + p[4];
    return t;
  }
  /* check: משווים לתשובה הנכונה של האתגר. holes: מראים מקום ריק לקובייה שחסרה */
  function promptHTML(s, check, holes) {
    var h = '<span class="pw">צייר לי</span> ';
    KEYS.forEach(function (k, i) {
      var o = opt(s, k), sep = i >= 3 ? '<span class="pw">, </span>' : (i > 0 ? ' ' : '');
      var mark = check ? (s[k] === TARGET[k] ? ' ok' : ' bad') : '';
      if (o) h += sep + '<b class="pt' + mark + '">' + esc(o[2]) + '</b>';
      else if (k === 'subj' && !holes && !check) h += '<b class="pt">' + TY(s).def + '</b>';
      else if (holes || check) h += (i > 0 ? ' ' : '') + '<i class="ph' + mark + '">' + TY(s).b[k].t + '</i>';
    });
    return h;
  }

  /* ---------------- ציור ---------------- */
  var COL = { red: '#e5484d', blue: '#4b8bf5', yellow: '#f5c445', purple: '#9b6bf0' };
  var SKY = { space: ['#0b0f2a', '#2b1d62'], beach: ['#8fd6f7', '#fde8b4'], forest: ['#d4f0dc', '#86c991'], city: ['#ffcf9e', '#ffeccc'] };
  var STY = { line: { k: '#2a2340', w: 2.4 }, cartoon: { k: '#2a2340', w: 3.4 }, pixel: { k: '#2a2340', w: 3.4 }, pencil: { k: '#4a4853', w: 2 }, water: { k: '#6a5d8c', w: 1.6 } };
  var R0 = 'x="0" y="0" width="400" height="250"';
  var BOT = { boxbot: 1, roundbot: 1, bigbot: 1, tinybot: 1 };
  /* נקודות עיגון: ראש, עיניים, צוואר, ידיים */
  var ANC = {
    cat: { top: 84, eye: 114, neck: 152, lh: [150, 172], rh: [250, 172] },
    dog: { top: 88, eye: 112, neck: 154, lh: [150, 174], rh: [250, 174] },
    dragon: { top: 90, eye: 114, neck: 152, lh: [150, 174], rh: [250, 174] },
    uni: { top: 90, eye: 114, neck: 152, lh: [150, 174], rh: [250, 174] },
    boxbot: { top: 88, eye: 112, neck: 146, lh: [148, 200], rh: [252, 200] },
    roundbot: { top: 78, eye: 106, neck: 146, lh: [150, 186], rh: [250, 186] }
  };
  var TOPS = { car: [200, 152], rocket: [200, 56], boat: [200, 88], bus: [200, 138], house: [240, 92], castle: [138, 74], treehouse: [200, 40], tower: [200, 54] };

  function lum(c) {
    var m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return 0.6;
    var n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }
  function painter(sty, uid) {
    var st = STY[sty] || STY.line, plain = sty === 'line' || sty === 'pencil';
    var fo = sty === 'water' ? 0.78 : 1;
    function fill(c) {
      if (c === 'none') return 'none'; if (c === 'ink') return st.k;
      if (sty === 'line') return '#ffffff';
      if (sty === 'pencil') { var lu = lum(c); return lu > 0.74 ? '#f7f4ec' : lu > 0.42 ? 'url(#h' + uid + ')' : 'url(#hd' + uid + ')'; }
      return c;
    }
    function I(tag, a, c, o) {
      o = o || {}; var f = fill(c), op = f === 'none' ? 0 : (c === 'ink' ? 1 : fo);
      var sk = o.s && !plain ? o.s : st.k;
      return '<' + tag + ' ' + a + ' fill="' + f + '"' + (op < 1 && op > 0 ? ' fill-opacity="' + op + '"' : '') + ' data-fo="' + op + '" stroke="' + sk + '" stroke-width="' + (o.w || st.w) + '" stroke-linecap="round" stroke-linejoin="round" class="ink"/>';
    }
    function F(tag, a, c, sky) {
      if (sky) return '<' + tag + ' ' + a + ' fill="' + (plain ? '#f7f4ec' : c) + '" class="flat"/>';
      return plain ? I(tag, a, c) : '<' + tag + ' ' + a + ' fill="' + c + '" class="flat"/>';
    }
    return { I: I, F: F };
  }

  function layers(s, sty, uid) {
    var P = painter(sty, uid), I = P.I, F = P.F, out = [];
    function p(d, c, o) { return I('path', 'd="' + d + '"', c, o); }
    function ci(x, y, r, c, o) { return I('circle', 'cx="' + x + '" cy="' + y + '" r="' + r + '"', c, o); }
    function el(x, y, rx, ry, c, o) { return I('ellipse', 'cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"', c, o); }
    function re(x, y, w, h, rx, c, o) { return I('rect', 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"', c, o); }
    function star(x, y, r, c) { return p('M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z', c); }
    function L(k, html, o) { if (html) out.push({ k: k + '|' + sty, html: html, bg: o && o.bg, tf: o && o.tf }); }
    function tree(x, y, z) { return re(x - 4 * z, y - 16 * z, 8 * z, 18 * z, 1, '#8a5a32') + p('M' + (x - 26 * z) + ' ' + (y - 14 * z) + ' L' + x + ' ' + (y - 56 * z) + ' L' + (x + 26 * z) + ' ' + (y - 14 * z) + ' Z', '#2e7d4f') + p('M' + (x - 20 * z) + ' ' + (y - 40 * z) + ' L' + x + ' ' + (y - 76 * z) + ' L' + (x + 20 * z) + ' ' + (y - 40 * z) + ' Z', '#3a9560'); }

    var type = s.type || 'animal', pl = s.place || 'none', sub = s.subj;

    /* רקע */
    var bg = F('rect', R0, pl === 'none' ? '#f7f4ec' : 'url(#sky' + uid + ')', true);
    if (pl === 'space') {
      bg += [[40, 30], [96, 84], [150, 24], [250, 32], [300, 104], [372, 140], [30, 150], [122, 132], [222, 70], [362, 22]].map(function (q, i) { return star(q[0], q[1], i % 3 ? 3.5 : 6, '#fff7c2'); }).join('');
      bg += p('M50 28 A24 24 0 1 0 78 64 A19 19 0 1 1 50 28 Z', '#ffe08a') + ci(334, 56, 22, '#f39c6b') + el(334, 56, 38, 8, 'none');
    } else if (pl === 'beach') {
      bg += F('rect', 'x="0" y="146" width="400" height="36"', '#2f9fd4') + F('path', 'd="M0 178 Q100 168 200 178 T400 178 L400 250 L0 250 Z"', '#f0cf86');
      bg += ci(346, 48, 20, '#ffd23f') + p('M346 18 L346 10 M346 78 L346 86 M316 48 L308 48 M376 48 L384 48 M325 27 L319 21 M367 69 L373 75 M367 27 L373 21 M325 69 L319 75', 'none');
      bg += p('M58 186 Q48 142 66 106', 'none', { s: '#8a5a32', w: 7 }) + p('M66 106 Q40 92 24 112 Q46 100 66 108 Z', '#3faa5a') + p('M66 106 Q92 88 110 104 Q88 98 66 108 Z', '#3faa5a') + p('M66 106 Q60 76 84 70 Q70 86 68 106 Z', '#3faa5a') + p('M66 106 Q42 78 28 84 Q50 86 64 108 Z', '#3faa5a');
    } else if (pl === 'forest') {
      bg += F('path', 'd="M0 198 Q200 186 400 198 L400 250 L0 250 Z"', '#5aa665');
      bg += tree(48, 204, 1.25) + tree(352, 204, 1.3) + tree(104, 200, 0.8) + tree(300, 200, 0.85);
      bg += p('M24 236 Q34 216 46 236 Z', '#e5484d') + re(32, 236, 6, 8, 2, '#fbf6ff') + ci(30, 228, 2, '#fbf6ff');
    } else if (pl === 'city') {
      bg += F('rect', 'x="0" y="204" width="400" height="46"', '#8d8fa3');
      bg += re(10, 96, 52, 112, 3, '#7b84b8') + re(70, 132, 40, 76, 3, '#9aa3d6') + re(296, 112, 44, 96, 3, '#7b84b8') + re(348, 78, 44, 130, 3, '#9aa3d6');
      bg += [[20, 110], [40, 110], [20, 136], [40, 136], [80, 146], [306, 126], [324, 126], [358, 96], [376, 96], [358, 124], [376, 124]].map(function (q) { return re(q[0], q[1], 9, 12, 1, '#ffe08a'); }).join('');
    }
    L('bg-' + pl, bg, { bg: true });

    var tf = sub === 'bigbot' ? 'translate(200 222) scale(1.18) translate(-200 -222)' : sub === 'tinybot' ? 'translate(200 226) scale(0.72) translate(-200 -226)' : '';
    var c = COL[s.act] || '#d9d6e0';
    var TP = TOPS[sub] || [200, 90];

    /* קשת בענן מאחורי הכול */
    if (s.det === 'rainbow' && (type === 'vehicle' || type === 'house'))
      L('det-rb', [['#e5484d', 150], ['#ff9f43', 140], ['#f5c445', 130], ['#3faa5a', 120], ['#4b8bf5', 110]].map(function (q) { return p('M' + (200 - q[1]) + ' 210 A' + q[1] + ' ' + q[1] + ' 0 0 1 ' + (200 + q[1]) + ' 210', 'none', { s: q[0], w: 9 }); }).join(''));

    /* גלישה: מתחת לדמות */
    if (s.act === 'surf' && (type === 'animal' || type === 'robot'))
      L('act-surf', p('M0 238 Q50 216 100 234 T200 234 T300 234 T400 234 L400 250 L0 250 Z', '#3fb8e0') + el(200, 226, 80, 9, '#ff9f43'));

    /* הדמות */
    var A = ANC[sub] || ANC[BOT[sub] ? (sub === 'roundbot' || sub === 'tinybot' ? 'roundbot' : 'boxbot') : 'cat'];
    var body = '';
    if (sub === 'cat') {
      body = p('M236 200 Q282 200 276 160 Q274 150 266 156 Q270 190 236 188 Z', '#f4a340') + el(200, 182, 44, 36, '#f4a340') + el(180, 214, 12, 7, '#f4a340') + el(220, 214, 12, 7, '#f4a340') +
        p('M168 104 L172 72 L194 90 Z', '#f4a340') + p('M232 104 L228 72 L206 90 Z', '#f4a340') + ci(200, 118, 38, '#f4a340') + p('M174 96 L176 82 L186 91 Z', '#ffb3c7') + p('M226 96 L224 82 L214 91 Z', '#ffb3c7') +
        ci(186, 114, 4.5, 'ink') + ci(214, 114, 4.5, 'ink') + p('M195 126 L205 126 L200 132 Z', '#ffb3c7') + p('M200 132 Q194 140 187 136 M200 132 Q206 140 213 136', 'none') + p('M176 128 L154 124 M176 133 L154 137 M224 128 L246 124 M224 133 L246 137', 'none');
    } else if (sub === 'dog') {
      body = p('M238 196 Q270 186 266 160', 'none', { w: 5 }) + el(200, 182, 44, 36, '#c98b55') + el(180, 214, 12, 7, '#c98b55') + el(220, 214, 12, 7, '#c98b55') + ci(200, 120, 36, '#c98b55') +
        p('M170 96 Q146 104 154 146 Q168 142 174 112 Z', '#8a5a32') + p('M230 96 Q254 104 246 146 Q232 142 226 112 Z', '#8a5a32') + el(200, 136, 18, 13, '#f3dcc0') + el(200, 128, 7, 5, 'ink') +
        ci(186, 112, 4.5, 'ink') + ci(214, 112, 4.5, 'ink') + p('M196 144 Q200 156 204 144 Z', '#ff8fa8') + p('M200 133 L200 140 M192 142 Q200 148 208 142', 'none');
    } else if (sub === 'dragon') {
      var g = s.tint || '#5cc36a';
      body = p('M240 200 Q292 210 296 178 L306 184 L300 166 L288 174 Q284 196 240 188 Z', g) + p('M162 168 L120 132 L128 158 L112 166 L132 176 L120 190 L160 186 Z', '#3f9d55') + p('M238 168 L280 132 L272 158 L288 166 L268 176 L280 190 L240 186 Z', '#3f9d55') +
        el(200, 182, 44, 38, g) + el(200, 192, 26, 24, '#d7f0a0') + el(180, 216, 12, 7, g) + el(220, 216, 12, 7, g) + p('M180 94 L174 66 L192 88 Z', '#f5c445') + p('M220 94 L226 66 L208 88 Z', '#f5c445') + el(200, 120, 42, 34, g) +
        ci(184, 114, 5, 'ink') + ci(216, 114, 5, 'ink') + ci(194, 130, 2, 'ink') + ci(206, 130, 2, 'ink') + p('M186 138 Q200 148 214 138', 'none');
    } else if (sub === 'uni') {
      body = p('M240 196 Q276 196 272 166 Q262 186 240 186 Z', '#c38bff') + el(200, 182, 42, 36, '#fbf6ff') + el(180, 214, 12, 7, '#fbf6ff') + el(220, 214, 12, 7, '#fbf6ff') + el(200, 120, 36, 34, '#fbf6ff') +
        p('M168 96 Q150 124 168 150 Q170 126 186 96 Z', '#c38bff') + p('M178 90 Q188 78 214 86 Q200 92 186 100 Z', '#ff9ec0') + p('M178 96 L180 76 L190 90 Z', '#fbf6ff') + p('M222 96 L220 76 L210 90 Z', '#fbf6ff') +
        p('M193 88 L200 50 L207 88 Z', '#f5c445') + p('M196 78 L204 74 M197 66 L203 63', 'none') + ci(186, 114, 4.5, 'ink') + ci(214, 114, 4.5, 'ink') + ci(182, 130, 6, '#ffc2d4') + ci(218, 130, 6, '#ffc2d4') + p('M194 140 Q200 145 206 140', 'none');
    } else if (sub === 'snail') {
      body = p('M118 214 Q120 190 150 192 L262 202 Q278 206 270 216 Z', '#a3a3ad') + ci(206, 168, 42, '#b9b9c2') + p('M206 168 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 1 12 12 a20 20 0 1 1 -20 -20 a28 28 0 1 1 28 28', 'none') +
        p('M136 196 L126 164 M146 194 L146 160', 'none') + ci(126, 162, 4.5, 'ink') + ci(146, 158, 4.5, 'ink') + p('M128 206 Q134 210 140 206', 'none');
    } else if (sub === 'boxbot' || sub === 'bigbot') {
      var b1 = sub === 'bigbot' ? '#b07cd8' : '#9fb4c8', b2 = sub === 'bigbot' ? '#d7b3f0' : '#c4d3e0';
      body = p('M200 88 L200 68', 'none') + ci(200, 63, 6, '#ff7a6b') + re(140, 152, 16, 48, 8, b1) + re(244, 152, 16, 48, 8, b1) + re(172, 208, 18, 14, 3, b1) + re(210, 208, 18, 14, 3, b1) + re(160, 146, 80, 64, 10, b1) +
        re(178, 160, 44, 22, 4, '#e8eef4') + ci(189, 171, 3, '#ff7a6b') + ci(200, 171, 3, '#f5c445') + ci(211, 171, 3, '#3fd6c8') + re(168, 88, 64, 52, 10, b2) + ci(186, 112, 8, '#3fd6c8') + ci(214, 112, 8, '#3fd6c8') + re(184, 126, 32, 6, 3, 'ink');
    } else if (sub === 'roundbot' || sub === 'tinybot') {
      var r1 = sub === 'tinybot' ? '#7fd3a8' : '#f5c445', r2 = sub === 'tinybot' ? '#bdf0d2' : '#ffe08a';
      body = p('M186 82 L178 64 M214 82 L222 64', 'none') + ci(178, 61, 4, '#ff7a6b') + ci(222, 61, 4, '#ff7a6b') + p('M162 168 Q144 176 150 188 M238 168 Q256 176 250 188', 'none', { w: 5 }) +
        ci(182, 218, 9, '#4a4a5e') + ci(218, 218, 9, '#4a4a5e') + ci(200, 176, 40, r1) + ci(200, 108, 32, r2) + el(200, 104, 16, 11, '#3fd6c8') + ci(200, 104, 5, 'ink') + p('M188 122 Q200 130 212 122', 'none');
    } else if (sub === 'car') {
      body = p('M112 210 L112 186 L136 182 L158 152 L240 152 L264 182 L288 188 L288 210 Z', c) + p('M166 160 L196 160 L196 182 L148 182 Z', '#bfe6ff') + p('M204 160 L234 160 L254 182 L204 182 Z', '#bfe6ff') +
        ci(150, 212, 17, '#3a3a48') + ci(252, 212, 17, '#3a3a48') + ci(150, 212, 6, '#d0d0d8') + ci(252, 212, 6, '#d0d0d8') + ci(281, 196, 5, '#ffd23f');
    } else if (sub === 'rocket') {
      body = p('M182 196 Q200 240 218 196 Z', '#ff9f43') + p('M174 160 L150 202 L176 194 Z', '#5b5b7a') + p('M226 160 L250 202 L224 194 Z', '#5b5b7a') + p('M200 56 Q238 100 228 196 L172 196 Q162 100 200 56 Z', c) + ci(200, 118, 15, '#bfe6ff') + p('M176 170 L224 170', 'none');
    } else if (sub === 'boat') {
      body = p('M200 186 L200 88', 'none', { w: 4 }) + p('M204 92 L262 176 L204 176 Z', '#fbf6ff') + p('M196 104 L150 176 L196 176 Z', '#fbf6ff') + p('M116 186 L284 186 L258 216 L142 216 Z', c) + ci(170, 200, 5, '#bfe6ff') + ci(200, 200, 5, '#bfe6ff') + ci(230, 200, 5, '#bfe6ff');
    } else if (sub === 'bus') {
      body = re(108, 138, 184, 72, 14, c) + [122, 160, 198, 236].map(function (x) { return re(x, 150, 30, 24, 4, '#bfe6ff'); }).join('') + re(108, 182, 184, 8, 0, '#fbf6ff') +
        ci(146, 212, 15, '#3a3a48') + ci(254, 212, 15, '#3a3a48') + ci(146, 212, 5, '#d0d0d8') + ci(254, 212, 5, '#d0d0d8');
    } else if (sub === 'house') {
      body = re(232, 96, 16, 30, 1, '#b5483a') + re(146, 142, 108, 72, 2, c) + p('M132 144 L200 90 L268 144 Z', '#b5483a') + re(188, 176, 24, 38, 3, '#8a5a32') + re(160, 156, 22, 22, 2, '#bfe6ff') + re(218, 156, 22, 22, 2, '#bfe6ff') +
        p('M171 156 L171 178 M160 167 L182 167 M229 156 L229 178 M218 167 L240 167', 'none');
    } else if (sub === 'castle') {
      body = re(118, 110, 40, 104, 2, c) + re(242, 110, 40, 104, 2, c) + p('M114 112 L138 74 L162 112 Z', '#6b4bd6') + p('M238 112 L262 74 L286 112 Z', '#6b4bd6') + re(150, 128, 100, 86, 2, c) +
        p('M150 128 L150 116 L166 116 L166 128 M184 128 L184 116 L200 116 L200 128 M218 128 L218 116 L234 116 L234 128', 'none') + p('M184 214 L184 186 Q200 168 216 186 L216 214 Z', '#8a5a32') + re(131, 140, 14, 20, 6, '#bfe6ff') + re(255, 140, 14, 20, 6, '#bfe6ff');
    } else if (sub === 'treehouse') {
      body = re(188, 140, 24, 76, 2, '#8a5a32') + ci(160, 108, 30, '#4caf6a') + ci(240, 108, 30, '#4caf6a') + ci(200, 90, 50, '#4caf6a') + re(172, 104, 56, 40, 2, c) + p('M166 106 L200 80 L234 106 Z', '#b5483a') + re(192, 116, 16, 14, 2, '#bfe6ff') +
        p('M168 214 L180 144 M184 214 L194 144 M171 198 L185 198 M174 180 L188 180 M177 162 L191 162', 'none');
    } else if (sub === 'tower') {
      body = p('M226 82 L262 70 M226 86 L262 98 M174 82 L138 70 M174 86 L138 98', 'none') + p('M178 214 L188 92 L212 92 L222 214 Z', c) + p('M182 172 L218 172 L220 190 L180 190 Z', '#fbf6ff') + p('M186 122 L214 122 L215 140 L185 140 Z', '#fbf6ff') +
        re(184, 72, 32, 22, 3, '#ffe08a') + p('M178 74 L200 54 L222 74 Z', '#b5483a') + re(194, 194, 12, 20, 3, '#8a5a32');
    } else {
      var def = type === 'robot' ? 'boxbot' : type === 'vehicle' ? 'car' : type === 'house' ? 'house' : null;
      if (def) { var s2 = {}; for (var kk in s) s2[kk] = s[kk]; s2.subj = def; return layers(s2, sty, uid); }
      body = el(200, 172, 60, 46, '#d9d6e0') + el(240, 196, 26, 18, '#d9d6e0') + '<text x="200" y="190" text-anchor="middle" font-size="56" font-weight="700" fill="#4a4853" class="flat">?</text>';
    }
    L('subj-' + (sub || 'none') + (s.tint || '') + (type === 'vehicle' || type === 'house' ? s.act || '' : ''), body, { tf: tf });

    /* פרט מיוחד */
    var d = '';
    if (type === 'animal' || type === 'robot') {
      if (s.det === 'crown') d = p('M178 ' + (A.top + 6) + ' l0 -22 l11 12 l11 -16 l11 16 l11 -12 l0 22 Z', '#f5c445') + ci(200, A.top, 3, '#e5484d');
      if (s.det === 'hat') d = p('M176 ' + (A.top + 6) + ' L202 ' + (A.top - 48) + ' L224 ' + (A.top + 6) + ' Z', '#6b4bd6') + el(200, A.top + 6, 34, 7, '#6b4bd6') + star(201, A.top - 16, 5, '#f5c445');
      if (s.det === 'glasses') d = re(168, A.eye - 8, 26, 16, 6, '#1d1a2c') + re(206, A.eye - 8, 26, 16, 6, '#1d1a2c') + p('M194 ' + (A.eye - 2) + ' L206 ' + (A.eye - 2), 'none');
      if (s.det === 'scarf') d = p('M164 ' + (A.neck - 6) + ' Q200 ' + (A.neck + 10) + ' 236 ' + (A.neck - 6) + ' L236 ' + (A.neck + 6) + ' Q200 ' + (A.neck + 22) + ' 164 ' + (A.neck + 6) + ' Z', '#e5484d') + p('M214 ' + (A.neck + 8) + ' l16 0 l-4 32 l-14 -2 Z', '#e5484d');
    } else if (s.det === 'flag') {
      d = p('M' + TP[0] + ' ' + TP[1] + ' L' + TP[0] + ' ' + (TP[1] - 34), 'none', { w: 3 }) + p('M' + TP[0] + ' ' + (TP[1] - 34) + ' l26 7 l-26 7 Z', '#e5484d');
    } else if (s.det === 'stars') {
      d = [[70, 60], [120, 34], [280, 40], [330, 72], [92, 112], [314, 118]].map(function (q) { return star(q[0], q[1], 9, '#f5c445'); }).join('');
    } else if (s.det === 'balloons') {
      d = p('M300 86 L262 176 M322 111 L262 176 M284 119 L262 176', 'none', { w: 1.5 }) + el(300, 70, 15, 18, '#e5484d') + el(322, 95, 14, 17, '#4b8bf5') + el(284, 103, 14, 17, '#f5c445');
    }
    if (s.det !== 'rainbow') L('det-' + (s.det || ''), d, { tf: tf });

    /* מה הוא עושה */
    var a = '';
    if (type === 'animal' || type === 'robot' || sub === 'snail') {
      var lh = A.lh, rh = A.rh;
      if (s.act === 'ice') a = p('M' + (lh[0] - 9) + ' ' + (lh[1] - 2) + ' l18 0 l-9 28 Z', '#e7b86a') + ci(lh[0], lh[1] - 12, 12, '#ff9ec0') + ci(lh[0], lh[1] - 26, 4, '#e5484d');
      if (s.act === 'guitar') a = '<g transform="translate(' + rh[0] + ' ' + rh[1] + ') rotate(-35)">' + re(-3, -60, 6, 46, 2, '#8a5a32') + ci(0, -14, 12, '#e86f2c') + ci(0, 2, 17, '#e86f2c') + ci(0, -4, 5, '#3b2416') + '</g>';
      if (s.act === 'book') a = p('M166 ' + (A.neck + 22) + ' l34 6 l34 -6 l0 34 l-34 6 l-34 -6 Z', '#4b8bf5') + p('M200 ' + (A.neck + 28) + ' l0 34', 'none');
      if (s.act === 'roast') a = p('M250 176 L304 118', 'none', { s: '#8a5a32', w: 4 }) + re(298, 104, 18, 14, 5, '#fbf6ff') + p('M226 132 Q252 116 268 128 Q252 134 240 142 Z', '#ff9f43');
    }
    L('act-' + (s.act || ''), a, { tf: tf });
    return out;
  }

  function defs(s, sty, uid) {
    var sk = SKY[s.place];
    return '<defs>' +
      (sk ? '<linearGradient id="sky' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sk[0] + '"/><stop offset="1" stop-color="' + sk[1] + '"/></linearGradient>' : '') +
      '<pattern id="h' + uid + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f7f4ec"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9a97a3" stroke-width="1.4"/></pattern>' +
      '<pattern id="hd' + uid + '" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#d8d5cc"/><line x1="0" y1="0" x2="0" y2="4" stroke="#55525e" stroke-width="1.5"/><line x1="0" y1="0" x2="4" y2="0" stroke="#55525e" stroke-width="1"/></pattern>' +
      '<filter id="px' + uid + '" x="0" y="0" width="100%" height="100%"><feFlood x="3" y="3" height="2" width="2"/><feComposite width="8" height="8"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="4"/></filter>' +
      '<filter id="wc' + uid + '"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>' +
      '</defs>';
  }
  var PEN = '<g class="pen" style="opacity:0;pointer-events:none"><g transform="scale(.85)">' +
    '<path d="M0 0 L6 -16 L44 -54 L54 -44 L16 -6 Z" fill="#f5c445" stroke="#2a2340" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M0 0 L6 -16 L16 -6 Z" fill="#f3dcc0" stroke="#2a2340" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M0 0 L2.6 -6.8 L6.8 -2.6 Z" fill="#2a2340"/>' +
    '<path d="M44 -54 L54 -44 L60 -50 L50 -60 Z" fill="#ff9ec0" stroke="#2a2340" stroke-width="2" stroke-linejoin="round"/></g></g>';
  var UID = 0;
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* מצייר את הבחירה בתוך svg. מה שכבר היה מצויר נשאר, ורק החלקים החדשים מצטיירים. */
  function render(svg, s, o) {
    o = o || {}; s = s || {};
    var sty = s.style || 'line';
    var uid = svg.__uid || (svg.__uid = ++UID);
    var ls = layers(s, sty, uid);
    var prev = o.full ? new Set() : (svg.__keys || new Set());
    var filt = sty === 'pixel' ? ' filter="url(#px' + uid + ')"' : sty === 'water' ? ' filter="url(#wc' + uid + ')"' : '';
    if (svg.__raf) { cancelAnimationFrame(svg.__raf); svg.__raf = 0; }
    svg.setAttribute('viewBox', '0 0 400 250');
    if (!svg.getAttribute('preserveAspectRatio')) svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    var G = function (l) { return '<g data-k="' + l.k + '"' + (l.bg ? ' data-bg="1"' : '') + (l.tf ? ' transform="' + l.tf + '"' : '') + '>' + l.html + '</g>'; };
    var outside = sty === 'water' ? ls.filter(function (l) { return l.bg; }) : [];
    svg.innerHTML = defs(s, sty, uid) + outside.map(G).join('') + '<g' + filt + '>' + ls.filter(function (l) { return outside.indexOf(l) < 0; }).map(G).join('') + '</g>' + PEN;
    svg.__keys = new Set(ls.map(function (l) { return l.k; }));
    if (o.animate === false || REDUCE) return Promise.resolve();
    var fresh = [].slice.call(svg.querySelectorAll('g[data-k]')).filter(function (g) { return !prev.has(g.dataset.k); });
    return play(svg, fresh, o.ms || 5000);
  }

  function play(svg, gs, target) {
    var pen = svg.querySelector('.pen'), jobs = [], t = 0;
    gs.forEach(function (g) {
      var bg = g.dataset.bg === '1';
      [].forEach.call(g.querySelectorAll('.flat'), function (f) { f.style.opacity = 0; jobs.push({ a: t, d: 300, f: 'fade', el: f }); });
      var inks = [].slice.call(g.querySelectorAll('.ink'));
      inks.forEach(function (e) {
        var Ln = 0; try { Ln = e.getTotalLength(); } catch (x) {}
        if (!(Ln > 0)) Ln = 60;
        e.style.strokeDasharray = Ln + ' ' + Ln; e.style.strokeDashoffset = Ln; e.style.fillOpacity = 0;
        var d = Math.max(bg ? 20 : 45, Ln / (bg ? 3.5 : 1));
        jobs.push({ a: t, d: d, f: 'ink', el: e, L: Ln }); t += d;
      });
      inks.forEach(function (e) { jobs.push({ a: t, d: 380, f: 'fill', el: e, fo: +e.dataset.fo }); });
      t += 100;
    });
    if (!jobs.length) return Promise.resolve();
    var k = target / (t + 380);
    jobs.forEach(function (j) { j.a *= k; j.d *= k; });
    return new Promise(function (res) {
      var t0 = performance.now();
      function step(now) {
        var e = now - t0, act = null, done = true;
        for (var i = 0; i < jobs.length; i++) {
          var j = jobs[i], q = Math.max(0, Math.min(1, (e - j.a) / j.d));
          if (q < 1) done = false;
          if (j.f === 'ink') { j.el.style.strokeDashoffset = j.L * (1 - q); if (q > 0 && q < 1) act = { j: j, q: q }; }
          else if (j.f === 'fill') j.el.style.fillOpacity = j.fo * q;
          else j.el.style.opacity = q;
        }
        if (act && pen) {
          try {
            var pt = act.j.el.getPointAtLength(act.j.L * act.q);
            var m = svg.getScreenCTM().inverse().multiply(act.j.el.getScreenCTM());
            var r = pt.matrixTransform(m);
            pen.setAttribute('transform', 'translate(' + r.x + ' ' + r.y + ')'); pen.style.opacity = 1;
          } catch (x) {}
        }
        if (done) {
          jobs.forEach(function (j) {
            if (j.f === 'ink') { j.el.style.strokeDasharray = ''; j.el.style.strokeDashoffset = ''; j.el.style.fillOpacity = ''; }
            else if (j.f === 'fade') j.el.style.opacity = '';
          });
          if (pen) pen.style.opacity = 0;
          svg.__raf = 0; res(); return;
        }
        svg.__raf = requestAnimationFrame(step);
      }
      svg.__raf = requestAnimationFrame(step);
    });
  }

  /* ---------------- ערוץ לייב (ntfy.sh, בלי הרשמה) ---------------- */
  function send(payload) {
    return fetch(NTFY + TOPIC, { method: 'POST', body: JSON.stringify(payload) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r; });
  }
  function listen(since, onMsg, onState) {
    var es = new EventSource(NTFY + TOPIC + '/sse?since=' + since);
    es.onopen = function () { onState(true); };
    es.onerror = function () { onState(false); };
    es.onmessage = function (e) {
      try { var m = JSON.parse(e.data); if (m.event === 'message') onMsg(JSON.parse(m.message), m.time); } catch (x) {}
    };
    return function () { es.close(); };
  }

  return { KEYS: KEYS, TYPES: TYPES, TARGET: TARGET, DEMO: DEMO, TY: TY, opt: opt, esc: esc, clean: clean, promptText: promptText, promptHTML: promptHTML, render: render, send: send, listen: listen };
})();
