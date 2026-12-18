/* MC 指令翻译器 —— 双向：指令 → 中文 / 中文 → 指令
   纯静态、离线可用，浏览器全局 window.MC_TRANSLATOR / Node 下可 require 测试 */
(function (global) {
  'use strict';

  // ================= 词典 =================
  function pairs(str) {
    const o = {};
    for (const p of str.split(',')) {
      const i = p.indexOf('=');
      if (i > 0) o[p.slice(0, i)] = p.slice(i + 1);
    }
    return o;
  }

  const ITEM = pairs(
    'air=空气,stone=石头,granite=花岗岩,polished_granite=磨制花岗岩,diorite=闪长岩,polished_diorite=磨制闪长岩,andesite=安山岩,polished_andesite=磨制安山岩,' +
    'deepslate=深板岩,cobbled_deepslate=深板岩圆石,cobblestone=圆石,mossy_cobblestone=苔石,dirt=泥土,coarse_dirt=砂土,rooted_dirt=缠根泥土,grass_block=草方块,podzol=灰化土,mycelium=菌丝体,mud=泥巴,clay=黏土,gravel=沙砾,' +
    'sand=沙子,red_sand=红沙,sandstone=砂岩,red_sandstone=红砂岩,smooth_stone=平滑石头,stone_bricks=石砖,mossy_stone_bricks=苔石砖,cracked_stone_bricks=裂纹石砖,chiseled_stone_bricks=雕纹石砖,brick_block=红砖块,mud_bricks=泥砖,packed_mud=泥坯,' +
    'bedrock=基岩,obsidian=黑曜石,diamond_block=钻石块,emerald_block=绿宝石块,iron_block=铁块,gold_block=金块,lapis_block=青金石块,copper_block=铜块,coal_block=煤炭块,netherite_block=下界合金块,amethyst_block=紫水晶块,quartz_block=石英块,bone_block=骨块,ancient_debris=远古残骸,nether_gold_ore=下界金矿石,nether_quartz_ore=下界石英矿石,coal_ore=煤矿石,iron_ore=铁矿石,copper_ore=铜矿石,gold_ore=金矿石,diamond_ore=钻石矿石,emerald_ore=绿宝石矿石,lapis_ore=青金石矿石,deepslate_coal_ore=深层煤矿石,deepslate_iron_ore=深层铁矿石,deepslate_gold_ore=深层金矿石,deepslate_diamond_ore=深层钻石矿石,deepslate_emerald_ore=深层绿宝石矿石,deepslate_lapis_ore=深层青金石矿石,deepslate_copper_ore=深层铜矿石,crying_obsidian=哭泣的黑曜石,netherrack=下界岩,soul_sand=灵魂沙,soul_soil=灵魂土,basalt=玄武岩,blackstone=黑石,end_stone=末地石,purpur_block=紫珀块,prismarine=海晶石,sea_lantern=海晶灯,glowstone=荧石,shroomlight=菌光体,magma_block=岩浆块,' +
    'glass=玻璃,tinted_glass=遮光玻璃,ice=冰,packed_ice=浮冰,blue_ice=蓝冰,snow_block=雪块,powder_snow=细雪,farmland=耕地,dirt_path=土径,grass=矮草,short_grass=矮草,tall_grass=高草丛,fern=蕨,dead_bush=枯萎的灌木,' +
    'dandelion=蒲公英,poppy=虞美人,blue_orchid=兰花,allium=绒球葱,azure_bluet=蓝花美耳草,oxeye_daisy=滨菊,cornflower=矢车菊,lily_of_the_valley=铃兰,sunflower=向日葵,lilac=丁香,rose_bush=玫瑰丛,peony=牡丹,' +
    'oak_sapling=橡树树苗,spruce_sapling=云杉树苗,birch_sapling=白桦树苗,cherry_sapling=樱花树苗,torchflower=火把花,pitcher_plant=瓶子草,pink_petals=粉红色花簇,vine=藤蔓,lily_pad=睡莲,sweet_berry_bush=甜浆果丛,brown_mushroom=棕色蘑菇,red_mushroom=红色蘑菇,crimson_fungus=绯红菌,warped_fungus=诡异菌,' +
    'bamboo=竹子,sugar_cane=甘蔗,cactus=仙人掌,pumpkin=南瓜,carved_pumpkin=雕刻南瓜,jack_o_lantern=南瓜灯,melon=西瓜,' +
    'oak_log=橡木原木,spruce_log=云杉原木,birch_log=白桦原木,jungle_log=丛林原木,acacia_log=金合欢原木,dark_oak_log=深色橡木原木,cherry_log=樱花原木,mangrove_log=红树原木,pale_oak_log=苍白橡木原木,stripped_oak_log=去皮橡木原木,oak_wood=橡木,' +
    'oak_planks=橡木木板,spruce_planks=云杉木板,birch_planks=白桦木板,jungle_planks=丛林木板,acacia_planks=金合欢木板,dark_oak_planks=深色橡木木板,cherry_planks=樱花木板,oak_leaves=橡树树叶,cherry_leaves=樱花树叶,azalea_leaves=杜鹃花叶,' +
    'oak_slab=橡木台阶,oak_stairs=橡木楼梯,oak_fence=橡木栅栏,oak_fence_gate=橡木栅栏门,oak_door=橡木门,oak_trapdoor=橡木活板门,oak_sign=橡木告示牌,oak_hanging_sign=橡木悬挂式告示牌,oak_pressure_plate=橡木压力板,oak_button=橡木按钮,ladder=梯子,' +
    'rail=铁轨,powered_rail=动力铁轨,detector_rail=探测铁轨,activator_rail=激活铁轨,scaffolding=脚手架,torch=火把,soul_torch=灵魂火把,lantern=灯笼,soul_lantern=灵魂灯笼,campfire=营火,soul_campfire=灵魂营火,candle=蜡烛,' +
    'redstone=红石粉,redstone_block=红石块,redstone_torch=红石火把,redstone_lamp=红石灯,redstone_ore=红石矿石,deepslate_redstone_ore=深层红石矿石,repeater=红石中继器,comparator=红石比较器,observer=侦测器,piston=活塞,sticky_piston=黏性活塞,lever=拉杆,tripwire_hook=绊线钩,' +
    'string=线,feather=羽毛,gunpowder=火药,flint=燧石,coal=煤炭,charcoal=木炭,diamond=钻石,emerald=绿宝石,lapis_lazuli=青金石,quartz=下界石英,amethyst_shard=紫水晶碎片,gold_ingot=金锭,iron_ingot=铁锭,copper_ingot=铜锭,netherite_ingot=下界合金锭,netherite_scrap=下界合金碎片,gold_nugget=金粒,iron_nugget=铁粒,' +
    'stick=木棍,bowl=碗,paper=纸,book=书,enchanted_book=附魔书,writable_book=书与笔,written_book=成书,knowledge_book=知识之书,map=空地图,filled_map=地图,name_tag=命名牌,saddle=鞍,lead=拴绳,' +
    'slime_ball=黏液球,magma_cream=岩浆膏,blaze_rod=烈焰棒,blaze_powder=烈焰粉,ghast_tear=恶魂之泪,phantom_membrane=幻翼膜,ender_pearl=末影珍珠,ender_eye=末影之眼,nether_star=下界之星,nether_wart=下界疣,bone=骨头,bone_meal=骨粉,egg=鸡蛋,turtle_egg=海龟蛋,snowball=雪球,fire_charge=火焰弹,' +
    'arrow=箭,spectral_arrow=光灵箭,tipped_arrow=药箭,experience_bottle=附魔之瓶,glass_bottle=玻璃瓶,potion=药水,splash_potion=喷溅药水,lingering_potion=滞留药水,dragon_breath=龙息,totem_of_undying=不死图腾,elytra=鞘翅,firework_rocket=烟花火箭,firework_star=烟火之星,honey_bottle=蜂蜜瓶,honeycomb=蜜脾,' +
    'slime_block=黏液块,honey_block=蜂蜜块,sponge=海绵,wet_sponge=湿海绵,hay_block=干草块,bookshelf=书架,chiseled_bookshelf=雕纹书架,crafting_table=工作台,furnace=熔炉,blast_furnace=高炉,smoker=烟熏炉,chest=箱子,trapped_chest=陷阱箱,ender_chest=末影箱,barrel=木桶,shulker_box=潜影盒,hopper=漏斗,dropper=投掷器,dispenser=发射器,note_block=音符盒,jukebox=唱片机,' +
    'beacon=信标,conduit=潮涌核心,spawner=刷怪笼,trial_spawner=试炼刷怪笼,vault=宝库,crafter=合成器,anvil=铁砧,chipped_anvil=开裂的铁砧,damaged_anvil=损坏的铁砧,enchanting_table=附魔台,grindstone=砂轮,smithing_table=锻造台,loom=织布机,cartography_table=制图台,fletching_table=制箭台,stonecutter=切石机,brewing_stand=酿造台,cauldron=炼药锅,composter=堆肥桶,lectern=讲台,' +
    'bee_nest=蜂巢,beehive=蜂箱,respawn_anchor=重生锚,lodestone=磁石,lightning_rod=避雷针,decorated_pot=饰纹陶罐,heavy_core=沉重核心,terracotta=陶瓦,' +
    'white_wool=白色羊毛,orange_wool=橙色羊毛,yellow_wool=黄色羊毛,light_blue_wool=淡蓝色羊毛,blue_wool=蓝色羊毛,purple_wool=紫色羊毛,red_wool=红色羊毛,green_wool=绿色羊毛,black_wool=黑色羊毛,brown_wool=棕色羊毛,pink_wool=粉红色羊毛,' +
    'white_concrete=白色混凝土,red_concrete=红色混凝土,blue_concrete=蓝色混凝土,green_concrete=绿色混凝土,black_concrete=黑色混凝土,yellow_concrete=黄色混凝土,' +
    'white_stained_glass=白色染色玻璃,red_stained_glass=红色染色玻璃,blue_stained_glass=蓝色染色玻璃,black_stained_glass=黑色染色玻璃,target=标靶,daylight_detector=阳光探测器,sculk_sensor=幽匿感测体,calibrated_sculk_sensor=校频幽匿感测体,sculk_shrieker=幽匿尖啸体,sculk_catalyst=幽匿催发体,sculk=幽匿块,sculk_vein=幽匿脉络,' +
    'command_block=命令方块,chain_command_block=连锁型命令方块,repeating_command_block=循环型命令方块,structure_block=结构方块,jigsaw=拼图方块,barrier=屏障,light=光源方块,structure_void=结构空位,' +
    'wooden_sword=木剑,stone_sword=石剑,iron_sword=铁剑,golden_sword=金剑,diamond_sword=钻石剑,netherite_sword=下界合金剑,wooden_spear=木长矛,stone_spear=石长矛,iron_spear=铁长矛,golden_spear=金长矛,diamond_spear=钻石长矛,netherite_spear=下界合金长矛,mace=重锤,' +
    'wooden_pickaxe=木镐,stone_pickaxe=石镐,iron_pickaxe=铁镐,golden_pickaxe=金镐,diamond_pickaxe=钻石镐,netherite_pickaxe=下界合金镐,wooden_axe=木斧,stone_axe=石斧,iron_axe=铁斧,golden_axe=金斧,diamond_axe=钻石斧,netherite_axe=下界合金斧,' +
    'wooden_shovel=木锹,stone_shovel=石锹,iron_shovel=铁锹,golden_shovel=金锹,diamond_shovel=钻石锹,netherite_shovel=下界合金锹,wooden_hoe=木锄,stone_hoe=石锄,iron_hoe=铁锄,golden_hoe=金锄,diamond_hoe=钻石锄,netherite_hoe=下界合金锄,' +
    'bow=弓,crossbow=弩,trident=三叉戟,shield=盾牌,flint_and_steel=打火石,shears=剪刀,fishing_rod=钓鱼竿,brush=刷子,spyglass=望远镜,compass=指南针,recovery_compass=追溯指针,clock=时钟,' +
    'bucket=铁桶,water_bucket=水桶,lava_bucket=熔岩桶,milk_bucket=牛奶桶,powder_snow_bucket=细雪桶,cod_bucket=鳕鱼桶,salmon_bucket=鲑鱼桶,tropical_fish_bucket=热带鱼桶,pufferfish_bucket=河豚桶,axolotl_bucket=美西螈桶,tadpole_bucket=蝌蚪桶,' +
    'leather_helmet=皮革帽子,leather_chestplate=皮革外套,leather_leggings=皮革裤子,leather_boots=皮革靴子,chainmail_helmet=锁链头盔,chainmail_chestplate=锁链胸甲,chainmail_leggings=锁链护腿,chainmail_boots=锁链靴子,' +
    'iron_helmet=铁头盔,iron_chestplate=铁胸甲,iron_leggings=铁护腿,iron_boots=铁靴子,golden_helmet=金头盔,golden_chestplate=金胸甲,golden_leggings=金护腿,golden_boots=金靴子,' +
    'diamond_helmet=钻石头盔,diamond_chestplate=钻石胸甲,diamond_leggings=钻石护腿,diamond_boots=钻石靴子,netherite_helmet=下界合金头盔,netherite_chestplate=下界合金胸甲,netherite_leggings=下界合金护腿,netherite_boots=下界合金靴子,turtle_helmet=海龟壳,wolf_armor=狼铠,iron_horse_armor=铁马铠,golden_horse_armor=金马铠,diamond_horse_armor=钻石马铠,' +
    'apple=苹果,golden_apple=金苹果,enchanted_golden_apple=附魔金苹果,bread=面包,cookie=曲奇,cake=蛋糕,pumpkin_pie=南瓜派,carrot=胡萝卜,golden_carrot=金胡萝卜,potato=马铃薯,baked_potato=烤马铃薯,poisonous_potato=毒马铃薯,beetroot=甜菜根,beetroot_soup=甜菜汤,mushroom_stew=蘑菇煲,rabbit_stew=兔肉煲,suspicious_stew=迷之炖菜,melon_slice=西瓜片,sweet_berries=甜浆果,glow_berries=发光浆果,chorus_fruit=紫颂果,dried_kelp=干海带,kelp=海带,' +
    'rotten_flesh=腐肉,spider_eye=蜘蛛眼,fermented_spider_eye=发酵蛛眼,beef=生牛肉,cooked_beef=牛排,porkchop=生猪排,cooked_porkchop=熟猪排,mutton=生羊肉,cooked_mutton=熟羊肉,chicken=生鸡肉,cooked_chicken=熟鸡肉,rabbit=生兔肉,cooked_rabbit=熟兔肉,cod=生鳕鱼,cooked_cod=熟鳕鱼,salmon=生鲑鱼,cooked_salmon=熟鲑鱼,tropical_fish=热带鱼,pufferfish=河豚,' +
    'wheat=小麦,wheat_seeds=小麦种子,pumpkin_seeds=南瓜种子,melon_seeds=西瓜种子,beetroot_seeds=甜菜种子,sugar=糖'
  );

  const ENTITY = pairs(
    'player=玩家,zombie=僵尸,husk=尸壳,drowned=溺尸,zombie_villager=僵尸村民,skeleton=骷髅,stray=流浪者,bogged=沼骸,wither_skeleton=凋灵骷髅,creeper=苦力怕,spider=蜘蛛,cave_spider=洞穴蜘蛛,enderman=末影人,endermite=末影螨,silverfish=蠹虫,slime=史莱姆,magma_cube=岩浆怪,' +
    'blaze=烈焰人,ghast=恶魂,happy_ghast=快乐恶魂,wither=凋灵,ender_dragon=末影龙,witch=女巫,guardian=守卫者,elder_guardian=远古守卫者,shulker=潜影贝,phantom=幻翼,vex=恼鬼,evoker=唤魔者,vindicator=卫道士,pillager=掠夺者,ravager=劫掠兽,illusioner=幻术师,allay=悦灵,warden=监守者,breeze=旋风人,creaking=嘎枝,' +
    'iron_golem=铁傀儡,snow_golem=雪傀儡,villager=村民,wandering_trader=流浪商人,trader_llama=行商羊驼,piglin=猪灵,piglin_brute=猪灵蛮兵,zombified_piglin=僵尸猪灵,hoglin=疣猪兽,zoglin=僵尸疣猪兽,strider=炽足兽,pig=猪,cow=牛,sheep=羊,chicken=鸡,rabbit=兔子,horse=马,donkey=驴,mule=骡,llama=羊驼,wolf=狼,cat=猫,ocelot=豹猫,parrot=鹦鹉,fox=狐狸,panda=熊猫,polar_bear=北极熊,bee=蜜蜂,turtle=海龟,armadillo=犰狳,camel=骆驼,sniffer=嗅探兽,frog=青蛙,tadpole=蝌蚪,axolotl=美西螈,goat=山羊,dolphin=海豚,squid=鱿鱼,glow_squid=发光鱿鱼,cod=鳕鱼,salmon=鲑鱼,tropical_fish=热带鱼,pufferfish=河豚,bat=蝙蝠,' +
    'armor_stand=盔甲架,item=掉落物,experience_orb=经验球,area_effect_cloud=区域效果云,arrow=箭,snowball=雪球,egg=鸡蛋,ender_pearl=末影珍珠,eye_of_ender=末影之眼,firework_rocket=烟花火箭,lightning_bolt=闪电,wind_charge=风弹,tnt=点燃的TNT,' +
    'block_display=方块展示实体,item_display=物品展示实体,text_display=文本展示实体,marker=标记实体,interaction=交互实体,minecart=矿车,chest_minecart=运输矿车,furnace_minecart=动力矿车,hopper_minecart=漏斗矿车,tnt_minecart=TNT矿车,command_block_minecart=命令方块矿车,boat=船,oak_boat=橡木船,end_crystal=末影水晶,evoker_fangs=唤魔者尖牙,falling_block=下落的方块,item_frame=物品展示框,glow_item_frame=荧光物品展示框,painting=画,leash_knot=拴绳结,fishing_bobber=浮标,ominous_item_spawner=不祥之物生成器'
  );

  const EFFECT = pairs(
    'speed=速度,slowness=缓慢,haste=急迫,mining_fatigue=挖掘疲劳,strength=力量,instant_health=瞬间治疗,instant_damage=瞬间伤害,jump_boost=跳跃提升,nausea=反胃,regeneration=生命恢复,resistance=抗性提升,fire_resistance=抗火,water_breathing=水下呼吸,invisibility=隐身,blindness=失明,night_vision=夜视,hunger=饥饿,weakness=虚弱,poison=中毒,wither=凋零,' +
    'health_boost=生命提升,absorption=伤害吸收,saturation=饱和,glowing=发光,levitation=飘浮,luck=幸运,unluck=霉运,slow_falling=缓降,conduit_power=潮涌能量,dolphins_grace=海豚的恩惠,bad_omen=不祥之兆,hero_of_the_village=村庄英雄,darkness=黑暗,trial_omen=试炼之兆,raid_omen=袭击之兆,wind_charged=蓄风,weaving=盘丝,oozing=渗浆,infested=寄生'
  );

  const ENCHANT = pairs(
    'protection=保护,fire_protection=火焰保护,feather_falling=摔落保护,blast_protection=爆炸保护,projectile_protection=弹射物保护,respiration=水下呼吸,aqua_affinity=水下速掘,thorns=荆棘,depth_strider=深海探索者,frost_walker=冰霜行者,binding_curse=绑定诅咒,soul_speed=灵魂疾行,swift_sneak=迅捷潜行,' +
    'sharpness=锋利,smite=亡灵杀手,bane_of_arthropods=节肢杀手,knockback=击退,fire_aspect=火焰附加,looting=抢夺,sweeping_edge=横扫之刃,efficiency=效率,silk_touch=精准采集,unbreaking=耐久,fortune=时运,' +
    'power=力量,punch=冲击,flame=火矢,infinity=无限,luck_of_the_sea=海之眷顾,lure=饵钓,loyalty=忠诚,impaling=穿刺,riptide=激流,channeling=引雷,multishot=多重射击,quick_charge=快速装填,piercing=穿透,mending=经验修补,vanishing_curse=消失诅咒,density=致密,breach=破甲,wind_burst=风爆,lunge=突进'
  );

  // 游戏规则：键统一去掉下划线转小写后查表（camel / snake 都能命中）
  const GAMERULE = (function () {
    const raw = pairs(
      'keepinventory=死亡不掉落（保留物品）,mobgriefing=生物破坏方块,advancetime=昼夜更替,dodaylightcycle=昼夜更替,advanceweather=天气变化,doweathercycle=天气变化,' +
      'naturalhealthregeneration=自然恢复生命,naturalregeneration=自然恢复生命,immediaterespawn=立即重生,doimmediaterespawn=立即重生,' +
      'firedamage=火焰伤害,falldamage=摔落伤害,drowningdamage=溺水伤害,freezingdamage=冰冻伤害,' +
      'firespreadradiusaroundplayer=火焰蔓延半径,randomtickspeed=随机刻速度,spawnmobs=生物生成,domobspawning=生物生成,spawnphantoms=幻翼生成,doinsomnia=幻翼生成,' +
      'commandblockoutput=命令方块输出,sendcommandfeedback=命令反馈,logadmincommands=管理员命令日志,showdeathmessages=死亡消息,maxcommandsequencelength=连锁命令长度上限,maxcommandchainlength=连锁命令长度上限,maxcommandforklimit=命令分叉上限,spawnradius=出生点半径,' +
      'pvp=玩家互相伤害,showadvancementmessages=进度公告,announceadvancements=进度公告,reduceddebuginfo=简化调试信息,spectatorsgenerateschunks=旁观者生成区块,' +
      'maxentitycramming=实体挤压上限,dowardenspawning=监守者生成,watersourceconversion=无限水源,lavasourceconversion=无限熔岩源,domobloot=生物战利品,dotiledrops=方块掉落物,doentitydrops=实体掉落物'
    );
    const out = {};
    for (const k of Object.keys(raw)) out[k] = raw[k];
    return out;
  })();

  const GAMEMODE = { survival: '生存模式', creative: '创造模式', adventure: '冒险模式', spectator: '旁观模式', s: '生存模式', c: '创造模式', a: '冒险模式', sp: '旁观模式' };
  const DIFFICULTY = { peaceful: '和平', easy: '简单', normal: '普通', hard: '困难' };
  const WEATHER = { clear: '晴天', rain: '下雨', thunder: '雷暴' };
  const TIMES = { day: '白天（1000 刻）', noon: '正午（6000 刻）', night: '夜晚（13000 刻）', midnight: '午夜（18000 刻）', sunrise: '日出（23000 刻）', sunset: '日落（12000 刻）' };
  const DIMENSION = { overworld: '主世界', the_nether: '下界', the_end: '末地' };
  const SORT = { nearest: '最近', furthest: '最远', random: '随机', arbitrary: '任意' };
  const SOURCE = { master: '主音量', music: '音乐', record: '唱片机', weather: '天气', block: '方块', hostile: '敌对生物', neutral: '中立生物', player: '玩家', ambient: '环境', voice: '语音' };
  const FILL_MODE = { replace: '替换（默认）', destroy: '破坏后替换', keep: '仅在空气处放置', hollow: '只填充外壳', outline: '只填充外框', masked: '只替换匹配方块（基岩）' };
  const SETBLOCK_MODE = { replace: '替换（默认）', destroy: '破坏后替换（有掉落）', keep: '仅空位放置' };
  const RELATION = { riding: '骑乘', driver: '驾驶员', passenger: '乘客', vehicle: '载具', attacker: '攻击者', target: '目标', owner: '主人', origin: '来源', leasher: '拴绳者' };
  const CRITERIA = {
    dummy: '虚拟（不自动更新）', health: '生命值', deaths: '死亡次数', playerKillCount: '击杀玩家数', totalKillCount: '击杀总数', trigger: '触发器', air: '氧气值', food: '饥饿值', level: '经验等级', xp: '经验点数',
    armor: '护甲值', health_max: '最大生命值', money: '金钱', points: '点数'
  };
  const ATTRIBUTE = pairs(
    'max_health=最大生命值,movement_speed=移动速度,attack_damage=攻击伤害,attack_speed=攻击速度,attack_knockback=攻击击退,armor=护甲值,armor_toughness=盔甲韧性,knockback_resistance=击退抗性,max_absorption=最大伤害吸收,scale=体型缩放,gravity=重力,step_height=台阶高度,jump_strength=跳跃力度,fall_damage_multiplier=摔落伤害倍率,luck=幸运,block_break_speed=方块破坏速度,block_interaction_range=方块交互距离,entity_interaction_range=实体交互距离,water_movement_efficiency=水中移动效率,flying_speed=飞行速度,safe_fall_distance=安全摔落距离,burning_time=燃烧时间,mining_efficiency=挖掘效率,sneaking_speed=潜行速度,tempt_range=吸引范围,waypoint_transmit_range=路径点传送范围,waypoint_receive_range=路径点接收范围'
  );
  const DAMAGE_TYPE = pairs(
    'in_fire=火焰,on_fire=着火,lava=熔岩,hot_floor=炽热地面,in_wall=窒息,cramming=挤压,drown=溺水,starve=饥饿,cactus=仙人掌,fall=摔落,fly_into_wall=撞墙,out_of_world=虚空,generic=通用,magic=魔法,wither=凋灵,dragon_breath=龙息,dry_out=脱水,sweet_berry_bush=甜浆果丛,freeze=冰冻,stalagmite=石笋,outside_border=世界边界外,generic_kill=通用击杀,mob_attack=生物攻击,mob_attack_no_aggro=生物攻击（不激怒）,player_attack=玩家攻击,arrow=箭,trident=三叉戟,fireball=火球,unattributed_fireball=无来源火球,wither_skull=凋灵头颅,thrown=投掷物,indirect_magic=间接魔法,thorns=荆棘,explosion=爆炸,player_explosion=玩家爆炸,mace_smash=重锤猛击,sonic_boom=音波,spit=唾液,wind_charge=风弹'
  );
  const STRUCTURE = pairs(
    'village=村庄,stronghold=要塞,fortress=下界要塞,bastion_remnant=堡垒遗迹,pillager_outpost=掠夺者前哨站,ancient_city=远古城市,trial_chambers=试炼密室,trail_ruins=古迹废墟,ocean_monument=海底神殿,mineshaft=废弃矿井,ruined_portal=废弃传送门,buried_treasure=埋藏的宝藏,shipwreck=沉船,ocean_ruin=海底废墟,woodland_mansion=林地府邸,desert_pyramid=沙漠神殿,jungle_temple=丛林神庙,igloo=雪屋,swamp_hut=沼泽小屋,end_city=末地城,nether_fossil=下界化石,coral_reef=珊瑚礁,warm_ocean_ruin=暖水海底废墟'
  );
  const BIOME = pairs(
    'plains=平原,sunflower_plains=向日葵平原,forest=森林,birch_forest=桦木森林,taiga=针叶林,old_growth_pine_taiga=原始松木针叶林,desert=沙漠,savanna=热带草原,swamp=沼泽,jungle=丛林,sparse_jungle=稀疏丛林,bamboo_jungle=竹林,snowy_plains=积雪平原,snowy_taiga=积雪针叶林,ice_spikes=冰刺之地,beach=沙滩,stony_shore=石岸,ocean=海洋,deep_ocean=深海,warm_ocean=暖水海洋,cold_ocean=冷水海洋,frozen_ocean=冻洋,river=河流,lush_caves=繁茂洞穴,dripstone_caves=溶洞,meadow=草甸,grove=疏林山地,cherry_grove=樱花树林,nether_wastes=下界荒地,soul_sand_valley=灵魂沙峡谷,crimson_forest=绯红森林,warped_forest=诡异森林,basalt_deltas=玄武岩三角洲,the_end=末地,end_highlands=末地高地,end_midlands=末地内陆,end_barrens=末地荒地,pale_garden=苍白之园'
  );
  const PARTICLE = pairs(
    'flame=火焰,small_flame=小火苗,soul_fire_flame=灵魂火,soul=灵魂,smoke=烟雾,large_smoke=浓烟,campfire_cosy_smoke=营火烟,campfire_signal_smoke=营火信号烟,heart=爱心,note=音符,critical=暴击,enchanted_hit=附魔命中,explosion=爆炸,explosion_emitter=大爆炸,firework=烟花,end_rod=末地烛,portal=传送门,reverse_portal=逆向传送门,dragon_breath=龙息,cloud=云,spit=唾液,item=物品,block=方块,dust=红石粉,dust_color_transition=渐变色红石粉,falling_dust=下落尘土,glowing=发光,poof=消散,spell=药水螺旋,instant_effect=瞬间效果,effect=药水效果,entity_effect=实体效果,angry_villager=愤怒村民,happy_villager=快乐村民,nautilus=鹦鹉螺,squid_ink=墨汁,glow=荧光,sculk_charge=幽匿能量,sculk_soul=幽匿灵魂,sonic_boom=音波,cherry_leaves=樱花花瓣,snowflake=雪花,white_ash=白灰,ash=灰烬,lava=熔岩,landing_honey=蜂蜜落地,honey=蜂蜜,dripping_honey=滴落蜂蜜,enchant=附魔符文,witch=女巫,raid_omen=袭击之兆,trial_omen=试炼之兆,trial_spawner_detection=试炼刷怪笼侦测,vault_connection=宝库连接'
  );
  const SOUND_ZH = pairs(
    'ui.button.click=点击按钮,entity.player.levelup=玩家升级,entity.generic.explode=爆炸,block.portal.trigger=传送门触发,entity.enderman.teleport=末影人传送,entity.chicken.ambient=鸡叫,entity.cow.ambient=牛叫,entity.lightning_bolt.thunder=雷声,entity.arrow.shoot=射箭,entity.player.burp=打嗝,block.note_block.pling=音符盒,entity.experience_orb.pickup=拾取经验,entity.item.pickup=拾取物品,block.anvil.use=铁砧使用,entity.ghast.scream=恶魂尖叫,entity.wither.spawn=凋灵生成,entity.ender_dragon.growl=末影龙咆哮,ambient.cave=洞穴环境音,music.creative=创造模式音乐,block.beacon.activate=信标激活'
  );
  const COMP_KEY = pairs(
    'enchantments=附魔,stored_enchantments=附魔书附魔,custom_name=自定义名称,item_name=物品名称,lore=描述文本,unbreakable=无法破坏,damage=损伤值,max_damage=最大耐久,attribute_modifiers=属性修饰符,dyed_color=染色,trim=盔甲纹饰,custom_model_data=自定义模型数据,custom_data=自定义数据,potion_contents=药水内容,base_color=底色,banner_patterns=旗帜图案,food=食物属性,tool=工具属性,max_stack_size=最大堆叠,rarity=稀有度,repair_cost=修复成本,enchantment_glint_override=附魔光效覆盖,enchantable=可附魔,container=容器内容,bundle_contents=收纳袋内容,fireworks=烟花属性,written_book_content=成书内容,writable_book_content=书与笔内容,block_state=方块状态,block_entity_data=方块实体数据,entity_data=实体数据,bucket_entity_data=桶中实体数据,instrument=山羊角乐器,map_color=地图颜色,map_decorations=地图标记,map_id=地图编号,bees=蜜蜂数据,suspicious_stew=迷之炖菜效果,ominous_bottle_amplifier=不祥之瓶等级,recipes=配方,note_block_sound=音符盒音色,profile=玩家皮肤信息,jukebox_playable=唱片机曲目,can_break=可破坏方块,can_place_on=可放置于'
  );

  // 指令中文名
  const CMD_ZH = pairs(
    'give=给予物品,kill=杀死目标,effect=状态效果,gamerule=游戏规则,attribute=属性,execute=执行,summon=召唤实体,fill=填充方块,scoreboard=计分板,data=读取/修改数据,tick=游戏刻,team=队伍,playsound=播放声音,forceload=强制加载区块,tellraw=发送原始文本,particle=生成粒子,item=物品栏操作,bossbar=首领血条栏,title=标题,msg=发送私信,tell=发送私信,w=发送私信,me=动作消息,say=广播消息,help=帮助信息,stop=关闭服务器,save-all=保存世界,save=保存,whitelist=白名单,ban=封禁玩家,pardon=解封玩家,banlist=查看封禁列表,op=授予管理员,deop=撤销管理员,kick=踢出玩家,list=列出玩家,seed=查看世界种子,reload=重载数据包,difficulty=设置难度,setworldspawn=设置世界出生点,trigger=触发计分板,schedule=定时任务,stopsound=停止声音,stopwatch=秒表,spectate=旁观,place=放置,random=随机数,return=返回,damage=造成伤害,tag=实体标签,spawnpoint=设置重生点,setidletimeout=空闲踢出时间,locatebiome=定位生物群系,minecraft=命名空间入口,tp=传送,teleport=传送,xp=给予经验,experience=给予经验,locate=定位,time=设置时间,weather=设置天气,gamemode=设置游戏模式,setblock=放置方块,clear=清除物品,enchant=附魔,structure=保存/加载结构,worldborder=世界边界,clone=克隆区域,loot=战利品,ride=骑乘,datapack=数据包,spreadplayers=分散玩家,function=执行函数,save-on=开启自动保存,save-off=关闭自动保存,debug=调试,perf=性能分析,publish=开放局域网,recipe=配方,advancement=进度,defaultgamemode=默认游戏模式,execution?=zz'
  );
  delete CMD_ZH['execution?'];

  const SEL_BASE = {
    '@p': ['最近的玩家', '距离命令执行位置最近的 1 名玩家'],
    '@a': ['所有玩家', '所有在线 / 已加载的玩家'],
    '@r': ['随机玩家', '随机 1 名玩家'],
    '@s': ['执行者自己', '执行这条命令的实体'],
    '@e': ['所有实体', '世界中所有已加载的实体'],
    '@c': ['最近的实体（基岩）', '基岩版：最近的 1 个实体'],
    '@v': ['所有实体（基岩）', '基岩版：所有实体'],
    '@i': ['所有实体（基岩）', '基岩版：所有实体']
  };
  const SEL_ARG_KEY = {
    type: '类型', name: '名称', distance: '距离', x: 'X 坐标', y: 'Y 坐标', z: 'Z 坐标', dx: 'X 范围', dy: 'Y 范围', dz: 'Z 范围',
    limit: '数量上限', sort: '排序', gamemode: '游戏模式', level: '经验等级', team: '队伍', tag: '标签', nbt: 'NBT 条件',
    scores: '分数条件', advancements: '进度条件', predicate: '谓词', x_rotation: '俯仰角', y_rotation: '偏航角', r: '半径', rm: '最小半径', c: '数量上限（基岩）', m: '游戏模式（基岩）', hasitem: '持有物品'
  };
  const KIND_NAME = {
    cmd: '指令', selector: '目标选择器', player: '玩家名', coord: '坐标', number: '数字', item: '物品 / 方块', entity: '生物 / 实体',
    effect: '状态效果', enchant: '附魔', gamerule: '游戏规则', enum: '枚举值', text: '文本', nbt: 'NBT / 组件', id: '命名空间 ID', unknown: '未识别'
  };

  // ================= 通用工具 =================
  const stripNs = s => String(s || '').replace(/^minecraft:/, '');
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function roman(n) { n = parseInt(n, 10); return n > 0 && n < ROMAN.length ? ROMAN[n] : String(n); }
  function romanToInt(r) { r = String(r || '').toUpperCase(); return ROMAN.indexOf(r); }
  function ruleKey(s) { return stripNs(String(s || '').trim()).toLowerCase().replace(/[_\-\s]/g, ''); }
  function ruleZh(s) { const k = ruleKey(s); return GAMERULE[k] || null; }
  function itemZh(id) { return ITEM[stripNs(id)] || null; }
  function entityZh(id) { return ENTITY[stripNs(id)] || null; }
  function effectZh(id) { return EFFECT[stripNs(id)] || null; }
  function enchantZh(id) { return ENCHANT[stripNs(id)] || null; }
  function enumZh(v) {
    const k = String(v || '').toLowerCase();
    if (GAMEMODE[k]) return GAMEMODE[k];
    if (DIFFICULTY[k]) return DIFFICULTY[k];
    if (WEATHER[k]) return WEATHER[k];
    if (TIMES[k]) return TIMES[k];
    if (DIMENSION[k]) return DIMENSION[k];
    if (SORT[k]) return SORT[k];
    if (SOURCE[k]) return SOURCE[k];
    if (FILL_MODE[k]) return FILL_MODE[k];
    return v;
  }
  function coordZh(raw) {
    const s = String(raw);
    if (s === '~') return '当前位置（不偏移）';
    if (/^~/.test(s)) { const n = parseFloat(s.slice(1)); return n === 0 ? '当前位置（不偏移）' : `当前位置${n > 0 ? '+' : ''}${n}`; }
    if (s === '^' || s === '^0') return '局部原点（朝向基准）';
    if (/^\^/.test(s)) { const n = parseFloat(s.slice(1)); return `局部朝向${n > 0 ? '+' : ''}${n}`; }
    return `坐标 ${s}`;
  }
  function isCoordToken(t) { return /^(~(?:\-?\d+(?:\.\d+)?)?|\^(?:\-?\d+(?:\.\d+)?)?|-?\d+(?:\.\d+)?)$/.test(String(t || '')); }
  function coordGroupText(raws) {
    return raws.some(r => /^[~^]/.test(r)) ? `相对坐标 (${raws.join(' ')})` : `坐标 (${raws.join(', ')})`;
  }
  function stripQuotes(s) { return String(s || '').replace(/^["'`]+|["'`]+$/g, ''); }
  function tokenize(str) {
    const out = [];
    let cur = '', depth = 0, quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === '[' || ch === '{') { depth++; cur += ch; continue; }
      if (ch === ']' || ch === '}') { depth = Math.max(0, depth - 1); cur += ch; continue; }
      if (/\s/.test(ch) && depth === 0) { if (cur) { out.push(cur); cur = ''; } continue; }
      cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }
  function splitTop(str, sep) {
    const out = []; let cur = '', depth = 0, quote = null;
    for (const ch of str) {
      if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === '[' || ch === '{' || ch === '(') { depth++; cur += ch; continue; }
      if (ch === ']' || ch === '}' || ch === ')') { depth = Math.max(0, depth - 1); cur += ch; continue; }
      if (ch === sep && depth === 0) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    if (cur !== '') out.push(cur);
    return out;
  }

  // ================= 词条解析 =================
  function parseSelector(raw) {
    const m = String(raw).match(/^(@[a-z])(?:\[(.*)\])?$/i);
    if (!m) return null;
    const baseKey = m[1].toLowerCase();
    const base = SEL_BASE[baseKey] || [baseKey, '目标选择器'];
    const args = [];
    if (m[2] && m[2].trim()) {
      for (const seg of splitTop(m[2], ',')) {
        const eq = seg.indexOf('=');
        const k = (eq >= 0 ? seg.slice(0, eq) : seg).trim();
        const v = eq >= 0 ? seg.slice(eq + 1).trim() : '';
        const kl = k.toLowerCase();
        let vzh = v;
        if (kl === 'type') vzh = `为 ${stripNs(v).replace(/^!/, '非 ').split('|').map(x => entityZh(x) ? `${entityZh(x)}（${stripNs(x)}）` : x).join(' 或 ')}`;
        else if (kl === 'gamemode' || kl === 'm') vzh = GAMEMODE[v.toLowerCase()] || v;
        else if (kl === 'sort') vzh = SORT[v.toLowerCase()] || v;
        else if (kl === 'limit' || kl === 'c') vzh = `${v} 个`;
        else if (kl === 'distance') vzh = `${v} 格`;
        else if (kl === 'name') vzh = `「${stripQuotes(v)}」`;
        else if (kl === 'tag') vzh = `「${stripQuotes(v)}」`;
        else if (kl === 'team') vzh = `「${stripQuotes(v)}」`;
        const descTxt = kl === 'type' ? `类型${vzh}` : `${SEL_ARG_KEY[kl] || k}=${vzh}`;
        args.push({ key: k, keyZh: SEL_ARG_KEY[kl] || k, val: v, valZh: vzh, text: descTxt });
      }
    }
    const zh = base[0] + (args.length ? `（${args.map(a => a.text).join('，')}）` : '');
    const note = base[1] + (args.length ? '；筛选：' + args.map(a => `${a.keyZh}${a.valZh}`).join('、') : '');
    return { raw, kind: 'selector', zh, note, base: baseKey, args };
  }
  function selInfo(raw) {
    const p = parseSelector(raw);
    if (p) return p;
    return { raw, kind: 'unknown', zh: raw, note: '无法解析的目标选择器' };
  }

  function parseComponents(str) {
    let body = String(str).trim();
    if (body.startsWith('[') && body.endsWith(']')) body = body.slice(1, -1);
    const out = [];
    for (const part of splitTop(body, ',')) {
      const p = part.trim();
      if (!p) continue;
      let k = p, v = null, op = '=';
      const eq = p.indexOf('=');
      const tilde = p.indexOf('~');
      if (eq >= 0 && (tilde < 0 || eq < tilde)) { k = p.slice(0, eq); v = p.slice(eq + 1); }
      else if (tilde >= 0) { k = p.slice(0, tilde); v = p.slice(tilde + 1); op = '~'; }
      k = k.trim();
      const key = k.replace(/^minecraft:/, '');
      const keyZh = COMP_KEY[key] || key;
      let vzh = v === null ? '' : v.trim();
      if ((key === 'enchantments' || key === 'stored_enchantments') && v !== null) {
        const pairsM = [];
        const re = /([a-z0-9_]+)"?\s*:\s*(\d+)/g; let mm;
        while ((mm = re.exec(v))) { const ez = enchantZh(mm[1]) || mm[1]; pairsM.push(`${ez} ${roman(parseInt(mm[2], 10))}`); }
        vzh = pairsM.length ? pairsM.join('、') : v;
        out.push(`${keyZh}：${vzh}`);
      } else if (key === 'custom_name' || key === 'item_name') {
        const txt = jsonText(vzh).text || stripQuotes(vzh);
        out.push(`${keyZh}「${txt}」`);
      } else if (key === 'lore') {
        const n = Math.max(1, Math.round((vzh.match(/"/g) || []).length / 2) || 1);
        out.push(`描述文本（${n} 行）`);
      } else if (key === 'unbreakable') {
        out.push(v ? `${keyZh}=${v}` : '无法破坏');
      } else if (v === null) {
        out.push(`满足条件「${keyZh}」${op === '~' ? '' : ''}`);
      } else if (vzh.length > 26) {
        out.push(`${keyZh}（${vzh.slice(0, 24)}…）`);
      } else {
        out.push(`${keyZh}=${vzh}`);
      }
    }
    return out;
  }
  function splitItemToken(raw) {
    let s = String(raw), compsRaw = '', nbtRaw = '';
    const ci = s.indexOf('[');
    if (ci >= 0) {
      // 找到与 '[' 配对的 ']'
      let d = 0, end = -1;
      for (let i = ci; i < s.length; i++) {
        if (s[i] === '[') d++;
        else if (s[i] === ']') { d--; if (d === 0) { end = i; break; } }
      }
      compsRaw = s.slice(ci, end >= 0 ? end + 1 : s.length);
      s = s.slice(0, ci) + (end >= 0 ? s.slice(end + 1) : '');
    }
    const bi = s.indexOf('{');
    if (bi >= 0) { nbtRaw = s.slice(bi); s = s.slice(0, bi); }
    return { id: s.trim(), compsRaw, nbtRaw };
  }
  function itemInfo(raw) {
    const p = splitItemToken(raw);
    const idShort = stripNs(p.id);
    const zhName = ITEM[idShort];
    const comps = p.compsRaw ? parseComponents(p.compsRaw) : [];
    let zh = zhName || `未收录物品（${p.id}）`;
    if (comps.length) zh += `（${comps.join('；')}）`;
    if (p.nbtRaw) zh += `（NBT 数据 ${p.nbtRaw.length > 28 ? p.nbtRaw.slice(0, 26) + '…' : p.nbtRaw}）`;
    const note = (zhName ? `ID：${idShort}` : '词库未收录该 ID，按原样保留') +
      (p.compsRaw ? ' · 带数据组件 [...]（Java 1.20.5+）' : '') + (p.nbtRaw ? ' · 带 NBT {...}（Java 1.20.4 及以前 / 方块、实体数据）' : '');
    return { raw, kind: 'item', zh, note, id: idShort, comps, nbt: p.nbtRaw };
  }
  function entityInfo(raw) {
    const p = splitItemToken(raw);
    const idShort = stripNs(p.id);
    const zhName = ENTITY[idShort];
    let zh = zhName || `未收录实体（${p.id}）`;
    if (p.nbtRaw) zh += `（NBT 数据 ${p.nbtRaw.length > 28 ? p.nbtRaw.slice(0, 26) + '…' : p.nbtRaw}）`;
    return { raw, kind: 'entity', zh, note: (zhName ? `实体 ID：${idShort}` : '词库未收录该实体 ID') + (p.nbtRaw ? ' · 带 NBT {...}' : ''), id: idShort };
  }
  function effectInfo(raw) {
    const id = stripNs(raw);
    const zhName = EFFECT[id];
    return { raw, kind: 'effect', zh: zhName ? `${zhName}（${id}）` : `未收录效果（${raw}）`, note: zhName ? `状态效果 ID：${id}` : '词库未收录该效果 ID', id };
  }
  function enchantInfo(raw) {
    const id = stripNs(raw);
    const zhName = ENCHANT[id];
    return { raw, kind: 'enchant', zh: zhName || `未收录附魔（${raw}）`, note: zhName ? `附魔 ID：${id}` : '词库未收录该附魔 ID', id };
  }
  function ruleInfo(raw) {
    const zh = ruleZh(raw);
    const id = stripNs(raw);
    return { raw, kind: 'gamerule', zh: zh ? `${zh}（${id}）` : `规则 ${id}`, note: zh ? `游戏规则：${id}；1.21.11 起改为下划线命名，旧驼峰名仍可在旧版/基岩/网易用` : '词库未收录该规则，按原样保留', id };
  }
  function coordInfo(raw) {
    return { raw, kind: 'coord', zh: coordZh(raw), note: /^~/.test(raw) ? '相对坐标：以命令执行位置为原点' : (/^\^/.test(raw) ? '局部坐标：以执行者朝向为基准' : '绝对坐标') };
  }
  function jsonText(raw) {
    let s = String(raw || '').trim();
    const m = s.match(/^(["'`])([\s\S]*)\1$/);
    if (m) s = m[2];
    const parts = [];
    try {
      const j = JSON.parse(s);
      (function walk(n) {
        if (n == null) return;
        if (typeof n === 'string' || typeof n === 'number') { parts.push(String(n)); return; }
        if (Array.isArray(n)) { n.forEach(walk); return; }
        if (typeof n === 'object') {
          if (typeof n.text === 'string') parts.push(n.text);
          if (typeof n.translate === 'string') parts.push(n.translate);
          if (Array.isArray(n.extra)) n.extra.forEach(walk);
          if (n.with) walk(n.with);
        }
      })(j);
    } catch (e) {}
    if (!parts.length) {
      const re = /"text"\s*:\s*"([^"]*)"/g; let mm;
      while ((mm = re.exec(s))) parts.push(mm[1]);
    }
    return { text: parts.join(''), raw: s };
  }
  function textInfo(raw) {
    const j = jsonText(raw);
    if (j.text) return { raw, kind: 'text', zh: `「${j.text}」`, note: '文本内容（JSON 文本组件）' };
    return { raw, kind: 'text', zh: `「${stripQuotes(raw)}」`, note: '文本' };
  }
  function idInfo(raw) {
    const ns = String(raw).includes(':') ? String(raw).split(':')[0] : 'minecraft';
    const zhName = itemZh(raw) || entityZh(raw) || effectZh(raw) || enchantZh(raw);
    if (zhName) return { raw, kind: 'item', zh: zhName, note: `命名空间 ID：${raw}` };
    return { raw, kind: 'id', zh: `${stripNs(raw)}（${ns} 命名空间）`, note: '命名空间 ID（资源路径）' };
  }

  function describe(tok, hint) {
    const raw = String(tok == null ? '' : tok);
    if (hint === 'targets') {
      if (/^@[a-z]/i.test(raw)) return selInfo(raw);
      if (/^[A-Za-z0-9_]{2,16}$/.test(raw)) return { raw, kind: 'player', zh: `玩家「${raw}」`, note: '直接点名的玩家（需在线）' };
      return { raw, kind: 'unknown', zh: raw, note: '无法识别的目标' };
    }
    if (hint === 'coord') return coordInfo(raw);
    if (hint === 'item' || hint === 'block') return itemInfo(raw);
    if (hint === 'entity') return entityInfo(raw);
    if (hint === 'effect') return effectInfo(raw);
    if (hint === 'enchant') return enchantInfo(raw);
    if (hint === 'gamerule') return ruleInfo(raw);
    if (hint === 'json') { const j = jsonText(raw); return { raw, kind: 'text', zh: j.text ? `「${j.text}」` : raw, note: 'JSON 文本组件' }; }
    if (hint === 'text') return textInfo(raw);
    if (hint === 'enum') return { raw, kind: 'enum', zh: enumZh(raw), note: '关键字 / 枚举值' };
    if (hint === 'int') return { raw, kind: 'number', zh: raw, note: /^-?\d+$/.test(raw) ? '整数' : '数字' };
    if (hint === 'id') return idInfo(raw);
    // auto
    if (/^@[a-z]/i.test(raw)) return selInfo(raw);
    if (raw === 'true' || raw === 'false') return { raw, kind: 'enum', zh: raw === 'true' ? 'true（真 / 开启）' : 'false（假 / 关闭）', note: '布尔值' };
    if (isCoordToken(raw)) return coordInfo(raw);
    if (raw.includes('[') || raw.includes('{')) {
      const p = splitItemToken(raw);
      if (ITEM[stripNs(p.id)]) return itemInfo(raw);
      if (ENTITY[stripNs(p.id)]) return entityInfo(raw);
    }
    if (ITEM[stripNs(raw)]) return itemInfo(raw);
    if (ENTITY[stripNs(raw)]) return entityInfo(raw);
    if (EFFECT[stripNs(raw)]) return effectInfo(raw);
    if (ENCHANT[stripNs(raw)]) return enchantInfo(raw);
    if (GAMERULE[ruleKey(raw)]) return ruleInfo(raw);
    if (/^["'{[]/.test(raw)) return textInfo(raw);
    if (/^[a-z0-9_]+:[a-z0-9_/]+$/.test(raw)) return idInfo(raw);
    if (/^-?\d+(?:\.\d+)?$/.test(raw)) return { raw, kind: 'number', zh: raw, note: '数字' };
    return { raw, kind: 'unknown', zh: `「${stripQuotes(raw)}」`, note: '未收录词条，按原样保留' };
  }

  // ================= 指令 → 中文 =================
  function toChinese(input) {
    let s = String(input == null ? '' : input).trim();
    const warnings = [];
    if (!s) return { ok: false, error: '请输入一条以 / 开头的指令，例如 /give @p diamond 64' };
    if (!s.startsWith('/')) {
      const first = s.split(/\s+/)[0].toLowerCase();
      if (CMD_ZH[first]) { s = '/' + s; warnings.push('已自动补全开头缺少的 /'); }
      else return { ok: false, error: '这看起来不是指令（应以 / 开头）。想翻译中文，请切到「中文 → 指令」。', chineseLike: true };
    }
    const tokens = tokenize(s);
    const rawCmd = tokens[0].slice(1);
    const cmd = rawCmd.toLowerCase().split(':').pop();
    const args = tokens.slice(1);
    if (!CMD_ZH[cmd]) warnings.push(`指令名「/${cmd}」未收录，下面按通用格式翻译。`);
    const built = buildCommand(cmd, args, rawCmd, warnings);
    const segs = [{ t: '执行指令 ', k: 'plain' }, { t: `/${cmd}`, k: 'cmd', raw: '/' + rawCmd }, { t: `（${CMD_ZH[cmd] || '未知指令'}）`, k: 'plain' }, { t: '：', k: 'plain' }, ...built.segs];
    const text = segs.map(x => x.t).join('');
    const html = segs.map(x => `<span class="tr-k tr-k-${x.k}"${x.raw ? ` title="${escapeAttr(x.raw)}"` : ''}>${escapeHtml(x.t)}</span>`).join('');
    return {
      ok: true, mode: 'zh', input: s, cmd: '/' + cmd, cmdZh: CMD_ZH[cmd] || '', sentence: text, html,
      tokens: built.rows, warnings: warnings.concat(built.notes || []),
      family: '/' + cmd
    };
  }
  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }

  function buildCommand(cmd, args, rawName, warnings) {
    const rows = [], segs = [], notes = [];
    const add = (tok, hint) => {
      const inf = describe(tok, hint);
      rows.push({ raw: inf.raw, kind: inf.kind, kindName: KIND_NAME[inf.kind] || '未知', zh: inf.zh, note: inf.note || '' });
      return inf;
    };
    const seg = (t, k) => segs.push({ t: String(t), k: k || 'plain' });
    const put = inf => segs.push({ t: inf.zh, k: inf.kind, raw: inf.raw });
    const done = () => ({ segs, rows, notes });
    const a = args;
    const hasParen = a.some(x => x.includes('[') && /minecraft:|\{|[a-z_]+=/.test(x));
    if (hasParen) notes.push('含方括号 [...] 数据组件或花括号 {...} NBT：仅 Java 版支持这种写法，基岩 / 网易需改用数据值或对应参数。');

    // ---- give ----
    if (cmd === 'give') {
      if (!a.length) { seg('缺少参数：需要 目标 物品 [数量]'); return done(); }
      const t = add(a[0], 'targets');
      seg('给予 '); put(t);
      if (a[2]) { const c = add(a[2], 'int'); seg(' '); put(c); seg(' 个 '); } else seg(' ');
      if (a[1]) { const it = add(a[1], 'item'); put(it); }
      else seg('（缺少物品）');
      if (a[3]) { const rest = a.slice(3); seg('；额外数据：'); rest.forEach((x, i) => { const inf = add(x, 'json'); if (i) seg(' '); put(inf); }); }
      return done();
    }

    // ---- tp / teleport ----
    if (cmd === 'tp' || cmd === 'teleport') {
      if (!a.length) { seg('缺少参数：需要目标或坐标'); return done(); }
      const isSel0 = /^@/.test(a[0]);
      let target = null, rest = a;
      if (isSel0) { target = add(a[0], 'targets'); rest = a.slice(1); }
      // 判断是坐标还是目标
      if (rest.length >= 3 && isCoordToken(rest[0]) && isCoordToken(rest[1]) && isCoordToken(rest[2])) {
        if (target) { seg('把 '); put(target); seg(' 传送到 '); }
        else seg('把执行者自己传送到 ');
        const c = [add(rest[0], 'coord'), add(rest[1], 'coord'), add(rest[2], 'coord')];
        seg(coordGroupText([rest[0], rest[1], rest[2]]), 'coord');
        if (rest[3] && rest[4]) {
          const yaw = add(rest[3], 'int'), pitch = add(rest[4], 'int');
          seg(`，朝向 偏航 ${yaw.raw}° / 俯仰 ${pitch.raw}°`);
        }
      } else if (rest.length && /^@/.test(rest[0])) {
        const dest = add(rest[0], 'targets');
        if (target) { seg('把 '); put(target); seg(' 传送到 '); } else seg('传送到 ');
        put(dest); seg(' 所在位置');
      } else if (rest.length && /^[A-Za-z0-9_]+$/.test(rest[0])) {
        const dest = add(rest[0], 'targets');
        if (target) { seg('把 '); put(target); seg(' 传送到 '); } else seg('传送到 ');
        put(dest); seg(' 所在位置');
      } else if (target) {
        // 只有一个目标参数：把执行者传送到该目标
        seg('把执行者自己传送到 '); put(target); seg(' 所在位置');
      } else {
        const inf = add(a[0], 'auto'); put(inf);
      }
      if (cmd === 'teleport') notes.push('/teleport 是 /tp 的完整写法，作用相同。');
      return done();
    }

    // ---- kill ----
    if (cmd === 'kill') {
      if (!a.length) { seg('杀死执行者自己（未写目标时默认 @s）'); return done(); }
      const t = add(a[0], 'targets'); seg('杀死 '); put(t);
      return done();
    }

    // ---- effect ----
    if (cmd === 'effect') {
      if (a[0] === 'give') {
        const t = add(a[1], 'targets'); const ef = add(a[2], 'effect');
        seg('给予 '); put(t); seg(' 状态效果 '); put(ef);
        if (a[3]) {
          const sec = add(a[3], 'int');
          seg(sec.raw === '-1' ? '，持续无限（-1）' : `，持续 ${sec.raw} 秒`);
          if (a[4]) {
            const amp = add(a[4], 'int');
            seg(`，等级 ${roman(parseInt(amp.raw, 10) + 1)}（放大器 ${amp.raw}）`);
            if (a[5]) { const hp = add(a[5], 'enum'); seg(hp.raw === 'true' ? '，隐藏粒子' : '，显示粒子'); }
          }
        }
      } else if (a[0] === 'clear') {
        seg('清除 ');
        if (a[1]) { const t = add(a[1], 'targets'); put(t); seg(' 身上的'); } else seg('所有实体的');
        if (a[2]) { const ef = add(a[2], 'effect'); seg('状态效果 '); put(ef); } else seg('全部状态效果');
      } else if (/^@/.test(a[0] || '') || /^\d+$/.test(a[1] || '')) {
        // 1.20.4 及以前的老写法：/effect <targets> <effect> [seconds] [amplifier] [hideParticles]
        const t = add(a[0], 'targets'); const ef = add(a[1], 'effect');
        seg('给予 '); put(t); seg(' 状态效果 '); put(ef);
        if (a[2]) { const sec = add(a[2], 'int'); seg(`，持续 ${sec.raw} 秒`); }
        if (a[3]) { const amp = add(a[3], 'int'); seg(`，等级 ${roman(parseInt(amp.raw, 10) + 1)}`); }
        notes.push('这是 1.20.5 之前的老写法（无 give / clear）；1.20.5+ 需写成 /effect give @s speed 30 0。');
      } else if (!a.length) { seg('缺少参数：/effect give|clear …'); }
      else { const inf = add(a[0], 'auto'); put(inf); }
      return done();
    }

    // ---- gamerule ----
    if (cmd === 'gamerule') {
      if (!a.length) { seg('缺少参数：需要规则名（如 keep_inventory）'); return done(); }
      const r = add(a[0], 'gamerule');
      seg('把游戏规则 '); put(r);
      if (a[1]) { const v = add(a[1], /^-?\d+(?:\.\d+)?$/.test(a[1]) ? 'int' : 'auto'); seg(' 设为 '); put(v); } else seg(' 查询当前值');
      if (/[A-Z]/.test(r.raw)) notes.push('规则名用的是旧驼峰写法；Java 1.21.11（25w44a）起已改为下划线命名（如 keep_inventory），旧名仅旧版本 / 基岩 / 网易可用。');
      return done();
    }

    // ---- time ----
    if (cmd === 'time') {
      const sub = (a[0] || '').toLowerCase();
      if (sub === 'set') {
        seg('把世界时间设为 '); const v = add(a[1], /^-?\d+$/.test(a[1] || '') ? 'int' : 'auto'); put(v);
      } else if (sub === 'add') {
        seg('把世界时间往后推移 '); const v = add(a[1], 'int'); put(v); seg(' 刻');
      } else if (sub === 'query') {
        const what = { daytime: '当前白天时间', gametime: '世界总游戏刻', day: '当前游戏天数' }[((a[1] || '').toLowerCase())] || (a[1] || '当前时间');
        if (a[1]) add(a[1], 'enum');
        seg(`查询 ${what}`);
      } else { if (a[0]) { const inf = add(a[0], 'auto'); put(inf); } else seg('缺少参数：set / add / query'); }
      return done();
    }

    // ---- weather ----
    if (cmd === 'weather') {
      const w = (a[0] || '').toLowerCase();
      const info = add(a[0], 'enum');
      seg('把天气设为 '); put(info);
      if (a[1]) { const d = add(a[1], 'int'); seg(`，持续 ${d.raw} 秒`); }
      return done();
    }

    // ---- gamemode ----
    if (cmd === 'gamemode' || cmd === 'defaultgamemode') {
      const m = add(a[0], 'enum');
      if (cmd === 'defaultgamemode') { seg('把新玩家默认游戏模式设为 '); put(m); return done(); }
      seg('把 ');
      if (a[1]) { const t = add(a[1], 'targets'); put(t); } else seg('执行者自己');
      seg(' 的游戏模式设为 '); put(m);
      return done();
    }

    // ---- summon ----
    if (cmd === 'summon') {
      const e = add(a[0], 'entity');
      if (a.length >= 4 && isCoordToken(a[1])) {
        seg('在 '); const cs = [add(a[1], 'coord'), add(a[2], 'coord'), add(a[3], 'coord')];
        seg(coordGroupText([a[1], a[2], a[3]])); seg(' 召唤 '); put(e);
        for (let i = 4; i < a.length; i++) { const inf = add(a[i], 'json'); seg('，附带数据 '); put(inf); }
      } else {
        seg('在命令执行位置召唤 '); put(e);
        for (let i = 1; i < a.length; i++) { const inf = add(a[i], 'json'); seg('，附带数据 '); put(inf); }
      }
      return done();
    }

    // ---- setblock ----
    if (cmd === 'setblock') {
      if (a.length < 4) { seg('缺少参数：/setblock <x> <y> <z> <方块>'); return done(); }
      const cs = [add(a[0], 'coord'), add(a[1], 'coord'), add(a[2], 'coord')];
      const b = add(a[3], 'block');
      seg('在 '); seg(coordGroupText([a[0], a[1], a[2]])); seg(' 放置方块 '); put(b);
      if (a[4]) { const m = add(a[4], 'enum'); seg('，模式：'); put(m); }
      return done();
    }

    // ---- fill ----
    if (cmd === 'fill') {
      if (a.length < 7) { seg('缺少参数：/fill <x1> <y1> <z1> <x2> <y2> <z2> <方块>'); return done(); }
      for (let i = 0; i < 6; i++) add(a[i], 'coord');
      const b = add(a[6], 'block');
      seg('把从 '); seg(coordGroupText([a[0], a[1], a[2]])); seg(' 到 '); seg(coordGroupText([a[3], a[4], a[5]])); seg(' 的区域填充为 '); put(b);
      if (a[7]) { const m = add(a[7], 'enum'); seg('，模式：'); put(m); }
      if (a[8]) { const f = add(a[8], 'block'); seg('，只替换 '); put(f); }
      return done();
    }

    // ---- clear ----
    if (cmd === 'clear') {
      seg('清除 ');
      if (a[0]) { const t = add(a[0], 'targets'); put(t); seg(' 的物品栏'); } else seg('执行者自己的物品栏');
      if (a[1]) { const it = add(a[1], 'item'); seg(' 中的 '); put(it); if (a[2]) { const n = add(a[2], 'int'); seg(`（最多 ${n.raw} 个）`); } }
      return done();
    }

    // ---- enchant ----
    if (cmd === 'enchant') {
      const t = add(a[0], 'targets'); const en = add(a[1], 'enchant');
      seg('给 '); put(t); seg(' 的主手物品附魔 '); put(en);
      if (a[2]) { const lv = add(a[2], 'int'); seg(`，等级 ${roman(lv.raw)}（${lv.raw} 级）`); } else seg('，默认 1 级');
      return done();
    }

    // ---- xp / experience ----
    if (cmd === 'xp' || cmd === 'experience') {
      if (a[0] === 'add' || a[0] === 'set' || a[0] === 'query') {
        const opZh = { add: '增加', set: '设为', query: '查询' }[a[0]];
        add(a[0], 'enum');
        seg(`${opZh} `);
        if (a[0] === 'query') { if (a[2]) { const t = add(a[2], 'targets'); put(t); seg(' 的'); } seg(` 经验${(a[3] === 'levels') ? '等级' : '点数'}`); return done(); }
        const t = add(a[1], 'targets'); put(t); seg(' 的 ');
        const amt = add(a[2], 'int'); put(amt); seg(a[3] === 'levels' ? ' 级经验' : ' 点经验');
        return done();
      }
      const amtRaw = a[0] || '';
      const isLv = /L$/i.test(amtRaw);
      const amt = add(amtRaw, 'int');
      seg('给予 ');
      if (a[1]) { const t = add(a[1], 'targets'); put(t); } else seg('执行者自己');
      seg(isLv ? ` ${String(amt.raw).replace(/L$/i, '')} 级经验` : ` ${amt.raw} 点经验`);
      return done();
    }

    // ---- damage ----
    if (cmd === 'damage') {
      const t = add(a[0], 'targets'); const n = add(a[1], 'int');
      seg('对 '); put(t); seg(' 造成 '); put(n); seg(' 点');
      if (a[2]) { const dt = a[2]; const zh = DAMAGE_TYPE[stripNs(dt)]; rows.push({ raw: dt, kind: 'enum', kindName: '伤害类型', zh: zh || dt, note: '伤害类型 ID：' + stripNs(dt) }); seg(`「${zh || dt}」伤害`); }
      else seg('伤害');
      return done();
    }

    // ---- attribute ----
    if (cmd === 'attribute') {
      const t = add(a[0], 'targets');
      const attrRaw = a[1] || '';
      const attrKey = stripNs(attrRaw).replace(/^(generic|player|zombie|horse|wolf|cat|parrot)\./, '').replace(/^.*:/, '');
      const attrZh = ATTRIBUTE[attrKey] || attrKey;
      if (attrRaw) rows.push({ raw: attrRaw, kind: 'enum', kindName: '属性', zh: attrZh, note: '属性 ID：' + attrRaw });
      seg('查看/修改 '); put(t); seg(' 的属性 '); seg(`「${attrZh}」`, 'enum');
      const op = (a[2] || '').toLowerCase();
      if (op === 'get') { add(a[2], 'enum'); seg(' 的当前值'); }
      else if (op === 'base') {
        add(a[2], 'enum');
        if (a[3] === 'set') { add(a[3], 'enum'); const v = add(a[4], 'int'); seg('：把基础值设为 '); put(v); }
        else if (a[3] === 'get') { add(a[3], 'enum'); seg('：查询基础值'); }
        else if (a[3] === 'reset') { add(a[3], 'enum'); seg('：重置基础值'); }
      } else if (op === 'set' || op === 'add' || op === 'remove' || op === 'reset') {
        // 新语法 /attribute <target> <attr> modifier ...
        add(a[2], 'enum');
        if (a[3]) { const rest = a.slice(3); seg('，修饰符操作：'); rest.forEach((x, i) => { const inf = add(x, 'auto'); if (i) seg(' '); put(inf); }); }
      } else if (op) { const inf = add(a[2], 'auto'); seg('：'); put(inf); }
      return done();
    }

    // ---- tag ----
    if (cmd === 'tag') {
      const t = add(a[0], 'targets');
      const op = (a[1] || '').toLowerCase();
      const opZh = { add: '添加标签', remove: '移除标签', list: '列出标签' }[op] || op;
      if (a[1]) add(a[1], 'enum');
      seg(op === 'list' ? '列出 ' : (op === 'remove' ? '从 ' : '给 ')); put(t);
      if (op === 'list') seg(' 的所有标签');
      else { seg(op === 'add' ? ' 添加标签 ' : ' 移除标签 '); if (a[2]) { const tag = add(a[2], 'text'); seg(`「${stripQuotes(a[2])}」`, 'text'); } }
      return done();
    }

    // ---- title ----
    if (cmd === 'title') {
      const t = add(a[0], 'targets');
      const kind = (a[1] || '').toLowerCase();
      const kindZh = { title: '主标题', subtitle: '副标题', actionbar: '物品栏上方提示（actionbar）', clear: '清除标题', reset: '重置标题设置', times: '标题时间参数' }[kind] || kind;
      if (a[1]) add(a[1], 'enum');
      seg('为 '); put(t); seg(' 设置 '); seg(kindZh, 'enum');
      if (kind === 'clear' || kind === 'reset') return done();
      if (kind === 'times') {
        seg('：淡入 '); const f = add(a[2], 'int'); put(f); seg(' 刻，停留 '); const s2 = add(a[3], 'int'); put(s2); seg(' 刻，淡出 '); const o = add(a[4], 'int'); put(o); seg(' 刻');
        return done();
      }
      if (a[2]) {
        const txtRaw = a.slice(2).join(' ');
        add(txtRaw, 'json');
        const j = jsonText(txtRaw);
        seg(`：${j.text ? `「${j.text}」` : txtRaw}`, 'text');
      }
      return done();
    }

    // ---- tellraw ----
    if (cmd === 'tellraw') {
      const t = add(a[0], 'targets');
      const body = a.slice(1).join(' ');
      const j = jsonText(body);
      if (body) rows.push({ raw: body, kind: 'text', kindName: 'JSON 文本', zh: j.text ? `「${j.text}」` : body, note: 'JSON 文本组件（"text" 等字段）' });
      seg('向 '); put(t); seg(' 发送文字：'); seg(j.text ? `「${j.text}」` : (body || '（空）'), 'text');
      if (j.text && body.replace(/^["']|["']$/g, '').trim().startsWith('[')) notes.push('多个片段用 JSON 数组组合，上面只拼接了其中的 text 文本。');
      return done();
    }

    // ---- particle ----
    if (cmd === 'particle') {
      const pRaw = a[0] || '';
      const pKey = stripNs(pRaw);
      const pZh = PARTICLE[pKey] || pKey;
      if (pRaw) rows.push({ raw: pRaw, kind: 'enum', kindName: '粒子', zh: pZh, note: '粒子 ID：' + pKey });
      seg('生成粒子 '); seg(`「${pZh}」`, 'enum');
      let i = 1;
      if (a.length >= i + 3 && isCoordToken(a[i]) && isCoordToken(a[i + 1]) && isCoordToken(a[i + 2])) {
        add(a[i], 'coord'); add(a[i + 1], 'coord'); add(a[i + 2], 'coord');
        seg(' 于 '); seg(coordGroupText([a[i], a[i + 1], a[i + 2]])); i += 3;
        if (a.length >= i + 3 && isCoordToken(a[i + 3])) { add(a[i], 'coord'); add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); i += 3; }
        if (a[i] !== undefined) { const sp = add(a[i], 'int'); seg(`，速度 ${sp.raw}`); i++; }
        if (a[i] !== undefined) { const cnt = add(a[i], 'int'); seg(`，数量 ${cnt.raw}`); i++; }
        if (a[i] !== undefined) add(a[i], 'enum');
        if (a[i + 1] !== undefined) { const vw = add(a[i + 1], 'targets'); seg('，仅 '); put(vw); seg(' 可见'); }
      } else {
        for (; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      }
      return done();
    }

    // ---- playsound ----
    if (cmd === 'playsound') {
      const sRaw = a[0] || '';
      const sZh = SOUND_ZH[sRaw] || sRaw;
      if (sRaw) rows.push({ raw: sRaw, kind: 'enum', kindName: '声音', zh: sZh, note: '声音事件 ID（如 entity.player.levelup）' });
      seg('播放声音 '); seg(`「${sZh}」`, 'enum');
      if (a[1]) { const src = add(a[1], 'enum'); seg('，声道：'); put(src); }
      if (a[2]) { const t = add(a[2], 'targets'); seg('，播放给 '); put(t); }
      let i = 3;
      if (a.length >= i + 3 && isCoordToken(a[i]) && isCoordToken(a[i + 1]) && isCoordToken(a[i + 2])) {
        add(a[i], 'coord'); add(a[i + 1], 'coord'); add(a[i + 2], 'coord');
        seg('，声源位置 '); seg(coordGroupText([a[i], a[i + 1], a[i + 2]])); i += 3;
      }
      if (a[i] !== undefined) { const v = add(a[i], 'int'); seg(`，音量 ${v.raw}`); i++; }
      if (a[i] !== undefined) { const p = add(a[i], 'int'); seg(`，音调 ${p.raw}`); i++; }
      if (a[i] !== undefined) { const mv = add(a[i], 'int'); seg(`，最小音量 ${mv.raw}`); }
      return done();
    }

    // ---- locate / locatebiome ----
    if (cmd === 'locate' || cmd === 'locatebiome') {
      const kind = cmd === 'locatebiome' ? 'biome' : (a[0] || '').toLowerCase();
      const idRaw = cmd === 'locatebiome' ? (a[0] || '') : (a[1] || '');
      const key = stripNs(idRaw);
      const isBiome = kind === 'biome';
      const dict = isBiome ? BIOME : STRUCTURE;
      const zh = dict[key] || key;
      if (a[0]) add(a[0], 'enum');
      if (idRaw) rows.push({ raw: idRaw, kind: 'enum', kindName: isBiome ? '生物群系' : '结构', zh: zh || idRaw, note: (isBiome ? '生物群系 ID：' : '结构 ID：') + key });
      seg('定位最近的 '); seg(`「${zh}」`, 'enum'); seg(isBiome ? ' 生物群系' : ' 结构');
      if (cmd === 'locatebiome') notes.push('/locatebiome 在 1.19 起被 /locate biome 取代（旧写法仍可对照）。');
      return done();
    }

    // ---- execute ----
    if (cmd === 'execute') return buildExecute(a, add, seg, put, notes, warnings, rows, segs);

    // ---- scoreboard ----
    if (cmd === 'scoreboard') return buildScoreboard(a, add, seg, put, notes, rows);

    // ---- data ----
    if (cmd === 'data') {
      const sub = (a[0] || '').toLowerCase();
      if (!a[0]) { seg('缺少参数：get / merge / modify / remove'); return done(); }
      add(a[0], 'enum');
      const subZh = { get: '读取数据', merge: '合并（写入）数据', modify: '修改数据', remove: '删除数据' }[sub] || sub;
      const tgt = (a[1] || '').toLowerCase();
      const tgtZh = { block: '方块', entity: '实体', storage: '存储（storage）' }[tgt] || tgt;
      if (a[1]) add(a[1], 'enum');
      seg(subZh + '：对象类型 ' + tgtZh);
      if (tgt === 'block' && a.length >= 5) {
        add(a[2], 'coord'); add(a[3], 'coord'); add(a[4], 'coord');
        seg(' ' + coordGroupText([a[2], a[3], a[4]])); var ptr = 5;
      } else { var ptr = 2; }
      if (tgt === 'entity' && a[2]) { const inf = add(a[2], 'targets'); seg(' '); put(inf); ptr = 3; }
      if (tgt === 'storage' && a[2]) { const inf = add(a[2], 'auto'); seg(' 存储 '); put(inf); ptr = 3; }
      if (a[ptr]) { const p = add(a[ptr], 'text'); seg('，路径 '); put(p); }
      if (sub === 'modify' || sub === 'merge') {
        notes.push('merge / modify 的 value 是 NBT 数据；Java 1.20.5+ 物品数据已改为数据组件。');
      }
      for (let i = ptr + 1; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      return done();
    }

    // ---- tick ----
    if (cmd === 'tick') {
      const sub = (a[0] || '').toLowerCase();
      const map = { query: '查询当前游戏刻速度', rate: '设置游戏刻速度', freeze: '冻结游戏刻（暂停世界更新）', unfreeze: '解冻游戏刻', step: '让冻结的世界前进若干刻', sprint: '让冻结的世界快进若干刻' };
      if (a[0]) add(a[0], 'enum');
      seg(map[sub] || '游戏刻操作');
      if (sub === 'rate' && a[1]) { const r = add(a[1], 'int'); seg(' 为 '); put(r); seg(' 刻/秒'); }
      if ((sub === 'step' || sub === 'sprint') && a[1]) { const r = add(a[1], 'int'); seg(' '); put(r); seg(' 刻'); }
      return done();
    }

    // ---- schedule / function ----
    if (cmd === 'schedule') {
      const sub = (a[0] || '').toLowerCase();
      if (a[0]) add(a[0], 'enum');
      if (sub === 'function') {
        const fn = add(a[1], 'auto'); seg('安排函数 '); put(fn); seg(' 在 ');
        const timeRaw = a[2] || '';
        const m = timeRaw.match(/^(\d+)([sdt])$/);
        if (m) { rows.push({ raw: timeRaw, kind: 'number', kindName: '时间', zh: `${m[1]} ${m[2] === 's' ? '秒' : (m[2] === 't' ? '刻' : '天')}后`, note: '1s=1秒 / 1t=1刻 / 1d=1天' }); seg(`${m[1]} ${m[2] === 's' ? '秒' : (m[2] === 't' ? '刻' : '天')}后`); }
        else { add(timeRaw, 'auto'); put(timeRaw); }
        seg(' 执行'); if (a[3]) { add(a[3], 'enum'); seg(`（${a[3] === 'append' ? '追加、允许重复' : '替换已有任务'}）`); }
      } else if (sub === 'clear') { const fn = add(a[1], 'auto'); seg('取消函数 '); put(fn); seg(' 的定时任务'); }
      return done();
    }
    if (cmd === 'function') { const fn = add(a[0], 'auto'); seg('执行函数 '); put(fn); if (a[1]) { const inf = add(a[1], 'auto'); seg('，参数 '); put(inf); } return done(); }

    // ---- stopwatch ----
    if (cmd === 'stopwatch') {
      const sub = (a[0] || '').toLowerCase();
      const map = { create: '创建秒表', query: '查询秒表', restart: '重新开始秒表', remove: '移除秒表' };
      if (a[0]) add(a[0], 'enum');
      seg(map[sub] || '秒表操作');
      if (a[1]) { const n = add(a[1], 'auto'); seg(' '); put(n); }
      notes.push('秒表是 Java 1.21.11 新增指令（/stopwatch create|query|restart|remove）。');
      return done();
    }

    // ---- simple single-arg / enum commands ----
    if (cmd === 'whitelist') {
      const sub = (a[0] || '').toLowerCase();
      const map = { add: '把玩家加入白名单', remove: '从白名单移除玩家', list: '列出白名单', on: '开启白名单', off: '关闭白名单', reload: '重载白名单' };
      if (a[0]) add(a[0], 'enum');
      seg(map[sub] || '白名单操作');
      if (a[1]) { const p = add(a[1], 'player'); seg(' '); put(p); }
      return done();
    }
    if (cmd === 'difficulty') {
      const d = add(a[0], 'enum');
      seg('把游戏难度设为 '); put(d);
      return done();
    }
    if (cmd === 'setworldspawn') {
      if (a.length >= 3) {
        add(a[0], 'coord'); add(a[1], 'coord'); add(a[2], 'coord');
        seg('把世界出生点设为 '); seg(coordGroupText([a[0], a[1], a[2]]));
        if (a[3]) { const ang = add(a[3], 'int'); seg(`，朝向角 ${ang.raw}°`); }
      } else seg('把世界出生点设为命令执行位置');
      return done();
    }
    if (cmd === 'spawnpoint') {
      seg('设置 ');
      if (a[0]) { const t = add(a[0], 'targets'); put(t); } else seg('执行者自己');
      seg(' 的重生点');
      if (a.length >= 4) { add(a[1], 'coord'); add(a[2], 'coord'); add(a[3], 'coord'); seg(' 为 '); seg(coordGroupText([a[1], a[2], a[3]])); if (a[4]) { const ang = add(a[4], 'int'); seg(`，朝向 ${ang.raw}°`); } }
      else seg(' 为命令执行位置');
      return done();
    }
    if (cmd === 'forceload') {
      const sub = (a[0] || '').toLowerCase();
      const map = { add: '强制加载区块', remove: '取消强制加载区块', query: '查询强制加载的区块' };
      if (a[0]) add(a[0], 'enum');
      seg(map[sub] || '区块强制加载');
      if (a[1] !== undefined && a[2] !== undefined) {
        const x1 = add(a[1], 'int'), z1 = add(a[2], 'int');
        seg(`：区块 (${x1.raw}, ${z1.raw})`);
        if (a[3] !== undefined && a[4] !== undefined) { const x2 = add(a[3], 'int'), z2 = add(a[4], 'int'); seg(` 到 (${x2.raw}, ${z2.raw})`); }
      } else if (a[1]) { const inf = add(a[1], 'auto'); seg(' 于 '); put(inf); }
      return done();
    }
    if (cmd === 'clone') {
      if (a.length >= 9) {
        for (let i = 0; i < 9; i++) add(a[i], isCoordToken(a[i]) ? 'coord' : 'auto');
        seg('把区域 '); seg(coordGroupText([a[0], a[1], a[2]])); seg(' ~ '); seg(coordGroupText([a[3], a[4], a[5]]));
        seg(' 克隆到 '); seg(coordGroupText([a[6], a[7], a[8]]));
        if (a[9]) { add(a[9], 'enum'); seg(`，遮罩模式 ${a[9]}`); }
        if (a[10]) { add(a[10], 'enum'); seg(`，克隆模式 ${a[10]}`); }
      } else seg('缺少参数：/clone <起点> <终点> <目标> …');
      return done();
    }
    if (cmd === 'structure') {
      const sub = (a[0] || '').toLowerCase();
      if (a[0]) add(a[0], 'enum');
      seg(sub === 'save' ? '保存结构' : (sub === 'load' ? '加载结构' : '结构操作'));
      if (a[1]) { const n = add(a[1], 'text'); seg(' '); put(n); }
      if (sub === 'save' && a.length >= 8) {
        add(a[2], 'coord'); add(a[3], 'coord'); add(a[4], 'coord'); add(a[5], 'coord'); add(a[6], 'coord'); add(a[7], 'coord');
        seg('，范围 '); seg(coordGroupText([a[2], a[3], a[4]])); seg(' ~ '); seg(coordGroupText([a[5], a[6], a[7]]));
        for (let i = 8; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      } else if (sub === 'load' && a.length >= 5) {
        add(a[2], 'coord'); add(a[3], 'coord'); add(a[4], 'coord');
        seg('，放置位置 '); seg(coordGroupText([a[2], a[3], a[4]]));
        for (let i = 5; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      }
      return done();
    }
    if (cmd === 'loot') {
      const sub = (a[0] || '').toLowerCase();
      const map = { give: '给予战利品', insert: '把战利品放入容器', spawn: '掉落战利品', replace: '替换槽位/装备为战利品', fish: '获取钓鱼战利品' };
      if (a[0]) add(a[0], 'enum');
      seg(map[sub] || '战利品操作');
      if (a[1]) { const t = add(a[1], 'targets'); seg(' '); put(t); }
      const srcMap = { loot: '战利品表', kill: '击杀实体掉落', mine: '挖掘方块掉落', fish: '钓鱼', chest: '容器内容', advancement: '进度奖励', gift: '赠礼', summon: '实体召唤奖励', select: '交互选择' };
      let i0 = 2;
      if (a[i0]) {
        const sk = a[i0].toLowerCase();
        if (srcMap[sk]) { rows.push({ raw: a[i0], kind: 'enum', kindName: '战利品来源', zh: srcMap[sk], note: '战利品来源：' + sk }); seg('，来源：' + srcMap[sk]); i0++; }
      }
      for (let i = i0; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      return done();
    }
    if (cmd === 'item') {
      const sub = (a[0] || '').toLowerCase();
      const subZh = { replace: '替换物品栏槽位物品', modify: '修改物品栏槽位物品' }[sub] || '物品栏操作';
      const kind = (a[1] || '').toLowerCase();
      add(a[1], 'enum');
      seg(subZh + '（' + (kind === 'block' ? '方块容器' : '实体') + '）：');
      let i = 2;
      if (kind === 'block') {
        if (a[i] !== undefined) { add(a[i], 'coord'); add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); seg(coordGroupText([a[i], a[i + 1], a[i + 2]])); i += 3; }
      } else {
        const t = add(a[i], 'targets'); put(t); i++;
      }
      if (a[i] !== undefined) {
        const slot = a[i];
        const SLOT_ZH = { 'weapon.mainhand': '主手（weapon.mainhand）', 'weapon.offhand': '副手（weapon.offhand）', 'armor.head': '头盔（armor.head）', 'armor.chest': '胸甲（armor.chest）', 'armor.legs': '护腿（armor.legs）', 'armor.feet': '靴子（armor.feet）', 'armor.body': '马铠/狼铠（armor.body）', 'player.hotbar.0': '快捷栏第 1 格', 'player.cursor': '鼠标指针物品', 'player.crafting.0': '合成格' };
        const slotZh = SLOT_ZH[slot] || (/^container\.\d+$/.test(slot) ? `容器第 ${parseInt(slot.split('.')[1], 10) + 1} 格` : (/^hotbar\.\d+$/.test(slot) ? `快捷栏第 ${parseInt(slot.split('.')[1], 10) + 1} 格` : slot));
        rows.push({ raw: slot, kind: 'enum', kindName: '槽位', zh: slotZh, note: '槽位：' + slot });
        seg(' 槽位 '); seg(`「${slotZh}」`, 'enum'); i++;
      }
      if (a[i] === 'with') { add(a[i], 'enum'); seg('，换成 '); i++; const it = add(a[i], 'item'); put(it); i++; }
      else if (a[i] !== undefined) { const inf = add(a[i], 'auto'); seg(' '); put(inf); i++; }
      for (; i < a.length; i++) { const inf = add(a[i], /^-?\d+$/.test(a[i]) ? 'int' : 'auto'); seg(' ' + (sub === 'modify' ? '修饰符' : '数量') + '：'); put(inf); }
      return done();
    }
    if (cmd === 'ride') {
      const t = add(a[0], 'targets');
      const sub = (a[1] || '').toLowerCase();
      add(a[1], 'enum');
      seg(sub === 'mount' ? '让 ' : '让 '); put(t); seg(sub === 'mount' ? ' 骑上 ' : ' 下坐骑');
      if (sub === 'mount' && a[2]) { const v = add(a[2], 'targets'); put(v); }
      return done();
    }
    if (cmd === 'spreadplayers') {
      seg(`把玩家分散在以 (${a[0]}, ${a[1]}) 为中心、最小间距 `);
      const d = add(a[2], 'int'); put(d); seg(' 格、最大范围 '); const r = add(a[3], 'int'); put(r); seg(' 格的区域内，');
      if (a[4]) { const grp = add(a[4], 'enum'); seg(grp.raw === 'true' ? '按队伍分组' : '不按队伍分组'); seg('，目标 '); }
      if (a[5]) { const t = add(a[5], 'targets'); put(t); }
      return done();
    }
    if (cmd === 'worldborder') {
      const sub = (a[0] || '').toLowerCase();
      if (a[0]) add(a[0], 'enum');
      const subZh = { add: '扩大（或缩小）世界边界', set: '设置世界边界大小', get: '查询世界边界', center: '设置世界边界中心', damage: '设置边界外伤害', warning: '设置边界警告距离', damage_amount: '设置边界伤害量' }[sub] || '世界边界操作';
      seg(subZh);
      for (let i = 1; i < a.length; i++) { const inf = add(a[i], /^-?\d+(?:\.\d+)?$/.test(a[i]) ? 'int' : 'auto'); seg(' '); put(inf); }
      return done();
    }
    if (cmd === 'list') {
      add(a[0], 'enum');
      seg(a[0] === 'uuids' ? '列出在线玩家（带 UUID）' : '列出在线玩家');
      return done();
    }
    if (cmd === 'seed') { seg('查询世界种子'); return done(); }
    if (cmd === 'help') { seg('查看帮助' + (a.length ? '：' : '')); if (a[0]) { const inf = add(a[0], 'auto'); put(inf); } return done(); }
    if (cmd === 'op' || cmd === 'deop') {
      const p = add(a[0], 'player'); seg(cmd === 'op' ? '把 ' : '撤销 '); put(p); seg(cmd === 'op' ? ' 的管理员权限' : ' 的管理员权限');
      return done();
    }
    if (cmd === 'kick' || cmd === 'ban' || cmd === 'pardon') {
      const p = add(a[0], 'player');
      seg(cmd === 'kick' ? '把 ' : (cmd === 'ban' ? '封禁 ' : '解封 ')); put(p);
      if (cmd === 'kick') seg(' 踢出服务器'); else if (cmd === 'ban') seg(' 的账号'); else seg(' 的账号');
      if (a[1]) { const r = add(a[1], 'text'); seg('，原因 '); put(r); }
      return done();
    }
    if (cmd === 'banlist') { add(a[0], 'enum'); seg(a[0] === 'ips' ? '查看被封禁的 IP' : '查看封禁列表'); return done(); }
    if (cmd === 'setidletimeout') { const m = add(a[0], 'int'); seg('把空闲踢出时间设为 '); put(m); seg(' 分钟'); return done(); }
    if (cmd === 'trigger') {
      const n = add(a[0], 'text'); seg('触发计分板触发器 '); put(n); return done();
    }
    if (cmd === 'say') { const t = a.join(' '); add(t, 'text'); seg('在聊天栏广播：'); seg(`「${t}」`, 'text'); return done(); }
    if (cmd === 'me') { const t = a.join(' '); add(t, 'text'); seg('发送动作消息：'); seg(`「${t}」`, 'text'); return done(); }
    if (cmd === 'msg' || cmd === 'tell' || cmd === 'w') {
      const t = add(a[0], 'targets'); const body = a.slice(1).join(' ');
      if (body) add(body, 'text');
      seg('私信 '); put(t); seg('：'); seg(`「${body}」`, 'text');
      return done();
    }
    if (cmd === 'datapack') {
      const sub = (a[0] || '').toLowerCase();
      if (a[0]) add(a[0], 'enum');
      const subZh = { list: '列出已启用的数据包', enable: '启用数据包', disable: '禁用数据包' }[sub] || '数据包操作';
      seg(subZh); if (a[1]) { const n = add(a[1], 'text'); seg(' '); put(n); }
      return done();
    }
    if (cmd === 'save-all' || cmd === 'save-on' || cmd === 'save-off' || cmd === 'save') {
      const zh = { 'save-all': '保存整个世界', 'save-on': '开启自动保存', 'save-off': '关闭自动保存', save: '保存世界' }[cmd];
      seg(zh); if (a[0]) { const n = add(a[0], 'text'); seg(' '); put(n); }
      return done();
    }
    if (cmd === 'reload') { seg('重新加载数据包（/reload，仅管理员）'); return done(); }
    if (cmd === 'stop') { seg('关闭服务器（/stop）'); return done(); }
    if (cmd === 'publish') { seg('开放局域网联机'); if (a[0]) { const p = add(a[0], 'int'); seg(`，端口 ${p.raw}`); } return done(); }
    if (cmd === 'place') {
      const f = add(a[0], 'auto'); seg('放置地物 '); put(f);
      if (a[1]) { const p = add(a[1], 'coord'); seg(' 于 '); put(p); }
      return done();
    }
    if (cmd === 'random') {
      if (a[0]) add(a[0], 'enum');
      seg('随机数'); for (let i = 1; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
      return done();
    }
    if (cmd === 'return') { seg('提前返回'); if (a.length) { const inf = add(a[0], 'auto'); seg(' '); put(inf); for (let i = 1; i < a.length; i++) { seg(' '); put(add(a[i], 'auto')); } } return done(); }
    if (cmd === 'team') return buildTeam(a, add, seg, put, notes, rows);
    if (cmd === 'bossbar') return buildBossbar(a, add, seg, put, notes, rows);

    // ---- generic ----
    const zhName = CMD_ZH[cmd] || ('/' + cmd);
    seg(`执行「${zhName}」`);
    if (a.length) {
      seg('，参数依次为：');
      a.forEach((tok, i) => { const inf = add(tok, 'auto'); if (i) seg('、'); put(inf); });
    } else seg('，无参数');
    return done();
  }

  function buildExecute(a, add, seg, put_, notes, warnings, rows, segs) {
    let i = 0;
    const clauses = [];
    const clauseSegs = [];
    const cs = (t, k) => clauseSegs.push({ t: String(t), k: k || 'plain' });
    const cput = inf => clauseSegs.push({ t: inf.zh, k: inf.kind, raw: inf.raw });
    let depth = 0;
    while (i < a.length && depth < 24) {
      const k = a[i];
      if (k === 'run') { i++; break; }
      if (k === 'as' && a[i + 1]) { const t = add(a[i + 1], 'targets'); cs('以 '); cput(t); cs(' 的身份'); i += 2; continue; }
      if (k === 'at' && a[i + 1]) { const t = add(a[i + 1], 'targets'); cs('在 '); cput(t); cs(' 所在位置'); i += 2; continue; }
      if (k === 'positioned') {
        if (a[i + 1] === 'as' && a[i + 2]) { const t = add(a[i + 2], 'targets'); cs('位置设为 '); cput(t); cs(' 的位置'); i += 3; continue; }
        if (a.length >= i + 4 && isCoordToken(a[i + 1])) {
          add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); add(a[i + 3], 'coord');
          cs('位置设为 '); cs(coordGroupText([a[i + 1], a[i + 2], a[i + 3]])); i += 4; continue;
        }
      }
      if (k === 'rotated') {
        if (a[i + 1] === 'as' && a[i + 2]) { const t = add(a[i + 2], 'targets'); cs('朝向与 '); cput(t); cs(' 一致'); i += 3; continue; }
        if (a[i + 1] !== undefined && a[i + 2] !== undefined) { add(a[i + 1], 'int'); add(a[i + 2], 'int'); cs(`朝向设为 (偏航 ${a[i + 1]}°, 俯仰 ${a[i + 2]}°)`); i += 3; continue; }
      }
      if (k === 'facing') {
        if (a[i + 1] === 'entity' && a[i + 2]) {
          const t = add(a[i + 2], 'entity'); const anc = a[i + 3] || 'feet';
          if (a[i + 3]) add(a[i + 3], 'enum');
          cs('面向 '); cput(t); cs(anc === 'eyes' ? ' 的眼睛' : ' 的脚部'); i += 4; continue;
        }
        if (a.length >= i + 4 && isCoordToken(a[i + 1])) {
          add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); add(a[i + 3], 'coord');
          cs('面向 '); cs(coordGroupText([a[i + 1], a[i + 2], a[i + 3]])); i += 4; continue;
        }
      }
      if (k === 'align') { const ax = a[i + 1] || ''; if (a[i + 1]) add(a[i + 1], 'enum'); cs(`按坐标轴 ${ax} 对齐到方块网格`); i += 2; continue; }
      if (k === 'anchored') { const an = a[i + 1] || 'feet'; if (a[i + 1]) add(a[i + 1], 'enum'); cs(`执行锚点设为${an === 'eyes' ? '眼睛' : '脚部'}`); i += 2; continue; }
      if (k === 'in') { const dim = stripNs(a[i + 1] || ''); if (a[i + 1]) add(a[i + 1], 'auto'); rows.push({ raw: a[i + 1] || '', kind: 'enum', kindName: '维度', zh: DIMENSION[dim] || dim, note: '维度 ID：' + (a[i + 1] || '') }); cs(`维度切换到「${DIMENSION[dim] || dim}」`); i += 2; continue; }
      if (k === 'on') { const rel = a[i + 1] || ''; if (a[i + 1]) add(a[i + 1], 'enum'); cs(`执行位置附着于「${RELATION[rel] || rel}」关系`); i += 2; continue; }
      if (k === 'summon') { const e = add(a[i + 1], 'entity'); cs('在当前位置召唤 '); cput(e); i += 2; continue; }
      if (k === 'if' || k === 'unless') {
        const neg = k === 'unless';
        i++;
        const cond = a[i];
        if (cond === 'entity') { const t = add(a[i + 1], 'targets'); cs(neg ? '除非不存在 ' : '如果存在 '); cput(t); i += 2; continue; }
        if (cond === 'block') {
          add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); add(a[i + 3], 'coord'); const b = add(a[i + 4], 'block');
          cs((neg ? '除非 ' : '如果 ') + coordGroupText([a[i + 1], a[i + 2], a[i + 3]]) + (neg ? ' 不是 ' : ' 是 ')); cput(b); i += 5; continue;
        }
        if (cond === 'blocks') {
          for (let j = 1; j <= 9; j++) add(a[i + j], isCoordToken(a[i + j]) ? 'coord' : 'block');
          cs((neg ? '除非 ' : '如果 ') + '区域 ' + coordGroupText([a[i + 1], a[i + 2], a[i + 3]]) + ' 与 ' + coordGroupText([a[i + 4], a[i + 5], a[i + 6]]) + ' 的方块匹配（' + a[i + 9] + '）'); i += 10; continue;
        }
        if (cond === 'score') {
          // score <target> <objective> <op> <source> <objective|const>
          const t = add(a[i + 1], 'targets'); const o = add(a[i + 2], 'text');
          const op = a[i + 3] || ''; if (op) add(op, 'enum');
          const opZh = { '<': '小于', '<=': '小于等于', '=': '等于', '>=': '大于等于', '>': '大于', '><': '介于' }[op] || op;
          const val4 = a[i + 4] || '';
          cs((neg ? '除非 ' : '如果 ') + '计分板 '); cput(o); cs(' 上 '); cput(t); cs(` 的分数${opZh} `);
          if (/^-?\d+(?:\.\d+)?$/.test(val4)) {
            const numI = add(val4, 'int'); cput(numI); i += 5; continue;
          }
          const st = add(val4, 'targets'); cput(st);
          const so = a[i + 5];
          if (so && !['run', 'if', 'unless', 'as', 'at', 'positioned', 'rotated', 'facing', 'in', 'on', 'align', 'anchored', 'summon', 'store', 'return'].includes(so)) {
            add(so, 'text'); cs(' 在 '); cs(`「${so}」`); cs(' 上的分数'); i += 6; continue;
          }
          i += 5; continue;
        }
        if (cond === 'data') {
          const kind = a[i + 1], target = a[i + 2]; if (kind) add(kind, 'enum');
          let p = i + 3; let posTxt = '';
          if (kind === 'block') { add(a[i + 2], 'coord'); add(a[i + 3], 'coord'); add(a[i + 4], 'coord'); posTxt = ' ' + coordGroupText([a[i + 2], a[i + 3], a[i + 4]]); p = i + 5; }
          else { add(a[i + 2], 'targets'); p = i + 3; }
          const path = a[p] || ''; if (a[p]) add(a[p], 'text');
          cs((neg ? '除非 ' : '如果 ') + `数据${kind === 'block' ? '方块' : (kind === 'entity' ? '实体' : '存储')}${posTxt} 存在路径 ${path}`); i = p + 1; continue;
        }
        if (cond === 'predicate') { const p = add(a[i + 1], 'auto'); cs((neg ? '除非' : '如果') + '谓词 '); cput(p); cs(' 匹配'); i += 2; continue; }
        if (cond === 'biome') { add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); add(a[i + 3], 'coord'); const b = a[i + 4] || ''; if (b) add(b, 'auto'); const bk = stripNs(b); rows.push({ raw: b, kind: 'enum', kindName: '生物群系', zh: BIOME[bk] || bk, note: '生物群系 ID：' + bk }); cs((neg ? '除非 ' : '如果 ') + coordGroupText([a[i + 1], a[i + 2], a[i + 3]]) + ' 是群系 ' + (BIOME[bk] || bk)); i += 5; continue; }
        if (cond === 'dimension') { const d = stripNs(a[i + 1] || ''); if (a[i + 1]) add(a[i + 1], 'auto'); cs((neg ? '除非' : '如果') + '维度是 ' + (DIMENSION[d] || d)); i += 2; continue; }
        if (cond === 'loaded') { add(a[i + 1], 'coord'); add(a[i + 2], 'coord'); add(a[i + 3], 'coord'); cs((neg ? '除非 ' : '如果 ') + '区块已加载 ' + coordGroupText([a[i + 1], a[i + 2], a[i + 3]])); i += 4; continue; }
        if (cond === 'function') { const f = add(a[i + 1], 'auto'); cs((neg ? '除非' : '如果') + '函数 '); cput(f); cs(' 返回成功'); i += 2; continue; }
        if (cond === 'items') {
          // items block <pos> <slot> <item_predicate> / entity <target> <slot> <pred>
          const kind = a[i + 1]; if (kind) add(kind, 'enum');
          const t = add(a[i + 2], kind === 'entity' ? 'targets' : 'coord');
          const slot = a[i + 3] || ''; if (slot) add(slot, 'enum');
          const item = a[i + 4] || ''; if (item) add(item, 'item');
          cs((neg ? '除非' : '如果') + '容器槽位 ' + slot + ' 中的物品匹配 ' + item); i += 5; continue;
        }
        if (cond === 'stopwatch') { const n = a[i + 1] || ''; if (n) add(n, 'auto'); cs((neg ? '除非' : '如果') + '秒表 ' + n + ' 条件成立'); i += 2; continue; }
        // 未知条件：吞掉一个参数
        if (cond) { add(cond, 'auto'); cs((neg ? '除非 ' : '如果 ') + cond + ' 条件成立'); i++; }
        continue;
      }
      if (k === 'store') {
        const mode = a[i + 1] || ''; if (mode) add(mode, 'enum');
        const target = a[i + 2] || ''; if (target) add(target, 'enum');
        cs(`把执行${mode === 'result' ? '结果' : '是否成功'}存入 ${target === 'score' ? '计分板' : (target === 'block' ? '方块' : (target === 'entity' ? '实体' : (target === 'storage' ? '存储' : (target === 'bossbar' ? '首领栏' : target))))}`);
        i += 3;
        if (target === 'bossbar') { if (a[i]) add(a[i], 'text'); if (a[i + 1]) add(a[i + 1], 'enum'); i += 2; }
        else if (target === 'score') { for (let j = 0; j < 4 && i < a.length && a[i] !== 'run' && !['if', 'unless', 'as', 'at', 'positioned', 'facing', 'rotated', 'in', 'align', 'anchored', 'on', 'store', 'summon', 'return'].includes(a[i]); j++, i++) add(a[i], 'auto'); }
        else if (target === 'block') { for (let j = 0; j < 4 && i < a.length; j++, i++) add(a[i], 'auto'); }
        else if (target === 'entity') { for (let j = 0; j < 4 && i < a.length; j++, i++) add(a[i], j === 0 ? 'targets' : 'auto'); }
        else if (target === 'storage') { for (let j = 0; j < 3 && i < a.length; j++, i++) add(a[i], 'auto'); }
        continue;
      }
      if (k === 'return') {
        if (a[i + 1] === 'run') { cs('提前返回并执行后续'); i += 2; break; }
        const arg = a[i + 1]; if (arg) { add(arg, 'auto'); cs('提前返回 ' + arg); }
        i += 2; continue;
      }
      // 未识别的关键字
      add(k, 'auto'); cs('子命令 ' + k); i++;
      depth++;
    }
    seg('执行条件链：');
    clauseSegs.forEach(s => segs.push(s));
    const rest = a.slice(i);
    if (rest.length) {
      const sub = toChinese('/' + rest.join(' '));
      seg('，然后 ');
      if (sub.ok) {
        // 子指令的行已在子翻译中；这里把子指令原文补一条行
        const subText = sub.sentence.replace(/^执行指令 /, '');
        seg('执行：'); segs.push({ t: subText, k: 'cmd', raw: '/' + rest.join(' ') });
        notes.push('run 后的子指令：' + '/' + rest.join(' '));
      } else { seg('执行：'); segs.push({ t: rest.join(' '), k: 'cmd', raw: '/' + rest.join(' ') }); }
    } else seg('（没有 run 子指令）');
    return { segs, rows, notes };
  }

  function buildScoreboard(a, add, seg0, put0, notes, rows) {
    const segs = [];
    const seg = (t, k) => segs.push({ t: String(t), k: k || 'plain' });
    const put = inf => segs.push({ t: inf.zh, k: inf.kind, raw: inf.raw });
    const sub = (a[0] || '').toLowerCase();
    const sub2 = (a[1] || '').toLowerCase();
    if (a[0]) add(a[0], 'enum');
    if (sub === 'objectives') {
      if (a[1]) add(a[1], 'enum');
      const map = { add: '新建计分板', remove: '删除计分板', list: '列出计分板', setdisplay: '设置计分板显示位置', modify: '修改计分板显示' };
      seg(map[sub2] || '计分板目标操作');
      if (sub2 === 'add') { const n = add(a[2], 'text'); seg(' '); put(n); if (a[3]) { const c = a[3]; rows.push({ raw: c, kind: 'enum', kindName: '准则', zh: CRITERIA[c] || c, note: '计分板准则：' + c }); seg('，准则 '); seg(`「${CRITERIA[c] || c}」`, 'enum'); } }
      else if (sub2 === 'remove') { const n = add(a[2], 'text'); seg(' '); put(n); }
      else if (sub2 === 'setdisplay') {
        if (a[2]) { add(a[2], 'enum'); seg(' 到 '); seg(a[2] === 'sidebar' ? '屏幕右侧边栏' : (a[2] === 'list' ? '玩家列表（Tab）' : (a[2] === 'below_name' ? '玩家名牌下方' : a[2]))); }
        if (a[3]) { const n = add(a[3], 'text'); seg('，显示计分板 '); put(n); }
      } else if (sub2 === 'modify') { for (let i = 2; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); } }
      return { segs, rows, notes };
    }
    if (sub === 'players') {
      if (a[1]) add(a[1], 'enum');
      const map = { set: '设置分数', add: '增加分数', remove: '减少分数', get: '查询分数', reset: '重置分数', list: '列出玩家分数', enable: '允许触发器', disable: '禁止触发器', operation: '分数运算', display: '显示分数' };
      seg(map[sub2] || '计分板玩家操作');
      if (sub2 === 'set' || sub2 === 'add' || sub2 === 'remove') {
        const t = add(a[2], 'targets'); const o = add(a[3], 'text'); const v = add(a[4], 'int');
        seg('：'); put(t); seg(' 在计分板 '); put(o); seg(sub2 === 'set' ? ' 上的分数设为 ' : (sub2 === 'add' ? ' 的分数增加 ' : ' 的分数减少 ')); put(v);
      } else if (sub2 === 'get') {
        const t = add(a[2], 'targets'); const o = add(a[3], 'text'); seg('：'); put(t); seg(' 在 '); put(o); seg(' 上的分数');
      } else if (sub2 === 'reset') {
        const t = add(a[2], 'targets'); const o = add(a[3], 'text'); seg('：重置 '); put(t); seg(' 在 '); put(o); seg(' 上的分数');
      } else if (sub2 === 'operation') {
        const t1 = add(a[2], 'targets'); const o1 = add(a[3], 'text');
        const op = a[4] || ''; if (op) add(op, 'enum');
        const t2 = add(a[5], 'targets'); const o2 = add(a[6], 'text');
        const opZh = { '+=': '加上', '-=': '减去', '*=': '乘以', '/=': '除以', '%=': '对…取模', '=': '设为', '<': '取较小值', '>': '取较大值', '><': '取两数中位数' }[op] || op;
        seg('：'); put(t1); seg(' 在 '); put(o1); seg(' 的分数 '); seg(opZh, 'enum'); seg(' '); put(t2); seg(' 在 '); put(o2); seg(' 上的分数');
      } else { for (let i = 2; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); } }
      return { segs, rows, notes };
    }
    for (let i = 1; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
    return { segs, rows, notes };
  }

  function buildTeam(a, add, seg0, put0, notes, rows) {
    const segs = [];
    const seg = (t, k) => segs.push({ t: String(t), k: k || 'plain' });
    const put = inf => segs.push({ t: inf.zh, k: inf.kind, raw: inf.raw });
    const sub = (a[0] || '').toLowerCase();
    if (a[0]) add(a[0], 'enum');
    const map = { add: '创建队伍', remove: '删除队伍', list: '列出队伍', modify: '修改队伍属性', join: '让实体加入队伍', leave: '让实体离开队伍', empty: '清空队伍成员' };
    seg(map[sub] || '队伍操作');
    if (a[1]) { const n = add(a[1], 'text'); seg(' '); put(n); }
    for (let i = 2; i < a.length; i++) { const inf = add(a[i], 'auto'); seg(' '); put(inf); }
    return { segs, rows, notes };
  }
  function buildBossbar(a, add, seg0, put0, notes, rows) {
    const segs = [];
    const seg = (t, k) => segs.push({ t: String(t), k: k || 'plain' });
    const put = inf => segs.push({ t: inf.zh, k: inf.kind, raw: inf.raw });
    const sub = (a[0] || '').toLowerCase();
    if (a[0]) add(a[0], 'enum');
    const map = { add: '创建首领血条栏', remove: '删除首领血条栏', list: '列出首领血条栏', get: '查询首领血条栏', set: '修改首领血条栏设置', setvalue: '设置当前血量数值', setmax: '设置最大血量', setcolor: '设置颜色', setstyle: '设置样式', setname: '设置标题名称', setvisible: '设置是否可见' };
    seg(map[sub] || '首领血条栏操作');
    for (let i = 1; i < a.length; i++) { const inf = add(a[i], i === 1 ? 'text' : 'auto'); seg(' '); put(inf); }
    return { segs, rows, notes };
  }

  // ================= 中文 → 指令 =================
  const RULE_LIST = pairs(
    'keep_inventory=死亡不掉落,mob_griefing=生物破坏,advance_time=昼夜更替,advance_weather=天气变化,fire_spread_radius_around_player=火焰蔓延半径,natural_health_regeneration=自然生命恢复,immediate_respawn=立即重生,' +
    'fire_damage=火焰伤害,fall_damage=摔落伤害,drowning_damage=溺水伤害,freezing_damage=冰冻伤害,random_tick_speed=随机刻速度,spawn_mobs=生物生成,spawn_phantoms=幻翼生成,' +
    'command_block_output=命令方块输出,send_command_feedback=命令反馈,log_admin_commands=管理员命令日志,show_death_messages=死亡消息,max_command_sequence_length=连锁命令长度上限,spawn_radius=出生点半径,pvp=玩家互相伤害,' +
    'show_advancement_messages=进度公告,reduced_debug_info=简化调试信息,spectators_generate_chunks=旁观者生成区块,max_entity_cramming=实体挤压上限,water_source_conversion=无限水源,lava_source_conversion=无限熔岩源'
  );
  for (const [id, zh] of Object.entries(RULE_LIST)) GAMERULE[ruleKey(id)] = zh;

  const RULES_FOR_CMD = [
    { re: /死亡不掉落|保留物品|死后不掉|死亡后保留/, id: 'keep_inventory', old: 'keepInventory', zh: '死亡不掉落' },
    { re: /生物破坏|怪物破坏|破坏方块/, id: 'mob_griefing', old: 'mobGriefing', zh: '生物破坏' },
    { re: /昼夜更替|日夜交替|白天黑夜|时间自然流逝/, id: 'advance_time', old: 'doDaylightCycle', zh: '昼夜更替' },
    { re: /天气变化|自然天气|天气循环/, id: 'advance_weather', old: 'doWeatherCycle', zh: '天气变化' },
    { re: /火焰蔓延半径|火焰蔓延范围|火势蔓延范围/, id: 'fire_spread_radius_around_player', old: 'doFireTick', zh: '火焰蔓延半径' },
    { re: /火焰蔓延|火焰传播|火势蔓延|火的蔓延|火会蔓延/, id: 'fire_spread_radius_around_player', old: 'doFireTick', zh: '火焰蔓延半径', fire: true },
    { re: /自然回血|自然恢复|自动回血|自然生命恢复|自动回血/, id: 'natural_health_regeneration', old: 'naturalRegeneration', zh: '自然生命恢复' },
    { re: /立即重生|立刻复活|立刻重生/, id: 'immediate_respawn', old: 'doImmediateRespawn', zh: '立即重生' },
    { re: /火焰伤害|着火伤害/, id: 'fire_damage', old: 'fireDamage', zh: '火焰伤害' },
    { re: /摔落伤害|掉落伤害/, id: 'fall_damage', old: 'fallDamage', zh: '摔落伤害' },
    { re: /溺水伤害|溺水/, id: 'drowning_damage', old: 'drowningDamage', zh: '溺水伤害' },
    { re: /冰冻伤害|冻结伤害|细雪伤害/, id: 'freezing_damage', old: 'freezingDamage', zh: '冰冻伤害' },
    { re: /随机刻|随机方块刻/, id: 'random_tick_speed', old: 'randomTickSpeed', zh: '随机刻速度' },
    { re: /生物生成|怪物生成|自然刷怪|刷怪/, id: 'spawn_mobs', old: 'doMobSpawning', zh: '生物生成' },
    { re: /幻翼生成|幻翼|失眠/, id: 'spawn_phantoms', old: 'doInsomnia', zh: '幻翼生成' },
    { re: /命令方块输出/, id: 'command_block_output', old: 'commandBlockOutput', zh: '命令方块输出' },
    { re: /命令反馈/, id: 'send_command_feedback', old: 'sendCommandFeedback', zh: '命令反馈' },
    { re: /管理员命令日志|记录管理员命令/, id: 'log_admin_commands', old: 'logAdminCommands', zh: '管理员命令日志' },
    { re: /死亡消息|死亡信息/, id: 'show_death_messages', old: 'showDeathMessages', zh: '死亡消息' },
    { re: /连锁长度|连锁命令.*长度|命令链长度/, id: 'max_command_sequence_length', old: 'maxCommandChainLength', zh: '连锁命令长度上限' },
    { re: /出生点半径|刷新区半径/, id: 'spawn_radius', old: 'spawnRadius', zh: '出生点半径' },
    { re: /玩家互相伤害|玩家伤害|友伤|pvp/i, id: 'pvp', old: 'pvp', zh: '玩家互相伤害' },
    { re: /进度公告|进度消息/, id: 'show_advancement_messages', old: 'announceAdvancements', zh: '进度公告' },
    { re: /简化调试信息|调试信息/, id: 'reduced_debug_info', old: 'reducedDebugInfo', zh: '简化调试信息' },
    { re: /旁观者生成区块/, id: 'spectators_generate_chunks', old: 'spectatorsGenerateChunks', zh: '旁观者生成区块' },
    { re: /实体挤压上限|实体挤压/, id: 'max_entity_cramming', old: 'maxEntityCramming', zh: '实体挤压上限' },
    { re: /无限水源|水源转换/, id: 'water_source_conversion', old: 'waterSourceConversion', zh: '无限水源' },
    { re: /无限熔岩源|熔岩源转换/, id: 'lava_source_conversion', old: 'lavaSourceConversion', zh: '无限熔岩源' }
  ];

  function buildRev(dict, skip) {
    const rev = {};
    for (const [id, zh] of Object.entries(dict)) {
      if (skip && skip.includes(zh)) continue;
      if (!(zh in rev)) rev[zh] = id;
    }
    const keys = Object.keys(rev).sort((a, b) => b.length - a.length);
    return { rev, keys };
  }
  const R_ITEM = buildRev(ITEM);
  const R_ENTITY = buildRev(ENTITY, ['玩家']);
  const R_EFFECT = buildRev(EFFECT);
  const R_ENCHANT = buildRev(ENCHANT);
  const R_RULE = buildRev(RULE_LIST);

  function lookupWord(s) {
    const raw = String(s || '').trim();
    if (!raw) return null;
    const low = raw.toLowerCase().replace(/^minecraft:/, '');
    const cats = [
      ['item', '物品 / 方块', ITEM, R_ITEM, id => `/give @s minecraft:${id}`],
      ['entity', '生物 / 实体', ENTITY, R_ENTITY, id => `/summon minecraft:${id}`],
      ['effect', '状态效果', EFFECT, R_EFFECT, id => `/effect give @s minecraft:${id} 30`],
      ['enchant', '附魔', ENCHANT, R_ENCHANT, id => `/enchant @s minecraft:${id} 1`]
    ];
    for (const [key, catName, dict, R, example] of cats) {
      if (dict[low]) return { cat: key, catName, id: low, zh: dict[low], example: example(low) };
      if (R.rev[raw]) return { cat: key, catName, id: R.rev[raw], zh: raw, example: example(R.rev[raw]) };
    }
    // 游戏规则：允许 camel / snake 写法
    if (GAMERULE[ruleKey(raw)]) {
      const id = raw.replace(/^minecraft:/, '').trim();
      return { cat: 'gamerule', catName: '游戏规则', id, zh: GAMERULE[ruleKey(raw)], example: `/gamerule ${id} true` };
    }
    if (R_RULE.rev[raw]) {
      const id = R_RULE.rev[raw];
      return { cat: 'gamerule', catName: '游戏规则', id, zh: raw, example: `/gamerule ${id} true` };
    }
    // 其他枚举
    const misc = [['结构 / 群系', STRUCTURE], ['结构 / 群系', BIOME], ['粒子 / 声音', PARTICLE], ['粒子 / 声音', SOUND_ZH], ['伤害 / 属性', DAMAGE_TYPE], ['伤害 / 属性', ATTRIBUTE]];
    for (const [catName, d] of misc) {
      if (d[low]) return { cat: 'misc', catName, id: low, zh: d[low], example: '' };
    }
    const revMisc = [['结构 / 群系', STRUCTURE], ['结构 / 群系', BIOME], ['粒子 / 声音', PARTICLE], ['粒子 / 声音', SOUND_ZH], ['伤害 / 属性', DAMAGE_TYPE], ['伤害 / 属性', ATTRIBUTE]];
    for (const [catName, d] of revMisc) {
      for (const [id, zh] of Object.entries(d)) if (zh === raw) return { cat: 'misc', catName, id, zh, example: '' };
    }
    return null;
  }

  function cnToNum(str) {
    if (/^-?\d+(?:\.\d+)?$/.test(str)) return parseFloat(str);
    const d = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    let total = 0, cur = 0, has = false;
    for (const ch of str) {
      if (ch in d) { cur = d[ch]; has = true; }
      else if (ch === '十') { total += (cur || 1) * 10; cur = 0; has = true; }
      else if (ch === '百') { total += (cur || 1) * 100; cur = 0; has = true; }
      else if (ch === '千') { total += (cur || 1) * 1000; cur = 0; has = true; }
      else return NaN;
    }
    return has ? total + cur : NaN;
  }

  function toCommand(input) {
    const rawInput = String(input == null ? '' : input).trim();
    if (!rawInput) return { ok: false, mode: 'cmd', error: '请输入一句中文描述，例如「给最近的玩家 64 个钻石」。' };
    // 先看是不是单个词条（查词典）
    const single = lookupWord(rawInput);
    if (single) {
      return {
        ok: true, mode: 'cmd', kind: 'word', input: rawInput, command: single.example || '', rule: '词条查找',
        word: single, words: [{ cat: single.catName, zh: single.zh, id: single.id }],
        notes: [`「${rawInput}」是${single.catName}，对应 ID：${single.cat === 'gamerule' ? single.id : 'minecraft:' + single.id}`],
        steps: [`查词典：${rawInput} → ${single.id}（${single.catName}）`]
      };
    }
    const clean = rawInput.replace(/[，。；！？]/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
    const tl = clean.toLowerCase();
    const words = [];
    const notes = [];
    const addWord = (catName, r) => { if (r && !words.some(w => w.id === r.id)) words.push({ cat: catName, zh: r.zh, id: r.id }); return r; };
    const zhKeys = ['十百千', ''];
    const NUM = '(\\d+(?:\\.\\d+)?|[零〇一二两三四五六七八九十百千]+)';
    const finish = (command, rule, steps, extra) => {
      const out = { ok: true, mode: 'cmd', input: rawInput, command, rule, steps: steps || [], words, notes };
      return extra ? Object.assign(out, extra) : out;
    };

    const findInCat = (dict, R, catName) => {
      for (const k of R.keys) { const i = clean.indexOf(k); if (i >= 0) return addWord(catName, { zh: k, id: R.rev[k] }); }
      const toks = tl.match(/[a-z][a-z0-9_]{2,}/g) || [];
      for (const id of toks) if (dict[id]) return addWord(catName, { id, zh: dict[id] });
      return null;
    };
    const findItem = () => findInCat(ITEM, R_ITEM, '物品 / 方块');
    const findEntity = () => findInCat(ENTITY, R_ENTITY, '生物 / 实体');
    const findEffect = () => findInCat(EFFECT, R_EFFECT, '状态效果');
    const findEnchant = () => findInCat(ENCHANT, R_ENCHANT, '附魔');
    const findTarget = (text, def) => {
      const sel = text.match(/@[aeprscvi](?:\[[^\]]*\])?/i);
      if (sel) return sel[0];
      if (/最近的玩家|最近玩家|离(?:我|你)最近|最近的一?位玩家|身边的玩家/.test(text)) return '@p';
      if (/所有玩家|全部玩家|全体玩家|每个玩家|所有人|全体/.test(text)) return '@a';
      if (/随机玩家|随机一?位玩家|随机一?个玩家|随机的玩家/.test(text)) return '@r';
      if (/所有实体|全部实体/.test(text)) return '@e';
      if (/自己|执行者|本人/.test(text)) return '@s';
      const pm = text.match(/玩家\s*([A-Za-z0-9_]{2,16})/);
      if (pm) return pm[1];
      return def || '@p';
    };
    const coordsOf = text => {
      const re = /(?:^|[\s(（])(~(?:-?\d+(?:\.\d+)?)?|\^-?[\d.]*|-?\d+(?:\.\d+)?)(?=[\s)）]|$)/g;
      const out = []; let m;
      while ((m = re.exec(text))) out.push(m[1]);
      return out;
    };
    const quotedOf = text => {
      const m = text.match(/[「『"']([^」』"']+)[」』"']/);
      if (m) return m[1];
      const m2 = text.match(/(?:显示为|显示|写|内容为|内容|为|说|喊|叫)\s*[：:]?\s*(.+)$/);
      return m2 ? m2[1].replace(/[。！？]$/, '').trim() : '';
    };
    const inCtx = re => re.test(clean);

    // ---------- 1. 游戏规则 ----------
    const dmgSentence = /(造成|受到|扣除|扣|掉).{0,10}(伤害|血)|(\d+|点)\s*(点)?伤害/.test(clean);
    for (const r of (dmgSentence ? [] : RULES_FOR_CMD)) {
      const ruleMention = r.re.test(clean) || new RegExp(r.id, 'i').test(clean.replace(/\s+/g, '')) || (r.old && r.old.length > 4 && new RegExp(r.old, 'i').test(clean.replace(/\s+/g, '')));
      if (!ruleMention) continue;
      let value;
      if (r.fire || r.id === 'fire_spread_radius_around_player') {
        const nm = clean.match(/(\d+)/);
        value = nm ? nm[1] : (/关闭|关掉|禁用|禁止|取消|关/.test(clean) ? '0' : '128');
      } else {
        const nm = clean.match(NUM);
        if (/开启|打开|允许|启用|true|生效|是/.test(clean) && !/关闭|关掉|禁用|禁止|取消|不生效/.test(clean)) value = 'true';
        else if (/关闭|关掉|禁用|禁止|取消|false|不生效|关掉/.test(clean)) value = 'false';
        else if (nm && !isNaN(cnToNum(nm[1])) && !/死亡不掉落|保留/.test(r.zh)) value = String(cnToNum(nm[1]));
        else value = /关闭|关掉|禁用|禁止|取消/.test(clean) ? 'false' : 'true';
      }
      const cmd = `/gamerule ${r.id} ${value}`;
      addWord('游戏规则', { zh: r.zh, id: r.id });
      return finish(cmd, '游戏规则', [
        `识别规则：${r.zh} → ${r.id}（1.21.11 下划线写法）`,
        `取值：${value}`,
        r.old && r.old !== r.id ? `旧版 / 基岩 / 网易可用旧名：${r.old}` : 'Java 1.21.11 起统一为下划线命名'
      ], { notes: r.old && r.old !== r.id ? [`旧名 ${r.old} 仅适用于 1.21.10 及以前、基岩 / 网易版；1.21.11+ 必须写 ${r.id}。`] : [] });
    }

    // ---------- 2. 时间 ----------
    if (/时间|时刻/.test(clean) && !/超时/.test(clean)) {
      const presets = [
        [/午夜|半夜|零点/, 'midnight', '午夜'], [/正午|中午/, 'noon', '正午'],
        [/日出|黎明/, 'sunrise', '日出'], [/日落|黄昏/, 'sunset', '日落'],
        [/白天|早上|天亮了|天亮/, 'day', '白天'], [/夜晚|晚上|天黑|夜里/, 'night', '夜晚']
      ];
      const num = clean.match(NUM);
      const n = num ? cnToNum(num[1]) : NaN;
      if (/增加|推进|往后|快进|加/.test(clean) && !isNaN(n)) {
        return finish(`/time add ${n}`, '时间', [`动作：增加时间`, `数值：${n} 刻`]);
      }
      if (/查询|查看|现在|当前|多少/.test(clean) && !/设为|调到|改成|改为|设置/.test(clean)) {
        return finish('/time query daytime', '时间', ['动作：查询当前白天时间（daytime）'], { notes: ['也可查询 gametime（世界总游戏刻）或 day（天数）。'] });
      }
      for (const [re, id, zh] of presets) {
        if (re.test(clean) && !/查询|查看|当前/.test(clean)) return finish(`/time set ${id}`, '时间', [`识别预设：${zh} → day 值 ${TIMES[id]}`]);
      }
      if (!isNaN(n)) return finish(`/time set ${n}`, '时间', [`把世界时间设为 ${n} 刻`]);
      if (/设为|设置|调到|改成/.test(clean)) return finish('/time set day', '时间', ['未识别目标时间，默认设为白天（day）'], { notes: ['支持：白天 day / 正午 noon / 夜晚 night / 午夜 midnight / 日出 sunrise / 日落 sunset，或直接写刻数。'] });
    }

    // ---------- 3. 天气 ----------
    if (/天气|下雨|晴天|雷暴|打雷|雷雨|暴风雨|天晴|下雪/.test(clean) && !/时间/.test(clean)) {
      let w = null, wz = '';
      if (/雷|暴风|打雷/.test(clean)) { w = 'thunder'; wz = '雷暴'; }
      else if (/雨/.test(clean)) { w = 'rain'; wz = '下雨'; }
      else if (/晴|clear/i.test(clean)) { w = 'clear'; wz = '晴天'; }
      if (!w && /查看|查询|当前|现在/.test(clean)) return { ok: false, mode: 'cmd', input: rawInput, words, error: 'Java 版没有查询天气的指令', notes: ['/weather 只有 clear / rain / thunder 三种设置写法，想看当前天气只能看天空或监听天气。'] };
      if (w) {
        if (/查看|查询|当前|现在/.test(clean) && !/改成|改为|设为|设置/.test(clean)) return { ok: false, mode: 'cmd', input: rawInput, words, error: 'Java 版没有查询天气的指令', notes: ['/weather 只有 clear / rain / thunder 三种设置写法，想看当前天气只能看天空或监听天气。'] };
        const dm = clean.match(/(\d+)\s*(?:秒|s\b)/); const dur = dm ? dm[1] : '';
        return finish(`/weather ${w}${dur ? ' ' + dur : ''}`, '天气', [`天气类型：${wz} → ${w}${dur ? `，持续 ${dur} 秒` : '（持续默认值）'}`]);
      }
    }

    // ---------- 4. 游戏模式 ----------
    const gm = (/创造/.test(clean) && 'creative') || (/生存/.test(clean) && 'survival') || (/冒险/.test(clean) && 'adventure') || (/旁观/.test(clean) && 'spectator');
    if (gm && /模式|变成|改成|改为|设为|切换/.test(clean)) {
      const target = findTarget(clean, '@s');
      return finish(`/gamemode ${gm} ${target}`, '游戏模式', [`模式：${GAMEMODE[gm]} → ${gm}`, `目标：${target}`]);
    }

    // ---------- 5. 传送 ----------
    if (/传送|传到|瞬移|tp\b|挪到|移到|移动到|移动至/.test(clean)) {
      const bam = clean.match(/把\s*(.+?)\s*(?:传送|传到|瞬移|移动|挪)/);
      let target = '@s';
      if (bam) {
        const phrase = bam[1];
        const tk = findTarget(phrase, '');
        if (tk) target = tk;
        else { const ent = findEntity(); target = ent ? `@e[type=${ent.id},limit=1]` : findTarget(phrase, '@s'); }
      } else {
        const dm = clean.match(/(?:将|让)\s*(.+?)\s*(?:传送|传到|瞬移)/);
        if (dm) target = findTarget(dm[1], '@s'); else target = findTarget(clean, '@s');
      }
      const cs = coordsOf(clean);
      if (cs.length >= 3) {
        return finish(`/tp ${target} ${cs.slice(0, 3).join(' ')}`, '传送', [`目标：${target}`, `坐标：(${cs.slice(0, 3).join(', ')})`], { notes: ['相对坐标用 ~，局部坐标用 ^，例如 ~ ~1 ~ 表示当前位置上方 1 格。'] });
      }
      // 传送到实体 / 玩家
      const ent = findEntity();
      const pm = clean.match(/(?:到|至|往)\s*(?:玩家\s*)?([A-Za-z0-9_]{2,16})/);
      if (ent && !/玩家/.test(clean.slice(Math.max(0, clean.indexOf(ent.zh) - 2), clean.indexOf(ent.zh) + ent.zh.length + 2))) {
        return finish(`/tp ${target} @e[type=${ent.id},limit=1]`, '传送', [`目标：${target}`, `目的地：最近的${ent.zh}（@e[type=${ent.id},limit=1]）`]);
      }
      if (pm) return finish(`/tp ${target} ${pm[1]}`, '传送', [`目标：${target}`, `目的地：玩家 ${pm[1]}`]);
      if (/最近|身边/.test(clean)) return finish(`/tp ${target} @p`, '传送', [`目标：${target}`, '目的地：最近的玩家 @p']);
    }

    // ---------- 6. 召唤 ----------
    if (/召唤|生成一?[只个条]?|刷一?[只个]脚?/.test(clean) || /召唤|生成/.test(clean)) {
      const ent = findEntity();
      if (ent) {
        const cs = coordsOf(clean);
        const pos = cs.length >= 3 ? cs.slice(0, 3).join(' ') : '~ ~ ~';
        return finish(`/summon minecraft:${ent.id} ${pos}`, '召唤实体', [`实体：${ent.zh} → minecraft:${ent.id}`, cs.length >= 3 ? `位置：(${cs.slice(0, 3).join(', ')})` : '位置：命令执行位置（~ ~ ~）']);
      }
    }

    // ---------- 7. 填充 ----------
    if (/填充|填满|填成|填上/.test(clean)) {
      const blk = findItem();
      const cs = coordsOf(clean);
      if (blk) {
        if (cs.length >= 6) return finish(`/fill ${cs[0]} ${cs[1]} ${cs[2]} ${cs[3]} ${cs[4]} ${cs[5]} minecraft:${blk.id}`, '填充方块', [`方块：${blk.zh} → minecraft:${blk.id}`, `范围：(${cs.slice(0, 3).join(', ')}) ~ (${cs.slice(3, 6).join(', ')})`]);
        if (cs.length >= 3) return finish(`/fill ${cs[0]} ${cs[1]} ${cs[2]} ~ ~ ~ minecraft:${blk.id}`, '填充方块', [`方块：${blk.zh}`, `起点：(${cs.slice(0, 3).join(', ')})，终点默认 ~ ~ ~`], { notes: ['/fill 需要起点和终点两组坐标，未写终点时用 ~ ~ ~ 兜底。'] });
      }
    }

    // ---------- 8. 放置方块 ----------
    if (/放置|放一?[个块]|放上|摆一?[个块]|放块|设置方块/.test(clean)) {
      const blk = findItem();
      if (blk) {
        const cs = coordsOf(clean);
        const pos = cs.length >= 3 ? cs.slice(0, 3).join(' ') : '~ ~ ~';
        return finish(`/setblock ${pos} minecraft:${blk.id}`, '放置方块', [`方块：${blk.zh} → minecraft:${blk.id}`, cs.length >= 3 ? `位置：(${cs.slice(0, 3).join(', ')})` : '位置：命令执行位置']);
      }
    }

    // ---------- 9. 附魔 ----------
    if (/附魔/.test(clean)) {
      const en = findEnchant();
      if (en) {
        const target = findTarget(clean, '@s');
        let lv = 1;
        const lm = clean.match(new RegExp(NUM + '\\s*级')) || clean.match(new RegExp('等级\\s*' + NUM)) || clean.match(new RegExp(en.zh + '\\s*(\\d+)'));
        if (lm) { const n = cnToNum(lm[1]); if (!isNaN(n)) lv = n; }
        const rm = clean.match(/(?:^|\s|\b)(I{1,3}|IV|V)(?:\s|$)/); if (rm && !lm) lv = romanToInt(rm[1]) || 1;
        return finish(`/enchant ${target} minecraft:${en.id} ${lv}`, '附魔', [`附魔：${en.zh} → minecraft:${en.id}`, `等级：${lv}（上限见附魔表）`, `目标：${target}（对其主手物品附魔）`], { notes: ['/enchant 只作用于目标主手拿着的物品，且不能超过原版上限。想直接生成附魔物品用 /give @s 物品[enchantments={...}]。'] });
      }
    }

    // ---------- 9.5 属性 ----------
    {
      const ATTR_ALIAS = [
        [/最大生命值|生命值上限|生命上限|血量上限|最大血量/, 'max_health', '最大生命值'],
        [/移动速度/, 'movement_speed', '移动速度'],
        [/攻击伤害|攻击力/, 'attack_damage', '攻击伤害'],
        [/攻击速度|攻速/, 'attack_speed', '攻击速度'],
        [/攻击击退/, 'attack_knockback', '攻击击退'],
        [/盔甲韧性|护甲韧性/, 'armor_toughness', '盔甲韧性'],
        [/击退抗性/, 'knockback_resistance', '击退抗性'],
        [/护甲值|护甲/, 'armor', '护甲值'],
        [/伤害吸收上限|最大伤害吸收/, 'max_absorption', '最大伤害吸收'],
        [/体型缩放|体型|缩放/, 'scale', '体型缩放'],
        [/重力/, 'gravity', '重力'],
        [/跳跃力度|跳跃高度/, 'jump_strength', '跳跃力度'],
        [/台阶高度/, 'step_height', '台阶高度'],
        [/摔落伤害倍率/, 'fall_damage_multiplier', '摔落伤害倍率'],
        [/方块破坏速度/, 'block_break_speed', '方块破坏速度'],
        [/实体交互距离/, 'entity_interaction_range', '实体交互距离'],
        [/方块交互距离/, 'block_interaction_range', '方块交互距离'],
        [/水下移动效率/, 'water_movement_efficiency', '水中移动效率'],
        [/幸运/, 'luck', '幸运']
      ];
      let attrHit = null;
      for (const [re, id, zh] of ATTR_ALIAS) if (re.test(clean)) { attrHit = { id, zh }; break; }
      if (!attrHit) {
        for (const [id, zh] of Object.entries(ATTRIBUTE)) if (clean.includes(zh)) { attrHit = { id, zh }; break; }
      }
      if (attrHit && /属性|设为|设置|改成|改为|修改|查询|查看|是多少|调到|调到|调到/.test(clean)) {
        const target = findTarget(clean, '@s');
        addWord('伤害 / 属性', { zh: attrHit.zh, id: attrHit.id });
        const isGet = /查询|查看|是多少|多少/.test(clean) && !/设为|设置|改成|改为|修改|调到/.test(clean);
        if (isGet) return finish(`/attribute ${target} minecraft:${attrHit.id} get`, '属性', [`目标：${target}`, `属性：${attrHit.zh} → minecraft:${attrHit.id}`, '动作：查询当前总值（get）']);
        const vm = clean.match(new RegExp('(?:设为|设置?为|改成|改为|修改为|调到|到)\\s*' + NUM)) || clean.match(NUM);
        const val = vm ? cnToNum(vm[1]) : NaN;
        if (!isNaN(val)) return finish(`/attribute ${target} minecraft:${attrHit.id} base set ${val}`, '属性', [`目标：${target}`, `属性：${attrHit.zh} → minecraft:${attrHit.id}`, `把基础值设为 ${val}`], { notes: ['/attribute 改的是基础值（base）；要叠加临时加成请用 /attribute … modifier add …。'] });
      }
    }

    // ---------- 10. 状态效果 ----------
    if (/效果|buff|状态|药水|速度|力量|夜视|抗火|隐身|生命恢复|再生|抗性|跳跃|缓降|水下呼吸|急迫|发光|飘浮|饱和|伤害吸收|反胃|失明|缓慢|虚弱|中毒|凋零|黑暗|幸运|不祥/.test(clean) && !/游戏刻|刻速度|刻速率|冻结|解冻/.test(clean) && !/最大生命|移动速度|攻击伤害|攻击速度|护甲|击退抗性|体型缩放|重力|跳跃力度|台阶高度|摔落伤害倍率|方块破坏速度|交互距离|属性/.test(clean)) {
      const eff = findEffect();
      const target = findTarget(clean, '@s');
      if (/(清除|移除|去掉|取消|解除)/.test(clean)) {
        return finish(`/effect clear ${target}${eff && /效果/.test(clean) ? ' minecraft:' + eff.id : ''}`, '状态效果', [`动作：清除 ${target} 的${eff && /效果/.test(clean) ? ' ' + eff.zh + ' ' : '全部'}状态效果`], { notes: ['只清除某一种效果时写成 /effect clear <目标> <效果>；省略效果则清除全部。'] });
      }
      if (eff) {
        let sec = null;
        const sm = clean.match(/(\d+)\s*(?:秒|s\b)/) || clean.match(/(\d+)\s*(?:分钟|min)/);
        if (sm) sec = /分钟|min/.test(sm[0]) ? parseInt(sm[1], 10) * 60 : parseInt(sm[1], 10);
        if (/无限|永久/.test(clean)) sec = -1;
        let level = null;
        const lm = clean.match(new RegExp(eff.zh + '\\s*(\\d+)(?!\\s*(?:秒|分钟|分|s\\b|min|点|格|个))')) || clean.match(new RegExp(NUM + '\\s*级')) || clean.match(new RegExp('等级\\s*' + NUM));
        if (lm) { const n = cnToNum(lm[1]); if (!isNaN(n)) level = n; }
        const amp = level && level > 1 ? level - 1 : (level === 1 ? 0 : null);
        const cmd = `/effect give ${target} minecraft:${eff.id}` + (sec !== null || amp !== null ? ` ${sec !== null ? sec : 30}` : '') + (amp !== null && amp > 0 ? ` ${amp}` : '');
        const steps = [`效果：${eff.zh} → minecraft:${eff.id}`, `目标：${target}`];
        if (sec !== null) steps.push(`时长：${sec === -1 ? '无限（-1）' : sec + ' 秒'}`);
        if (level) steps.push(`等级：${level}${amp ? `（放大器 ${amp}）` : ''}`);
        return finish(cmd, '状态效果', steps);
      }
    }

    // ---------- 11. 清除物品 ----------
    if (/清空|清除|清掉|删掉|删除|扔掉|丢掉/.test(clean) && (/物品|背包|东西|手里/.test(clean))) {
      if (/掉落物|地上/.test(clean)) return finish('/kill @e[type=item]', '清除掉落物', ['清除世界上所有掉落物实体（@e[type=item]）']);
      const target = findTarget(clean, '@p');
      const it = findItem();
      const cm = clean.match(/(\d+)\s*(?:个|件|组)/);
      const cmd = `/clear ${target}${it ? ' minecraft:' + it.id : ''}${cm ? ' ' + cm[1] : ''}`;
      return finish(cmd, '清除物品', [`目标：${target}`, it ? `物品：${it.zh} → minecraft:${it.id}` : '物品：全部清空', cm ? `最多清除：${cm[1]} 个` : ''].filter(Boolean));
    }

    // ---------- 12. 杀死 / 清除实体 ----------
    if ((/杀死|击杀|杀掉|消灭|处死|干掉|秒杀/.test(clean) || (/清除/.test(clean) && /怪物|生物|实体|怪|掉落物/.test(clean)) || /清除掉落物|清理掉落物/.test(clean)) && !/击杀数|分数|计分板/.test(clean)) {
      if (/掉落物|地上的物品|掉在地上的/.test(clean)) return finish('/kill @e[type=item]', '清除掉落物', ['清除世界上所有掉落物实体（@e[type=item]）']);
      if (/所有怪物|所有生物|全部怪物|全部生物|所有怪|全部怪|所有敌人|所有实体|所有东西/.test(clean)) {
        const isEntity = /所有实体|所有东西/.test(clean);
        return finish(`/kill ${isEntity ? '@e' : '@e[type=!player]'}`, '杀死目标', [isEntity ? '目标：所有实体 @e（含玩家、掉落物）' : '目标：所有非玩家生物 @e[type=!player]']);
      }
      const ent = findEntity();
      if (ent) return finish(`/kill @e[type=${ent.id}]`, '杀死目标', [`识别生物：${ent.zh} → minecraft:${ent.id}`, `目标：所有${ent.zh} @e[type=${ent.id}]`], { notes: ['只想杀一只时把目标改成 @e[type=' + ent.id + ',limit=1,sort=nearest]。'] });
      const target = findTarget(clean, /所有|全部/.test(clean) ? '@e' : '@s');
      return finish(`/kill ${target}`, '杀死目标', [`目标：${target}`]);
    }

    // ---------- 13. 经验 ----------
    if (/经验|等级/.test(clean) && !/附魔/.test(clean)) {
      const target = findTarget(clean, '@s');
      const nm = clean.match(new RegExp(NUM + '\\s*(?:级|点)?\\s*经验')) || clean.match(new RegExp(NUM + '\\s*级')) || clean.match(new RegExp('经验\\s*' + NUM)) || clean.match(NUM);
      const n = nm ? cnToNum(nm[1]) : NaN;
      if (!isNaN(n)) {
        const isLv = /级|等级/.test(clean) && !/点/.test(clean);
        return finish(`/xp ${n}${isLv ? 'L' : ''} ${target}`, '经验', [`目标：${target}`, `数额：${n}${isLv ? ' 级（L）' : ' 点'}`]);
      }
    }

    // ---------- 14. 造成伤害 ----------
    if (/伤害|扣血|掉血|受伤/.test(clean)) {
      const nm = clean.match(new RegExp(NUM + '\\s*(?:点|格)?(?:伤害)?')) || clean.match(NUM);
      const n = nm ? cnToNum(nm[1]) : NaN;
      const target = findTarget(clean, '@s');
      if (!isNaN(n)) {
        let dt = null;
        for (const [id, zh] of Object.entries(DAMAGE_TYPE)) if (clean.includes(zh)) { dt = id; break; }
        return finish(`/damage ${target} ${n}${dt ? ' minecraft:' + dt : ''}`, '造成伤害', [`目标：${target}`, `伤害值：${n} 点`, dt ? `伤害类型：${DAMAGE_TYPE[dt]} → minecraft:${dt}` : '伤害类型：默认（generic）']);
      }
    }

    // ---------- 15. 粒子 ----------
    if (/粒子/.test(clean)) {
      const pt = findInCat(PARTICLE, buildRev(PARTICLE), '粒子 / 声音');
      const cs = coordsOf(clean);
      if (pt) {
        const cnt = clean.match(/(\d+)\s*个/);
        const pos = cs.length >= 3 ? cs.slice(0, 3).join(' ') : '~ ~ ~';
        return finish(`/particle minecraft:${pt.id} ${pos} 0 0 0 0${cnt ? ' ' + cnt[1] : ''}`, '粒子', [`粒子：${pt.zh} → minecraft:${pt.id}`, `位置：(${pos})`]);
      }
    }

    // ---------- 16. 播放声音 ----------
    if (/声音|音效|播放/.test(clean)) {
      let sid = null;
      for (const [id, zh] of Object.entries(SOUND_ZH)) if (clean.includes(zh)) { sid = id; break; }
      if (!sid) { const m = clean.match(/[a-z0-9_]+\.[a-z0-9_.]+/); if (m) sid = m[0]; }
      if (sid) {
        const target = findTarget(clean, '@a');
        return finish(`/playsound ${sid} master ${target} ~ ~ ~`, '播放声音', [`声音：${SOUND_ZH[sid] || sid} → ${sid}`, `声道：master（主音量）`, `目标：${target}`]);
      }
    }

    // ---------- 17. 标题 ----------
    if (/标题|副标题|actionbar|物品栏上方|快捷栏上方/.test(clean)) {
      const target = findTarget(clean, '@a');
      if (/清除|清空|去掉|取消/.test(clean)) return finish(`/title ${target} clear`, '标题', [`动作：清除 ${target} 的标题`]);
      let type = 'title', tz = '主标题';
      if (/副标题/.test(clean)) { type = 'subtitle'; tz = '副标题'; }
      else if (/actionbar|物品栏上方|快捷栏上方/.test(clean)) { type = 'actionbar'; tz = '物品栏上方提示（actionbar）'; }
      let txt = '';
      const qm = clean.match(/[「『"']([^」』"']+)[」』"']/);
      if (qm) txt = qm[1];
      else {
        const tm = clean.match(/(?:主标题|副标题|actionbar|物品栏上方(?:提示)?|标题)\s*(?:内容)?\s*(?:设为|为|是|说|显示为|：|:)?\s*(.+)$/i);
        txt = tm ? tm[1].trim() : '';
        if (!txt) { const m2 = clean.match(/(?:显示|设置|显示为)\s*(?:为)?\s*(.+)$/); if (m2) txt = m2[1].replace(/^(?:主标题|副标题|actionbar|标题)\s*/, '').trim(); }
      }
      if (!txt) txt = '标题文字';
      const esc = txt.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      return finish(`/title ${target} ${type} {"text":"${esc}"}`, '标题', [`目标：${target}`, `类型：${tz} → ${type}`, `文字：「${txt}」`]);
    }

    // ---------- 18. 聊天 / 广播 ----------
    if (/广播|公告|全服.*(消息|喊话)|在聊天栏|聊天框|发送消息/.test(clean)) {
      const txt = quotedOf(clean) || clean.replace(/^.*?(?:广播|公告|发送消息|说|喊)\s*(?:：|:)?\s*/, '').trim() || '消息';
      const esc = txt.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      return finish(`/tellraw @a {"text":"${esc}"}`, '发送文字', [`目标：所有玩家 @a`, `内容：「${txt}」`], { notes: ['想改文字颜色/加粗，可把 {"text":"…"} 换成 {"text":"…","color":"gold","bold":true}。'] });
    }
    if (/(?:^|\s)(?:说|喊)\s*[：:]?\s*(.+)$/.test(clean) && !/说(?:明|的是)/.test(clean)) {
      const txt = quotedOf(clean) || clean.replace(/^.*?(?:说|喊)\s*(?:：|:)?\s*/, '').trim();
      return finish(`/say ${txt}`, '发送消息', [`在聊天栏以「玩家名」或「服务器」身份说：「${txt}」`]);
    }

    // ---------- 19. 标签 ----------
    if (/标签|tag\b/i.test(clean)) {
      const target = findTarget(clean, '@e');
      let op = /移除|删除|去掉|取消/.test(clean) ? 'remove' : (/列出|查看|显示/.test(clean) ? 'list' : 'add');
      const quoted = clean.match(/[「『"']([^」』"']+)[」』"']/) || clean.match(/标签\s*([A-Za-z0-9_:.]+)/) || clean.match(/(?:添加|加上|移除|删除|去掉)\s*([A-Za-z0-9_:.]+)/);
      const tag = quoted ? quoted[1] : 'tag1';
      const cmd = op === 'list' ? `/tag ${target} list` : `/tag ${target} ${op} ${tag}`;
      return finish(cmd, '实体标签', [`目标：${target}`, op === 'list' ? '动作：列出标签' : `动作：${op === 'add' ? '添加' : '移除'}标签「${tag}」`]);
    }

    // ---------- 20. 计分板 ----------
    if (/计分板|分数/.test(clean)) {
      const target = findTarget(clean, '@p');
      let objM = clean.match(/(?:计分板|目标|记分板)\s*([A-Za-z0-9_\u4e00-\u9fa5]+)/);
      let obj = objM ? objM[1] : 'score';
      if (/创建|新建/.test(clean)) {
        const nm = clean.match(/(?:创建|新建)\s*(?:一个)?\s*(?:名为)?\s*([A-Za-z0-9_\u4e00-\u9fa5]+?)\s*(?:的)?(?:计分板)?$/);
        const name = nm ? nm[1] : obj;
        return finish(`/scoreboard objectives add ${name} dummy`, '计分板', [`创建计分板「${name}」，准则 dummy（虚拟，只用于命令加减）`]);
      }
      if (/侧边栏|sidebar|右侧/.test(clean)) {
        return finish(`/scoreboard objectives setdisplay sidebar ${obj}`, '计分板', [`把计分板「${obj}」显示在屏幕右侧边栏`]);
      }
      if (/玩家列表|tab|按tab/i.test(clean)) {
        return finish(`/scoreboard objectives setdisplay list ${obj}`, '计分板', [`把计分板「${obj}」显示在玩家列表（Tab 键）`]);
      }
      if (/设为|设为|改成|改为|设置为|\s=\s/.test(clean) && /(\d+)/.test(clean)) {
        const n = clean.match(/(-?\d+)/)[1];
        return finish(`/scoreboard players set ${target} ${obj} ${n}`, '计分板', [`目标：${target}`, `计分板：${obj}`, `把分数设为 ${n}`]);
      }
      if (/(加|增加)/.test(clean) && /(\d+)/.test(clean)) {
        const n = clean.match(/(\d+)/)[1];
        return finish(`/scoreboard players add ${target} ${obj} ${n}`, '计分板', [`目标：${target}`, `计分板：${obj}`, `增加 ${n} 分`]);
      }
      if (/(减|减少|扣)/.test(clean) && /(\d+)/.test(clean)) {
        const n = clean.match(/(\d+)/)[1];
        return finish(`/scoreboard players remove ${target} ${obj} ${n}`, '计分板', [`目标：${target}`, `计分板：${obj}`, `减少 ${n} 分`]);
      }
      return finish(`/scoreboard players get ${target} ${obj}`, '计分板', [`查询 ${target} 在计分板「${obj}」上的分数`]);
    }

    // ---------- 21. 难度 ----------
    if (/难度/.test(clean)) {
      const d = (/和平/.test(clean) && 'peaceful') || (/简单/.test(clean) && 'easy') || (/普通/.test(clean) && 'normal') || (/困难/.test(clean) && 'hard');
      if (d) return finish(`/difficulty ${d}`, '难度', [`难度：${DIFFICULTY[d]} → ${d}`]);
    }

    // ---------- 22. 出生点 ----------
    if (/出生点|重生点/.test(clean) && /世界|setworldspawn/i.test(clean)) {
      const cs = coordsOf(clean);
      return finish(`/setworldspawn${cs.length >= 3 ? ' ' + cs.slice(0, 3).join(' ') : ''}`, '世界出生点', [cs.length >= 3 ? `世界出生点：(${cs.slice(0, 3).join(', ')})` : '世界出生点：命令执行位置']);
    }
    if (/出生点|重生点/.test(clean)) {
      const target = findTarget(clean, '@s');
      const cs = coordsOf(clean);
      return finish(`/spawnpoint ${target}${cs.length >= 3 ? ' ' + cs.slice(0, 3).join(' ') : ''}`, '重生点', [`目标：${target}`, cs.length >= 3 ? `重生点坐标：(${cs.slice(0, 3).join(', ')})` : '重生点：当前执行位置']);
    }

    // ---------- 23. 定位结构 / 群系 ----------
    if (/定位|寻找|查找|找.*(结构|群系|村庄|神庙|要塞|密室|城市)/.test(clean)) {
      const biome = findInCat(BIOME, buildRev(BIOME), '结构 / 群系');
      const struct = findInCat(STRUCTURE, buildRev(STRUCTURE), '结构 / 群系');
      if (biome && !/结构/.test(clean)) return finish(`/locate biome minecraft:${biome.id}`, '定位', [`群系：${biome.zh} → minecraft:${biome.id}`]);
      if (struct) return finish(`/locate structure minecraft:${struct.id}`, '定位', [`结构：${struct.zh} → minecraft:${struct.id}`]);
      if (biome) return finish(`/locate biome minecraft:${biome.id}`, '定位', [`群系：${biome.zh} → minecraft:${biome.id}`]);
    }

    // ---------- 24. 游戏刻 ----------
    if (/游戏刻|冻结|解冻|刻速度|刻速率/.test(clean)) {
      if (/解冻|取消冻结|恢复/.test(clean)) return finish('/tick unfreeze', '游戏刻', ['解冻游戏刻']);
      if (/冻结|暂停/.test(clean)) return finish('/tick freeze', '游戏刻', ['冻结游戏刻（世界中实体、方块刻全部暂停）']);
      if (/步进|前进|快进/.test(clean)) { const n = clean.match(/(\d+)/); return finish(`/tick step ${n ? n[1] : 1}`, '游戏刻', [`冻结状态下前进 ${n ? n[1] : 1} 刻`]); }
      if (/速度|速率|rate/.test(clean)) { const n = clean.match(/(\d+)/); return finish(`/tick rate ${n ? n[1] : 20}`, '游戏刻', [`游戏刻速度设为 ${n ? n[1] : 20} 刻/秒（默认 20）`]); }
      return finish('/tick query', '游戏刻', ['查询当前游戏刻速度']);
    }

    // ---------- 25. 秒表 ----------
    if (/秒表/.test(clean)) {
      let op = 'create';
      if (/查询|查看/.test(clean)) op = 'query';
      else if (/重启|重新开始|重新计时/.test(clean)) op = 'restart';
      else if (/移除|删除|删掉/.test(clean)) op = 'remove';
      const nm = clean.match(/(?:秒表|创建|查询|移除|删除|重启)\s*([A-Za-z0-9_\u4e00-\u9fa5]+)/);
      const name = nm && !/^(?:一个|秒表|创建)$/.test(nm[1]) ? nm[1] : 'timer';
      return finish(`/stopwatch ${op} ${name}`, '秒表', [`动作：${op}`, `秒表名：${name}`], { notes: ['秒表是 Java 1.21.11 新指令，基岩 / 网易不支持。'] });
    }

    // ---------- 26. 白名单 ----------
    if (/白名单/.test(clean)) {
      const nm = clean.match(/玩家\s*([A-Za-z0-9_]{2,16})/) || clean.match(/(?:添加|加入|移除|删除|解封)\s*([A-Za-z0-9_]{2,16})/);
      if (/开启|打开|启用/.test(clean)) return finish('/whitelist on', '白名单', ['开启白名单']);
      if (/关闭|禁用/.test(clean)) return finish('/whitelist off', '白名单', ['关闭白名单']);
      if (/重载|重新加载/.test(clean)) return finish('/whitelist reload', '白名单', ['重载白名单']);
      if (/添加|加入|加/.test(clean) && nm) return finish(`/whitelist add ${nm[1]}`, '白名单', [`把玩家 ${nm[1]} 加入白名单`]);
      if (/移除|删除|去掉/.test(clean) && nm) return finish(`/whitelist remove ${nm[1]}`, '白名单', [`把玩家 ${nm[1]} 移出白名单`]);
      return finish('/whitelist list', '白名单', ['列出白名单玩家']);
    }

    // ---------- 27. 其他常用 ----------
    if (/种子/.test(clean)) return finish('/seed', '世界种子', ['查询世界种子']);
    if (/列出玩家|在线玩家|玩家列表/.test(clean)) return finish('/list', '玩家列表', ['列出在线玩家']);
    if (/重载|重新加载/.test(clean)) return finish('/reload', '重载', ['重新加载数据包（需管理员）']);
    if (/保存世界|保存游戏|保存存档/.test(clean)) return finish('/save-all', '保存世界', ['保存整个世界']);
    if (/关闭服务器|关服|停止服务器/.test(clean)) return finish('/stop', '关闭服务器', ['保存并关闭服务器']);
    if (/踢出|踢掉/.test(clean)) { const nm = clean.match(/玩家\s*([A-Za-z0-9_]{2,16})/) || clean.match(/([A-Za-z0-9_]{2,16})/); if (nm) return finish(`/kick ${nm[1]}`, '踢出玩家', [`把玩家 ${nm[1]} 踢出服务器`]); }
    if (/封禁/.test(clean)) { const nm = clean.match(/玩家\s*([A-Za-z0-9_]{2,16})/) || clean.match(/([A-Za-z0-9_]{2,16})/); if (nm) return finish(`/ban ${nm[1]}`, '封禁玩家', [`封禁玩家 ${nm[1]}`]); }
    if (/解封/.test(clean)) { const nm = clean.match(/玩家\s*([A-Za-z0-9_]{2,16})/) || clean.match(/([A-Za-z0-9_]{2,16})/); if (nm) return finish(`/pardon ${nm[1]}`, '解封玩家', [`解除玩家 ${nm[1]} 的封禁`]); }
    if (/管理员|管理权限|op权限/.test(clean) && /给|授予|给予/.test(clean)) { const nm = clean.match(/玩家\s*([A-Za-z0-9_]{2,16})/); if (nm) return finish(`/op ${nm[1]}`, '授予管理员', [`把玩家 ${nm[1]} 设为管理员`]); }

    // ---------- 28. 给予物品（最后兜底常见句式） ----------
    if (/给|给予|发给|送给|塞给/.test(clean)) {
      const it = findItem();
      if (it) {
        const target = findTarget(clean, '@p');
        const noName = clean.replace(/玩家\s*[A-Za-z_][A-Za-z0-9_]{1,15}/g, '').replace(/@[aeprscvi](?:\[[^\]]*\])?/g, '');
        const cm = noName.match(/(\d+)\s*(?:个|件|把|块|颗|只|组|份|根|瓶|张|条|套)?/) || noName.match(/(\d+)/);
        const count = cm ? cm[1] : null;
        const cmd = `/give ${target} minecraft:${it.id}${count ? ' ' + count : ''}`;
        return finish(cmd, '给予物品', [`目标：${target}`, `物品：${it.zh} → minecraft:${it.id}`, count ? `数量：${count}` : '数量：默认 1 个']);
      }
      // 给的是效果但上面没命中
      const eff = findEffect();
      if (eff) {
        const target = findTarget(clean, '@s');
        return finish(`/effect give ${target} minecraft:${eff.id} 30`, '状态效果', [`目标：${target}`, `效果：${eff.zh} → minecraft:${eff.id}`, '时长默认 30 秒']);
      }
    }

    // ---------- 兜底：结合已识别词条给出建议 ----------
    const sug = [];
    if (words.some(w => w.cat === '物品 / 方块')) sug.push('/give');
    if (words.some(w => w.cat === '生物 / 实体')) sug.push('/summon', '/kill');
    if (words.some(w => w.cat === '状态效果')) sug.push('/effect');
    if (words.some(w => w.cat === '附魔')) sug.push('/enchant');
    return {
      ok: false, mode: 'cmd', input: rawInput, words,
      error: '没能把这句中文直接写成指令。',
      notes: words.length ? ['已识别词条：' + words.map(w => `${w.zh}（${w.id}）`).join('、') + '。试试更明确的句式，例如「给最近的玩家 64 个钻石」。'] : ['试试这些句式：「给最近的玩家 64 个钻石」「把最近的玩家传送到 0 100 0」「关闭死亡不掉落」「给予最近的玩家 30 秒速度 2 级」。'],
      suggestedFamilies: [...new Set(sug)]
    };
  }

  // ================= 词典条目（给 UI 用） =================
  const DICT_ENTRIES = [];
  for (const [id, zh] of Object.entries(ITEM)) DICT_ENTRIES.push({ id, zh, cat: 'item', catName: '物品 / 方块' });
  for (const [id, zh] of Object.entries(ENTITY)) DICT_ENTRIES.push({ id, zh, cat: 'entity', catName: '生物 / 实体' });
  for (const [id, zh] of Object.entries(EFFECT)) DICT_ENTRIES.push({ id, zh, cat: 'effect', catName: '状态效果' });
  for (const [id, zh] of Object.entries(ENCHANT)) DICT_ENTRIES.push({ id, zh, cat: 'enchant', catName: '附魔' });
  for (const [id, zh] of Object.entries(RULE_LIST)) DICT_ENTRIES.push({ id, zh, cat: 'gamerule', catName: '游戏规则' });
  for (const [id, zh] of Object.entries(STRUCTURE)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '结构 / 群系' });
  for (const [id, zh] of Object.entries(BIOME)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '结构 / 群系' });
  for (const [id, zh] of Object.entries(PARTICLE)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '粒子 / 声音' });
  for (const [id, zh] of Object.entries(SOUND_ZH)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '粒子 / 声音' });
  for (const [id, zh] of Object.entries(DAMAGE_TYPE)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '伤害 / 属性' });
  for (const [id, zh] of Object.entries(ATTRIBUTE)) DICT_ENTRIES.push({ id, zh, cat: 'misc', catName: '伤害 / 属性' });

  const CAT_OPTS = [
    { id: 'all', name: '全部' },
    { id: 'item', name: '物品 / 方块' },
    { id: 'entity', name: '生物 / 实体' },
    { id: 'effect', name: '状态效果' },
    { id: 'enchant', name: '附魔' },
    { id: 'gamerule', name: '游戏规则' },
    { id: 'misc', name: '结构 / 粒子 / 属性' }
  ];

  const API = { toChinese, toCommand, lookupWord, DICT_ENTRIES, CAT_OPTS, DICT: { ITEM, ENTITY, EFFECT, ENCHANT, GAMERULE, STRUCTURE, BIOME, PARTICLE } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  global.MC_TRANSLATOR = API;

})(typeof window !== 'undefined' ? window : globalThis);
