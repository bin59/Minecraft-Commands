window.SITE_DATA = {
  platforms: [
    {
      id: 'java', name: 'Java 版', short: 'JE', color: '#c07a3e', version: '1.21.11',
      sub: 'PC / Mac / Linux · 官方 Java Edition',
      desc: '本指令库主体。支持 NBT、数据组件、数据包与 /function，命令方块与服务端语法一致。',
      notes: ['1.20.5 起物品改用方括号组件 [minecraft:...]', '1.21.11（25w44a）游戏规则全部改为下划线命名', '服务端 Leaf / Paper / 官方端语法一致', '命令方块需 server.properties 的 enable-command-block=true'],
      img: 'assets/command-block-ui.png'
    },
    {
      id: 'bedrock', name: '基岩版', short: 'BE', color: '#4a90d9', version: '1.21.x',
      sub: 'Windows / 主机 / 手机 · Bedrock Edition',
      desc: 'Windows 10/11、Xbox、PlayStation、Switch、移动端统一版本。命令更精简，不支持 NBT 与数据组件。',
      notes: ['游戏规则保持驼峰命名（fireDamage / keepInventory）', '没有 NBT、没有 [minecraft:...] 组件', '/give 不能直接附魔，需 /enchant 或行为包', '选择器过滤器少：无 nbt= / predicate= / scores= 完整支持'],
      img: 'assets/bedrock-ui.jpg'
    },
    {
      id: 'netease', name: '网易版 / 中国版', short: 'CN', color: '#d9534f', version: '跟随基岩版',
      sub: '网易代理 · 我的世界中国版',
      desc: '基于基岩版的国内发行版，指令体系与基岩版相同，但受客户端与租赁服权限限制，部分命令不可用。',
      notes: ['需在世界设置里开启「激活作弊」才能输指令', '租赁服/联机房间权限有限，管理员指令常禁用', '无 NBT、无 /data / /attribute / /tick 等 Java 专属命令', '可用 /gamerule、/give、/tp、/effect、/summon 等常用命令'],
      img: 'assets/bedrock-tp.jpg'
    }
  ],
  diffTable: [
    { item: '游戏规则命名', java: 'snake_case（1.21.11+）：fire_damage / keep_inventory / advance_time', bedrock: 'camelCase：fireDamage / keepInventory / doDaylightCycle', netease: '同基岩版' },
    { item: '物品附魔 / 自定义', java: '/give ...[minecraft:enchantments={...}]，可突破 255', bedrock: '/enchant 或行为包，/give 不支持组件', netease: '同基岩版，且租赁服常禁用' },
    { item: 'NBT / 实体数据', java: '{NBT} 与 /data 完整支持', bedrock: '不支持', netease: '不支持' },
    { item: '数据包 / function', java: '数据包 + /function + 宏', bedrock: '行为包 + /function（受限）', netease: '组件/开发者工具，权限受限' },
    { item: '选择器过滤器', java: 'type/distance/limit/sort/tag/team/nbt/scores/predicate/gamemode', bedrock: 'type/name/tag/r 等基础项', netease: '同基岩版' },
    { item: '1.21.11 新命令', java: '/stopwatch 秒表、/tick、组件自定义武器', bedrock: '无', netease: '无' },
    { item: '命令方块', java: '脉冲/连锁/循环，UI 英文或本地化', bedrock: '同类三种，中文界面', netease: '同类三种，需开启作弊' },
    { item: '/locate', java: '/locate structure ... /locate biome ...', bedrock: '/locate structure ...（部分结构名不同）', netease: '同基岩版' }
  ],
  versions: [
    { id: '1.13', name: '1.13 海洋更新', tag: '扁平化', desc: '数字 ID 取消，全面改用 minecraft:xxx 命名空间；/execute 重写' },
    { id: '1.16', name: '1.16 下界更新', tag: '自定义颜色', desc: 'tellraw / 物品名支持 §x 十六进制颜色；新增 /locatebiome' },
    { id: '1.19.4', name: '1.19.4', tag: '展示实体', desc: 'block_display / item_display / text_display 加入，浮空艺术与建筑魔法成为主流' },
    { id: '1.20.5', name: '1.20.5', tag: '组件改革', desc: '最重要分水岭：物品 NBT 改为 [minecraft:组件]，旧 {Enchantments} 写法全部失效' },
    { id: '1.21', name: '1.21 棘巧试炼', tag: '试炼密室', desc: '新增试炼密室、重锤、风爆；/locate structure minecraft:trial_chambers' },
    { id: '1.21.11', name: '1.21.11 群骑纷争', tag: '最新', desc: 'Mounts of Mayhem；新增 /stopwatch 秒表、长矛 Lunge 附魔；25w44a 起游戏规则全部改名下划线' }
  ],
  versionBuckets: [
    { id: 'all', name: '全部版本', test: null },
    { id: '1.21.11', name: '1.21.11 专属', test: '1.21.11' },
    { id: '1.21', name: '1.21+', test: '1.21' },
    { id: '1.20.5', name: '1.20.5+ 组件', test: '1.20.5' },
    { id: '1.19.4', name: '1.19.4+ 展示实体', test: '1.19.4' },
    { id: '1.16', name: '1.16+ 颜色', test: '1.16' },
    { id: 'legacy', name: '旧语法 / 对照', test: '1.20.4' }
  ],
  communities: [
    { id: 'gh-code', name: 'GitHub 代码', group: 'GitHub', url: 'https://github.com/search?q={q}&type=code', desc: '搜 .mcfunction / 数据包里的真实命令写法' },
    { id: 'gh-repo', name: 'GitHub 仓库', group: 'GitHub', url: 'https://github.com/search?q={q}&type=repositories', desc: '找现成数据包、指令库、生成工具' },
    { id: 'gh-topic', name: 'GitHub mcfunction 话题', group: 'GitHub', url: 'https://github.com/topics/mcfunction', desc: '324+ 个 mcfunction 相关仓库' },
    { id: 'wiki-zh', name: '中文 Minecraft Wiki', group: 'Wiki / 文档', url: 'https://zh.minecraft.wiki/w/Special:Search?search={q}', desc: '中文权威：命令、版本差异、ID 全表' },
    { id: 'wiki-en', name: 'Minecraft Wiki (EN)', group: 'Wiki / 文档', url: 'https://minecraft.wiki/w/Special:Search?search={q}', desc: '英文原版 Wiki，更新最快' },
    { id: 'mcmod', name: 'MC 百科', group: 'Wiki / 文档', url: 'https://www.mcmod.cn/', desc: '中文模组 / 数据包 / 教程资料库' },
    { id: 'misode', name: 'misode 指令生成器', group: '工具', url: 'https://misode.github.io/', desc: '可视化生成 /give /summon /execute 等复杂命令' },
    { id: 'minebbs', name: 'MineBBS 中文社区', group: '社区', url: 'https://www.minebbs.com/', desc: '活跃中文 MC 服务端 / 指令讨论区' },
    { id: 'reddit', name: 'r/MinecraftCommands', group: '社区', url: 'https://www.reddit.com/r/MinecraftCommands/search/?q={q}&restrict_sr=1', desc: '英文指令问答社区，专攻命令方块与数据包' },
    { id: 'pmc', name: 'Planet Minecraft', group: '社区', url: 'https://www.planetminecraft.com/', desc: '地图 / 命令方块作品与下载' },
    { id: 'modrinth', name: 'Modrinth', group: '社区', url: 'https://modrinth.com/search?q={q}', desc: '数据包、模组、资源包' },
    { id: 'bilibili', name: '哔哩哔哩', group: '社区', url: 'https://search.bilibili.com/all?keyword={q}', desc: '中文视频教程：execute / 命令方块 / 红石' },
    { id: 'zhihu', name: '知乎', group: '社区', url: 'https://www.zhihu.com/search?type=content&q={q}', desc: '中文长文教程与原理讲解' },
    { id: 'stackoverflow', name: 'Stack Overflow', group: '社区', url: 'https://stackoverflow.com/search?q={q}', desc: '报错与语法问题排查' },
    { id: 'gamergeeks', name: 'MC 命令查询（英文）', group: '工具', url: 'https://minecraft.tools/en/', desc: '命令生成器与 ID 速查' }
  ],
  repos: [
    { name: 'misode/misode.github.io', star: '934', desc: '数据包生成器与工具集，支持 1.15–26.1', url: 'https://github.com/misode/misode.github.io' },
    { name: 'SpyglassMC/Spyglass', star: '479', desc: 'mcfunction 语言服务器 / VSCode 开发套件', url: 'https://github.com/SpyglassMC/Spyglass' },
    { name: 'mcbeet/beet', star: '307', desc: 'Minecraft 数据包开发套件（Python）', url: 'https://github.com/mcbeet/beet' },
    { name: 'sandstone-mc/sandstone', star: '256', desc: 'TS 框架，用代码生成指令与数据包', url: 'https://github.com/sandstone-mc/sandstone' },
    { name: 'Gamemode4Dev/GM4_Datapacks', star: '137', desc: '模块化原版增强数据包合集', url: 'https://github.com/Gamemode4Dev/GM4_Datapacks' },
    { name: 'mcbookshelf/bookshelf', star: '104', desc: '地图制作专用的模块化函数库', url: 'https://github.com/mcbookshelf/bookshelf' },
    { name: 'WingedSeal/jmc', star: '89', desc: '类 JS 的 mcfunction 扩展语言编译器', url: 'https://github.com/WingedSeal/jmc' },
    { name: 'awesome-mcc', star: '48', desc: '指令 / 数据包资源精选清单（Gist）', url: 'https://gist.github.com/lolgeny/awesome-mcc' }
  ],
  effectMap: {
    '/effect': 'assets/effect-status.png', '/attribute': 'assets/effect-status.png', '/damage': 'assets/effect-status.png', '/kill': 'assets/effect-status.png',
    '/particle': 'assets/effect-particles.jpg', '/playsound': 'assets/effect-particles.jpg', '/stopsound': 'assets/effect-particles.jpg',
    '/fill': 'assets/effect-fill.webp', '/setblock': 'assets/effect-fill.webp', '/clone': 'assets/effect-fill.webp',
    '/structure': 'assets/effect-build.jpg', '/worldborder': 'assets/effect-build.jpg', '/forceload': 'assets/effect-build.jpg',
    '/summon': 'assets/effect-summon.jpg', '/ride': 'assets/effect-summon.jpg', '/spectate': 'assets/effect-summon.jpg', '/spreadplayers': 'assets/effect-summon.jpg', '/spawnpoint': 'assets/effect-summon.jpg',
    '/tp': 'assets/bedrock-tp.jpg', '/teleport': 'assets/bedrock-tp.jpg', '/locate': 'assets/bedrock-tp.jpg', '/locatebiome': 'assets/bedrock-tp.jpg',
    '/give': 'assets/command-block-title.jpg', '/clear': 'assets/command-block-title.jpg', '/enchant': 'assets/command-block-title.jpg', '/loot': 'assets/command-block-title.jpg', '/item': 'assets/command-block-title.jpg', '/xp': 'assets/command-block-title.jpg',
    '/tellraw': 'assets/command-block-title.jpg', '/title': 'assets/command-block-title.jpg', '/bossbar': 'assets/command-block-title.jpg', '/scoreboard': 'assets/command-block-title.jpg', '/team': 'assets/command-block-title.jpg', '/tag': 'assets/command-block-title.jpg', '/list': 'assets/command-block-title.jpg', '/help': 'assets/command-block-title.jpg', '/trigger': 'assets/command-block-title.jpg',
    '/execute': 'assets/chain-setup.webp', '/stopwatch': 'assets/numbered-room.png',
    '/gamerule': 'assets/command-block-ui.png', '/tick': 'assets/command-block-ui.png', '/time': 'assets/command-block-ui.png', '/weather': 'assets/command-block-ui.png', '/save': 'assets/command-block-ui.png', '/reload': 'assets/command-block-ui.png', '/datapack': 'assets/command-block-ui.png', '/function': 'assets/command-block-ui.png', '/schedule': 'assets/command-block-ui.png', '/data': 'assets/command-block-ui.png'
  },
  previewImages: [
    { file: 'assets/effect-status.png', title: '状态效果图标 · 剩余时间', tags: ['效果', '状态', '药水', '属性'] },
    { file: 'assets/effect-particles.jpg', title: '烟花粒子效果 · 指令生成', tags: ['效果', '粒子', '烟花', '视觉'] },
    { file: 'assets/effect-fill.webp', title: '/fill 填充区域选中框', tags: ['效果', '填充', '建造', '方块'] },
    { file: 'assets/effect-build.jpg', title: '指令建造的成品场景', tags: ['效果', '建造', '结构', '场景'] },
    { file: 'assets/effect-summon.jpg', title: '世界中生成的生物', tags: ['效果', '召唤', '生物', '实体'] },
    { file: 'assets/command-block-ui.png', title: '命令方块 · 命令输入界面', tags: ['基础', '权限', '选择器', '命令方块'] },
    { file: 'assets/command-block-title.jpg', title: '命令方块 · 目标选择器速查', tags: ['选择器', '基础', '坐标'] },
    { file: 'assets/chain-setup.webp', title: '连锁命令方块 + 红石块', tags: ['循环机关', '组合脚本', '红石'] },
    { file: 'assets/chain-redstone.webp', title: '红石驱动的脉冲命令方块', tags: ['红石', '机关', '自动化'] },
    { file: 'assets/numbered-room.png', title: '编号机关房间（连锁命令方块）', tags: ['小游戏', '机关', '场景'] },
    { file: 'assets/pulse.jpg', title: '极限脉冲命令方块', tags: ['脉冲', '机关', '红石'] },
    { file: 'assets/bedrock-ui.jpg', title: '基岩 / 网易版中文命令方块界面', tags: ['基岩', '网易', 'gamerule'] },
    { file: 'assets/bedrock-tp.jpg', title: '基岩 / 网易版指令输入示例', tags: ['基岩', '网易', '传送'] }
  ],
  groupIcons: { '指令大全': '▣', '运维专题': '⌘', '参考手册': '❖', '碎片记录': '✎', '问题排查': '?' }
};
