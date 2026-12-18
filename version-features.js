/* 版本特有特性库：聚焦“每个版本独有/改变的命令与机制”，与 era（按最早适用版本归档）不同。
   数据来源：中文 Minecraft Wiki（Java版1.21.11 / 25w44a / 命令/stopwatch / 1.21 / 1.20.5 / 1.19.4 / 1.13）、
   minecraft.net 官方 1.21 更新日志、各版本命令格式变更条目。仅收录与指令/命令直接相关的特性。 */
window.VERSION_FEATURES = {
  kinds: [
    { id: 'cmd', name: '新命令', icon: '＋', color: '#2e7d32', desc: '这一版新增的命令' },
    { id: 'syntax', name: '语法变更', icon: '⟳', color: '#b26a00', desc: '旧写法失效或参数格式改变' },
    { id: 'mech', name: '新机制', icon: '✦', color: '#1565c0', desc: '可用指令调用的新内容/系统' },
    { id: 'remove', name: '移除/废弃', icon: '✕', color: '#a03030', desc: '旧写法在现代版本已失效' },
    { id: 'platform', name: '平台专属', icon: '◆', color: '#6a1b9a', desc: '某平台独有的写法或限制' }
  ],
  impactLabel: { high: '破坏性 / 必知', mid: '明显影响', low: '小改动' },
  releases: [
    {
      id: '1.21.11', order: 8, short: '1.21.11', name: '群骑纷争', full: 'Java 1.21.11', date: '2025-12-09', tag: '最新',
      summary: '鹦鹉螺、矛与秒表。命令层面最大的变化是 /stopwatch 与游戏规则全面蛇形命名。',
      features: [
        { id: 'sw', name: '秒表命令 /stopwatch', kind: 'cmd', icon: '◴', platforms: ['java'], impact: 'high',
          desc: '新增管理“秒表”的命令，记录现实时间而非游戏刻：世界暂停时秒表照样走。子命令为 create / query / restart / remove，ID 必须是命名空间。它专门用来取代过去靠 /worldborder 间接计时的土办法。',
          example: '/stopwatch create foo:bar', families: ['/stopwatch'], any: ['stopwatch'] },
        { id: 'sw-exec', name: 'execute if|unless stopwatch', kind: 'syntax', icon: '⌁', platforms: ['java'], impact: 'mid',
          desc: '/execute 新增条件子命令，把秒表的经过时间与给定范围比较，单位为秒、精度到毫秒。可以写出“计时未到 10 秒就执行”的链式判断。',
          example: '/execute if stopwatch foo:bar ..10 run say 还没到 10 秒', families: ['/execute'], any: ['stopwatch'] },
        { id: 'rule-snake', name: '游戏规则蛇形命名 + 注册表化', kind: 'syntax', icon: '⚙', platforms: ['java'], impact: 'high',
          desc: '25w44a 起所有游戏规则移入注册表，名称从驼峰改为下划线蛇形：keepInventory→keep_inventory、doDaylightCycle→advance_time。部分规则连词义都改了，doFireTick 被移除，改用 fire_spread_radius_around_player（整数半径，0 关火蔓延、-1 不限距离）。旧驼峰名在 1.21.11 失效。',
          example: '/gamerule keep_inventory true', families: ['/gamerule'], any: ['_', 'gamerule'] },
        { id: 'slot-src', name: '槽位源 slot sources', kind: 'mech', icon: '⊞', platforms: ['java'], impact: 'mid',
          desc: '数据包里可以精确指定任意物品栏槽位（minecraft:empty、容器槽位范围等），用于 /item 等命令的槽位参数。做背包检测、自动装备的 map maker 会更方便。',
          example: '/item replace entity @s container.0 with minecraft:stone', families: ['/item', '/data'], any: ['container.', 'slot'] },
        { id: 'spear', name: '矛 / 突进 / 鹦鹉螺之息', kind: 'mech', icon: '♜', platforms: ['java'], impact: 'low',
          desc: '新武器「矛」、专属「突进（Lunge）」附魔、状态效果「鹦鹉螺之息」加入，可用 /give、/enchant、/effect 直接调用；另有 spear 伤害类型与下界合金马铠。',
          example: '/give @s minecraft:spear{enchantments:[{id:"minecraft:lunge",lvl:3}]}', families: ['/give', '/enchant', '/effect'], any: ['spear', 'lunge', '矛', '突进', '鹦鹉螺'] },
        { id: 'pred-comp', 'name': 'item_predicate 组件存在性检查', kind: 'syntax', icon: '⌗', platforms: ['java'], impact: 'low',
          desc: 'item_predicate 的谓词部分扩展为可只检查“某组件是否存在”，写法为 <组件ID>:{}。旧语法保持兼容，写战利品表/谓词时更简洁。',
          example: '/execute if items entity @s weapon.mainhand *{minecraft:damage:{}} run say has damage', families: ['/execute', '/item'], any: ['predicate', '组件'] }
      ]
    },
    {
      id: '1.21', order: 7, short: '1.21', name: '棘巧试炼', full: 'Java 1.21', date: '2024-06-13', tag: '',
      summary: '地下结构「试炼密室」与重锤上线；一批新附魔、状态效果进入指令可调用范围。',
      features: [
        { id: 'trial', name: '试炼密室结构定位', kind: 'mech', icon: '⌖', platforms: ['java','bedrock','netease'], impact: 'mid',
          desc: '新 underground 结构「试炼密室（trial_chambers）」加入，可用 /locate structure 直接定位。基岩/网易同样有试炼密室，但结构名与生成细节略有差异，需 tab 补全确认。',
          example: '/locate structure minecraft:trial_chambers', families: ['/locate'], any: ['trial_chambers', '试炼'] },
        { id: 'mace', name: '重锤与三个专属附魔', kind: 'mech', icon: '⚒', platforms: ['java'], impact: 'mid',
          desc: '新武器「重锤（mace）」与「致密（density）/破甲（breach）/风爆（wind_burst）」附魔。风爆只能从不祥宝库获得；配合风弹可打出高处猛击。',
          example: '/give @s minecraft:mace[minecraft:enchantments={levels:{"minecraft:wind_burst":1}}]', families: ['/give', '/enchant'], any: ['mace', 'wind_burst', '重锤', '风爆'] },
        { id: 'effects-121', name: '六个新状态效果', kind: 'mech', icon: '✦', platforms: ['java'], impact: 'low',
          desc: '寄生、黏液、编织、风袭、袭击之兆、试炼之兆六个状态效果加入，都能用 /effect give 给予；试炼之兆是进入试炼密室的“门票”效果。',
          example: '/effect give @s minecraft:trial_omen 900 1', families: ['/effect', '/give'], any: ['trial_omen', 'infested', 'oozing', 'weaving', 'wind_charged'] },
        { id: 'datadriven', name: '附魔 / 画作 / 唱片数据驱动', kind: 'mech', icon: '▤', platforms: ['java'], impact: 'mid',
          desc: '附魔、画作、音乐唱片改为数据包驱动，可以在数据包里自定义附魔并用 /enchant 或战利品表调用。这是 map/小游戏作者常用的扩展点。',
          example: '/enchant @s my_pack:custom_enchant 3', families: ['/enchant', '/datapack', '/loot'], any: ['datapack', '附魔', '数据包'] }
      ]
    },
    {
      id: '1.20.5', order: 6, short: '1.20.5', name: '组件改革', full: 'Java 1.20.5', date: '2024-04-08', tag: '分水岭',
      summary: '物品 NBT 全面改为数据组件，是近年最破坏性的语法变更；/tick 也在这一时期加入。',
      features: [
        { id: 'components', name: '物品 NBT → 数据组件', kind: 'syntax', icon: '✦', platforms: ['java'], impact: 'high',
          desc: '最重要分水岭：/give 等命令里的花括号 NBT 改为方括号组件，如 {Enchantments:[...]} → [minecraft:enchantments={...}]、{display:{Name:...}} → [minecraft:custom_name=...]。旧写法在 1.20.5+ 全部失效，网上大量老教程因此作废。',
          example: '/give @s minecraft:diamond_sword[minecraft:enchantments={levels:{"minecraft:sharpness":5}}]', families: ['/give', '/item', '/data'], any: ['minecraft:', '组件', 'NBT'] },
        { id: 'tick', name: '时间控制命令 /tick', kind: 'cmd', icon: '◷', platforms: ['java'], impact: 'mid',
          desc: '新增 /tick 命令，可冻结、步进或改变游戏刻速率（/tick freeze、/tick step、/tick rate）。做定格截图、慢动作机关、精确红石测试非常好用；秒表 /stopwatch 的时间不受它影响。',
          example: '/tick freeze', families: ['/tick'], any: ['tick'] },
        { id: 'weapon-comp', name: '武器可自定义组件', kind: 'mech', icon: '⚔', platforms: ['java'], impact: 'mid',
          desc: '借助数据组件，可以自定义武器伤害、攻击速度、可破坏方块等属性，甚至做出原版没有的“神器”，全部通过 /give 的方括号组件实现。',
          example: '/give @s minecraft:stick[minecraft:damage={amount:99}]', families: ['/give', '/item'], any: ['damage', 'attribute', '攻击'] }
      ]
    },
    {
      id: '1.19.4', order: 5, short: '1.19.4', name: '展示实体', full: 'Java 1.19.4', date: '2023-03-15', tag: '',
      summary: '/damage 与展示实体加入，浮空文字、贴图展示与建筑魔法成为指令圈主流玩法。',
      features: [
        { id: 'damage', name: '精确伤害命令 /damage', kind: 'cmd', icon: '⚔', platforms: ['java'], impact: 'mid',
          desc: '新增 /damage，可按“伤害类型”精确扣血，并能指定来源实体、是否穿透盔甲等。比 /kill 温和、比 /effect 直观，是做陷阱与 PVE 机关的常用命令。',
          example: '/damage @s 5 minecraft:generic attacker @e[type=zombie,limit=1,sort=nearest]', families: ['/damage', '/kill'], any: ['damage'] },
        { id: 'display', name: '展示实体 display', kind: 'mech', icon: '▥', platforms: ['java'], impact: 'high',
          desc: 'block_display / item_display / text_display 三类展示实体加入，可以无碰撞地显示方块、物品与文字，支持缩放旋转与插值。地图里的浮空名字、发光标识、3D 菜单基本都靠它实现。',
          example: '/summon minecraft:text_display ~ ~2 ~ {text:"{\\"text\\":\\"欢迎\\"}"}', families: ['/summon', '/data'], any: ['display', '展示'] },
        { id: 'chat-type', name: '聊天类型 chat_type', kind: 'mech', icon: '❝', platforms: ['java'], impact: 'low',
          desc: '聊天消息改为可配置的“聊天类型”数据包系统，/tellraw、/title 等文本命令的显示样式可以由数据包统一定义。',
          example: '/tellraw @a {"text":"服务器公告","color":"gold"}', families: ['/tellraw', '/title', '/datapack'], any: ['tellraw', '聊天'] }
      ]
    },
    {
      id: '1.16', order: 4, short: '1.16', name: '下界更新', full: 'Java 1.16', date: '2020-06-23', tag: '',
      summary: '十六进制颜色让自定义文本与物品名真正“所见即所得”，/locatebiome 加入。',
      features: [
        { id: 'hex-color', name: '§x 十六进制颜色', kind: 'syntax', icon: '✎', platforms: ['java'], impact: 'mid',
          desc: 'JSON 文本与物品名支持 §x 开头的 6 位十六进制颜色码（每个字符前都要加 §）。从此 /tellraw、/title、自定义物品名可以显示任意颜色，不再局限于 16 种传统聊天色。',
          example: '/tellraw @a {"text":"彩色文字","color":"#ff55aa"}', families: ['/tellraw', '/title', '/give'], any: ['§x', '十六进制', '颜色', 'color'] },
        { id: 'locatebiome', name: '生物群系定位 /locatebiome', kind: 'cmd', icon: '⌖', platforms: ['java'], impact: 'low',
          desc: '新增 /locatebiome，按生物群系 ID 返回最近坐标。1.19 起并入 /locate biome ...，旧命令仍常见于老教程。',
          example: '/locatebiome minecraft:cherry_grove', families: ['/locatebiome', '/locate'], any: ['locatebiome', '生物群系'] }
      ]
    },
    {
      id: '1.13', order: 3, short: '1.13', name: '扁平化', full: 'Java 1.13', date: '2018-07-18', tag: '分水岭',
      summary: '命令体系的地基级重写：数字 ID 取消、/execute 重写。现代指令语法从这里开始。',
      features: [
        { id: 'flatten', name: '扁平化 Flattening', kind: 'syntax', icon: '▦', platforms: ['java'], impact: 'high',
          desc: '方块与物品的数字 ID、数据值被取消，全面改成 minecraft:xxx 命名空间 ID；/setblock、/give、/summon 的写法全部重写。1.13 之前的教程基本不能直接用。',
          example: '/give @s minecraft:diamond_sword', families: ['/give', '/setblock', '/fill', '/summon'], any: ['minecraft:', '命名空间', '扁平化'] },
        { id: 'exec-rewrite', name: '/execute 子命令链重写', kind: 'syntax', icon: '⌁', platforms: ['java'], impact: 'high',
          desc: '/execute 从旧的位置型写法改成 as / at / if / unless / run 子命令链，可以串条件、改执行者与位置、把结果存入记分板。旧 /execute ... detect 语法失效。基岩/网易至今仍用旧式 /execute。',
          example: '/execute as @a at @s if block ~ ~-1 ~ minecraft:grass_block run say 站在草地上', families: ['/execute'], any: ['execute', 'as @', 'at @', 'if ', 'unless '] },
        { id: 'effect-give', name: '/effect 改为 give / clear', kind: 'syntax', icon: '✦', platforms: ['java'], impact: 'mid',
          desc: 'Java 版 /effect 拆成 /effect give 与 /effect clear 两个子命令；基岩/网易仍是老式 /effect @s 速度 30 1，跨平台复制要注意。',
          example: '/effect give @s minecraft:speed 60 2', families: ['/effect'], any: ['effect give', 'effect clear'] },
        { id: 'item-cmd', name: '/item 命令取代 /replaceitem', kind: 'cmd', icon: '▣', platforms: ['java'], impact: 'mid',
          desc: '新增 /item，用于替换或操作实体/容器槽位（replace / modify），后来成为数据组件玩法的核心命令。老命令 /replaceitem 在 1.15 被移除。',
          example: '/item replace entity @s armor.head with minecraft:diamond_helmet', families: ['/item'], any: ['item replace', 'item modify'] }
      ]
    },
    {
      id: 'legacy', order: 2, short: '旧语法', name: '旧语法 / 1.12 以前', full: 'Java ≤ 1.12', date: '—', tag: '已废弃',
      summary: '数字 ID、旧 /execute、驼峰 gamerule 的时代；这些写法在现代版本已经失效，仅作对照。',
      features: [
        { id: 'legacy-id', name: '数字 ID 与旧 execute', kind: 'remove', icon: '✕', platforms: ['java'], impact: 'high',
          desc: '1.13 前的数字 ID（如 /give @s 276）、/execute @e[type=...] ~ ~ ~ 位置写法、旧 NBT 键名在 1.13+ 全部失效。文档里保留它们只为看懂老教程。',
          example: '/give @p 276 1 0 {ench:[{id:16,lvl:5}]}  ← 1.13+ 已失效', families: ['/give', '/execute', '/setblock'], any: ['旧', 'legacy', '失效', '对照'] },
        { id: 'camel-rule', name: '驼峰游戏规则（已失效）', kind: 'remove', icon: '⚙', platforms: ['java'], impact: 'high',
          desc: 'keepInventory、doDaylightCycle、fireDamage 等驼峰规则名在 Java 1.21.11+ 已失效，改为下划线命名；但基岩/网易至今仍用驼峰写法，跨平台时不能照搬。',
          example: '/gamerule fireDamage false  ← Java 1.21.11+ 失效', families: ['/gamerule'], any: ['keepInventory', 'doDaylightCycle', 'fireDamage', 'doFireTick'] }
      ]
    },
    {
      id: 'platform-only', order: 1, short: '基岩/网易', name: '平台专属特性', full: 'Bedrock / NetEase', date: '—', tag: '跨平台',
      summary: '基岩与网易不是 Java 的翻版：语法更精简，没有 NBT 与组件，还多了一层权限限制。',
      features: [
        { id: 'plat-rule', name: '驼峰 gamerule 仍在用', kind: 'platform', icon: '⚙', platforms: ['bedrock','netease'], impact: 'mid',
          desc: '基岩/网易版游戏规则保持驼峰命名：fireDamage、keepInventory、doDaylightCycle。Java 1.21.11 的下划线写法在这里反而无效。',
          example: '/gamerule keepInventory true', families: ['/gamerule'], any: ['gamerule'] },
        { id: 'plat-rawtext', name: 'rawtext 文本组件', kind: 'platform', icon: '❝', platforms: ['bedrock','netease'], impact: 'mid',
          desc: '基岩/网易的 /tellraw、/title 用 {"rawtext":[{"text":"..."}]} 格式，不支持 Java 的完整 JSON 文本组件（clickEvent、hoverEvent 等受限）。',
          example: '/tellraw @a {"rawtext":[{"text":"§a基岩公告"}]}', families: ['/tellraw', '/title'], any: ['rawtext', '基岩', '网易'] },
        { id: 'plat-cheat', name: '网易：作弊开关与权限', kind: 'platform', icon: '◆', platforms: ['netease'], impact: 'mid',
          desc: '网易版需在世界设置里开启「激活作弊」才能输指令；租赁服/联机房间里管理员类命令常被禁用。没有 /data、/attribute、/tick 等 Java 专属命令。',
          example: '世界设置 → 游戏 → 激活作弊：开启', families: ['/gamerule', '/op', '/whitelist'], any: ['作弊', '租赁服', '网易'] },
        { id: 'plat-function', name: '基岩：行为包函数', kind: 'platform', icon: '▤', platforms: ['bedrock'], impact: 'low',
          desc: '基岩的 /function 走行为包而非数据包，函数语法受限；网易租赁服通常不能自定义函数。写跨平台地图时要准备两套实现。',
          example: '/function my_pack/main', families: ['/function', '/datapack'], any: ['行为包', 'function'] }
      ]
    }
  ]
};
