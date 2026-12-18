const { createApp, ref, computed, watch, onMounted, onUnmounted, reactive } = Vue;
const D = window.CMD_DATA;
const S = window.SITE_DATA;
const P = window.PLATFORM_DATA || { eras: [], matrix: [], commands: [] };
const V = window.VERSION_FEATURES || { releases: [], kinds: [] };
const T = window.MC_TRANSLATOR || { toChinese: () => ({ ok: false, error: '翻译模块未加载（translator.js）' }), toCommand: () => ({ ok: false, error: '翻译模块未加载（translator.js）' }), DICT_ENTRIES: [], CAT_OPTS: [] };
const ALL_FEATURES = V.releases.flatMap(r => r.features.map(f => ({ ...f, rel: r })));
const featById = Object.fromEntries(ALL_FEATURES.map(f => [f.id, f]));
// 用命令族 + 关键词给指令打上版本特性标签（一条指令可命中多个特性）
function featuresOf(c) {
  const text = ((c.cmd || '') + ' ' + (c.desc || '') + ' ' + (c.catName || '')).toLowerCase();
  const fam = c.family;
  const out = [];
  const hit = re => re.test(text);
  if (fam === '/stopwatch') out.push('sw');
  if (fam === '/execute' && hit(/stopwatch/)) out.push('sw-exec');
  if (fam === '/gamerule') out.push(hit(/keep_inventory|advance_time|fire_damage|keepinventory|_/) && !hit(/fireDamage|keepInventory|doDaylightCycle/i) ? 'rule-snake' : (hit(/firedamage|keepinventory|dodaylightcycle|dofiretick/i) ? 'camel-rule' : 'rule-snake'));
  if (fam === '/item' && hit(/container\.|slot|replace|modify/)) out.push('slot-src');
  if (hit(/spear|lunge|鹦鹉螺|矛|突进/)) out.push('spear');
  if (fam === '/item' || fam === '/execute') { if (hit(/predicate|items entity|组件存在/)) out.push('pred-comp'); }
  if (hit(/trial_chambers|试炼密室/)) out.push('trial');
  if (hit(/mace|wind_burst|重锤|风爆|density|breach/)) out.push('mace');
  if (hit(/trial_omen|infested|oozing|weaving|wind_charged|试炼之兆|寄生|黏液/)) out.push('effects-121');
  if (fam === '/datapack' || hit(/数据包|datapack/)) out.push('datadriven');
  if ((fam === '/give' || fam === '/item' || fam === '/data') && (hit(/\[minecraft:|组件|\[\{/) || hit(/nbt/))) out.push('components');
  if (fam === '/tick') out.push('tick');
  if ((fam === '/give' || fam === '/item') && hit(/damage|attribute|武器|攻击/)) out.push('weapon-comp');
  if (fam === '/damage' || hit(/\/damage\b/)) out.push('damage');
  if (hit(/block_display|item_display|text_display|展示实体|_display/)) out.push('display');
  if (fam === '/tellraw' || fam === '/title' || hit(/聊天|chat_type/)) out.push('chat-type');
  if (hit(/§x|十六进制|#[0-9a-f]{6}|color/i)) out.push('hex-color');
  if (fam === '/locatebiome' || hit(/locatebiome|生物群系/)) out.push('locatebiome');
  if ((fam === '/give' || fam === '/setblock' || fam === '/summon' || fam === '/fill') && hit(/minecraft:|命名空间/)) out.push('flatten');
  if (fam === '/execute' && hit(/ as | at | if | unless | run |as @|at @/)) out.push('exec-rewrite');
  if (fam === '/effect' && hit(/give|clear|give @/)) out.push('effect-give');
  if (fam === '/item') out.push('item-cmd');
  if (hit(/失效|legacy|旧语法/)) out.push('legacy-id');
  if ((c.platforms || []).some(p => p !== 'java') && fam === '/gamerule') out.push('plat-rule');
  if (hit(/rawtext/)) out.push('plat-rawtext');
  if (hit(/作弊|租赁服/)) out.push('plat-cheat');
  if (hit(/行为包/) && (fam === '/function' || fam === '/datapack')) out.push('plat-function');
  return [...new Set(out)].filter(id => featById[id]);
}
const effectOf = window.CMD_EFFECTS ? window.CMD_EFFECTS.effectOf : () => '执行后按参数改变目标状态。';
const EFFECT_ICONS = {
  '/tp': '➤', '/teleport': '➤', '/give': '▣', '/kill': '✕', '/effect': '✦', '/gamerule': '⚙',
  '/attribute': '◈', '/execute': '⌁', '/summon': '❖', '/fill': '▦', '/scoreboard': '≡',
  '/data': '⌗', '/tick': '◷', '/team': '⚑', '/playsound': '♫', '/forceload': '⊞',
  '/tellraw': '❝', '/particle': '✧', '/item': '✎', '/bossbar': '▬', '/title': '▤',
  '/save': '▣', '/locate': '⌖', '/locatebiome': '⌖', '/xp': '✧', '/setblock': '■',
  '/clear': '◇', '/structure': '▥', '/gamemode': '◐', '/time': '◷', '/worldborder': '⬡',
  '/stopwatch': '◴', '/clone': '⧉', '/enchant': '✦', '/loot': '▧', '/ride': '♜',
  '/weather': '☁', '/datapack': '▤', '/spreadplayers': '⁙', '/whitelist': '☑',
  '/damage': '⚔', '/spawnpoint': '⚑', '/tag': '⌗', '/list': '≡', '/help': '?'
};
const effectIcon = fam => EFFECT_ICONS[fam] || '◆';
const ALL = [
  ...D.commands.map(c => ({ ...c, effect: c.effect || effectOf(c.family, c.cmd, c.desc), vfeats: featuresOf(c) })),
  ...P.commands.map(c => ({
    ...c,
    effect: effectOf(c.family, c.cmd, c.desc),
    vfeats: featuresOf(c),
    source: 'cross',
    sourceName: c.id.startsWith('cn') ? '网易版指令（整理）' : '基岩版指令（整理）',
    group: '跨平台',
    cat: 'cross|' + c.catName,
    risk: '', type: 'cmd', snippet: '', era: '1.21'
  }))
];
const eraRank = Object.fromEntries(P.eras.map(e => [e.id, e.order]));
const platformName = id => (S.platforms.find(p => p.id === id) || {}).name || id;
const eraName = id => (P.eras.find(e => e.id === id) || {}).short || '通用';
const eraFullName = id => (P.eras.find(e => e.id === id) || {}).name || '通用 / 全版本';
const catById = Object.fromEntries(D.categories.map(c => [c.id, c]));
const ancestorMap = {};
for (const c of D.categories) {
  const chain = [];
  let cur = c;
  while (cur) { chain.push(cur.id); cur = cur.parent ? catById[cur.parent] : null; }
  ancestorMap[c.id] = chain;
}
const countMap = {};
for (const cmd of D.commands) for (const a of (ancestorMap[cmd.cat] || [cmd.cat])) countMap[a] = (countMap[a] || 0) + 1;

const app = createApp({
  setup() {
    const params = new URLSearchParams(location.search);
    const tabs = [
      { id: 'lib', name: '指令库', icon: '▣' },
      { id: 'translate', name: '指令翻译', icon: '✎' },
      { id: 'scripts', name: '组合脚本', icon: '❖' },
      { id: 'platform', name: '平台与版本', icon: '◈' },
      { id: 'features', name: '版本特性', icon: '✧' },
      { id: 'community', name: '社区搜索', icon: '⌕' },
      { id: 'gallery', name: '预览图集', icon: '▤' }
    ];
    const platformOpts = [{ id: 'all', name: '全部' }, ...S.platforms.map(p => ({ id: p.id, name: p.name }))];
    const initTab = params.get('tab');
    const tab = ref(tabs.some(t => t.id === initTab) ? initTab : 'lib');
    const q = ref(params.get('q') || '');
    const initPlatform = params.get('platform');
    const platform = ref(['java', 'bedrock', 'netease'].includes(initPlatform) ? initPlatform : 'all');
    const initVersion = params.get('version');
    const initBedrock = initPlatform === 'bedrock' || initPlatform === 'netease';
    const verAllowed = initBedrock ? ['all', '1.21', 'legacy'] : ['all', '1.21.11', '1.21', '1.20.5', '1.19.4', '1.16', '1.13', 'legacy'];
    const version = ref(verAllowed.includes(initVersion) ? initVersion : 'all');
    const family = ref(params.get('family') || 'all');
    const cat = ref('all');
    const vfeat = ref(params.get('vfeat') || 'all');
    const limit = ref(60);
    const groupBy = ref(['family', 'cat', 'source', 'era', 'platform', 'vfeat', 'none'].includes(params.get('group')) ? params.get('group') : 'family');
    const groupOrder = ref(params.get('order') === 'count' ? 'count' : 'name');
    const groupLimit = ref(8);
    const pinnedGroup = ref(params.get('pin') || '');
    const collapsed = reactive({});
    const selected = ref(ALL.find(c => c.id === params.get('c')) || null);
    // ---- 指令翻译 ----
    const trTs = params.get('ts') || '';
    const trDir = ref(params.get('td') === 'cmd' ? 'cmd' : (trTs && !String(trTs).trim().startsWith('/') && !params.get('td') ? 'cmd' : 'zh'));
    const trInput = ref(trTs);
    const trDictQ = ref('');
    const trDictCat = ref('all');
    const trDictLimit = ref(120);
    const trExZh = [
      { label: '附魔钻石剑', cmd: '/give @p minecraft:diamond_sword[minecraft:enchantments={"minecraft:sharpness":5}]' },
      { label: '批量传送', cmd: '/tp @a 0 100 0' },
      { label: '速度效果', cmd: '/effect give @p minecraft:speed 30 1' },
      { label: '死亡不掉落', cmd: '/gamerule keep_inventory true' },
      { label: '区域填充', cmd: '/fill ~-3 ~ ~-3 ~3 ~ ~3 minecraft:stone' },
      { label: '条件执行', cmd: '/execute as @a at @s if block ~ ~-1 ~ minecraft:stone run say hi' },
      { label: '秒表', cmd: '/stopwatch create timer1' },
      { label: '生成粒子', cmd: '/particle minecraft:flame ~ ~1 ~ 0.2 0.2 0.2 0 30' }
    ];
    const trExCmd = ['给最近的玩家 64 个钻石', '把最近的玩家传送到 0 100 0', '给予最近的玩家 30 秒速度 2 级', '关闭死亡不掉落', '开启火焰蔓延', '在 0 64 0 召唤一只僵尸', '给最近的玩家附魔锋利 5', '把 0 64 0 到 10 70 10 填充成石头', '定位最近的试炼密室', '广播 服务器维护中', '钻石剑'];
    const onlyFav = ref(false);
    const riskOnly = ref(false);
    const copyHint = ref('');
    const favorites = ref(JSON.parse(localStorage.getItem('mc-fav') || '[]'));
    const openGroups = reactive({});
    D.sources.forEach(s => { openGroups[s.id] = s.id === 'main'; });
    openGroups['cross'] = true;

    const curPlatform = computed(() => S.platforms.find(p => p.id === platform.value) || S.platforms[0]);
    const catName = computed(() => catById[cat.value] ? catById[cat.value].name : '');

    const tree = computed(() => {
      const set = platformSet.value;
      const has = id => set.some(cmd => cmd.cat === id || (ancestorMap[cmd.cat] || []).includes(id));
      const out = [];
      for (const s of D.sources) {
        const root = D.categories.find(c => c.source === s.id && c.parent === null);
        if (!root) continue;
        const lvl2 = D.categories.filter(c => c.source === s.id && c.parent === root.id && has(c.id));
        if (!lvl2.length) continue;
        out.push({
          id: s.id, name: s.name, group: s.group, root,
          children: lvl2.map(l => ({ ...l, children: D.categories.filter(c => c.parent === l.id && has(c.id)) }))
        });
      }
      // 跨平台整理：基岩/网易专用命令不在这 8 份文档里，单独成组
      const cross = set.filter(c => c.source === 'cross');
      if (cross.length) {
        const cats = {};
        for (const c of cross) (cats[c.catName] = cats[c.catName] || []).push(c);
        out.push({
          id: 'cross', name: '跨平台整理（基岩/网易）', group: '跨平台',
          root: { id: 'cross-root' },
          children: Object.keys(cats).map(k => ({ id: 'cross|' + k, name: k, children: [] }))
        });
      }
      return out;
    });

    const words = computed(() => q.value.trim().toLowerCase().split(/\s+/).filter(Boolean));
    const queryMatch = c => {
      const hay = (c.cmd + ' ' + c.desc + ' ' + c.catName + ' ' + (c.h2 || '') + ' ' + c.family + ' ' +
        (c.versions || []).join(' ') + ' ' + (c.platforms || []).join(' ') + ' ' + (c.vfeats || []).map(id => (featById[id] || {}).name || '').join(' ')).toLowerCase();
      return !words.value.length || words.value.every(w => hay.includes(w));
    };
    const platformMatch = c => platform.value === 'all' || (c.platforms || []).includes(platform.value);
    // 只按平台过滤的集合：下拉选项基于它统计，保证选项随平台变化，但不随搜索/版本跳动
    const platformSet = computed(() => ALL.filter(c => platformMatch(c)));
    const bedrockView = () => platform.value === 'bedrock' || platform.value === 'netease';
    const eraMatchId = (c, vid) => {
      if (!vid || vid === 'all') return true;
      if (vid === 'legacy') return c.era === 'legacy';
      if (vid === '1.21' && bedrockView()) return (c.versions || []).includes('1.21.x') || c.era === '1.21';
      if (vid === '1.21.11') return c.era === '1.21.11';
      return c.era === 'base' || (eraRank[c.era] || 0) >= (eraRank[vid] || 0);
    };
    const eraMatch = c => eraMatchId(c, version.value);

    // ---- 左侧下拉：随平台视图联动 ----
    const versionOpts = computed(() => {
      const set = platformSet.value;
      if (bedrockView()) {
        return [
          { id: 'all', name: '全部版本', count: set.length },
          { id: '1.21', name: '1.21.x 当前', count: set.filter(c => eraMatchId(c, '1.21')).length },
          { id: 'legacy', name: '旧式写法 / 对照', count: set.filter(c => c.era === 'legacy').length }
        ];
      }
      return S.versionBuckets.map(v => ({ ...v, count: v.id === 'all' ? set.length : set.filter(c => eraMatchId(c, v.id)).length }));
    });
    const familyOpts = computed(() => {
      const m = {};
      for (const c of platformSet.value) m[c.family] = (m[c.family] || 0) + 1;
      return Object.entries(m).map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'));
    });
    const featHitCount = id => platformSet.value.filter(c => (c.vfeats || []).includes(id)).length;
    const featOpts = computed(() => V.releases.map(r => ({
      ...r,
      features: r.features
        .filter(f => platform.value === 'all' || (f.platforms || []).includes(platform.value))
        .map(f => ({ ...f, count: featHitCount(f.id) }))
    })).filter(r => r.features.length));
    const featFlat = computed(() => featOpts.value.flatMap(r => r.features));
    const catIds = computed(() => cat.value === 'all' ? null : new Set([cat.value,
      ...D.categories.filter(c => (ancestorMap[c.id] || []).includes(cat.value)).map(c => c.id)]));
    const baseSet = computed(() => ALL.filter(c => platformMatch(c) && eraMatch(c) && queryMatch(c)));
    const filtered = computed(() => baseSet.value.filter(c => {
      if (onlyFav.value && !favorites.value.includes(c.id)) return false;
      if (riskOnly.value && !c.risk) return false;
      if (family.value !== 'all' && c.family !== family.value) return false;
      if (vfeat.value !== 'all' && !(c.vfeats || []).includes(vfeat.value)) return false;
      if (catIds.value && !catIds.value.has(c.cat)) return false;
      return true;
    }));
    const pageItems = computed(() => filtered.value.slice(0, limit.value));

    const treeCountMap = computed(() => {
      const m = {};
      for (const c of baseSet.value) {
        for (const a of (ancestorMap[c.cat] || (c.cat ? [c.cat] : []))) m[a] = (m[a] || 0) + 1;
      }
      return m;
    });
    const countOf = id => id === 'cross-root' ? baseSet.value.filter(c => c.source === 'cross').length : (treeCountMap.value[id] || 0);

    const vfeatKeyOf = id => (featById[id] || {}).name || id;
    const groupKeyOf = c => {
      if (groupBy.value === 'family') return c.family;
      if (groupBy.value === 'cat') return c.catName;
      if (groupBy.value === 'source') return c.sourceName;
      if (groupBy.value === 'era') return eraFullName(c.era);
      if (groupBy.value === 'platform') return platformName((c.platforms || ['java'])[0]);
      if (groupBy.value === 'vfeat') return (c.vfeats || []).length ? c.vfeats.map(vfeatKeyOf) : ['通用特性'];
      return '';
    };
    const groupOrderVal = key => {
      if (groupBy.value === 'era') { const e = P.eras.find(x => x.name === key); return e ? e.order : 0; }
      if (groupBy.value === 'platform') return ['java', 'bedrock', 'netease'].indexOf(key);
      return 0;
    };
    const groups = computed(() => {
      if (groupBy.value === 'none') return [];
      const map = new Map();
      for (const c of filtered.value) {
        const keys = (groupBy.value === 'platform' || groupBy.value === 'vfeat')
          ? groupKeyOf(c)
          : [groupKeyOf(c)];
        for (const key of keys) {
          if (!map.has(key)) map.set(key, []);
          map.get(key).push(c);
        }
      }
      const arr = [...map.entries()].map(([key, items]) => ({
        key, items, count: items.length, order: groupOrderVal(key),
        sub: groupBy.value === 'era' ? '按语法特征归入的版本层'
          : groupBy.value === 'platform' ? '该平台可用（含写法差异，见详情）'
          : groupBy.value === 'vfeat' ? '体现了该版本引入的命令/机制'
          : '来自 ' + new Set(items.map(x => x.catName)).size + ' 个分类'
      }));
      arr.sort((a, b) => {
        if (groupBy.value === 'era') return groupOrder.value === 'count'
          ? (b.count - a.count || b.order - a.order) : (b.order - a.order || a.key.localeCompare(b.key, 'zh'));
        if (groupBy.value === 'platform') return a.order - b.order || b.count - a.count;
        return groupOrder.value === 'count'
          ? (b.count - a.count || a.key.localeCompare(b.key, 'en'))
          : a.key.localeCompare(b.key, 'en');
      });
      return arr;
    });
    const shownGroups = computed(() => pinnedGroup.value
      ? groups.value.filter(g => g.key === pinnedGroup.value)
      : groups.value.slice(0, groupLimit.value));
    watch([filtered, q, cat, version, family, platform, vfeat, onlyFav, riskOnly, groupBy, groupOrder], () => {
      limit.value = 60; groupLimit.value = 8; pinnedGroup.value = '';
      Object.keys(collapsed).forEach(k => delete collapsed[k]);
      syncUrl();
    });
    watch(selected, syncUrl);

    // 切换平台后，把新平台下无效的选择回退到“全部”，避免出现空白选项和 0 条结果
    watch(platform, () => {
      if (!versionOpts.value.some(v => v.id === version.value)) version.value = 'all';
      if (family.value !== 'all' && !familyOpts.value.some(f => f.name === family.value)) family.value = 'all';
      if (vfeat.value !== 'all' && !featFlat.value.some(f => f.id === vfeat.value)) vfeat.value = 'all';
      if (cat.value !== 'all' && !tree.value.some(g =>
        g.root.id === cat.value || g.children.some(l => l.id === cat.value || (l.children || []).some(k => k.id === cat.value)))) cat.value = 'all';
      openGroups['cross'] = true;
    }, { immediate: true });

    // 命令方块打字机 + 执行演示
    const typedCmd = ref(''), typingCmd = ref(false), cbOutput = ref(''), cbOk = ref(false), cbRunning = ref(false);
    let typeTimer = null, runTimer = null;
    function typeCommand(text) {
      clearInterval(typeTimer);
      const body = String(text || '').replace(/^\//, '');
      typedCmd.value = ''; typingCmd.value = true; cbOutput.value = ''; cbOk.value = false;
      let i = 0;
      typeTimer = setInterval(() => {
        i += 1;
        typedCmd.value = body.slice(0, i);
        if (i >= body.length) { clearInterval(typeTimer); typingCmd.value = false; }
      }, 16);
    }
    watch(selected, c => {
      if (c) typeCommand(c.cmd);
      else { clearInterval(typeTimer); typedCmd.value = ''; typingCmd.value = false; }
    });
    if (selected.value) typeCommand(selected.value.cmd);
    function runDemo() {
      if (!selected.value || cbRunning.value) return;
      clearTimeout(runTimer);
      cbRunning.value = true; cbOk.value = false; cbOutput.value = '执行中…';
      runTimer = setTimeout(() => {
        cbRunning.value = false; cbOk.value = true;
        cbOutput.value = '已执行 1 次 · ' + selected.value.family + ' · ' + (selected.value.platforms || []).map(platformName).join('/');
      }, 720);
    }

    const trResult = computed(() => {
      const s = trInput.value.trim();
      if (!s) return null;
      if (trDir.value === 'zh') return T.toChinese(s);
      return T.toCommand(s);
    });
    const dictList = computed(() => {
      const k = trDictQ.value.trim().toLowerCase();
      return (T.DICT_ENTRIES || []).filter(e => {
        if (trDictCat.value !== 'all' && e.cat !== trDictCat.value) return false;
        if (!k) return true;
        return e.id.toLowerCase().includes(k) || e.zh.toLowerCase().includes(k) || e.catName.includes(k);
      });
    });
    const dictShown = computed(() => dictList.value.slice(0, trDictLimit.value));
    watch([trDictQ, trDictCat], () => { trDictLimit.value = 120; });
    const trFamilyCount = fam => ALL.filter(c => c.family === fam).length;
    const trCommandsOf = fam => {
      const seen = new Set(); const out = [];
      for (const c of ALL) {
        if (c.family !== fam) continue;
        const k = c.catName || c.id;
        if (seen.has(k)) continue;
        seen.add(k); out.push(c);
        if (out.length >= 6) break;
      }
      return out;
    };
    function setTrDir(d) { trDir.value = d; syncUrl(); }
    function swapTr() {
      trDir.value = trDir.value === 'zh' ? 'cmd' : 'zh';
      trInput.value = '';
      syncUrl();
    }
    function useTrExample(x) { trInput.value = typeof x === 'string' ? x : x.cmd; if (trInput.value && !trInput.value.trim().startsWith('/') && trDir.value === 'zh') trDir.value = 'cmd'; if (trInput.value.trim().startsWith('/') && trDir.value !== 'zh') trDir.value = 'zh'; syncUrl(); }
    function trGo() {
      const s = trInput.value.trim();
      if (s.startsWith('/') && trDir.value !== 'zh') trDir.value = 'zh';
      syncUrl();
    }
    function openCmdFromTr(c) { selected.value = c; tab.value = 'lib'; syncUrl(); window.scrollTo(0, 0); }
    function translateSelected() { if (!selected.value) return; trDir.value = 'zh'; trInput.value = selected.value.cmd; tab.value = 'translate'; syncUrl(); window.scrollTo(0, 0); }
    watch([trDir, trInput], () => { if (tab.value === 'translate') syncUrl(); });

    const filteredSnippets = computed(() => {
      const k = q.value.trim().toLowerCase();
      return k ? D.snippets.filter(s => (s.title + ' ' + s.body).toLowerCase().includes(k)) : D.snippets;
    });
    const commGroups = computed(() => {
      const g = {};
      for (const c of S.communities) (g[c.group] = g[c.group] || []).push(c);
      return g;
    });

    const sourceName = id => (D.sources.find(s => s.id === id) || {}).name || id;
    const snippetBody = id => (D.snippets.find(s => s.id === id) || {}).body || '';
    const cmdKeyword = cmd => (cmd.match(/^\/([a-z_]+)/) || ['', 'minecraft'])[1];
    const searchUrl = (s, kw) => s.url.replace('{q}', encodeURIComponent(kw || 'minecraft commands'));
    const openMulti = () => S.communities.filter(x => x.url.includes('{q}')).slice(0, 3).forEach(s => window.open(searchUrl(s, q.value || 'minecraft commands'), '_blank', 'noopener'));
    const ghLoading = ref(false), ghResults = ref([]), ghError = ref('');
    async function ghSearch() {
      ghLoading.value = true; ghError.value = ''; ghResults.value = [];
      const kw = q.value.trim() || 'minecraft datapack';
      try {
        const r = await fetch('https://api.github.com/search/repositories?q=' + encodeURIComponent(kw) + '&sort=stars&per_page=8');
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        ghResults.value = j.items || [];
        if (!ghResults.value.length) ghError.value = '没有匹配的仓库，换个关键词试试。';
      } catch (e) {
        ghError.value = 'GitHub API 暂不可用（离线或被限速），可点下方站点卡片直接跳转搜索。';
      } finally { ghLoading.value = false; }
    }

    function previewFor(c) {
      const text = (c.catName + ' ' + c.h2 + ' ' + c.desc + ' ' + c.cmd).toLowerCase();
      let best = null, score = 0;
      for (const im of S.previewImages) {
        let s = 0;
        for (const t of im.tags) if (text.includes(t.toLowerCase()) || t.toLowerCase().includes(c.family.replace('/', ''))) s += 2;
        if (s > score) { score = s; best = im; }
      }
      return best || S.previewImages[c.id.length % S.previewImages.length];
    }
    function effectImageFor(c) {
      const file = S.effectMap[c.family] || S.effectMap['/' + (c.family || '').split('/')[1]];
      if (file) {
        const found = S.previewImages.find(im => im.file === file);
        if (found) return found;
        return { file, title: '效果预览', tags: [] };
      }
      return previewFor(c);
    }

    async function copy(text) {
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
        else {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        }
        copyHint.value = '已复制到剪贴板';
      } catch (e) { copyHint.value = '复制失败，请手动选中'; }
      setTimeout(() => { copyHint.value = ''; }, 1600);
    }
    function toggleFav(id) {
      const i = favorites.value.indexOf(id);
      if (i >= 0) favorites.value.splice(i, 1); else favorites.value.push(id);
      localStorage.setItem('mc-fav', JSON.stringify(favorites.value));
    }
    function toggleGroup(id) { openGroups[id] = !openGroups[id]; }
    function toggleCollapse(key) { collapsed[key] = !collapsed[key]; }
    function jumpGroup(key) {
      pinnedGroup.value = pinnedGroup.value === key ? '' : key;
      Object.keys(collapsed).forEach(k => delete collapsed[k]);
      window.scrollTo(0, 0);
    }
    function onlyGroup(key) {
      if (groupBy.value === 'family') family.value = key;
      else if (groupBy.value === 'era') { const e = P.eras.find(x => x.name === key); version.value = e ? e.id : 'all'; }
      else if (groupBy.value === 'platform') { const p = S.platforms.find(x => x.name === key); platform.value = p ? p.id : 'all'; }
      else if (groupBy.value === 'cat') { const c = D.categories.find(x => x.name === key); if (c) cat.value = c.id; }
      else if (groupBy.value === 'vfeat') { const f = ALL_FEATURES.find(x => x.name === key); if (f) vfeat.value = f.id; }
      else { pinnedGroup.value = key; return; }
      groupBy.value = 'none';
    }
    function syncUrl() {
      try {
        const p = new URLSearchParams();
        if (tab.value !== 'lib') p.set('tab', tab.value);
        if (q.value) p.set('q', q.value);
        if (platform.value !== 'all') p.set('platform', platform.value);
        if (version.value !== 'all') p.set('version', version.value);
        if (family.value !== 'all') p.set('family', family.value);
        if (vfeat.value !== 'all') p.set('vfeat', vfeat.value);
        if (groupBy.value !== 'family') p.set('group', groupBy.value);
        if (groupOrder.value !== 'name') p.set('order', groupOrder.value);
        if (pinnedGroup.value) p.set('pin', pinnedGroup.value);
        if (selected.value) p.set('c', selected.value.id);
        if (tab.value === 'translate' || trInput.value) {
          if (trInput.value) p.set('ts', trInput.value);
          if (trDir.value === 'cmd') p.set('td', 'cmd');
        }
        const s = p.toString();
        history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
      } catch (e) {}
    }
    function setTab(id) { tab.value = id; syncUrl(); }
    function resetAll() {
      q.value = ''; cat.value = 'all'; family.value = 'all'; version.value = 'all'; vfeat.value = 'all';
      onlyFav.value = false; riskOnly.value = false; platform.value = 'all';
      groupBy.value = 'family'; groupOrder.value = 'name'; pinnedGroup.value = '';
      syncUrl();
    }
    function openFamily(fam) { q.value = ''; cat.value = 'all'; platform.value = 'all'; version.value = 'all'; vfeat.value = 'all'; onlyFav.value = false; riskOnly.value = false; family.value = fam; groupBy.value = 'none'; tab.value = 'lib'; syncUrl(); window.scrollTo(0, 0); }
    function openEra(id) { platform.value = 'all'; version.value = id; vfeat.value = 'all'; groupBy.value = 'era'; tab.value = 'lib'; syncUrl(); window.scrollTo(0, 0); }
    const eraCount = id => ALL.filter(c => c.era === id).length;
    const platformCmdList = computed(() => P.commands.filter(c => platform.value === 'all' || c.platforms.includes(platform.value)).slice(0, 12));

    // ---- 版本特性专页 ----
    const vfKind = ref(params.get('vfkind') || 'all');
    const vfPlatform = ref(params.get('vfplatform') || 'all');
    const vfRelease = ref(params.get('vfrel') || 'all');
    const vfKindName = id => (V.kinds.find(k => k.id === id) || {}).name || id;
    const vfKindColor = id => (V.kinds.find(k => k.id === id) || {}).color || '#888';
    const vfFeatCount = id => ALL.filter(c => (c.vfeats || []).includes(id)).length;
    const vfShownReleases = computed(() => V.releases.filter(r => vfRelease.value === 'all' || r.id === vfRelease.value));
    const vfShownFeatures = computed(() => ALL_FEATURES.filter(f => {
      if (vfKind.value !== 'all' && f.kind !== vfKind.value) return false;
      if (vfPlatform.value !== 'all' && !(f.platforms || []).includes(vfPlatform.value)) return false;
      if (vfRelease.value !== 'all' && f.rel.id !== vfRelease.value) return false;
      return true;
    }));
    function openFeature(id) { vfeat.value = id; family.value = 'all'; groupBy.value = 'none'; tab.value = 'lib'; syncUrl(); window.scrollTo(0, 0); }
    function featCmds(id) { return ALL.filter(c => (c.vfeats || []).includes(id)).slice(0, 6); }
    function featsFor(c) { return (c.vfeats || []).map(id => featById[id]).filter(Boolean); }

    onMounted(() => {
      document.addEventListener('keydown', e => {
        if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); document.querySelector('.topsearch input').focus(); }
        if (e.key === 'Escape') selected.value = null;
      });
    });

    return { D, S, P, V, ALL, ALL_FEATURES, featById, tabs, platformOpts, tab, q, platform, version, family, cat, vfeat, limit, selected, onlyFav, riskOnly, copyHint, favorites, openGroups,
      platformSet, versionOpts, familyOpts, featOpts, featFlat, featHitCount,
      curPlatform, catName, tree, filtered, pageItems, filteredSnippets, commGroups, countOf, sourceName, snippetBody, cmdKeyword, searchUrl, openMulti,
      groupBy, groupOrder, groupLimit, pinnedGroup, collapsed, groups, shownGroups, toggleCollapse, jumpGroup, onlyGroup,
      platformName, eraName, eraFullName, eraCount, platformCmdList, openFamily, openEra, effectOf, effectIcon, featsFor,
      vfKind, vfPlatform, vfRelease, vfKindName, vfKindColor, vfFeatCount, vfShownReleases, vfShownFeatures, openFeature, featCmds,
      previewFor, effectImageFor, copy, toggleFav, toggleGroup, setTab, resetAll, syncUrl,
      typedCmd, typingCmd, cbOutput, cbOk, cbRunning, runDemo, ghLoading, ghResults, ghError, ghSearch,
      T, trDir, trInput, trResult, trDictQ, trDictCat, trDictLimit, trExZh, trExCmd, dictList, dictShown,
      setTrDir, swapTr, useTrExample, trGo, openCmdFromTr, translateSelected, trFamilyCount, trCommandsOf };
  }
});

app.component('cmd-card', {
  props: ['c', 'sel', 'pf', 'ef'],
  emits: ['select', 'copy'],
  setup() {
    const VF = window.VERSION_FEATURES || { releases: [] };
    const FB = Object.fromEntries(VF.releases.flatMap(r => r.features.map(f => [f.id, f])));
    return { featById: FB };
  },
  template: `<article :class="['card',{sel,risk:c.risk==='danger'}]" @click="$emit('select',c)">
    <div class="card-top">
      <code class="cmd">{{ c.cmd }}</code>
      <button class="cp" title="复制指令" @click.stop="$emit('copy',c.cmd)">复制</button>
    </div>
    <p class="desc">{{ c.desc || '—' }}</p>
    <div class="tags">
      <span v-for="p in (c.platforms||['java'])" :key="p" class="tag" :class="'tag-'+p">{{ pf(p) }}</span>
      <span v-if="c.platforms && c.platforms.length>1 && c.source!=='cross'" class="tag t-check" title="该写法跨平台通用，但参数细节需按平台核对">写法核对</span>
      <span class="tag t-fam">{{ c.family }}</span>
      <span class="tag t-era">{{ ef(c.era) }}</span>
      <span v-for="v in (c.versions||[]).slice(0,2)" :key="v" class="tag t-ver">{{ v }}</span>
      <span v-if="c.risk==='danger'" class="tag t-danger">☠ 危险</span>
      <span v-else-if="c.risk==='warn'" class="tag t-warn">⚠ 注意</span>
      <span v-if="c.type==='script'" class="tag t-script">脚本行</span>
      <span v-for="fid in (c.vfeats||[]).slice(0,2)" :key="fid" class="tag t-vfeat" :title="(featById[fid]||{}).desc">{{ (featById[fid]||{}).icon }} {{ (featById[fid]||{}).name }}</span>
      <span class="tag t-cat">{{ c.catName }}</span>
    </div>
  </article>`
});
app.component('effect-sim', {
  props: ['c'],
  setup(props) {
    const KINDS = {
      move: ['/tp', '/teleport', '/locate', '/locatebiome', '/spawnpoint', '/setworldspawn', '/spreadplayers', '/spectate'],
      blocks: ['/fill', '/setblock', '/clone', '/structure', '/worldborder', '/forceload'],
      status: ['/effect', '/attribute', '/damage', '/kill'],
      toggle: ['/gamerule', '/tick', '/time', '/weather', '/difficulty', '/gamemode', '/save', '/reload'],
      summon: ['/summon', '/ride', '/tag'],
      inventory: ['/give', '/clear', '/enchant', '/loot', '/item', '/xp'],
      timer: ['/stopwatch', '/schedule'],
      particles: ['/particle', '/playsound', '/stopsound'],
      text: ['/tellraw', '/title', '/bossbar', '/scoreboard', '/team', '/list', '/help', '/trigger', '/whitelist'],
      exec: ['/execute', '/function', '/datapack', '/data', '/op', '/ban', '/kick', '/pardon', '/banlist', '/stop', '/setidletimeout']
    };
    const kind = computed(() => {
      for (const [k, arr] of Object.entries(KINDS)) if (arr.includes(props.c.family)) return k;
      return 'generic';
    });
    const coords = computed(() => {
      const n = String(props.c.cmd || '').match(/-?\d+(?:\.\d+)?/g) || [];
      return n.slice(0, 3).join(', ') || '0, 64, 0';
    });
    const arg = computed(() => String(props.c.cmd || '').replace(/^\/\S+\s*/, '').slice(0, 30) || '默认参数');
    const replay = ref(0);
    const sec = ref(0);
    let ticker = null;
    onMounted(() => {
      if (kind.value === 'timer') ticker = setInterval(() => { sec.value = (sec.value + 0.1) % 10; }, 100);
    });
    onUnmounted(() => clearInterval(ticker));
    return { kind, coords, arg, replay, sec };
  },
  template: `<div class="sim-wrap">
    <div class="sim-head"><span>效果模拟</span><button class="mini" @click="replay++">↻ 重播</button></div>
    <div class="sim-stage" :key="replay">
      <div v-if="kind==='move'" class="sim-move">
        <div class="sim-line"><span>起点</span><code>~ ~ ~</code></div>
        <div class="sim-track"><i class="sim-from">●</i><b class="sim-arrow">══════▶</b><i class="sim-to">◎</i></div>
        <div class="sim-line ok"><span>终点</span><code>{{ coords }}</code></div>
        <p>实体已瞬移，无过渡动画</p>
      </div>
      <div v-else-if="kind==='blocks'" class="sim-blocks">
        <div v-for="i in 20" :key="i" class="sim-cell" :class="{on:i%3!==0}" :style="{animationDelay:((i%6)*0.06)+'s'}"></div>
      </div>
      <div v-else-if="kind==='status'" class="sim-status">
        <template v-if="c.family==='/kill'||c.family==='/damage'">
          <div class="sim-hp-label">生命值</div>
          <div class="sim-hp"><i></i></div>
          <p>{{ c.family==='/kill' ? '目标已死亡 · 物品按规则掉落' : '按伤害类型扣除生命值' }}</p>
        </template>
        <template v-else>
          <div class="sim-eff" v-for="(n,idx) in 3" :key="idx" :style="{animationDelay:(idx*0.12)+'s'}">
            <span class="sim-eff-icon">{{ ['✦','⚡','❤'][idx] }}</span>
            <div><b>{{ ['速度 II','力量 I','再生 I'][idx] }}</b><i class="sim-bar"></i></div>
            <em>0:{{ 30-idx*10 }}</em>
          </div>
          <p>状态已生效 · 光环持续显示</p>
        </template>
      </div>
      <div v-else-if="kind==='toggle'" class="sim-toggle">
        <code>{{ arg }}</code>
        <div class="sim-switch"><i></i></div>
        <p>{{ /false|off|0$/i.test(c.cmd) ? '规则已关闭 · 机制恢复默认' : '规则已开启 · 立即对世界生效' }}</p>
      </div>
      <div v-else-if="kind==='summon'" class="sim-summon">
        <div class="sim-mob"><i></i><i></i><span></span></div>
        <p>实体已在目标坐标生成</p>
      </div>
      <div v-else-if="kind==='inventory'" class="sim-inv">
        <div v-for="i in 9" :key="i" class="sim-slot" :class="{filled:i<=3,fade:c.family==='/clear'}"><i v-if="i<=3"></i></div>
        <p>{{ c.family==='/clear' ? '背包物品已清空' : '物品已放入背包 · 溢出部分落地' }}</p>
      </div>
      <div v-else-if="kind==='timer'" class="sim-timer">
        <div class="sim-digit">{{ sec.toFixed(1) }}<small>s</small></div>
        <div class="sim-timer-btns"><span>create</span><span>start</span><span>query</span></div>
        <p>秒表计时中 · Java 1.21.11 新增</p>
      </div>
      <div v-else-if="kind==='particles'" class="sim-particles">
        <i v-for="i in 10" :key="i" :style="{'--a':(i*36)+'deg',animationDelay:(i*0.05)+'s'}"></i>
        <b>✦</b>
        <p>粒子效果已生成 · 仅影响视觉</p>
      </div>
      <div v-else-if="kind==='text'" class="sim-text">
        <div class="sim-chat"><span>系统</span>{{ arg }}</div>
        <div class="sim-banner">标题已显示</div>
        <p>文字已发送到目标玩家屏幕</p>
      </div>
      <div v-else-if="kind==='exec'" class="sim-exec">
        <span>命令源</span><b>▶</b><span>条件判断</span><b>▶</b><span class="done">执行结果</span>
        <p>链式执行完成 · 1 次成功</p>
      </div>
      <div v-else class="sim-generic">
        <div class="sim-block-pulse">▣</div>
        <p>命令已执行 · 世界状态已更新</p>
      </div>
    </div>
  </div>`
});

app.mount('#app');
