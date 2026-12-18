const fs = require('fs');
const path = require('path');
const { effectOf } = require('../effects.js');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.resolve(ROOT, '..', 'Java版');
const OUT = path.join(ROOT, 'data.js');

const SOURCES = [
  { file: 'Minecraft Java 版 指令大全.md', id: 'main', name: 'Java 版 指令大全', group: '指令大全', platform: 'java', version: '1.21.11', desc: '1.21.11 常用指令，按实用 / 有趣 / 整蛊 / 场景专题 / 组合脚本分类' },
  { file: 'Java 版 · 清理指令大全（1.21.11）.md', id: 'clean', name: '清理指令大全', group: '运维专题', platform: 'java', version: '1.21.11', desc: '清掉落物、清实体、清效果、清方块、性能急救与一键复原' },
  { file: 'Java版 指令·符号与颜色代码参考.md', id: 'color', name: '符号与颜色代码参考', group: '参考手册', platform: 'java', version: '1.16+', desc: '§ 颜色代码、格式代码、JSON 文本组件、目标选择器、记分板与装饰符号' },
  { file: 'Minecraft Java 版附魔 ID 全表（43 个）.md', id: 'ench', name: '附魔 ID 全表（43 个）', group: '参考手册', platform: 'java', version: '1.21', desc: '全部附魔 ID、/enchant 与 /give 写法、互斥关系、成品套装' },
  { file: '随手记录.md', id: 'notes', name: '随手记录', group: '碎片记录', platform: 'java', version: '1.21.11', desc: '零散自用指令：属性、缩放、定位、清除掉落物' },
  { file: '猪灵消失.md', id: 'piglin', name: '猪灵消失排查', group: '问题排查', platform: 'java', version: '1.21.11', desc: '猪灵离开下界就消失的原因与四种留法（含 NBT 写法）' },
  { file: '物品生物等.md', id: 'misc', name: '物品生物等', group: '碎片记录', platform: 'java', version: '通用', desc: '待补充的 ID 速记' }
];

const clean = s => s.replace(/`/g, '').replace(/\*\*/g, '').replace(/<br\s*\/?>/g, ' ').trim();
const slug = s => s.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '');

function versionTags(text) {
  const out = new Set();
  const re = /1\.(\d{1,2})(?:\.(\d{1,2}))?(\+)?/g;
  let m;
  while ((m = re.exec(text))) {
    const minor = Number(m[1]);
    // 形如 1.2.3 的坐标不是版本号；只保留无小版本的老版本或 1.13+ 的带补丁版本
    if (m[2] !== undefined && minor < 13) continue;
    if (minor > 21) continue;
    const v = '1.' + m[1] + (m[2] !== undefined ? '.' + m[2] : '');
    out.add(v + (m[3] ? '+' : ''));
  }
  return [...out].slice(0, 6);
}

// 按语法特征归入版本分组，一段指令只归一组，分组时会更清爽
function eraOf(text) {
  if (/1\.21\.11|25w44a|\/stopwatch|fire_spread_radius_around_player|fire_damage|keep_inventory|advance_time|spawn_mobs|immediate_respawn|natural_health_regeneration|show_advancement_messages|max_command_sequence_length|群骑/.test(text)) return '1.21.11';
  if (/1\.21(?:\.\d+)?|试炼|trial_chambers|重锤|\bmace\b|wind_burst|风爆/.test(text)) return '1.21';
  if (/1\.20\.5|\[minecraft:|组件|custom_model_data/.test(text)) return '1.20.5';
  if (/1\.19\.4|block_display|item_display|text_display|展示实体/.test(text)) return '1.19.4';
  if (/1\.16|§x|十六进制/.test(text)) return '1.16';
  if (/1\.13|扁平化|命名空间/.test(text)) return '1.13';
  if (/1\.(?:[0-9]|1[0-2])(?:\.\d+)?/.test(text)) return 'legacy';
  return 'base';
}

// 只有通用命令族且没有 Java 专属语法时，才标成跨平台（避免把 /data 之类误标）
const UNIVERSAL_FAMILIES = new Set(['/tp', '/teleport', '/give', '/enchant', '/effect', '/gamerule', '/time', '/weather',
  '/setblock', '/fill', '/clone', '/summon', '/kill', '/clear', '/gamemode', '/difficulty', '/say', '/tell', '/msg',
  '/w', '/me', '/title', '/tellraw', '/playsound', '/scoreboard', '/xp', '/locate', '/locatebiome', '/setworldspawn',
  '/spawnpoint', '/seed', '/list', '/help', '/particle']);
const JAVA_SYNTAX = /(^|\s)\{|\{Enchantments|\[minecraft:|nbt=|predicate=|scores=|storage\s|advancement\s|\/effect\s+give|\/gamerule\s+[a-z]+_[a-z]+/i;
function platformTags(text, cmd, family) {
  const out = new Set(['java']);
  if (UNIVERSAL_FAMILIES.has(family) && !JAVA_SYNTAX.test(text)) { out.add('bedrock'); out.add('netease'); }
  if (/基岩版|Bedrock|\bBE\b/i.test(text)) out.add('bedrock');
  if (/网易|NetEase|国服|中国版/i.test(text)) out.add('netease');
  return [...out];
}
function familyOf(cmd) {
  const m = cmd.match(/^\/([a-z_]+)/);
  return m ? '/' + m[1] : '/其他';
}
function stripMd(s) {
  return s.replace(/[`*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
}

const categories = [];
const commands = [];
const snippets = [];
const seenCat = new Set();
let seq = 0;

for (const src of SOURCES) {
  const fp = path.join(SRC, src.file);
  if (!fs.existsSync(fp)) { console.log('skip missing', src.file); continue; }
  const lines = fs.readFileSync(fp, 'utf8').split(/\r?\n/);
  let h2 = '', h3 = '', inCode = false, codeBuf = [], codeStart = 0;

  const catId = (a, b) => src.id + '|' + (a || '_') + '|' + (b || '_');
  const ensureCat = (a, b) => {
    const id = catId(a, b);
    if (!seenCat.has(id)) {
      seenCat.add(id);
      categories.push({ id, source: src.id, group: src.group, h2: a || '', h3: b || '', name: b || a || src.name, parent: a ? (b ? src.id + '|' + a + '|_' : src.id + '|_|_') : null });
    }
    return id;
  };
  ensureCat('', '');

  const addCmd = (cmd, desc, extra = {}) => {
    cmd = cmd.replace(/\s+#.*$/, '').replace(/\s{2,}/g, ' ').trim();
    if (!/^\//.test(cmd) || cmd.length < 3) return;
    if (/^\/\{/.test(cmd)) return;
    const text = cmd + ' ' + desc;
    const family = familyOf(cmd);
    const rec = {
      id: 'c' + (++seq),
      cmd: cmd.replace(/\s+$/, ''),
      desc: stripMd(desc).slice(0, 300),
      source: src.id,
      sourceName: src.name,
      group: src.group,
      cat: catId(h2, h3),
      catName: h3 || h2 || src.name,
      h2: h2 || '',
      family,
      effect: effectOf(family, cmd, desc),
      versions: versionTags(text),
      era: eraOf(text),
      platforms: platformTags(text, cmd, family),
      risk: /☠|危险级|会真的毁|崩服/.test(text) ? 'danger' : (/⚠|注意|谨慎|风险/.test(text) ? 'warn' : ''),
      type: extra.type || 'cmd',
      snippet: extra.snippet || ''
    };
    commands.push(rec);
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) {
      if (!inCode) { inCode = true; codeBuf = []; codeStart = i; }
      else {
        inCode = false;
        if (codeBuf.length) {
          const body = codeBuf.join('\n');
          const cmds = codeBuf.filter(l => /^\s*\//.test(l));
          if (cmds.length) {
            const sid = 's' + snippets.length;
            snippets.push({ id: sid, source: src.id, cat: catId(h2, h3), title: (h3 || h2 || src.name), body, line: codeStart + 1 });
            cmds.forEach(l => addCmd(l.replace(/^\s*/, ''), '来自组合脚本 · ' + (h3 || h2 || src.name), { type: 'script', snippet: sid }));
          }
        }
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }

    let m;
    if ((m = line.match(/^##\s+(.+)$/))) { h2 = clean(m[1]); h3 = ''; ensureCat(h2, ''); continue; }
    if ((m = line.match(/^###\s+(.+)$/))) { h3 = clean(m[1]); ensureCat(h2, h3); continue; }

    if (/^\|.*\|$/.test(line)) {
      const cells = line.split('|').slice(1, -1).map(s => s.trim());
      if (cells.every(c => /^[\s:-]*$/.test(c))) continue;
      if (/^(指令|项|选择器|场景|写法|旧游戏规则|附魔|命令|参数|过滤器|版本|选项|类别|名称|主线|中文名)/.test(cells[0]) && !/`\//.test(cells[0])) continue;
      const norm = c => c.replace(/^`+|`+$/g, '').trim();
      const hits = cells.map((c, idx) => ({ c, idx, n: norm(c) })).filter(x => /^\/[a-z]/.test(x.n));
      if (!hits.length) continue;
      const first = hits[0];
      const raw = first.n;
      const cmd = raw.split('`')[0].trim();
      const paired = (raw.match(/\/[^`]+/g) || []).slice(1).map(s => s.trim());
      const descParts = cells.filter((_, idx) => idx !== first.idx).map(stripMd).filter(Boolean);
      const otherHits = hits.slice(1).map(x => x.n);
      const desc = [...(otherHits.length ? ['对照/新语法：' + otherHits.join(' / ')] : []),
        ...(paired.length ? ['配合指令：' + paired.join(' / ')] : []), ...descParts].join(' · ');
      addCmd(cmd, desc || src.name + ' · ' + (h3 || h2 || ''));
    }
  }
}

const families = {};
for (const c of commands) families[c.family] = (families[c.family] || 0) + 1;

const data = {
  meta: { generated: new Date().toISOString().slice(0, 10), root: 'F:/game/pc/MC/指令', totalCommands: commands.length, totalCategories: categories.length, totalSnippets: snippets.length },
  sources: SOURCES,
  categories,
  commands,
  snippets,
  families: Object.entries(families).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ name: k, count: v }))
};

fs.writeFileSync(OUT, 'window.CMD_DATA = ' + JSON.stringify(data, null, 0) + ';\n', 'utf8');
console.log('commands', commands.length, 'categories', categories.length, 'snippets', snippets.length, 'families', data.families.length);
console.log('top families', data.families.slice(0, 12));
