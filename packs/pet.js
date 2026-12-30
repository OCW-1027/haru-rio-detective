/* == data/pet-data.js == */
/* data/pet-data.js — コラドンと なかまたち の データ (engine/pet.js)
 * food: [id, 絵, 名前, ねだん, おなか, ごきげん, 産地などの 一言, クイズの 答え(県など), クイズ文(あれば)]
 * trip: { id, name, img, cost, need(正解の 数), sv: [絵, おみやげ], fact, q: [問い, [正解, 誤, 誤, 誤]] }
 */
const PET = {
  food: [
    ['rice', '🍙', 'おにぎり', 5, 30, 4, '米は 新潟県と 北海道が 1位を あらそって いる。', '', ''],
    ['bread', '🍞', '食パン', 5, 28, 4, '国内の 小麦の 半分以上は 北海道で とれる。でも 使う 小麦の 8割以上は 輸入。', '北海道', '国内で 小麦が いちばん 多く とれるのは?'],
    ['apple', '🍎', 'りんご', 6, 18, 8, 'りんごの 約6割は 青森県で とれる。', '青森県', 'りんごが いちばん 多く とれる 県は?'],
    ['mikan', '🍊', 'みかん', 6, 16, 8, 'みかんは あたたかい 地方の 果物。和歌山・愛媛・静岡が 上位。', '和歌山県', 'みかんが いちばん 多く とれる 県は?'],
    ['grape', '🍇', 'ぶどう', 8, 14, 11, '山梨県の 甲府盆地は 扇状地。水はけが よく、昼と 夜の 気温差が 大きい。', '山梨県', 'ぶどうが いちばん 多く とれる 県は?'],
    ['peach', '🍑', 'もも', 8, 14, 11, 'ももは 山梨県・福島県・長野県が 上位。', '山梨県', 'ももが いちばん 多く とれる 県は?'],
    ['berry', '🍓', 'いちご', 9, 12, 13, 'いちごは 栃木県が 50年以上 日本一。', '栃木県', 'いちごが いちばん 多く とれる 県は?'],
    ['cherry', '🍒', 'さくらんぼ', 10, 10, 14, 'さくらんぼの 約7割は 山形県で とれる。', '山形県', 'さくらんぼが いちばん 多く とれる 県は?'],
    ['melon', '🍈', 'メロン', 12, 18, 14, 'メロンは 茨城県が 1位。大消費地の 東京に 近い 近郊農業。', '茨城県', 'メロンが いちばん 多く とれる 県は?'],
    ['suika', '🍉', 'すいか', 9, 20, 11, 'すいかは 熊本県が 1位。春から 出荷する。', '熊本県', 'すいかが いちばん 多く とれる 県は?'],
    ['biwa', '🟠', 'びわ', 9, 12, 13, 'びわは 長崎県が 日本一。茂木びわが 有名。', '長崎県', 'びわが いちばん 多く とれる 県は?'],
    ['lemon', '🍋', 'レモン', 6, 8, 5, '国産の レモンは 広島県が 半分くらい。瀬戸内は 雨が 少なく あたたかい。', '広島県', '国産の レモンが いちばん 多く とれる 県は?'],
    ['corn', '🌽', 'とうもろこし', 7, 22, 7, 'とうもろこし (スイートコーン) は 北海道が 1位。畑作の さかんな 十勝平野。', '北海道', 'スイートコーンが いちばん 多く とれるのは?'],
    ['potato', '🥔', 'じゃがバター', 7, 28, 7, 'じゃがいもの 約8割は 北海道。長崎県も 春と 秋の 2回 とれる 有名な 産地。', '北海道', 'じゃがいもが いちばん 多く とれるのは?'],
    ['imo', '🍠', 'やきいも', 8, 28, 9, 'さつまいもは シラス台地の 鹿児島県と、茨城県が 上位。', '', ''],
    ['tomato', '🍅', 'トマト', 6, 14, 5, 'トマトは 熊本県が 1位。八代平野の ハウスさいばい。', '熊本県', 'トマトが いちばん 多く とれる 県は?'],
    ['nasu', '🍆', 'なすの 料理', 8, 20, 6, '高知県は 冬でも あたたかい 気候と ハウスで 早く 出荷する 促成さいばい。', '高知県', 'なすが いちばん 多く とれる 県は?'],
    ['lettuce', '🥬', 'サラダ', 6, 14, 4, '長野県の 高原では 夏の すずしさを 生かして レタスを 作る (抑制さいばい)。', '長野県', 'レタスが いちばん 多く とれる 県は?'],
    ['nuts', '🥜', 'らっかせい', 6, 14, 6, 'らっかせいの 約8割は 千葉県。', '千葉県', 'らっかせいが いちばん 多く とれる 県は?'],
    ['milk', '🥛', '牛乳', 5, 14, 5, '生乳の 半分以上は 北海道。関東では 栃木県も さかん。', '北海道', '生乳が いちばん 多く とれるのは?'],
    ['tea', '🍵', 'お茶', 5, 4, 8, 'お茶は 静岡県と 鹿児島県で 全国の 約7割。', '', ''],
    ['oyster', '🦪', 'かき', 14, 22, 12, 'かきの 養しょくは 広島県が 約6割。2位は 宮城県。', '広島県', 'かきの 養しょくが いちばん 多い 県は?'],
    ['unagi', '🍱', 'うな重', 20, 40, 18, '養しょく うなぎは 鹿児島県が 1位。愛知県・宮崎県が つづく。', '鹿児島県', '養しょく うなぎが いちばん 多い 県は?'],
    ['aji', '🐟', 'あじの 塩焼き', 10, 26, 8, 'まあじの 水あげは 長崎県が 1位。対馬海流が 流れる 好漁場。', '長崎県', 'まあじの 水あげが いちばん 多い 県は?'],
    ['sushi', '🍣', 'おすし', 18, 36, 18, 'まぐろは 静岡県の 焼津港などに 遠洋漁業の 船が 水あげする。', '', ''],
    ['champon', '🍜', 'ちゃんぽん', 15, 40, 15, 'ちゃんぽんは 明治時代に 長崎の 中華料理店が 留学生の ために 考えた 料理。', '長崎県', 'ちゃんぽんが 生まれた 県は?'],
    ['curry', '🍛', 'カレーライス', 14, 40, 13, 'カレーの スパイスは インドから イギリスを 通って 明治時代の 日本に 来た。', '', ''],
    ['banana', '🍌', 'バナナ', 5, 18, 6, '日本の バナナは ほとんど 輸入。いちばん 多いのは フィリピンから。', 'フィリピン', '日本が バナナを いちばん 多く 輸入して いる 国は?'],
    ['choco', '🍫', 'チョコレート', 9, 10, 16, '原料の カカオ豆は 西アフリカの コートジボワールが 世界一。', 'コートジボワール', 'カカオ豆の 生産が 世界一の 国は?'],
    ['castella', '🍰', 'カステラ', 12, 16, 18, 'カステラは 16世紀に ポルトガルから 長崎に 伝わった 南蛮菓子。', 'ポルトガル', 'カステラを 日本に 伝えた 国は?'],
    ['ice', '🍨', 'アイス', 8, 8, 16, '氷に 塩を まぜると 0度より 低く なる。昔は これで アイスを 作った。', '', ''],
    ['dango', '🍡', 'だんご', 8, 16, 13, '春の お花見、秋の お月見。だんごは 米の 粉で 作る。', '', ''],
  ],
  // 服: 値段 (絵は PetArt.I)
  wear: [
    ['ribbon', 'リボン', 80], ['knit', 'ニットぼう', 90], ['straw', '麦わらぼうし', 90], ['beret', 'ベレーぼう', 100], ['flower', '花かんむり', 120], ['chef', 'コックぼう', 120], ['cap', 'パイロットぼう', 150], ['safari', '探検ぼうし', 150], ['helmet', 'ヘルメット', 130], ['santa', 'サンタぼうし', 160], ['phones', 'ヘッドホン', 180], ['grad', '博士の ぼうし', 200], ['deer', '名探偵ぼうし', 220], ['silk', 'シルクハット', 220], ['kabuto', 'かぶと', 280], ['crown', '王かん', 400],
    ['glasses', 'めがね', 80], ['shades', 'サングラス', 110], ['monocle', '片めがね', 130], ['goggles', 'ゴーグル', 120],
    ['scarf', 'マフラー', 90], ['bowtie', 'ちょうネクタイ', 80], ['bell', 'すず', 70], ['medal', '金メダル', 260],
    ['cape', '赤い マント', 180], ['pack', 'リュック', 150], ['bee', 'みつばちの はね', 160], ['wings', '天使の はね', 380],
    ['balloon', 'ふうせん', 60], ['onigiri', 'おにぎり', 50], ['lantern', 'ランタン', 110], ['lens', '虫めがね', 120], ['book', '魔法の 本', 130], ['camera', 'カメラ', 160], ['tuba', 'ラッパ', 140], ['sunny', 'お天気ステッキ', 200], ['wand', '星の つえ', 240], ['sword', 'ゆうしゃの けん', 300],
  ],
  // 家具: [id, 絵, 名前, ねだん, w かべ / f ゆか]
  furn: [
    ['plant', '🪴', '観葉植物', 60, 'f'], ['chair', '🪑', 'いす', 60, 'f'], ['teddy', '🧸', 'ぬいぐるみ', 90, 'f'], ['sofa', '🛋️', 'ソファ', 160, 'f'], ['tv', '📺', 'テレビ', 180, 'f'], ['piano', '🎹', 'ピアノ', 240, 'f'], ['scope', '🔭', '天体望遠鏡', 260, 'f'], ['globe', '🌍', '地球儀', 150, 'f'], ['fish', '🐠', '金魚ばち', 120, 'f'], ['tent', '⛺', 'テント', 200, 'f'], ['drum', '🥁', 'たいこ', 140, 'f'], ['tree', '🎄', 'クリスマス ツリー', 220, 'f'], ['kadomatsu', '🎍', '門松', 120, 'f'], ['robot', '🤖', 'ロボット', 280, 'f'], ['rocket', '🚀', 'ロケット', 320, 'f'],
    ['pic', '🖼️', '絵', 80, 'w'], ['clock', '🕰️', '時計', 90, 'w'], ['map', '🗺️', '世界地図', 110, 'w'], ['koi', '🎏', 'こいのぼり', 120, 'w'], ['lantern2', '🏮', 'ちょうちん', 70, 'w'], ['kite', '🪁', 'たこ', 70, 'w'], ['wreath', '💐', '花かざり', 80, 'w'], ['moon', '🌙', '月の ライト', 130, 'w'], ['chime', '🎐', '風りん', 80, 'w'], ['trophy', '🏆', 'トロフィーだな', 200, 'w'],
  ],
  room: [['lib', '知の 図書館', 0], ['sky', '空の 上', 150], ['wood', '精霊の 森', 150], ['wa', '和室', 180], ['sea', '海の 中', 220], ['snow', '雪の 山', 220], ['sweet', 'おかしの 家', 260], ['space', '宇宙ステーション', 300]],
  trip: [
    { id: 'kyushu', name: '九州', img: 's2/japan/reg_kyushu', cost: 20, need: 8, sv: ['🍠', 'さつまいもの キーホルダー'], fact: '阿蘇山には 世界でも 大きい カルデラが ある。火山が 多く、地熱発電が さかん。', q: ['火山の ふん火で できた 大きな くぼ地を 何と いう?', ['カルデラ', '扇状地', '三角州', 'リアス海岸']] },
    { id: 'shikoku', name: '四国', img: 's2/japan/reg_shikoku', cost: 20, need: 8, sv: ['🍜', 'うどんの マグネット'], fact: '香川県は 1年を 通して 雨が 少なく、ため池が 多い。', q: ['香川県に ため池が 多い 理由は?', ['雨が 少ないから', '雨が 多すぎるから', '雪どけ水が 多いから', '海より 低いから']] },
    { id: 'chugoku', name: '中国地方', img: 's2/japan/reg_chugoku', cost: 20, need: 8, sv: ['🍁', 'もみじの しおり'], fact: '広島湾では かきの 養しょくが さかん。山から 流れる 栄養が かきを 育てる。', q: ['かきの 養しょくが 日本一の 県は?', ['広島県', '岡山県', '山口県', '鳥取県']] },
    { id: 'kinki', name: '近畿', img: 's2/japan/reg_kinki', cost: 25, need: 10, sv: ['🦌', 'しかの 置き物'], fact: '琵琶湖は 日本一 大きい 湖。水は 淀川に なって 大阪湾へ 流れる。', q: ['琵琶湖が ある 県は?', ['滋賀県', '京都府', '奈良県', '三重県']] },
    { id: 'chubu', name: '中部', img: 's2/japan/reg_chubu', cost: 25, need: 10, sv: ['🗻', '富士山の スノードーム'], fact: '飛驒・木曽・赤石の 3つの 山脈は「日本アルプス」と よばれる。', q: ['日本アルプスに 入らない 山脈は?', ['奥羽山脈', '飛驒山脈', '木曽山脈', '赤石山脈']] },
    { id: 'kanto', name: '関東', img: 's2/japan/reg_kanto', cost: 25, need: 10, sv: ['🗼', 'タワーの もけい'], fact: '関東平野は 日本一 広い 平野。火山灰の 関東ローム層が 積もって いる。', q: ['関東平野を 流れ、流域面積が 日本一の 川は?', ['利根川', '信濃川', '石狩川', '北上川']] },
    { id: 'tohoku', name: '東北', img: 's2/japan/reg_tohoku', cost: 25, need: 10, sv: ['🍎', 'りんごの すず'], fact: '三陸海岸は リアス海岸。沖で 暖流と 寒流が ぶつかり、よい 漁場に なる。', q: ['三陸沖で ぶつかる 2つの 海流は?', ['黒潮と 親潮', '対馬海流と リマン海流', '黒潮と 対馬海流', '親潮と リマン海流']] },
    { id: 'hokkaido', name: '北海道', img: 's2/japan/reg_hokkaido', cost: 30, need: 12, sv: ['🐻', '木ぼりの くま'], fact: '十勝平野では 大きな 畑で 小麦・てんさい・じゃがいもを 輪作する。', q: ['同じ 畑で 作る 物を 毎年 かえる 農業の やり方は?', ['輪作', '二期作', '二毛作', '促成さいばい']] },
    { id: 'seoul', name: 'ソウル (韓国)', img: 'world/cities/seoul', cost: 35, need: 12, sv: ['🥢', 'きれいな はし'], fact: '韓国の 文字 ハングルは 15世紀に 世宗大王が 作らせた。', q: ['韓国の 文字の 名前は?', ['ハングル', 'アルファベット', 'かんじ', 'アラビア文字']] },
    { id: 'beijing', name: '北京 (中国)', img: 'world/cities/beijing', cost: 35, need: 12, sv: ['🐼', 'パンダの 人形'], fact: '万里の長城は 北の 遊牧民の しん入を 防ぐ ために 作られた。', q: ['日本の いちばんの 貿易相手国は?', ['中国', 'ブラジル', 'フランス', 'エジプト']] },
    { id: 'bangkok', name: 'バンコク (タイ)', img: 'world/cities/bangkok', cost: 40, need: 12, sv: ['🐘', 'ぞうの 置き物'], fact: 'タイは 米の 輸出が 世界でも 多い 国。チャオプラヤ川の 平野で 作る。', q: ['タイの 首都は?', ['バンコク', 'ハノイ', 'マニラ', 'ジャカルタ']] },
    { id: 'singapore', name: 'シンガポール', img: 'world/cities/singapore', cost: 40, need: 12, sv: ['🦁', 'ライオンの コイン'], fact: '赤道の すぐ 近く。1年中 夏で、午後に 強い 雨 (スコール) が ふる。', q: ['赤道は 緯度 何度?', ['0度', '90度', '35度', '180度']] },
    { id: 'sydney', name: 'シドニー (オーストラリア)', img: 'world/cities/sydney', cost: 45, need: 14, sv: ['🐨', 'コアラの ぬいぐるみ'], fact: '南半球なので、日本が 冬の とき シドニーは 夏。サンタが 夏に 来る。', q: ['日本が 鉄鉱石を いちばん 多く 輸入して いる 国は?', ['オーストラリア', 'インド', 'カナダ', 'イギリス']] },
    { id: 'delhi', name: 'デリー (インド)', img: 'world/cities/delhi', cost: 45, need: 14, sv: ['🪔', 'ランプ'], fact: '数字の「0」の 考え方は 古代 インドで 生まれた。', q: ['人口が 世界一 多い 国は (2023年から)?', ['インド', '中国', 'アメリカ', 'ロシア']] },
    { id: 'cairo', name: 'カイロ (エジプト)', img: 'world/cities/cairo', cost: 50, need: 14, sv: ['🐫', 'らくだの 置き物'], fact: 'エジプト文明は ナイル川の めぐみで 栄えた。', q: ['エジプトを 流れる 川は?', ['ナイル川', 'アマゾン川', 'ガンジス川', 'ミシシッピ川']] },
    { id: 'nairobi', name: 'ナイロビ (ケニア)', img: 'world/cities/nairobi', cost: 50, need: 14, sv: ['🦒', 'きりんの 木ぼり'], fact: '標高 約1700m の 高原に あるので、赤道に 近くても すずしい。', q: ['標高が 100m 高く なると 気温は およそ?', ['0.6度 下がる', '0.6度 上がる', '6度 下がる', '変わらない']] },
    { id: 'paris', name: 'パリ (フランス)', img: 'world/cities/paris', cost: 55, need: 15, sv: ['🥐', 'クロワッサンの クッション'], fact: 'エッフェル塔は 1889年の 万国博覧会の ために 建てられた。', q: ['ヨーロッパの 国々が 使う 共通の お金は?', ['ユーロ', 'ドル', 'ポンド', 'ウォン']] },
    { id: 'london', name: 'ロンドン (イギリス)', img: 'world/cities/london', cost: 55, need: 15, sv: ['🎡', '観らん車の オルゴール'], fact: 'グリニッジ天文台を 通る 線が 経度 0度。世界の 時刻の 基準。', q: ['日本の 標準時の 経線は?', ['東経 135度', '東経 0度', '西経 135度', '東経 90度']] },
    { id: 'rome', name: 'ローマ (イタリア)', img: 'world/cities/rome', cost: 55, need: 15, sv: ['🏛️', 'コロッセオの もけい'], fact: '古代 ローマの コンクリートは 2000年 たった 今も 残って いる。', q: ['ローマ数字の X は いくつ?', ['10', '5', '50', '100']] },
    { id: 'reykjavik', name: 'レイキャビク (アイスランド)', img: 'world/cities/reykjavik', cost: 60, need: 16, sv: ['🌌', 'オーロラの びん'], fact: '火山の 島。地面の 熱で 発電し、家も あたためる。', q: ['地面の 熱を 使う 発電は?', ['地熱発電', '火力発電', '風力発電', '水力発電']] },
    { id: 'newyork', name: 'ニューヨーク (アメリカ)', img: 'world/cities/newyork', cost: 60, need: 16, sv: ['🗽', '自由の 女神'], fact: '国際連合の 本部が ある。自由の女神は フランスからの おくり物。', q: ['国際連合の 本部が ある 都市は?', ['ニューヨーク', 'ジュネーブ', 'パリ', 'ワシントン D.C.']] },
    { id: 'rio', name: 'リオデジャネイロ (ブラジル)', img: 'world/cities/rio', cost: 65, need: 18, sv: ['☕', 'コーヒー豆の びん'], fact: 'ブラジルは コーヒー豆の 生産が 世界一。地球で 日本の ほぼ 反対がわ。', q: ['コーヒー豆の 生産が 世界一の 国は?', ['ブラジル', 'ベトナム', 'コロンビア', 'エチオピア']] },
  ],
  // できごと: [文, [[えらぶ, けっか, { c コイン, j ごきげん, f たべもの }], …]]
  ev: [
    ['まどの 外に にじが 出て いる! {n}が 走って きた。', [['いっしょに 見る', 'にじは 太陽を せなかに して 見える。雨つぶが 光を 分けて いるんだって。', { j: 20 }], ['写真を とる', 'きれいに とれた! かべに かざろう。', { j: 15, c: 5 }]]],
    ['{n}が 図書館で しおりを 拾った。「だれの だろう?」', [['とどける', 'コラリンの しおりだった! お礼に だんごを もらった。', { j: 10, f: 'dango' }], ['名前を さがす', 'うらに「コラリン」と 書いて あった。', { j: 10, c: 10 }]]],
    ['雨が ふって きた。{n}は かさを 持って いない!', [['葉っぱを かさに する', 'ふきの 葉は 本当に かさに なる。ぬれなかったよ。', { j: 20 }], ['雨の 中で おどる', 'びしょぬれ! でも とっても 楽しそう。', { j: 25 }]]],
    ['コラドンが あそびに 来た!「ぼくの 小さい ころに そっくりだ!」', [['いっしょに おやつ', '3人で カステラを 食べた。', { j: 15, f: 'castella' }], ['むかしの 話を 聞く', '「ぼくも 計算ミスを よく したんだ。見直しを 始めたら 直ったよ」', { j: 15, c: 10 }]]],
    ['シロが ノートを 見せて くれた。「まちがいを 書くと、つぎは まちがえないんだ」', [['まねして 書く', 'まちがいノートは 宝物だね。', { j: 10, c: 10 }], ['絵を かき足す', '{n}の 絵で ノートが 楽しく なった!', { j: 20 }]]],
    ['森から 変な 音が する…「ぽこ、ぽこ」', [['見に 行く', 'どろの 中から 温泉が わいて いた! 地面の 下に 熱が あるんだね。', { j: 20 }], ['待って みる', '小さな かえるが 出て きて おじぎを した。', { j: 15, c: 5 }]]],
    ['{n}が 大きな 紙ひこうきを 作った。どこへ 飛ばす?', [['山の 上から', '遠くの 町まで 飛んで、お手紙と いちごが 返って きた!', { j: 15, f: 'berry' }], ['まどから', 'くるりと 回って 頭に もどって きた。大わらい!', { j: 25 }]]],
    ['夜、流れ星が 見えた!', [['ねがいごとを する', '「もっと いろんな ことを 知りたい!」', { j: 20 }], ['正体を 調べる', '流れ星は、宇宙の ちりが 大気と ぶつかって 光る もの。', { j: 10, c: 10 }]]],
    ['お店の おじさんが こまって いる。「えん筆 12本で 960円。1本 いくらかな?」', [['80円', '正解! お礼の コインを もらった。', { c: 20, j: 10 }], ['90円', 'うーん、90 × 12 = 1080。80円だったね。', { j: 5 }]]],
    ['{n}の 前に ふしぎな とびら。「合言葉は 7 × 8 + 4」', [['60', 'ギィ… とびらの 中には お菓子!', { f: 'choco', j: 10 }], ['84', '× を 先に 計算すると 60 だよ。', { j: 5 }]]],
    ['ちょうちょが {n}の つのに とまった。', [['じっと する', 'ちょうの 足は 6本。むねから 出て いるよ。', { j: 20 }], ['そっと はなす', '花の 方へ 飛んで 行った。', { j: 15 }]]],
    ['花の たねを もらった。どこに うえる?', [['日なた', '芽が 出た! 芽が 出るには 水・空気・ちょうどよい 温度が いる。', { j: 20 }], ['日かげ', '発芽には 光は いらない ものが 多い。あとで 日なたに 出そう。', { j: 15 }]]],
    ['コラリンから 手紙。「さむい 日は 手洗いを わすれずに」', [['手を 洗う', 'ぴかぴか! {n}も まねを した。', { j: 15 }], ['返事を 書く', '字を ほめられたよ。', { j: 10, c: 10 }]]],
    ['{n}が かくれんぼを したい みたい。', [['10 数える', 'カーテンの 下から つのが 見えて いた!', { j: 25 }], ['いっしょに かくれる', 'だれも さがしに 来ない… 2人で わらった。', { j: 20 }]]],
    ['市場で くじ引き! どの はこ?', [['赤い はこ', 'りんごが 入って いた!', { f: 'apple', j: 10 }], ['青い はこ', 'コインが 入って いた!', { c: 15, j: 5 }]]],
    ['空に へんな 雲。モコモコ 高く のびて いる。', [['家に 入る', '入道雲 (積乱雲) だ! すぐに 雷と 大雨。よい はんだん!', { c: 15, j: 10 }], ['ながめる', 'ゴロゴロ! あわてて 帰った。積乱雲は 雷雨の サイン。', { j: 10 }]]],
    ['{n}が ピアノで 1つの 音を 見つけた。', [['いっしょに うたう', 'ドレミの うたに なった!', { j: 25 }], ['げんを のぞく', '短い げんほど 高い 音が 出るね。', { j: 15, c: 5 }]]],
    ['月が まんまる! 今日は 満月かな。', [['お月見を する', '満月は 夕方に 東から のぼり、真夜中に 南に 来る。', { f: 'dango', j: 10 }], ['絵を かく', '月の うさぎも かいたよ。', { j: 20 }]]],
    ['迷子の 小鳥が いた。', [['いっしょに 巣を さがす', '高い 木の 上に あった! お母さん鳥が お礼を 言った。', { j: 25 }], ['水を あげる', '元気に なって 飛んで いった。', { j: 20 }]]],
    ['{n}が 英語で あいさつ!「How are you?」', [["I'm great!", '"Me too!" と とびはねた。', { j: 20 }], ['So-so.', '"Let\'s play!" と さそって くれた。', { j: 20 }]]],
    ['海岸で まるい 石を 見つけた。', [['集める', '川を 流れる 間に 角が けずれて まるく なったんだね。', { j: 15, c: 5 }], ['水切りを する', 'ぴょん ぴょん ぴょん! 3回 はねた。', { j: 25 }]]],
    ['お祭りの 太鼓が 聞こえる。', [['行って みる', 'わたあめと やきいもを 食べた!', { f: 'imo', j: 15 }], ['おうちで まねする', 'なべを たたいて 大合奏!', { j: 25 }]]],
  ],
  // ひとこと: s = 場面
  talk: {
    base: ['ねえねえ、今日は 何を 見つけたの?', 'つのが ピンと すると、何か ひらめきそう!', 'おなかの ひこうきマーク、かっこいいでしょ?', 'いつか いっしょに 世界を 飛びたいな。', '知らない ことが あるって、わくわくするね。', 'ハルは すごいなあ。', '図書館の においって すき。', 'きみと いると 楽しい!', '今日の 空は どんな 雲かな?', 'まちがえても だいじょうぶ。そこが 宝物!', 'ぼく、9の だんが すき。', 'ゆっくり 読むと、答えが かくれて いるよ。', 'たしかめ算って、たからさがし みたい。', 'おひるね しよっかな…', 'きょうの おやつは なあに?'],
    baby: ['ばぶ!', 'ぴこっ!', 'きゃっ きゃっ!', 'まんま〜', 'ぷう?', 'ころころ…'],
    hun: ['おなか すいたな…', 'ぐうう。おなかの 音だ!', 'なにか 食べたいな。'],
    dirt: ['どろんこ! おふろに 入りたいな。', 'せなかが かゆい〜'],
    bore: ['あそぼう あそぼう!', 'おでかけ したいな。'],
    pat: ['えへへ', 'くすぐったい!', 'もっと なでて!', 'うれしいな!', 'つのは やさしく してね', 'ぽかぽか するね'],
    back: ['おかえり! よく ねて いたから 元気だよ。', 'あっ、来た! ゆめの 中で いっしょに 飛んで いたよ。', 'おはよう! いっぱい ねむったよ。'],
    study: ['きのう {k}問も 正解したんだね! すごい!', 'きのうの {k}問、ずっと 見て いたよ。', '{k}問 正解! その 力が ぼくの 元気に なるんだ。'],
    fruit: ['もぐもぐ… 頭が きらきら する!', '知しきの 味が する!', 'せが のびた 気が する!'],
    like: ['これ だいすき!!', 'わあ! いちばん すきな やつ!'],
    dis: ['うーん… ちょっと 苦手かも。でも 食べる!'],
    full: ['もう おなか いっぱい!'],
    night: ['むにゃ… 3.14159…', 'すう… すう…', 'むにゃ… もう 食べられない…'],
  },
  // なかまの 精霊 (パートナー・おきゃく): [名前, からだの 色, マーク, 向き, もよう, 姿, ひとこと]
  pals: [
    ['ルルン', '#ff9fc0', '#ffffff', 1, 'heart', 'eng+jp', 'うたが 大すき! いっしょに うたおう。'], ['ソラ', '#8fc8ff', '#ffffff', -1, 'dot', 'math+sci', '宇宙の ことなら まかせて。'], ['モカ', '#c89a6a', '#fff1d8', 1, '', 'jp', '本を 読むと 時間を わすれちゃう。'], ['ミント', '#a8e6a1', '#ffffff', -1, 'stripe', 'sci', '実験は 失敗してからが おもしろい!'],
    ['コハク', '#ffb65c', '#7a3a12', 1, 'star', 'soc', '地図が あれば どこへでも。'], ['ユキ', '#e8f2fb', '#5a9ed8', -1, 'dot', 'sci+soc', 'あしたの 天気、当てて みせるよ。'], ['スミレ', '#9a8af0', '#ffe07a', 1, 'star', 'math', '数字には せいかくが あるの。'], ['アカネ', '#ff7f6e', '#ffffff', -1, 'heart', 'eng+soc', 'Hello! 世界は 広いよ。'],
    ['ノワ', '#8a92a8', '#ffd84a', 1, 'stripe', 'jp+soc', 'その 事件、もう 解けて いる。'], ['カイ', '#4fc3c9', '#ffffff', -1, 'stripe', 'eng+sci', '海の 底は まだ なぞだらけ。'], ['ヒナ', '#ffe58a', '#ff8a4a', 1, 'dot', 'jp+sci', 'いたい ところは ありませんか?'], ['リク', '#b5d46a', '#ffffff', -1, 'star', 'math+soc', '強い 橋の 形、知ってる?'],
  ],
  // おやつ (それ以外は ごはん)。食べた あとは 歯みがき
  snack: ['mikan', 'grape', 'peach', 'berry', 'cherry', 'melon', 'suika', 'biwa', 'lemon', 'apple', 'banana', 'choco', 'castella', 'ice', 'dango', 'tea', 'milk', 'nuts'],
  // せいかく (こどもに なった ときに 決まる): 名前・どんな 子・ひとこと
  pers: {
    math: ['きちょうめん', '数えるのが 大すき', ['階段の 数、ぜんぶで 24だん あったよ。', '1、2、3… よし、ぴったり!', '半分こ、きっちり 同じに しよう。', '時計の 針って きれいだね。']],
    sci: ['しりたがり', '「なんで?」が 口ぐせ', ['なんで 空は 青いの?', 'これ、まぜたら どう なる?', 'アリの 行列、ずっと 見て いたいな。', 'なんで なんで なんで?']],
    jp: ['ロマンチスト', '物語と 言葉が 大すき', ['夕やけって、手紙 みたい。', '今日の 気持ちを ひとことで 言うと…「ふわふわ」!', 'つづきが 気に なって ねむれない!', 'きれいな 言葉を 見つけたよ。']],
    soc: ['ぼうけんずき', '知らない 場所へ 行きたい', ['あの 山の むこうには 何が あるかな?', '地図を 見ると わくわくする!', 'つぎは どこの 町に 行く?', '探検に しゅっぱつ!']],
    eng: ['おしゃべり', 'だれとでも 友だち', ['Hello! Nice to see you!', 'ねえ 聞いて 聞いて!', 'See you later, alligator!', '友だち 100人 できるかな?']],
    good: ['しっかりもの', 'お手本に なる 子', ['くつを そろえて おいたよ。', 'やくそくは ちゃんと 守るよ!', '先に かたづけて から 遊ぼう。', '手つだう ことは ある?']],
    love: ['あまえんぼう', 'なでられるのが 大すき', ['もうちょっと そばに いて?', 'ぎゅーって して!', 'きみの となりが いちばん!', 'なでて なでて〜']],
    slow: ['のんびりや', 'いつも マイペース', ['ゆっくり 行こうよ〜', '雲を 見てたら お昼に なっちゃった。', 'あわてない、あわてない。', 'ふわぁ… いい 天気。']],
    fun: ['おちゃめ', 'いたずらが 大すき', ['ばあ! おどろいた?', 'くつしたを かくしたの、だーれだ?', 'へんな 顔 できるよ! べろべろ〜', 'ひみつの 合言葉は「コラドン」!']],
  },
  // よびだし: わがまま → やさしく ちゅうい / いいこと → ほめる
  wag: ['おなか いっぱいなのに「おやつ! おやつ!」と さわいで いる。', 'おもちゃを 出しっぱなしに して いる。', 'まどに らくがきを して いる!', '「おふろ いやだー!」と にげまわって いる。', '夜なのに「まだ ねない!」と とびはねて いる。', '本を さかさまに つんで あそんで いる。', 'よんだのに 知らん ぷりを して いる。'],
  good: ['自分で おもちゃを かたづけた!', '「いただきます」を 大きな 声で 言えた!', 'お花に 水を あげて いる。', '小さな 虫を そっと 外に にがして あげた。', '「ありがとう」を 自分から 言えた!', 'まちがえた 計算に もう一度 ちょうせんして いる。', 'おとしものを とどけて くれた。'],
  // びょうき: [絵, 名前, せつめい, なおった ときの 一言]
  ill: { cold: ['🤧', 'かぜ', '体が ウイルスと たたかって いる。あたたかく して 休もう。', '手洗いと すいみんは かぜの よぼうに なるよ。'], tooth: ['🦷', '虫歯', 'おやつの あとの みがき残しが 原因。', '虫歯きんは 糖分から 酸を 作って 歯を とかすんだ。'], tummy: ['🥴', 'おなかの いたみ', '食べすぎ かも。少し 休もう。', 'よく かんで 食べると おなかに やさしい。'] },
  // きせつの 行事: [id, はじめ(月日), おわり, 名前, かざり, 文, もらえる もの]
  season: [
    ['newyear', 101, 107, 'お正月', '🎍🎌🪁🎍🎌🪁', 'あけまして おめでとう! 今年も よろしくね。{n}から お年玉だよ!', { c: 50 }],
    ['setsubun', 201, 203, '節分', '👹🫘👹🫘👹🫘', '「おには 外、福は 内!」 節分は 季節の 分かれ目。立春の 前の 日だよ。', { c: 20, f: 'nuts' }],
    ['hina', 301, 303, 'ひなまつり', '🎎🌸🎎🌸🎎🌸', 'ひしもちの 3色は、桃の 花・雪・新しい 芽を 表して いるんだって。', { c: 20, f: 'dango' }],
    ['hanami', 325, 410, 'お花見', '🌸🌸🌸🌸🌸🌸', '桜が さいた! 桜前線は 南から 北へ 進むよ。', { c: 20, f: 'dango' }],
    ['kodomo', 501, 505, 'こどもの日', '🎏🎏🎏🎏🎏🎏', 'こいのぼりは「たきを のぼった こいが りゅうに なる」という 中国の 話から。', { c: 30, f: 'rice' }],
    ['tsuyu', 610, 630, 'つゆ', '☔🐸💧☔🐸💧', '梅雨前線が 日本の 上に いすわって いる。冷たい 空気と あたたかい 空気の おしくらまんじゅう!', { c: 20 }],
    ['tanabata', 701, 707, '七夕', '🎋⭐🎋⭐🎋⭐', 'おりひめ (ベガ) と ひこぼし (アルタイル) は 本当の 星。夏の 大三角の 2つだよ。', { c: 30 }],
    ['natsu', 801, 820, '夏まつり', '🏮🎆🏮🎆🏮🎆', '花火の 色は 金ぞくの 種類で 変わる。緑は 銅の なかま!', { c: 20, f: 'suika' }],
    ['tsukimi', 910, 930, 'お月見', '🌕🍡🌾🌕🍡🌾', '中秋の 名月。すすきは お米の いねほの 代わりに かざるよ。', { c: 20, f: 'dango' }],
    ['hallo', 1020, 1031, 'ハロウィン', '🎃🦇🎃🦇🎃🦇', 'Trick or treat! もとは アイルランドなどに いた ケルトの 人々の お祭り。', { c: 20, f: 'choco' }],
    ['momiji', 1101, 1130, 'もみじ', '🍁🍂🍁🍂🍁🍂', '葉の 緑の もと (葉緑素) が へると、赤や 黄色が 見えて くるよ。', { c: 20, f: 'imo' }],
    ['xmas', 1215, 1225, 'クリスマス', '🎄🎁🔔🎄🎁🔔', 'Merry Christmas! サンタさんから プレゼントが とどいたよ。', { c: 50, f: 'castella' }],
    ['toshi', 1228, 1231, '年の くれ', '🧹🍜🔔🧹🍜🔔', '1年の よごれを 落とす 大そうじ。年こしそばは「細く 長く」の ねがいを こめて 食べるよ。', { c: 30, f: 'champon' }],
  ],
  // てがみ (なかまの 精霊から): 文・おくりもの { c コイン, f 食べ物 }
  mail: [
    ['ルルン', '新しい うたを 作ったよ。「ドレミ」は イタリア語、「ハニホ」は 日本語の 音の 名前 なんだって!', { c: 10 }],
    ['ソラ', 'きのうの 夜、国際宇宙ステーションが 見えたよ。90分くらいで 地球を 1周 するんだ。', { c: 10 }],
    ['モカ', 'おもしろい 本を 読んだら、だれかに 話したく なるよね。きみの すきな 本は 何?', { f: 'tea' }],
    ['ミント', '紫キャベツの しるに レモンを 入れたら ピンクに なった! 酸性の しるしだよ。', { f: 'lemon' }],
    ['コハク', '地図を ひろった! 等高線の 間が せまい ところは 坂が 急。気を つけて のぼるね。', { c: 10 }],
    ['ユキ', '雪の けっしょうは みんな 六角形。でも 同じ 形は なかなか 見つからないよ。', { f: 'ice' }],
    ['スミレ', '1から 100まで ぜんぶ たすと 5050。1と 100、2と 99… ペアに すると かんたん だよ。', { c: 10 }],
    ['アカネ', 'Dear friend, How are you? I am in London now. See you soon!', { f: 'tea' }],
    ['ノワ', 'なぞを 1つ。「朝は 4本足、昼は 2本足、夜は 3本足」… これは だれ? 答えは 人間 だよ。', { c: 10 }],
    ['カイ', '海の 水が しょっぱいのは、岩の 成分が 長い 時間を かけて とけこんだ から。', { f: 'aji' }],
    ['ヒナ', 'さむい 日が つづくね。手洗い・すいみん・ごはん、3つが そろえば だいじょうぶ!', { f: 'mikan' }],
    ['リク', '橋を 作って いるよ。三角形は 力を 加えても 形が くずれにくいんだ。', { c: 10 }],
    ['ルルン', 'テストの 前は きんちょう するね。深呼吸して、できる 問題から やって みよう!', { f: 'choco' }],
    ['モカ', 'むずかしい 漢字は、部分に 分けると 覚えやすいよ。「親」は 立・木・見!', { c: 10 }],
    ['スミレ', 'まちがえた 問題は たからもの。どこで まちがえたか わかれば、もう 半分 できたのと 同じ。', { f: 'grape' }],
    ['コハク', '北海道は 九州の 2倍くらい 広いんだ。いつか いっしょに 旅を しようね!', { f: 'corn' }],
  ],
  // 旅立った なかまからの てがみ
  mailOld: ['げんき? 森の くらしは とっても 楽しいよ。きみと 食べた 実の 味、わすれて いないよ。', '森の みんなに きみの ことを 話したよ。「すごい 友だちだね!」って 言われた。', 'こっちは いい 天気。空を 見ると、いっしょに 勉強した 日を 思い出すよ。', '新しい 子と なかよく して いる? わからない ことが あったら いつでも 聞いてね。'],
  // はたけで 育つ もの (食べ物の id): 正解の 数だけ 大きく なる
  crop: [['tomato', 8], ['corn', 8], ['potato', 8, 'じゃがいも'], ['lettuce', 8, 'レタス'], ['nuts', 10], ['imo', 10, 'さつまいも'], ['nasu', 10, 'なす'], ['rice', 12, 'お米'], ['berry', 12], ['suika', 14], ['melon', 14], ['grape', 16], ['mikan', 16], ['apple', 16], ['peach', 16], ['cherry', 18], ['tea', 12, 'お茶の 葉']],
  // なかまと あそぶ: {a} = 自分の 精霊 {b} = なかま
  scene: ['{a}と {b}は かくれんぼを した。つのが 見えて いて すぐ 見つかった!', '{a}と {b}は 紙ひこうきを とばした。遠くまで とんだよ!', '{a}と {b}は しりとりを した。「りんご・ゴリラ・ラッパ・パイロット…」', '{a}と {b}は 雲の 形あてを した。あれは くじら? それとも パン?', '{a}と {b}は 図書館で 図かんを ながめた。', '{a}と {b}は どろだんごを 作った。ぴかぴかに なるまで みがいたよ。', '{a}と {b}は 自転車の 練習を した。もう こわく ない!', '{a}と {b}は ひみつ基地を 作った。合言葉は ないしょ。', '{a}と {b}は 星を かぞえた。オリオン座を 見つけた!', '{a}と {b}は 音楽に 合わせて おどった。くるくる、ぴょん!'],
};

;
/* == engine/pet-care.js == */
/* engine/pet-care.js — コラドンと なかまたち の お世話 (engine/pet.js から よばれる)
 * 年れい・体重・トイレ・歯みがき・しつけ・よびだし・びょうきと 薬・ようす・ほいくえん・てがみ・ともだち (合言葉)・はたけ・日記・写真・行事・4つの ゲーム
 * やさしい 決まり: びょうきは 薬で かならず なおる。悪く ならない・いなく ならない・長く 休んだ ときは びょうきに ならない・薬は 無料。
 * 足す もの: cur { w 体重, th 歯の よごれ, sit しつけ, wcs トイレの 上手さ, wc もじもじ(時刻), eatn, ill { k, n }, illd, per せいかく, snk { d, n }, cd, bd } ・ d.call { d, n, t, x } ・ d.care(ほいくえんに あずけた 時刻) ・ d.mail[] ・ d.pal{} ・ d.guest[] ・ d.gard[] ・ d.diary[] ・ d.photo[] ・ d.sea{}
 */
const PetCare = function (X) {
  const { C, D, cur, save, snd, say, view, over, home, top, art, spOf, palSp, roomBg, furnHtml, pop, anim, face, love, clamp, pick, shuffle, rnd, esc, note, endGame, setGame, page, go, foodOf, ask, stageName, STN, FORM } = X;
  const $ = id => document.getElementById(id), IDEAL = [0, 8, 16, 26, 36], today = () => Study.today(), DAY = 864e5;
  const days = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DAY);
  const age = p => Math.max(0, days(p.born, today()));
  const isSnack = id => PET.snack.indexOf(id) >= 0;
  function fix(p) { if (!p) return p; if (typeof p.w !== 'number') p.w = IDEAL[p.st] || 5; ['th', 'sit', 'wcs', 'wc', 'eatn', 'illd'].forEach(k => { p[k] = p[k] || 0; }); p.snk = p.snk || { d: '', n: 0 }; if (p.st >= 2 && !p.per) p.per = perOf(p); return p; }
  function DD() { const d = D(); ['mail', 'guest', 'gard', 'diary', 'photo'].forEach(k => { d[k] = d[k] || []; }); d.pal = d.pal || {}; d.sea = d.sea || {}; d.call = d.call || { d: '', n: 0, t: 0, x: null }; return d; }
  function perOf(p) { const K = Object.keys(p.f), t = K.slice().sort((a, b) => p.f[b] - p.f[a])[0], L = p.f[t] ? [t, t] : []; if (p.sit >= 20) L.push('good', 'good'); if (p.lv >= 40) L.push('love'); L.push('slow', 'fun'); return pick(L); }
  function diary(t) { const d = DD(); d.diary.push({ d: today(), t: t }); if (d.diary.length > 150) d.diary.splice(0, d.diary.length - 150); }
  const body = p => { const r = p.w / (IDEAL[p.st] || 8); return r > 1.35 ? 'ぽんぽこ' : r > 1.15 ? 'すこし ぽってり' : r < .85 ? 'ほっそり' : 'ちょうど いい'; };
  const night = () => { const h = new Date().getHours(); return h >= 21 || h < 6; };

  // ───── 時間が たった とき (home から)。h = たった 時間 ─────
  function tick(h) {
    const d = DD(), p = fix(d.cur); if (!p || !p.st) return;
    if (p.wc && h > .05) { p.wc = 0; if (p.wcs < 5) p.poo = Math.min(3, p.poo + 1); }
    if (p.wcs >= 5 && p.poo > 1 && h > 1) p.poo = 1;                       // 一人で トイレに 行ける
    if (h > 1 && night() && !p.sl) { p.sl = 1; }                           // 夜は 自分で ねる
    else if (h > 6 && !night() && p.sl) { p.sl = 0; p.joy = clamp(p.joy + 10); }
    if (p.cd !== today()) {
      const first = !p.cd; p.cd = today(); const g = IDEAL[p.st]; if (!first) p.w += p.w > g ? -Math.min(3, p.w - g) : Math.min(2, g - p.w);
      if (!first && !p.ill && h < 48) { if (p.th >= 5) sick('tooth'); else if (age(p) - p.illd >= 5 && Math.random() < .16) sick('cold'); }
      post(d);
    }
    if (!d.call.x && !p.ill && !p.sl) maybeCall(d, p);
  }
  function sick(k) { const p = cur(); p.ill = { k: k, n: k === 'cold' ? 2 : 1 }; p.illd = age(p); diary(p.nm + 'が ' + PET.ill[k][1] + 'に なった。'); }
  function maybeCall(d, p) { const c = d.call; if (c.d !== today()) { c.d = today(); c.n = 0; } if (p.st < 2 || c.n >= 4 || Date.now() - c.t < 6e5) return; if (Math.random() < .55) { c.n++; c.t = Date.now(); const g = Math.random() < .5; c.x = { g: g ? 1 : 0, i: rnd((g ? PET.good : PET.wag).length) }; } }
  function post(d) {
    if (d.mailD && days(d.mailD, today()) < 2) return; d.mailD = today(); const old = d.old.length && Math.random() < .45 ? pick(d.old) : null; let m;
    if (old) m = { fr: old.nm, o: old.id, t: pick(PET.mailOld), g: { c: 15 } }; else { const i = (d.mailN || 0) % PET.mail.length, e = PET.mail[i]; d.mailN = i + 1; m = { fr: e[0], t: e[1], g: e[2] }; }
    m.d = today(); d.mail.unshift(m); if (d.mail.length > 40) d.mail.length = 40;
  }

  // いま いちばん 気に なる こと → よびだしの ふだ: [ボタン, 絵, 文]
  function need() {
    const d = DD(), p = fix(d.cur); if (!p || !p.st) return null;
    if (p.ill) return ['med', PET.ill[p.ill.k][0], PET.ill[p.ill.k][1] + ' みたい。薬を あげよう'];
    if (p.sl) return null;
    if (p.wc) return ['toilet', '💦', 'もじもじ… トイレに 行きたい みたい'];
    if (d.call.x) return ['call', '❗', p.nm + 'が よんで いるよ'];
    if (p.hun < 30) return ['food', '🍙', 'おなかが すいて いるよ'];
    if (p.poo) return ['toilet', '💩', 'うんちを ながそう'];
    if (p.cln < 30) return ['bath', '🛁', 'おふろに 入りたいな'];
    if (p.th >= 3) return ['brush', '🪥', '歯を みがこう'];
    if (p.joy < 30) return ['play', '⚽', 'あそびたいな'];
    if (night()) return ['sleep', '🌙', 'もう おそい 時間。ねむそう だよ'];
    return null;
  }
  const dots = () => { const d = DD(), n = need(), o = {}; if (n) o[n[0]] = '!'; const m = d.mail.filter(x => !x.r).length, g = d.gard.filter(x => x.n >= x.need).length; if (m) o.mail = m; if (g) o.gard = g; return o; };

  // ───── ごはんの あと ─────
  function ate(id) {
    const p = fix(cur()), sn = isSnack(id), mx = Math.round(IDEAL[p.st] * 1.6); p.w = Math.min(mx, p.w + (sn ? 2 : 1)); p.eatn++; if (sn) { p.th++; if (p.snk.d !== today()) p.snk = { d: today(), n: 0 }; p.snk.n++; if (p.snk.n === 7 && !p.ill) sick('tummy'); }
    if (p.eatn >= 2 && !p.wc && !p.ill) { p.eatn = 0; p.wc = Date.now(); }
  }
  const played = () => { const p = fix(cur()); p.w = Math.max(Math.round(IDEAL[p.st] * .8), p.w - 2); const d = DD(); if (!d.call.x) maybeCall(d, p); };

  // ───── お世話の ボタン ─────
  function toilet() {
    const p = fix(cur()); if (p.sl) return say('むにゃ… (おこしてから にしよう)');
    if (p.wc) { p.wc = 0; p.wcs++; p.w = Math.max(4, p.w - 1); p.joy = clamp(p.joy + 6); love(2); save(); snd('unlock'); pop('🚽', 3); anim('jump'); refresh(); say(p.wcs === 5 ? 'もう 一人で トイレに 行けるよ! すごいでしょ!' : 'すっきり! トイレで できたよ!', 'happy'); if (p.wcs === 5) diary(p.nm + 'は 一人で トイレに 行ける ように なった!'); return; }
    if (p.poo) { p.poo = 0; p.cln = clamp(p.cln + 12); love(1); save(); snd('clue'); const r = $('ptRoom'); r.querySelectorAll('[data-poo]').forEach(b => { b.classList.add('gone'); setTimeout(() => b.remove(), 300); }); pop('🌊', 6); refresh(); return say('ざぶーん! きれいに なった!', 'happy'); }
    say('いまは だいじょうぶ!', 'ok');
  }
  function brush() {
    const p = fix(cur()); if (p.sl) return say('むにゃ… (おこしてから にしよう)'); if (p.st < 1) return; let n = 8;
    over('<h3>🪥 はみがき</h3><div class="pt-teeth" id="ptTe">' + art(p, { mood: 'wow' }, 210) + '</div><p id="ptTt">ばいきんを タッチして おとそう!</p><button class="pt-btn sub" data-x>やめる</button>', (o, c) => {
      const T = o.querySelector('#ptTe'); for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.className = 'pt-germ'; b.textContent = pick(['🦠', '🍬', '🦠']); b.style.left = 16 + (i % 4) * 20 + rnd(7) + '%'; b.style.top = 22 + Math.floor(i / 4) * 34 + rnd(12) + '%'; b.style.animationDelay = -rnd(20) / 10 + 's'; b.setAttribute('aria-label', 'ばいきん'); b.onclick = () => { b.remove(); snd('select'); if (--n) return; p.th = 0; p.joy = clamp(p.joy + 5); p.cln = clamp(p.cln + 5); love(2); save(); snd('chime'); T.innerHTML = art(p, { mood: 'open' }, 210) + '<span class="pt-spk">✨</span>'; o.querySelector('#ptTt').innerHTML = 'ぴかぴか! おやつの あとは はみがき。'; const x = o.querySelector('[data-x]'); x.textContent = 'おわり'; x.classList.remove('sub'); x.onclick = () => { snd('click'); c(); home(); }; }; T.appendChild(b); }
    });
  }
  function med() {
    const p = fix(cur()); if (!p.ill) return say('元気いっぱい! 薬は いらないよ。', 'open'); const I = PET.ill[p.ill.k];
    over('<div class="pt-mini">' + art(p, { mood: 'sad' }, 140) + '</div><h3>' + I[0] + ' ' + I[1] + '</h3><p>' + I[2] + '</p><button class="pt-btn" id="ptMd">💊 薬を あげる' + (p.ill.n > 1 ? ' <small>(あと ' + p.ill.n + '回)</small>' : '') + '</button><button class="pt-btn sub" data-x>あとで</button><p class="pt-note">本物の 薬は、かならず おうちの 人と いっしょに。</p>', (o, c) => { $('ptMd').onclick = () => { snd('clue'); p.ill.n--; c(); if (p.ill.n > 0) { save(); home(); return setTimeout(() => { pop('💊', 3); say('にがい… でも がんばる! もう 1回で なおりそう。', 'eat'); }, 80); } p.ill = null; if (I[1] === '虫歯') p.th = 0; p.joy = clamp(p.joy + 20); love(4); diary(p.nm + 'は 薬を のんで 元気に なった。'); save(); home(); setTimeout(() => { snd('resolved'); pop('💖', 6); anim('jump'); say('なおった! ありがとう! 💡 ' + I[3], 'happy', 6500); }, 80); }; });
  }
  function call() {
    const d = DD(), p = fix(cur()), x = d.call.x; if (!x) return home(); const t = (x.g ? PET.good : PET.wag)[x.i];
    over('<div class="pt-mini">' + art(p, { mood: x.g ? 'open' : 'wow' }, 140) + '</div><h3>' + esc(p.nm) + 'が…</h3><p>' + esc(t) + '</p><div class="pt-3"><button data-a="good"><span>👏</span>ほめる</button><button data-a="wag"><span>☝️</span>やさしく ちゅうい</button><button data-a="hug"><span>🤗</span>だっこ する</button></div>', (o, c) => o.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a, ok = a === (x.g ? 'good' : 'wag'); d.call.x = null; if (ok) p.sit = clamp(p.sit + 10); p.joy = clamp(p.joy + (ok ? 10 : a === 'hug' ? 8 : 2)); love(ok ? 3 : 1); save(); snd(ok ? 'unlock' : 'click');
      const M = ok ? (x.g ? 'えへへ! また やるね!' : 'ごめんなさい。つぎから 気を つける!') : a === 'hug' ? 'ぎゅー! あったかい。' : x.g ? 'えっ、だめ だった? (いい ことを した ときは ほめて あげよう)' : 'ほめられた? もっと やろう! (こまった ときは やさしく ちゅうい しよう)';
      o.querySelector('.pt-box').innerHTML = '<div class="pt-mini">' + art(p, { mood: ok || a === 'hug' ? 'happy' : 'ok' }, 140) + '</div><p>「' + esc(M) + '」</p><p class="pt-note">' + (ok ? '🎓 しつけ +10　' : '') + '💛 ごきげん アップ</p><button class="pt-btn">とじる</button>'; o.querySelector('.pt-btn').onclick = () => { snd('click'); c(); home(); };
    }));
  }
  function refresh() { X.bars(); const e = $('ptCall'); if (e) e.outerHTML = callHtml(); bindCall(); const o = dots(); document.querySelectorAll('#petArea [data-act]').forEach(b => { const v = o[b.dataset.act]; let i = b.querySelector('i'); if (i) i.remove(); if (v) { i = document.createElement('i'); i.className = 'pt-dot'; i.textContent = v; b.appendChild(i); } }); }
  const callHtml = () => { const n = need(); return n ? '<button class="pt-call" id="ptCall" data-need="' + n[0] + '"><span>' + n[1] + '</span><b>' + esc(n[2]) + '</b><i>›</i></button>' : '<div id="ptCall"></div>'; };
  function bindCall() { const e = $('ptCall'); if (e && e.dataset.need) e.onclick = () => X.act(e.dataset.need); }

  // ───── ようす ─────
  const hearts = v => { const n = Math.round(v / 20); return '<span class="pt-ht no-furi">' + '❤️'.repeat(n) + '<u>' + '🤍'.repeat(5 - n) + '</u></span>'; };
  function stat() {
    const p = fix(cur()), P = PET.pers[p.per]; const L = p.like.filter(x => p.kn[x] === 2), row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
    view(top('📋 ようす') + '<div class="pt-mini">' + art(p, { mood: p.ill ? 'sad' : 'open' }, 150) + '</div><h2 class="pt-hn">' + esc(p.nm) + '</h2><div class="pt-card"><table class="jk-tbl pt-tb">' +
      row('🎂 年れい', age(p) + 'さい <small>1日で 1さい</small>') + row('🌱 せいちょう', STN[p.st] + (p.st === 4 ? ' · ' + FORM[p.form].n : '')) + row('⚖️ 体重', p.w + 'g <small>' + body(p) + '</small>') + row('💫 せいかく', P ? P[0] + ' <small>' + P[1] + '</small>' : 'こどもに なると わかるよ') + row('🍙 おなか', hearts(p.hun)) + row('💛 ごきげん', hearts(p.joy)) + row('🫧 きれい', hearts(p.cln)) + row('🎓 しつけ', hearts(p.sit)) + row('🚽 トイレ', p.wcs >= 5 ? '一人で できる' : 'れんしゅう中 ' + p.wcs + '/5') + row('🩺 けんこう', p.ill ? PET.ill[p.ill.k][0] + ' ' + PET.ill[p.ill.k][1] : p.th >= 3 ? '歯みがきが まだ' : '元気!') + row('❤️ すきな もの', L.length ? L.map(x => foodOf(x)[1]).join(' ') + (L.length < 4 ? ' <small>あと ' + (4 - L.length) + 'つ</small>' : '') : 'まだ わからない') + row('👪 家族', p.pa ? esc(p.pa.join(' と ')) + ' の 子' : p.gen + '代目') + '</table></div><p class="pt-note">体重は ごはんで ふえて、あそぶと へるよ。</p><button class="pt-btn sub" data-pg="nurse">🏫 ほいくえんに あずける</button>');
  }

  // ───── ほいくえん ─────
  function nurse() {
    const d = DD(), p = fix(cur());
    if (d.care) return back(); if (d.trip) return note('おでかけから 帰って きてからに しよう。');
    view(top('🏫 精霊の ほいくえん', 'stat') + '<div class="pt-card pt-intro"><div class="pt-duo sm">' + PetArt.draw({ sp: palSp(PET.pals[10]), st: 4, form: 'jp+sci', mood: 'open' }, 130) + art(p, { mood: 'ok' }, 120) + '</div><p>テストや 旅行で いそがしい ときは、ヒナ先生が あずかって くれるよ。</p><p>あずけて いる 間は おなかも へらないし、びょうきにも ならない。</p><p>お金は かかりません。いつでも むかえに 来てね。</p></div><button class="pt-btn" id="ptNu">おねがいします</button>', () => { $('ptNu').onclick = () => { d.care = Date.now(); p.wc = 0; d.call.x = null; if (p.sl) p.sl = 0; diary(p.nm + 'を ほいくえんに あずけた。'); save(); snd('chime'); home(); }; });
  }
  function back() { const d = DD(), p = fix(cur()), h = (Date.now() - d.care) / 36e5; d.care = 0; p.t = Date.now(); if (h > 1) { p.hun = Math.max(p.hun, 85); p.cln = Math.max(p.cln, 90); p.joy = Math.max(p.joy, 85); p.poo = 0; p.th = 0; if (p.ill) p.ill = null; } save(); snd('resolved'); home(); setTimeout(() => { pop('💗', 6); anim('jump'); say(h > 1 ? pick(['おむかえ ありがとう! お昼寝 いっぱい したよ。', 'ただいま! つみきで お城を 作ったんだ。', 'おかえり! 今日の きゅうしょくは カレーだったよ。', 'ただいま! 新しい うたを 習ったよ。']) : 'もう おむかえ? はやかったね!', 'happy', 5000); }, 80); }

  // ───── てがみ ─────
  function mail() {
    const d = DD(); view(top('📮 てがみ') + (d.mail.length ? '<div class="jk-list">' + d.mail.map((m, i) => '<button class="jk-row' + (m.r ? '' : ' new') + '" data-m="' + i + '"><span>' + (m.r ? '📖' : '💌') + '</span><span><b>' + esc(m.fr) + 'より</b><small>' + m.d.slice(5).replace('-', '/') + (m.r ? '' : ' · まだ 読んで いない') + '</small></span><i>›</i></button>').join('') + '</div>' : '<div class="pt-empty"><span>📭</span><p>まだ てがみは ないよ。<br>なかまの 精霊から ときどき とどくよ。</p></div>'), r => r.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const m = d.mail[+b.dataset.m], nw = !m.r, a = PET.pals.find(x => x[0] === m.fr), o = m.o && d.old.find(x => x.id === m.o); m.r = 1; snd('clue'); if (nw) { if (m.g.c) C.add(m.g.c); if (m.g.f) d.food[m.g.f] = (d.food[m.g.f] || 0) + 1; save(); }
      over('<div class="pt-mini">' + (o ? PetArt.draw({ sp: spOf(o), st: 4, form: o.form, eq: o.eq || {}, mood: 'happy' }, 130) : a ? PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 130) : '') + '</div><div class="pt-let"><p>' + esc(m.t) + '</p><b>' + esc(m.fr) + 'より</b></div>' + (nw ? '<p class="pt-note">🎁 ' + (m.g.c ? 'コイン +' + m.g.c : foodOf(m.g.f)[1] + ' ' + foodOf(m.g.f)[2]) + ' が 入って いた!</p>' : '') + '<button class="pt-btn" id="ptMc">とじる</button>', (ov, c) => { $('ptMc').onclick = () => { snd('click'); c(); mail(); }; });
    }));
  }

  // ───── ともだち ─────
  const palN = d => Math.min(PET.pals.length, 3 + Object.values(d.pal).filter(x => x.h >= 3).length);
  function pals() {
    const d = DD(), p = cur(), n = palN(d); if (p.st < 2) return view(top('👫 ともだち') + '<div class="pt-empty"><span>🍼</span><p>もう 少し 大きく なったら、ともだちと あそべるよ。</p></div>');
    view(top('👫 ともだち') + '<div class="pt-goods fm">' + PET.pals.map((a, i) => { const q = d.pal[a[0]] || { h: 0 }; return i < n ? '<button data-p="' + i + '"><span class="pt-pic">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 110) + '</span><b>' + a[0] + '</b><small class="no-furi">' + '❤️'.repeat(q.h) + '🤍'.repeat(5 - q.h) + '</small></button>' : '<div class="lock"><span class="pt-pic">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5] }, 110) + '</span><b>？？？</b><small>もうすぐ 会える</small></div>'; }).join('') + '</div><p class="pt-note">だれかと ❤️3つに なると、新しい ともだちを しょうかいして もらえるよ。❤️5つで プレゼント!</p><button class="pt-btn sub" data-pg="code">📡 本物の 友だちの 精霊を よぶ (合言葉)</button>', r => r.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { snd('click'); pal(+b.dataset.p); }));
  }
  const duo = (sp, st, form, eq, m) => '<div class="pt-room sm">' + roomBg(D().room) + furnHtml() + '<div class="pt-two"><div>' + art(cur(), { mood: m || 'open' }) + '</div><div>' + PetArt.draw({ sp: sp, st: st, form: form, eq: eq || {}, mood: m || 'open' }) + '</div></div></div>';
  function pal(i) {
    const d = DD(), p = cur(), a = PET.pals[i], q = d.pal[a[0]] = d.pal[a[0]] || { h: 0 };
    view(top('👫 ' + a[0], 'pals') + duo(palSp(a), 4, a[5]) + '<div class="pt-card pt-talk"><b>' + a[0] + ' <span class="no-furi">' + '❤️'.repeat(q.h) + '🤍'.repeat(5 - q.h) + '</span></b><p id="ptPt">「' + a[6] + '」</p></div><div class="pt-3 out"><button data-k="play"><span>🎈</span>いっしょに あそぶ</button><button data-k="gift"><span>🎁</span>プレゼント</button><button data-k="quiz"><span>❓</span>クイズ</button></div>', r => r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, done = q[k] === today(), up = t => { if (!done) { q[k] = today(); if (q.h < 5) { q.h++; if (q.h === 3 && palN(d) > 3) t += '<br>✨ 新しい ともだちを しょうかいして くれた!'; if (q.h === 5) { const g = shuffle(PET.furn.filter(f => !d.item[f[0]] && f[3] <= 200))[0]; if (g) { d.item[g[0]] = 1; t += '<br>🎁 なかよしの しるしに「' + g[1] + ' ' + g[2] + '」を もらった!'; } else { C.add(60); t += '<br>🎁 コイン +60!'; } diary(a[0] + 'と しんゆうに なった!'); } } } p.joy = clamp(p.joy + 10); save(); snd('chime'); const y = page().scrollTop; pal(i); page().scrollTop = y; $('ptPt').innerHTML = t; };
      if (k === 'play') return up(pick(PET.scene).replace('{a}', esc(p.nm)).replace('{b}', a[0]));
      if (k === 'gift') { const O = PET.food.filter(f => d.food[f[0]] || d.coin >= f[3]).slice().sort((x, y) => (d.food[y[0]] || 0) - (d.food[x[0]] || 0)).slice(0, 9); snd('click'); return over('<h3>' + a[0] + 'に 何を あげる?</h3><div class="pt-foods">' + O.map(f => '<button data-g="' + f[0] + '"><span>' + f[1] + '</span><b>' + f[2] + '</b><small>' + (d.food[f[0]] ? '×' + d.food[f[0]] : '🪙 ' + f[3]) + '</small></button>').join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { const f = foodOf(x.dataset.g); if (d.food[f[0]]) d.food[f[0]]--; else if (!C.spend(f[3])) return; c(); up('「わあ、' + f[1] + ' ' + f[2] + '! ありがとう!」'); })); }
      const Q = pick(PET.trip); snd('click'); ask(Q.q[0], Q.q[1], Q.fact, ok => up(ok ? '「せいかい! さすが!」' : '「おしい! いっしょに 覚えよう」'));
    }));
  }

  // 合言葉: 姿だけを 7文字に する (名前や 記録は 入らない)
  const AL = '123456789ABCDEFGHJKMNPQRSTUVWXYZ', PT = ['', 'heart', 'dot', 'stripe', 'star'], MK = ['#ffffff', '#ffd84a', '#ff8a4a', '#7a3a12', '#5a9ed8', '#fff1d8', '#ffe07a'], FK = Object.keys(FORM), HK = ['', ...Object.keys(PetArt.I).filter(k => PetArt.I[k].hat)].slice(0, 32), HU = Array.from({ length: 32 }, (_, i) => i * 11.25);
  const hue = c => { const r = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), a = Math.max(...r), b = Math.min(...r), d = a - b; if (d < .03) return 0; const h = a === r[0] ? ((r[1] - r[2]) / d + 6) % 6 : a === r[1] ? (r[2] - r[0]) / d + 2 : (r[0] - r[1]) / d + 4; return h * 60; };
  const col = (h, l) => { const L = [.6, .7, .78, .88][l], s = .75, f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (L - s * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const sum = s => { let k = 7; for (const c of s) k = (k * 31 + +c + 1) % 251; return k; };
  function enc(p) {
    const s = spOf(p), kd = ['kd', 'kr', 'sr'].indexOf(p.kd) + 1, b = s.body || '#ffb65c', v = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16) / 255), l = (Math.max(...v) + Math.min(...v)) / 2, bits = [[kd, 2], [Math.round(hue(b) / 11.25) % 32, 5], [l < .65 ? 0 : l < .74 ? 1 : l < .83 ? 2 : 3, 2], [Math.max(0, p.st - 1), 2], [Math.max(0, FK.indexOf(p.form)), 5], [Math.max(0, HK.indexOf(p.eq.hat || '')), 5], [Math.max(0, PT.indexOf(s.pat || '')), 3], [s.dir === -1 ? 1 : 0, 1], [Math.max(0, MK.indexOf(s.mark)), 2 + 0]].map(x => Math.min(x[0], 2 ** x[1] - 1).toString(2).padStart(x[1], '0')).join('');
    const t = bits + sum(bits).toString(2).padStart(8, '0'); let o = ''; for (let i = 0; i < 35; i += 5) o += AL[parseInt(t.slice(i, i + 5), 2)]; return o;
  }
  function dec(c) {
    c = String(c).toUpperCase().normalize('NFKC').replace(/[^0-9A-Z]/g, '').replace(/[0O]/g, 'Q').replace(/[IL]/g, '1'); if (c.length !== 7) return null; let t = ''; for (const x of c) { const i = AL.indexOf(x); if (i < 0) return null; t += i.toString(2).padStart(5, '0'); }
    const b = t.slice(0, 27); if (sum(b) !== parseInt(t.slice(27), 2)) return null; let i = 0; const g = n => { const v = parseInt(b.slice(i, i + n), 2); i += n; return v; }; const kd = g(2), h = g(5), l = g(2), st = g(2) + 1, f = FK[g(5)], ha = HK[g(5)] || '', pt = PT[g(3)] || '', dir = g(1) ? -1 : 1, mk = MK[g(2)]; if (st === 4 && !f) return null;
    return { sp: kd ? PetArt.SP[['kd', 'kr', 'sr'][kd - 1]] : Object.assign(PetArt.tone(col(HU[h], l)), { mark: mk, dir: dir, pat: pt }), st: st, form: st === 4 ? f : '', eq: ha && st >= 2 ? { hat: ha } : {} };
  }
  function code() {
    const d = DD(), p = cur(), me = enc(p);
    view(top('📡 合言葉', 'pals') + '<div class="pt-card pt-intro"><p><b>' + esc(p.nm) + '</b>の 合言葉</p><div class="pt-code no-furi">' + me + '</div><p class="pt-note">友だちの タブレットで この 7文字を 入れると、' + esc(p.nm) + 'が あそびに 行くよ。入って いるのは 見た目だけ。名前や 勉強の 記録は 入って いません。</p></div><div class="pt-card pt-intro"><p>友だちの 合言葉を 入れる</p><input class="jk-ex no-furi" id="ptCo" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="7文字"><button class="pt-btn" id="ptCg">よぶ</button></div>' + (d.guest.length ? '<div class="pt-h">あそびに 来た 精霊</div><div class="pt-goods fm">' + d.guest.map((g, i) => { const q = dec(g.c); return q ? '<button data-g="' + i + '"><span class="pt-pic">' + PetArt.draw(Object.assign({ mood: 'open' }, q), 110) + '</span><b>' + esc(g.nm) + '</b></button>' : ''; }).join('') + '</div>' : ''), r => {
      const visit = (g, q) => { p.joy = clamp(p.joy + 15); save(); snd('chime'); view(top('🎉 ' + esc(g.nm) + 'が 来た!', 'code') + duo(q.sp, q.st, q.form, q.eq, 'happy') + '<div class="pt-card pt-talk"><p>' + pick(PET.scene).replace('{a}', esc(p.nm)).replace('{b}', esc(g.nm)) + '</p></div><button class="pt-btn" data-pg="home">また 来てね!</button>'); };
      $('ptCg').onclick = () => { const v = $('ptCo').value, q = dec(v); if (!q) { snd('wrong'); return note('合言葉が ちがう みたい。もう一度 たしかめてね。'); } const c = v.toUpperCase().normalize('NFKC').replace(/[^0-9A-Z]/g, ''); snd('click'); over('<div class="pt-mini">' + PetArt.draw(Object.assign({ mood: 'happy' }, q), 150) + '</div><h3>この子の 名前は?</h3><input class="jk-ex" id="ptGn" maxlength="10" placeholder="友だちに 聞いて みよう"><button class="pt-btn" id="ptGk">あそぶ</button>', (o, cl) => { $('ptGk').onclick = () => { const g = { c: c, nm: $('ptGn').value.trim().slice(0, 10) || 'おきゃくさん', d: today() }; d.guest = d.guest.filter(x => x.c !== c); d.guest.unshift(g); if (d.guest.length > 20) d.guest.length = 20; diary(g.nm + 'が あそびに 来た。'); cl(); visit(g, q); }; }); };
      r.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = d.guest[+b.dataset.g]; visit(g, dec(g.c)); });
    });
  }

  // ───── はたけ ─────
  function gard() {
    const d = DD(), nm = id => (PET.crop.find(c => c[0] === id) || [])[2] || foodOf(id)[2], pic = g => { const r = g.n / g.need; return r >= 1 ? foodOf(g.f)[1] : r >= .66 ? '🌼' : r >= .33 ? '🌿' : '🌱'; };
    view(top('🌾 はたけ') + '<div class="pt-gard">' + [0, 1, 2].map(i => { const g = d.gard.find(x => x.i === i); if (!g) return '<button data-n="' + i + '" class="emp"><span>＋</span><b>たねを まく</b></button>'; const ok = g.n >= g.need, w = g.w === today(); return '<div class="' + (ok ? 'ok' : '') + '"><span>' + pic(g) + '</span><b>' + nm(g.f) + '</b>' + (ok ? '<button class="pt-btn" data-h="' + i + '">しゅうかく!</button>' : '<i class="cm-b"><i style="width:' + g.n / g.need * 100 + '%"></i></i><small>あと ' + (g.need - g.n) + '問 正解</small><button class="pt-btn sub" data-w="' + i + '"' + (w ? ' disabled' : '') + '>' + (w ? '💧 また あした' : '💧 水を やる') + '</button>') + '</div>'; }).join('') + '</div><p class="pt-note">作物は 問題に <b>正解した 数だけ</b> 育つよ。水を やると 2問ぶん 進む (1日 1回)。しゅうかくすると 3つ もらえる。</p><p class="pt-note">これまでの しゅうかく: <b>' + (d.harv || 0) + '回</b></p>', r => {
      r.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { snd('click'); over('<h3>何を 育てる?</h3><div class="pt-foods">' + PET.crop.map(c => { const f = foodOf(c[0]), pr = Math.max(2, Math.round(f[3] * .8)); return '<button data-c="' + c[0] + '" class="' + (d.coin < pr ? 'no' : '') + '"><span>' + f[1] + '</span><b>' + nm(c[0]) + '</b><small>🪙 ' + pr + ' · ' + c[1] + '問</small></button>'; }).join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { const e = PET.crop.find(z => z[0] === x.dataset.c), pr = Math.max(2, Math.round(foodOf(e[0])[3] * .8)); if (!C.spend(pr)) { snd('wrong'); return; } d.gard.push({ i: +b.dataset.n, f: e[0], n: 0, need: e[1], w: '' }); save(); snd('unlock'); c(); gard(); })); });
      r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const g = d.gard.find(x => x.i === +b.dataset.w); g.w = today(); g.n = Math.min(g.need, g.n + 2); save(); snd('clue'); gard(); });
      r.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const i = +b.dataset.h, g = d.gard.find(x => x.i === i), f = foodOf(g.f); d.gard = d.gard.filter(x => x !== g); d.food[g.f] = (d.food[g.f] || 0) + 3; d.harv = (d.harv || 0) + 1; diary(nm(g.f) + 'を しゅうかくした!'); save(); snd('resolved'); over('<div class="pt-pic big">' + f[1] + f[1] + f[1] + '</div><h3>' + nm(g.f) + 'が とれた!</h3><p><b>' + f[1] + ' ' + f[2] + '</b>を 3つ 手に 入れた。</p><p>💡 ' + f[6] + '</p><button class="pt-btn" id="ptHv">やったね!</button>', (o, c) => { $('ptHv').onclick = () => { snd('click'); c(); gard(); }; }); });
    });
  }

  // ───── 写真と 日記 ─────
  function shoot() { const d = DD(), p = cur(), r = $('ptRoom'); snd('clue'); const f = document.createElement('div'); f.className = 'pt-flash'; r.appendChild(f); setTimeout(() => f.remove(), 500); d.photo.unshift({ d: today(), nm: p.nm, r: d.room, fu: d.furn.slice(), kd: p.kd, sp: p.sp, st: p.st, form: p.form, eq: Object.assign({}, p.eq), m: pick(['happy', 'open', 'wow']) }); if (d.photo.length > 24) d.photo.length = 24; save(); face('happy', 1500); say('はい、チーズ! 📷 アルバムに 入れたよ。'); }
  const shot = q => '<span class="pt-shot">' + roomBg(q.r) + furnHtml(q.fu) + '<span>' + PetArt.draw({ sp: spOf(q), st: q.st, form: q.st === 4 ? q.form : '', eq: q.st >= 2 ? q.eq : {}, mood: q.m }) + '</span></span>';
  function albumTab(t) {
    const d = DD(); if (t === 'photo') return d.photo.length ? '<div class="pt-phs">' + d.photo.map((q, i) => '<button data-ph="' + i + '">' + shot(q) + '<b>' + esc(q.nm) + '</b><small>' + q.d.replace(/-/g, '/') + '</small></button>').join('') + '</div>' : '<div class="pt-empty"><span>📷</span><p>おうちの 右下の カメラで 写真を とれるよ。</p></div>';
    const g = {}; d.diary.slice().reverse().forEach(x => { (g[x.d] = g[x.d] || []).push(x.t); }); return d.diary.length ? '<div class="pt-dia">' + Object.keys(g).map(k => '<div><b>' + (+k.slice(5, 7)) + '月 ' + (+k.slice(8)) + '日</b>' + g[k].map(x => '<p>' + esc(x) + '</p>').join('') + '</div>').join('') + '</div>' : '<div class="pt-empty"><span>📒</span><p>できごとが ここに 書かれて いくよ。</p></div>';
  }
  function bindAlbum(r) { r.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const d = DD(), i = +b.dataset.ph, q = d.photo[i]; snd('click'); over(shot(q).replace('pt-shot', 'pt-shot big') + '<h3>' + esc(q.nm) + ' <small>' + STN[q.st] + '</small></h3><button class="pt-btn" data-x>とじる</button><button class="pt-lk" id="ptDel">この 写真を けす</button>', (o, c) => { $('ptDel').onclick = () => { d.photo.splice(i, 1); save(); c(); go('album:photo'); }; }); }); }

  // ───── 行事と 誕生日 (その日の できごとの あと) ─────
  const seaNow = () => { const n = new Date(), k = (n.getMonth() + 1) * 100 + n.getDate(); return PET.season.find(s => k >= s[1] && k <= s[2]); };
  function special() {
    const d = DD(), p = fix(cur()), s = seaNow(), y = new Date().getFullYear(), a = age(p); if (!p || !p.st || p.sl) return false; let h, g;
    if (s && d.sea[s[0]] !== y) { d.sea[s[0]] = y; g = s[6]; h = '<div class="pt-gar">' + s[4] + '</div><div class="pt-mini">' + art(p, { mood: 'happy' }, 150) + '</div><h3>' + s[3] + '</h3><p>' + esc(s[5]).replace(/\{n\}/g, esc(p.nm)) + '</p>'; diary(s[3] + 'を いっしょに すごした。'); }
    else if ([7, 14, 30, 50, 100, 200, 365].filter(x => a >= x).pop() > (p.bd || 0)) { p.bd = [7, 14, 30, 50, 100, 200, 365].filter(x => a >= x).pop(); g = { c: 30, f: 'castella' }; h = '<div class="pt-gar">🎈🎂🎈🎁🎈🎂</div><div class="pt-mini">' + art(p, { mood: 'happy' }, 150) + '</div><h3>' + esc(p.nm) + ' ' + p.bd + 'さい おめでとう!</h3><p>生まれて から ' + p.bd + '日。いつも ありがとう!</p>'; diary(p.nm + 'が ' + p.bd + 'さいに なった!'); }
    else return false;
    if (g.c) C.add(g.c); if (g.f) d.food[g.f] = (d.food[g.f] || 0) + 1; p.joy = clamp(p.joy + 15); save(); snd('resolved'); over(h + '<p class="pt-note">🎁 コイン +' + g.c + (g.f ? '　' + foodOf(g.f)[1] + ' ' + foodOf(g.f)[2] : '') + '</p><button class="pt-btn" id="ptSp">わーい!</button>', (o, c) => { $('ptSp').onclick = () => { snd('click'); c(); home(); }; }); return true;
  }

  // ───── ゲーム: 3回 まちがえたら おわり ─────
  const GAMES = { hilo: ['🔢', '大きい? 小さい?', 'つぎの 数は いまより 大きい? 小さい?'], janken: ['✊', 'じゃんけん ぽん', '勝った 数を きそおう。'], side: ['👉', 'あっち むいて', 'どっちを 向くか 当てよう。'], jump: ['🪢', 'なわとび', 'なわが 下に 来たら ジャンプ!'] };
  function game(id) {
    const p = cur(), G = GAMES[id]; if (id === 'jump') return rope(); let sc = 0, life = 3, lock = false, alive = true, v = 1 + rnd(9), T = 0; const wait = (f, m) => { T = setTimeout(() => alive && f(), m); };
    const B = { hilo: [['u', '⬆️', '大きい'], ['d', '⬇️', '小さい']], janken: [['0', '✊', 'グー'], ['1', '✌️', 'チョキ'], ['2', '✋', 'パー']], side: [['l', '👈', '左'], ['r', '👉', '右']] }[id];
    view(top(G[0] + ' ' + G[1], 'play') + '<div class="pt-gm"><div class="pt-gs"><b id="ptGs"></b><b id="ptGl" class="no-furi"></b></div><div class="pt-gp" id="ptGp">' + art(p, { mood: 'open' }, 190) + '</div><div class="pt-gb no-furi" id="ptGb"></div><p id="ptGt"></p><div class="pt-3 out n' + B.length + '">' + B.map(b => '<button data-g="' + b[0] + '"><span>' + b[1] + '</span>' + b[2] + '</button>').join('') + '</div></div>');
    setGame({ stop: () => { alive = false; clearTimeout(T); }, _s: () => ({ v: v, lock: lock, sc: sc, life: life }) });
    const hud = () => { $('ptGs').textContent = '⭐ ' + sc; $('ptGl').textContent = '💛'.repeat(life) + '🤍'.repeat(3 - life); }, ask1 = () => { lock = false; hud(); if (id === 'hilo') { $('ptGb').textContent = v; $('ptGt').innerHTML = 'つぎに 出る のは 1〜9の どれか。<br>' + v + 'より 大きい 数は <b>' + (9 - v) + 'つ</b>、小さい 数は <b>' + (v - 1) + 'つ</b>。'; } else { $('ptGb').textContent = '？'; $('ptGt').textContent = id === 'side' ? 'どっちを 向く?' : 'じゃんけん…'; } };
    const res = (ok, t, m) => { if (ok === 1) { sc++; snd('clue'); } else if (ok === 0) { life--; snd('wrong'); } $('ptGt').textContent = t; $('ptGp').innerHTML = art(p, { mood: m }, 190); hud(); wait(() => { if (life <= 0) { setGame(null); alive = false; return endGame(id, sc); } $('ptGp').innerHTML = art(p, { mood: 'open' }, 190); ask1(); }, 1250); };
    document.querySelectorAll('.pt-gm [data-g]').forEach(b => b.onclick = () => {
      if (lock || !alive) return; lock = true; const k = b.dataset.g;
      if (id === 'hilo') { let n; do n = 1 + rnd(9); while (n === v); const ok = (n > v) === (k === 'u') ? 1 : 0, o = v; v = n; $('ptGb').textContent = o + ' → ' + n; return res(ok, ok ? 'せいかい!' : 'ざんねん!', ok ? 'happy' : 'sad'); }
      if (id === 'janken') { const c = rnd(3), r = (c - k + 3) % 3; $('ptGb').textContent = '✊✌️✋'.match(/✊|✌️|✋/g)[c]; return res(r === 0 ? 2 : r === 1 ? 1 : 0, r === 0 ? 'あいこ! もう一回!' : r === 1 ? 'きみの かち!' : p.nm + 'の かち!', r === 1 ? 'sad' : 'happy'); }
      const c = pick(['l', 'r']); $('ptGb').textContent = c === 'l' ? '👈' : '👉'; $('ptGp').className = 'pt-gp ' + c; res(c === k ? 1 : 0, c === k ? 'あたり!' : 'はずれ!', c === k ? 'happy' : 'ok'); setTimeout(() => { const e = $('ptGp'); if (e) e.className = 'pt-gp'; }, 1000);
    }); ask1();
  }
  function rope() {
    view(top('🪢 なわとび', 'play') + '<canvas id="ptCv" class="pt-cv" width="360" height="420"></canvas><p class="pt-note" style="text-align:center">画面を タッチすると ジャンプ!</p>');
    const cv = $('ptCv'), x = cv.getContext('2d'); let on = true, raf = 0, last = 0, a = -Math.PI / 2, y = 0, vy = 0, sc = 0, im = null, go1 = false, hit = 0; X.sprite(i => { im = i; });
    const stop = () => { on = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); }, tap = () => { go1 = true; if (y === 0) { vy = -430; snd('select'); } }, key = e => { if (e.key === ' ') { tap(); e.preventDefault(); } }; document.addEventListener('keydown', key); cv.onpointerdown = e => { e.preventDefault(); tap(); }; setGame({ stop: stop, _s: () => ({ sc: sc, a: a, y: y, hit: hit }), _tap: tap });
    const line = f => { const c = Math.sin(a) * 175; x.strokeStyle = f ? '#c8553d' : '#e0907a'; x.lineWidth = f ? 7 : 5; x.beginPath(); x.moveTo(24, 215); x.quadraticCurveTo(180, 215 + c * 1.9, 336, 215); x.stroke(); };
    const loop = t => {
      if (!on) return; if (!page().classList.contains('active')) return stop(); const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; const V = go1 ? 3.9 + Math.min(3.2, sc * .11) : 0, o = a; a += V * dt;
      if (y < 0 || vy < 0) { vy += 1500 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0; }
      const PI2 = Math.PI / 2, k = Math.floor((a - PI2) / (2 * Math.PI)); if (Math.floor((o - PI2) / (2 * Math.PI)) < k) { if (y > -14) { hit = 1; snd('wrong'); stop(); setTimeout(() => { if (page().classList.contains('active') && $('ptCv')) endGame('jump', sc); }, 500); } else { sc++; snd('clue'); } }
      const s = x.createLinearGradient(0, 0, 0, 420); s.addColorStop(0, '#ffe9c4'); s.addColorStop(1, '#fffaf0'); x.fillStyle = s; x.fillRect(0, 0, 360, 420); x.fillStyle = '#c9d98a'; x.fillRect(0, 368, 360, 52); const fr = Math.cos(a) > 0; if (!fr) line(false); x.fillStyle = 'rgba(0,0,0,.12)'; x.beginPath(); x.ellipse(180, 380, 60 + y * .2, 9, 0, 0, 7); x.fill(); if (im) x.drawImage(im, 180 - 78, 380 - 168 + y, 156, 168); if (fr) line(true); x.fillStyle = '#8a5a2a'; [24, 336].forEach(b => { x.beginPath(); x.arc(b, 215, 9, 0, 7); x.fill(); }); x.fillStyle = '#4a3410'; x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText(sc + '回', 180, 40); if (!go1) { x.font = '19px sans-serif'; x.fillText('タッチで スタート!', 180, 170); }
      if (on) raf = requestAnimationFrame(loop);
    }; raf = requestAnimationFrame(loop);
  }
  return { fix: fix, tick: tick, need: need, dots: dots, ate: ate, played: played, callHtml: callHtml, bindCall: bindCall, refresh: refresh, special: special, seaNow: seaNow, shoot: shoot, albumTab: albumTab, bindAlbum: bindAlbum, diary: diary, back: back, age: age, perOf: perOf, isSnack: isSnack, GAMES: GAMES, game: game, act: { toilet: toilet, brush: brush, med: med, call: call }, pages: { stat: stat, nurse: nurse, mail: mail, pals: pals, code: code, gard: gard }, _: { enc: enc, dec: dec, sick: sick, DD: DD, post: post, maybeCall: maybeCall } };
};

;
/* == engine/pet.js == */
/* engine/pet.js — コラドンと なかまたち (学習コインで 育てる ゲーム)
 * 土台は engine/coin.js (コイン・ミッション・実)、絵は engine/pet-art.js、データは data/pet-data.js (PET)
 * 成長: 実を 食べた 数 1 → 赤ちゃん / 4 → 子ども / 11 → わかもの / 23 → もうすぐ… / 38 → おとな。おとなの 姿は 実の 種類で 決まる (17種)
 * お世話 (年れい・体重・トイレ・歯みがき・しつけ・びょうき・ともだち・はたけ…) は engine/pet-care.js
 * やさしい 決まり: 死なない・責めない。びょうきは 薬 (無料) で かならず なおる。来ない 日は ねむって 待つ。時間の 制限なし。お金の 支払いも くじの 課金も ない。
 * State.v2.pet に 足す もの: cur { id, kd(kd|kr|sr|mix), sp, nm, st, f{}, n, form, hun, cln, joy, t, lv, eq{}, poo, sl, like[], born, adult(おとなに なった ときの n), gen, pa } ・ old[] (旅立った なかま) ・ item{} ・ food{} ・ ate{} ・ furn[] ・ room ・ forms{} ・ card{} ・ evd (できごとの 日) ・ best{}
 */
const Pet = (function () {
  const C = Coin, FR = C.FR, SP = PetArt.SP, FORM = PetArt.FORM, STEP = [1, 4, 11, 23, 38], STN = ['たまご', '赤ちゃん', 'こども', 'わかもの', 'おとな'], NEXT_EGG = 10;
  const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => escapeHtml(String(s)), snd = t => { try { sfx(t); } catch (e) {} }, clamp = v => Math.max(0, Math.min(100, v)), save = C.save;
  function D() { const d = C.D(); ['item', 'food', 'ate', 'forms', 'card', 'best'].forEach(k => { d[k] = d[k] || {}; }); d.old = d.old || []; d.furn = d.furn || []; d.room = d.room || 'lib'; d.item.lib = 1; return d; }
  const cur = () => D().cur;
  const foodOf = id => PET.food.find(f => f[0] === id);
  const spOf = p => (p.kd !== 'mix' && SP[p.kd]) || p.sp || SP.kd;
  // 成長の だんかい: 実の 数 → 0〜4 (23 は わかもの の とちゅうの 目印)
  const stage = n => (n >= 38 ? 4 : n >= 11 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0);
  const nextAt = n => (n < 1 ? 1 : n < 4 ? 4 : n < 11 ? 11 : 38), prevAt = n => (n < 1 ? 0 : n < 4 ? 1 : n < 11 ? 4 : 11);
  function newPet(kd, sp, gen, pa) {
    const L = shuffle(PET.food.map(f => f[0]));
    return { id: Date.now(), kd: kd, sp: sp || null, nm: kd === 'mix' ? 'たまごちゃん' : 'ちび' + SP[kd].name, st: 0, f: { math: 0, sci: 0, jp: 0, soc: 0, eng: 0 }, fz: 0, n: 0, form: '', hun: 70, cln: 90, joy: 70, t: Date.now(), lv: 0, eq: {}, poo: 0, sl: 0, like: L.slice(0, 4), dis: L.slice(4, 5), kn: {}, born: Study.today(), gen: gen || 1, pa: pa || null };
  }
  // 実の 種類 → おとなの 姿
  function formOf(p) {
    const f = p.f, K = Object.keys(f), v = K.map(k => f[k]), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    if (mn >= 6 && mx - mn <= 4) return 'king';
    if (p.fz >= 10 && f.math >= 8 && f.sci >= 8) return 'hero';
    const s = K.slice().sort((a, b) => f[b] - f[a]); if (!f[s[0]]) return 'jp';
    return f[s[0]] >= f[s[1]] * 2 ? s[0] : [s[0], s[1]].sort().join('+');
  }
  const mood = p => (p.sl ? 'sleep' : p.ill || p.hun < 30 || p.cln < 25 ? 'sad' : p.joy > 75 ? 'open' : 'ok');
  const art = (p, o, size) => PetArt.draw(Object.assign({ sp: spOf(p), st: p.st, mood: mood(p), form: p.st === 4 ? p.form : '', eq: p.st >= 2 ? p.eq : {} }, o || {}), size);
  // 時間が たった 分 (さがりすぎない: 20 で 止まる)
  function pass() {
    const p = cur(); if (!p || !p.st || D().care) { if (p) p.t = Date.now(); return 0; }
    const h = Math.max(0, (Date.now() - p.t) / 36e5); if (h < 0.05) return 0; const k = p.sl ? 0.4 : 1, dn = (v, r) => Math.max(Math.min(v, 20), v - h * r * k);
    p.hun = dn(p.hun, 5); p.cln = dn(p.cln, 3.5); p.joy = dn(p.joy, 4); p.poo = Math.min(3, p.poo + (h >= 3 ? Math.floor(h / 3) : Math.random() < h / 3 ? 1 : 0)); if (h > 20) { p.hun = Math.max(p.hun, 45); p.cln = Math.max(p.cln, 45); p.joy = Math.max(p.joy, 50); p.poo = Math.min(1, p.poo); }   // 長い 間 来なくても 責めない: ねむって 待って いた
    p.t = Date.now(); return h;
  }
  const love = n => { const p = cur(), a = Math.floor(p.lv / 25); p.lv += n; if (Math.floor(p.lv / 25) > a) { C.add(15); setTimeout(() => say('なかよし レベルが ' + (a + 2) + 'に なったよ! これ あげる! (コイン +15)', 'happy'), 900); } };

  // ───── 画面 ─────
  let timer = 0, mt = 0, wander = 0, tab = 'form';
  const page = () => $('pagePet'), area = () => $('petArea');
  function stop() { clearTimeout(mt); clearInterval(timer); clearInterval(wander); if (game) { game.stop(); game = null; } }
  function view(h, f) { stop(); page().querySelectorAll('.pt-ov').forEach(o => o.remove()); area().innerHTML = h; const p = page(); if (p) p.scrollTop = 0; area().querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { snd('click'); go(b.dataset.pg); }); if (f) f(area()); }
  const top = (t, back) => '<div class="pt-top"><button class="jk-back" data-back data-pg="' + (back || 'home') + '" aria-label="もどる">←</button><b>' + t + '</b><span class="pt-coin no-furi">🪙 ' + D().coin + '</span></div>';
  function go(v) { const [k, a] = v.split(':'); ({ home: home, food: food, shop: shop, wear: wear, play: play, trip: trip, album: album, fruit: fruit, game: startGame, part: partner, furn: decorate, egg: eggs, help: help }[k] || Care.pages[k] || home)(a); }
  let toastT = 0;
  function say(t, m, ms) {
    const b = $('ptSay'); if (!b) return; const p = cur(); b.innerHTML = esc(t.replace(/\{n\}/g, p.nm)); b.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('show'), ms || 3600);
    if (m) face(m, 1800);
  }
  function face(m, ms) { const e = $('ptPet'); if (!e || !cur()) return; e.innerHTML = art(cur(), { mood: m }); clearTimeout(mt); mt = setTimeout(() => { const x = $('ptPet'); if (x) x.innerHTML = art(cur()); }, ms || 1500); }
  function anim(c, ms) { const e = $('ptPet'); if (!e) return; e.classList.remove('jump', 'shake', 'spin'); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms || 700); }
  function pop(txt, n) { const r = $('ptRoom'); if (!r) return; for (let i = 0; i < (n || 5); i++) { const s = document.createElement('span'); s.className = 'pt-pop'; s.textContent = txt; s.style.left = 50 + (Math.random() - 0.5) * 34 + '%'; s.style.animationDelay = i * 0.09 + 's'; r.appendChild(s); setTimeout(() => s.remove(), 1700); } }
  const barH = (i, n, v, c) => '<div class="pt-st" title="' + n + '"><span>' + i + '</span><i><i style="width:' + Math.round(v) + '%;background:' + (v < 30 ? '#e0603a' : c) + '"></i></i></div>';
  function bars() { const p = cur(), e = $('ptBars'); if (e) e.innerHTML = barH('🍙', 'おなか', p.hun, '#f0a030') + barH('🫧', 'きれい', p.cln, '#4aa8d8') + barH('💛', 'ごきげん', p.joy, '#e86a9a'); }

  function roomBg(id, night) {
    const W = { lib: ['#f3dfbd', '#c98f55'], sky: ['#a9dcf7', '#ffffff'], wood: ['#cfeab8', '#7fb56a'], wa: ['#f1ead6', '#c9d29a'], sea: ['#5fb7dd', '#f0dca8'], snow: ['#cfe4f5', '#ffffff'], sweet: ['#ffdfe9', '#f7b8c9'], space: ['#1d2350', '#8f97b8'] }[id] || ['#f3dfbd', '#c98f55'];
    let g = '<rect width="400" height="300" fill="' + W[0] + '"/>';
    const cl = (x, y, k, c) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + (c || '#fff') + '"><circle cx="0" cy="0" r="18"/><circle cx="22" cy="-8" r="22"/><circle cx="46" cy="0" r="17"/><rect x="-4" y="0" width="54" height="17" rx="8"/></g>';
    if (id === 'lib') { for (let s = 0; s < 3; s++) { g += '<rect x="0" y="' + (62 + s * 56) + '" width="400" height="8" fill="#a56a35"/>'; for (let x = 4, i = 0; x < 396; i++) { const w = 9 + (i * 7 + s * 5) % 9, h = 30 + (i * 13 + s * 7) % 16; if ((x > 150 && x < 250)) { x += w + 1; continue; } g += '<rect x="' + x + '" y="' + (62 + s * 56 - h) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + ['#c8553d', '#e0a94a', '#4f8a7a', '#5a76a8', '#8a6a9a', '#d98a5a'][(i + s * 2) % 6] + '" opacity=".78"/>'; x += w + 1; } } g += '<path d="M152 190V70Q152 22 200 22Q248 22 248 70V190Z" fill="#bfe3f2" stroke="#a56a35" stroke-width="8"/><path d="M200 24V190M152 100H248" stroke="#a56a35" stroke-width="5"/>'; }
    if (id === 'sky') g += cl(40, 60, 1) + cl(270, 40, 1.3) + cl(170, 110, .8) + '<circle cx="350" cy="110" r="24" fill="#ffd84a"/>';
    if (id === 'wood') g += [30, 95, 300, 365].map((x, i) => '<rect x="' + (x - 7) + '" y="110" width="14" height="110" fill="#8a5f3a"/><circle cx="' + x + '" cy="' + (90 + i % 2 * 14) + '" r="46" fill="' + ['#5fa45a', '#77b86a'][i % 2] + '"/>').join('') + '<circle cx="200" cy="60" r="26" fill="#fff3b0" opacity=".9"/>';
    if (id === 'wa') g += '<g fill="#fffdf4" stroke="#8a6236" stroke-width="5"><rect x="20" y="30" width="80" height="165"/><rect x="300" y="30" width="80" height="165"/></g><path d="M60 30V195M20 85H100M20 140H100M340 30V195M300 85H380M300 140H380" stroke="#8a6236" stroke-width="3"/><rect x="150" y="26" width="100" height="120" fill="#e8dcb8" stroke="#8a6236" stroke-width="5"/><path d="M165 130L200 60L235 130Z" fill="#7a98b8"/><path d="M188 84L200 60L212 84L204 80L200 88L195 80Z" fill="#fff"/>';
    if (id === 'sea') g += [[40, 60, 6], [90, 110, 9], [330, 50, 8], [360, 130, 5], [280, 90, 6]].map(b => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>').join('') + '<path d="M30 220Q15 170 34 130Q50 170 40 220M365 220Q350 160 372 120Q388 170 376 220" fill="#3f9a6a"/><path d="M70 90L100 76V104ZM98 90A20 12 0 1 0 138 90A20 12 0 1 0 98 90" fill="#ffb04a"/><path d="M330 170L306 158V182ZM308 170A18 11 0 1 1 272 170A18 11 0 1 1 308 170" fill="#ff7f8f"/>';
    if (id === 'snow') g += '<path d="M-20 215L90 60L190 215Z" fill="#8fb0cf"/><path d="M60 102L90 60L118 102L104 96L90 112L76 98Z" fill="#fff"/><path d="M180 215L300 40L430 215Z" fill="#7a9ec2"/><path d="M262 95L300 40L342 96L322 90L302 110L284 92Z" fill="#fff"/>' + [[30, 40], [150, 30], [220, 70], [370, 60], [130, 90]].map(b => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="4" fill="#fff"/>').join('');
    if (id === 'sweet') { for (let x = 0; x < 400; x += 50) g += '<rect x="' + x + '" width="25" height="215" fill="#fff" opacity=".45"/>'; g += '<path d="M0 0H400V26Q387 46 375 26Q362 60 350 26Q337 46 325 26Q312 56 300 26Q287 46 275 26Q262 60 250 26Q237 46 225 26Q212 56 200 26Q187 46 175 26Q162 60 150 26Q137 46 125 26Q112 56 100 26Q87 46 75 26Q62 60 50 26Q37 46 25 26Q12 56 0 26Z" fill="#8a4f35"/><circle cx="60" cy="130" r="26" fill="#ff8fb0" stroke="#fff" stroke-width="7"/><circle cx="345" cy="120" r="30" fill="#9ad8c0" stroke="#fff" stroke-width="7"/>'; }
    if (id === 'space') g += '<g fill="#fff">' + Array.from({ length: 34 }, (_, i) => '<circle cx="' + (i * 67 % 400) + '" cy="' + (i * 41 % 205) + '" r="' + (1 + i % 3 * .7) + '"/>').join('') + '</g><circle cx="320" cy="70" r="38" fill="#5aa0e0"/><path d="M296 52Q320 40 330 62Q318 82 300 78Z" fill="#7ac08a"/><ellipse cx="80" cy="80" rx="46" ry="9" fill="none" stroke="#e0c08a" stroke-width="6" transform="rotate(-18 80 80)"/><circle cx="80" cy="80" r="24" fill="#e0a868"/>';
    g += '<path d="M0 ' + (id === 'sky' ? '225Q100 205 200 222Q300 238 400 218' : '212H400') + 'V300H0Z" fill="' + W[1] + '"/>';
    if (id === 'lib' || id === 'wa') for (let i = 1; i < 6; i++) g += '<path d="M' + (200 + (i - 3) * 60) + ' 212L' + (200 + (i - 3) * 120) + ' 300" stroke="#000" stroke-width="1.5" opacity=".13"/>';
    if (night) g += '<rect width="400" height="300" fill="#141a44" opacity=".55"/>';
    return '<svg class="pt-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + g + '</svg>';
  }
  const SLOT = { w: [[14, 20], [80, 18]], f: [[8, 71], [79, 71], [20, 84]] };
  function furnHtml(L) { const n = { w: 0, f: 0 }; return (L || D().furn).map(id => { const f = PET.furn.find(x => x[0] === id) || SV[id]; if (!f) return ''; const s = SLOT[f[4]][n[f[4]]++]; return s ? '<span class="pt-furn" style="left:' + s[0] + '%;top:' + s[1] + '%">' + f[1] + '</span>' : ''; }).join(''); }
  const SV = {}; PET.trip.forEach(t => { SV['sv_' + t.id] = ['sv_' + t.id, t.sv[0], t.sv[1], 0, 'f']; });

  const ACT = { food: ['🍽️', 'ごはん'], brush: ['🪥', 'はみがき'], toilet: ['🚽', 'トイレ'], bath: ['🛁', 'おふろ'], play: ['⚽', 'あそぶ'], sleep: ['🌙', 'ねかせる'], med: ['💊', 'くすり'], stat: ['📋', 'ようす'], trip: ['✈️', 'おでかけ'], pals: ['👫', 'ともだち'], gard: ['🌾', 'はたけ'], mail: ['📮', 'てがみ'], wear: ['👒', 'きがえ'], furn: ['🛋️', 'もようがえ'], shop: ['🛍️', 'おみせ'], album: ['📔', 'アルバム'], warm: ['🔥', 'あたためる'], talk: ['💬', '話しかける'] };
  function home() {
    const d = D(); C.day(); if (!d.cur) return intro();
    const h = pass(), p = Care.fix(cur()); if (p.n >= 1 && p.st === 0) p.st = 1; if (!d.trip && !d.care) Care.tick(h); save();
    const tr = d.trip, out = tr || d.care, fr = C.fruits(), can = p.st === 4 && p.n - (p.adult || 38) >= NEXT_EGG, m = C.day(), sea = Care.seaNow(), now = new Date(), dot = Care.dots();
    const btns = L => '<div class="pt-acts">' + L.map(k => '<button data-act="' + k + '"><span>' + (k === 'sleep' && p.sl ? '☀️' : ACT[k][0]) + '</span>' + (k === 'sleep' && p.sl ? 'おこす' : ACT[k][1]) + (dot[k] && !out ? '<i class="pt-dot no-furi">' + dot[k] + '</i>' : '') + '</button>').join('') + '</div>';
    let H = '<div class="pt-top"><b>' + esc(p.nm) + '<button class="pt-nm" id="ptNm" aria-label="名前を 変える">✏️</button></b><span class="pt-coin no-furi">🪙 ' + d.coin + '</span></div>';
    H += '<div class="pt-room" id="ptRoom">' + roomBg(d.room, p.sl) + (sea ? '<div class="pt-sea">' + sea[4] + '</div>' : '') + furnHtml();
    if (tr) H += '<div class="pt-away"><span>🧳</span><b>' + esc(p.nm) + 'は ' + esc(PET.trip.find(t => t.id === tr.id).name) + 'へ おでかけ中</b><small>' + (tr.n >= tr.need ? '帰って きたよ!' : 'あと <b>' + (tr.need - tr.n) + '問</b> 正解すると 帰って くる') + '</small><i class="cm-b"><i style="width:' + Math.round(tr.n / tr.need * 100) + '%"></i></i>' + (tr.n >= tr.need ? '<button class="pt-btn" id="ptHome">🚪 むかえる</button>' : '<button class="pt-btn sub" id="ptCall2">すぐに よびもどす</button>') + '</div>';
    else if (d.care) H += '<div class="pt-away"><span>🏫</span><b>' + esc(p.nm) + 'は ほいくえんに いるよ</b><small>ヒナ先生と いっしょに あそんで いる。</small><button class="pt-btn" id="ptPick">むかえに 行く</button></div>';
    else { H += '<div class="pt-say" id="ptSay"></div><div class="pt-pet st' + p.st + '" id="ptPet" role="button" aria-label="なでる">' + art(p) + '</div>'; for (let i = 0; i < p.poo; i++) H += '<button class="pt-poo" data-poo style="left:' + [22, 66, 12][i] + '%" aria-label="そうじ">💩</button>'; if (p.st) H += '<button class="pt-cam" id="ptCam" aria-label="写真を とる">📷</button>'; H += '<span class="pt-clk no-furi">' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + '</span>'; }
    H += '</div>' + (out ? '' : Care.callHtml());
    const nx = nextAt(p.n), pv = prevAt(p.n);
    H += '<div class="pt-info"><div class="pt-stage"><span>' + STN[p.st] + (p.st === 4 ? ' · ' + FORM[p.form].n : '') + (p.gen > 1 ? ' · ' + p.gen + '代目' : '') + '</span><span>' + (p.st ? Care.age(p) + 'さい · ' : '') + 'なかよし Lv.' + (1 + Math.floor(p.lv / 25)) + '</span></div>' + (p.st < 4 ? '<div class="pt-grow"><i style="width:' + Math.round((p.n - pv) / (nx - pv) * 100) + '%"></i><em>つぎの 成長まで 実 あと ' + (nx - p.n) + 'こ</em></div>' : '<div class="pt-grow"><i style="width:' + Math.min(100, Math.round((p.n - (p.adult || 38)) / NEXT_EGG * 100)) + '%"></i><em>' + (can ? '旅立ちの じゅんびが できた!' : '旅立ちまで 実 あと ' + (NEXT_EGG - p.n + (p.adult || 38)) + 'こ') + '</em></div>') + (p.st ? '<div class="pt-bars" id="ptBars"></div>' : '') + '</div>';
    if (fr && !out) H += '<button class="pt-fruit" data-pg="fruit"><span>' + Object.keys(FR).filter(k => d.fr[k]).map(k => FR[k][0]).join('') + '</span><b>ちしきの 実を あげる <small>(' + fr + 'こ)</small></b><i>›</i></button>';
    if (can && !out) H += '<button class="pt-fruit go" data-pg="part"><span>🎒</span><b>' + esc(p.nm) + 'の 旅立ち</b><i>›</i></button>';
    if (!out) H += p.st ? '<div class="pt-h">お世話</div>' + btns(['food', 'brush', 'toilet', 'bath', 'play', 'sleep', 'med', 'stat']) : btns(['warm', 'talk']).replace('pt-acts', 'pt-acts two');
    H += '<div class="pt-card"><div class="pt-h">🎯 今日の ミッション <small>' + (C.streak() ? '🔥 ' + C.streak() + '日 つづけて' : '実は ここでしか もらえない') + '</small></div><div class="cm">' + C.missionHtml() + '</div>' + (m.b ? '<p class="pt-note">🎉 全部 クリア! また あした。<br>コインは このあとも もらえるよ。</p>' : '<p class="pt-note">3つ 全部で ボーナス コイン +40</p>' + (!m.lt && C.lightLeft() > 0 ? '<button class="pt-lk" id="ptLt">いそがしい日は 3問ずつに (今週 あと ' + C.lightLeft() + '回)</button>' : '')) + '</div>';
    H += '<div class="pt-h">くらし</div>' + btns(out || !p.st ? ['gard', 'mail', 'shop', 'album'] : ['trip', 'pals', 'gard', 'mail', 'wear', 'furn', 'shop', 'album']);
    H += '<button class="pt-lk ctr" data-pg="help">❓ コインと 実の もらい方</button>';
    view(H, r => {
      C.bindMissions(r); if (p.st) bars(); Care.bindCall();
      $('ptNm').onclick = rename; const L = $('ptLt'); if (L) L.onclick = () => { snd('click'); C.light(); home(); };
      r.querySelectorAll('[data-poo]').forEach(b => b.onclick = () => { snd('clue'); b.classList.add('gone'); p.poo = Math.max(0, p.poo - 1); p.cln = clamp(p.cln + 8); love(1); save(); setTimeout(() => b.remove(), 300); Care.refresh(); say(pick(['きれいに なった! ありがとう!', 'すっきり!']), 'happy'); });
      if (tr) { const a = $('ptHome'), b = $('ptCall2'); if (a) a.onclick = arrive; if (b) b.onclick = () => { snd('click'); D().trip = null; p.t = Date.now(); save(); home(); }; }
      else if (d.care) $('ptPick').onclick = Care.back;
      else { $('ptPet').onclick = pat; const c = $('ptCam'); if (c) c.onclick = Care.shoot; }
      r.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act));
      if (out) return;
      if (h > 20 && p.st) say(pick(PET.talk.back), 'open'); else greet();
      wander = setInterval(() => { if (!page().classList.contains('active')) return stop(); const e = $('ptPet'); if (!e || p.sl) return; if (p.st > 1 && Math.random() < .6) e.style.left = 50 + (Math.random() - .5) * 30 + '%'; if (Math.random() < .3) greet(); }, 5200);
      if (p.st && !p.sl) setTimeout(() => { if (page().classList.contains('active') && $('ptPet') && !document.querySelector('.pt-ov, .pt-bub')) { if (d.evd !== Study.today()) event(); else Care.special(); } }, d.evd !== Study.today() ? 1500 : 700);
    });
  }
  function greet() {
    const p = cur(), T = PET.talk; if (!p.st) return say(pick(['…ことこと。', '…ぴくっ。', 'なかから 小さな 音が する。']));
    if (p.sl) return say(pick(T.night)); if (p.ill) return say(pick(['こほん… ちょっと しんどい。', 'お薬 ほしいな…', '元気が 出ないよ…'])); if (p.wc) return say('もじもじ… トイレ…!'); if (p.st === 1) return say(pick(T.baby));
    if (p.hun < 30) return say(pick(T.hun)); if (p.cln < 30) return say(pick(T.dirt)); if (p.joy < 30) return say(pick(T.bore));
    const y = D().days[Study.today(new Date(Date.now() - 864e5))], k = y ? Object.values(y.ar).reduce((a, b) => a + b, 0) : 0; if (k >= 5 && Math.random() < .3) return say(pick(T.study).replace('{k}', k));
    if (p.per && Math.random() < .4) return say(pick(PET.pers[p.per][2]));
    say(pick(T.base));
  }
  let pats = 0;
  function pat() { const p = cur(); if (!p.st) return act('talk'); if (p.sl) return say(pick(PET.talk.night)); snd('select'); pats++; p.joy = clamp(p.joy + 3); if (pats % 3 === 1) love(1); pop('💗', 3); anim('jump'); say(pick(PET.talk.pat), 'happy', 1800); bars(); save(); }
  function act(k) {
    const p = cur(); snd('click');
    if (p.sl && ['food', 'play', 'trip', 'pals'].indexOf(k) >= 0) return say('むにゃ… (おこしてから にしよう)');
    if (p.ill && ['play', 'trip', 'pals'].indexOf(k) >= 0) return say('こほん… 先に お薬が ほしいな。');
    if (Care.act[k]) return Care.act[k]();
    if (['food', 'shop', 'wear', 'play', 'trip', 'album', 'furn'].indexOf(k) >= 0 || Care.pages[k]) return go(k);
    if (k === 'sleep') { p.sl = p.sl ? 0 : 1; if (!p.sl) p.joy = clamp(p.joy + 10); p.t = Date.now(); save(); home(); return; }
    if (k === 'warm' || k === 'talk') { anim('shake'); pop(k === 'warm' ? '🔥' : '🎵', 4); snd('clue'); return say(C.fruits() ? '「ちしきの 実」を あげると 生まれそう!' : 'もうすぐ 生まれそう! ミッションを 1つ クリアして「ちしきの 実」を あげよう。'); }
    if (k === 'bath') { if (p.sl) return say('むにゃ… (おこしてから にしよう)'); return bath(); }
  }
  // おふろ: 泡を 10こ わる
  function bath() {
    const p = cur(), r = $('ptRoom'); if (!r || r.querySelector('.pt-bub')) return; say('ごしごし! あわを タッチ!', 'happy', 5000); let n = 10;
    for (let i = 0; i < 10; i++) { const b = document.createElement('button'); b.className = 'pt-bub'; b.style.left = 30 + Math.random() * 40 + '%'; b.style.top = 34 + Math.random() * 46 + '%'; b.style.animationDelay = Math.random() + 's'; b.textContent = '🫧'; b.setAttribute('aria-label', 'あわ'); b.onclick = () => { b.remove(); snd('select'); n--; if (!n) { p.cln = 100; p.joy = clamp(p.joy + 8); love(2); save(); Care.refresh(); pop('✨', 8); anim('spin'); snd('chime'); say('ぴっかぴか〜!', 'happy'); } }; r.appendChild(b); }
  }

  // ───── はじまり・たまごえらび ─────
  function over(h, f) { const o = document.createElement('div'); o.className = 'pt-ov'; o.innerHTML = '<div class="pt-box">' + h + '</div>'; page().appendChild(o); const c = () => o.remove(); o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { snd('click'); c(); }); if (f) f(o, c); return c; }
  function intro() {
    view('<div class="pt-top"><b>コラドンと なかまたち</b><span></span></div><div class="pt-card pt-intro"><img src="assets/img/chars/spirits/koradon_point.webp" alt="コラドン"><p>やあ、ハル! 知の図書館の おくで、<b>精霊の たまご</b>を 見つけたんだ。</p><p>たまごは「<b>ちしきの 実</b>」を 食べて 大きく なる。実は、毎日の <b>ミッション</b>を やりとげると 1つ もらえるよ。</p><p>問題に 正解すると <b>コイン</b>も たまる。ごはんや 服、旅行に 使ってね。</p></div><button class="pt-btn big" data-pg="egg">たまごを えらぶ</button>');
  }
  function eggs() {
    const d = D(), K = ['kd', 'kr', 'sr'], T = { kd: '元気いっぱい。いつも わくわくして いる 子。', kr: 'しっかり者。きちんと するのが 好きな 子。', sr: 'はずかしがりや。じっくり 考える 子。' };
    view((d.cur || d.old.length ? '' : '') + '<div class="pt-top"><b>どの たまごに する?</b><span></span></div><div class="pt-eggs">' + K.map(k => '<button data-egg="' + k + '">' + PetArt.draw({ sp: SP[k], st: 0 }, 150) + '<b>' + SP[k].name + 'の たまご</b><small>' + T[k] + '</small></button>').join('') + '</div><p class="pt-note">ほかの たまごも、この子が 旅立った あとに 育てられます。</p>', r => r.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { snd('unlock'); const d = D(); d.cur = newPet(b.dataset.egg, null, (d.old.length ? d.old[d.old.length - 1].gen : 0) + 1); save(); home(); }));
  }
  function rename() { const p = cur(); snd('click'); over('<h3>名前を つけよう</h3><input class="jk-ex" id="ptName" maxlength="10" value="' + esc(p.nm) + '"><button class="pt-btn" id="ptOk">これに する</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptOk').onclick = () => { const v = $('ptName').value.trim(); if (v) { p.nm = v.slice(0, 10); save(); snd('unlock'); } c(); home(); }; }); }

  // ───── ちしきの 実 と 成長 ─────
  function fruit() {
    const d = D(), p = cur(), F = p.f, mx = Math.max(1, ...Object.values(F));
    let h = top('ちしきの 実') + '<div class="pt-mini">' + art(p, { mood: 'open' }, 150) + '</div><div class="pt-frs">' + Object.keys(FR).map(k => '<button data-fr="' + k + '" style="--c:' + FR[k][3] + '"' + (d.fr[k] ? '' : ' disabled') + '><span>' + FR[k][0] + '</span><b>' + FR[k][1] + '</b><small>× ' + d.fr[k] + '</small></button>').join('') + '</div>';
    if (p.st > 0) h += '<div class="pt-card"><div class="pt-h">これまでに 食べた 実</div>' + Object.keys(F).map(k => '<div class="pt-fb"><span>' + FR[k][0] + ' ' + FR[k][2] + '</span><i><i style="width:' + F[k] / mx * 100 + '%;background:' + FR[k][3] + '"></i></i><b>' + F[k] + '</b></div>').join('') + '</div>';
    if (p.st >= 2 && p.st < 4) { const q = formOf(p); h += '<div class="pt-card pt-guess"><div class="pt-sil">' + PetArt.draw({ sp: spOf(p), st: 4, form: q }, 130) + '</div><div><div class="pt-h">未来の よそう</div><p>この まま 育つと… <b>' + (d.forms[q] ? FORM[q].n : '？？？') + '</b></p><small>2つの 教科の 組み合わせで 変わる。「にじの 実」は すきな 教科に できるよ。</small></div></div>'; }
    view(h, r => r.querySelectorAll('[data-fr]').forEach(b => b.onclick = () => { snd('click'); if (b.dataset.fr === 'free') return over('<h3>🌈 どの 教科の 実に する?</h3><div class="pt-frs">' + Object.keys(F).map(k => '<button data-k="' + k + '" style="--c:' + FR[k][3] + '"><span>' + FR[k][0] + '</span><b>' + FR[k][2] + '</b><small>いま ' + F[k] + '</small></button>').join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { c(); eat(x.dataset.k, 'free'); })); eat(b.dataset.fr, b.dataset.fr); }));
  }
  function eat(k, from) {
    const d = D(), p = cur(); if (!d.fr[from]) return; d.fr[from]--; p.f[k]++; if (from === 'free') p.fz++; p.n++; p.joy = clamp(p.joy + 15); p.hun = clamp(p.hun + 8); p.lv += 3;
    const st = stage(p.n), old = p.st; let f2 = '';
    if (st > old) { p.st = st; if (st === 4) { f2 = p.form = formOf(p); p.eq = {}; /* 職業の 姿が 見える ように 服は たんすに もどす */ p.adult = p.n; if (!d.forms[f2]) d.forms[f2] = { d: Study.today(), nm: p.nm, kd: p.kd, sp: p.sp }; } }
    if (st > old) { p.w = [5, 8, 16, 26, 36][st]; if (st === 2) p.per = Care.perOf(p); Care.diary(st === 1 ? 'たまごから 生まれた!' : p.nm + 'が ' + STN[st] + 'に なった!' + (st === 4 ? ' (' + FORM[p.form].n + ')' : '')); }
    p.t = Date.now(); save();
    if (st > old) return evolve(old, st);
    snd('chime'); home(); setTimeout(() => { pop(FR[k][0], 6); anim('jump'); say(pick(PET.talk.fruit), 'eat', 3000); }, 80);
  }
  function evolve(a, b) {
    const p = cur(), was = PetArt.draw({ sp: spOf(p), st: a, crack: a === 0 ? 2 : 0, eq: a >= 2 ? p.eq : {}, mood: 'wow' }, 230), now = art(p, { mood: 'happy' }, 230);
    const T = ['', 'たまごから 生まれた!', 'おおきく なった!', 'わかものに なった!', FORM[p.form] ? 'おとなに なった!' : ''][b];
    view('<div class="pt-evo"><div class="pt-rays"></div><div class="pt-e1">' + was + '</div><div class="pt-e2">' + now + '</div><h2>' + T + '</h2>' + (b === 4 ? '<div class="pt-fname">' + (FORM[p.form].rare ? '✨ レア ✨ ' : '') + FORM[p.form].n + '</div><p>' + Object.keys(p.f).filter(k => p.f[k]).sort((x, y) => p.f[y] - p.f[x]).slice(0, 3).map(k => FR[k][0] + ' ' + FR[k][2] + ' ' + p.f[k]).join('　') + '</p>' : (b === 2 && p.per ? '<p>せいかくは <b>' + PET.pers[p.per][0] + '</b> みたい!</p>' : '<p>' + esc(p.nm) + 'は とても うれしそう!</p>')) + '<button class="pt-btn big" data-pg="home">やったね!</button></div>', () => { snd('reveal'); setTimeout(() => snd('resolved'), 1500); });
    if (b === 1) setTimeout(() => { if (area().querySelector('.pt-evo') && !document.querySelector('.pt-ov')) rename(); }, 3200); C.add(b * 20);
  }

  // ───── ごはん ─────
  let foodTab = 'meal';
  function food(t) {
    if (t) foodTab = t; const d = D(), p = cur(), L = PET.food.filter(f => Care.isSnack(f[0]) === (foodTab === 'snack'));
    view(top('🍽️ ごはん') + '<div class="pt-mini">' + art(p, null, 120) + '<div class="pt-bars" id="ptBars"></div></div><div class="jk-seg"><button data-t="meal" class="' + (foodTab === 'meal' ? 'on' : '') + '">🍙 ごはん</button><button data-t="snack" class="' + (foodTab === 'snack' ? 'on' : '') + '">🍓 おやつ</button></div><div class="pt-foods">' + L.map(f => { const own = d.food[f[0]] || 0, k = p.kn[f[0]]; return '<button data-f="' + f[0] + '"' + (own || d.coin >= f[3] ? '' : ' class="no"') + '><span>' + f[1] + '</span><b>' + f[2] + '</b><small>' + (own ? 'ある ×' + own : '🪙 ' + f[3]) + '</small>' + (k ? '<em>' + (k === 2 ? '❤️' : k === 1 ? '😣' : '') + '</em>' : '') + '</button>'; }).join('') + '</div><p class="pt-note">' + (foodTab === 'snack' ? 'おやつは ごきげんが よく 上がる。食べた あとは はみがき!' : 'ごはんは おなかが いっぱいに なる。') + '<br>大すきな 物が 4つ、苦手な 物が 1つ あるよ。さがして みよう。</p>', r => { bars(); r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); food(b.dataset.t); }); r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => feed(b.dataset.f)); });
  }
  function feed(id) {
    const d = D(), p = cur(), f = foodOf(id);
    if (p.hun >= 97 && !Care.isSnack(id)) { snd('click'); home(); return setTimeout(() => say(pick(PET.talk.full), 'open'), 60); }
    if (d.food[id]) d.food[id]--; else if (!C.spend(f[3])) { snd('wrong'); return note('コインが 足りないよ。問題を といて ためよう!'); }
    const L = p.like.indexOf(id) >= 0, X = p.dis.indexOf(id) >= 0; p.hun = clamp(p.hun + f[4]); p.joy = clamp(p.joy + f[5] * (L ? 2 : X ? .3 : 1)); p.kn[id] = L ? 2 : X ? 1 : 3; d.ate[id] = (d.ate[id] || 0) + 1; d.meal = (d.meal || 0) + 1; love(L ? 3 : 1); Care.ate(id); save(); snd('clue');
    home(); setTimeout(() => { pop(f[1], 4); face('eat', 1500); say(pick(L ? PET.talk.like : X ? PET.talk.dis : ['もぐもぐ… おいしい!', 'ごちそうさま!', 'おなか ぽかぽか!']), null, 1700); }, 60);
    // 産地の 一言 (3回に 1回は クイズ)
    setTimeout(() => { if (!$('ptPet') || document.querySelector('.pt-ov')) return; if (f[7] && d.meal % 3 === 0) return quizFood(f); say('💡 ' + f[6], null, 7000); }, 2000);
  }
  function quizFood(f) {
    const o = [f[7]]; shuffle(PET.food.filter(x => x[7]).map(x => x[7])).forEach(v => { if (o.length < 4 && o.indexOf(v) < 0 && /[県道府]$/.test(v) === /[県道府]$/.test(f[7])) o.push(v); }); ['中国', 'ブラジル', 'イタリア'].forEach(v => { if (o.length < 4) o.push(v); });
    ask(f[1] + ' ' + f[8], o, f[6], ok => { if (ok) { C.add(5); say('ものしり! コイン +5', 'happy'); } else say('つぎは 覚えて おこう!'); });
  }
  function ask(q, o, exp, done) { over('<h3>' + esc(q) + '</h3><div class="jk-opts">' + shuffle(o.map((t, i) => i)).map(i => '<button class="jk-opt" data-i="' + i + '">' + esc(o[i]) + '</button>').join('') + '</div><div id="ptQ"></div>', (ov, c) => { let dn = 0; ov.querySelectorAll('.jk-opt').forEach(b => b.onclick = () => { if (dn) return; dn = 1; const ok = b.dataset.i === '0'; try { sfx(ok ? 'unlock' : 'wrong'); } catch (e) {} Study.log('soc', ok); ov.querySelectorAll('.jk-opt').forEach(x => { x.disabled = true; if (x.dataset.i === '0') x.classList.add('ok'); else if (x === b) x.classList.add('ng'); }); $('ptQ').innerHTML = '<p class="pt-note">💡 ' + esc(exp) + '</p><button class="pt-btn" id="ptNx">つぎへ</button>'; $('ptNx').onclick = () => { snd('click'); c(); done(ok); }; }); }); }
  function note(t) { over('<p>' + t + '</p><button class="pt-btn" data-x>OK</button>'); }

  // ───── おみせ ─────
  let shopTab = 'wear';
  function shop(a) {
    if (a) shopTab = a; const d = D(), T = [['wear', '👒 服'], ['furn', '🛋️ 家具'], ['room', '🏠 部屋'], ['ex', '🎮 こうかん']];
    let h = top('🛍️ おみせ') + '<div class="jk-seg">' + T.map(t => '<button data-t="' + t[0] + '" class="' + (shopTab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    const card = (id, pic, nm, pr) => '<button data-buy="' + id + '" data-pr="' + pr + '" class="' + (d.item[id] ? 'own' : d.coin < pr ? 'no' : '') + '"><span class="pt-pic">' + pic + '</span><b>' + nm + '</b><small>' + (d.item[id] ? '✅ もっている' : '🪙 ' + pr) + '</small></button>';
    if (shopTab === 'wear') h += '<div class="pt-goods">' + PET.wear.map(w => card(w[0], PetArt.icon(w[0]), w[1], w[2])).join('') + '</div>';
    if (shopTab === 'furn') h += '<div class="pt-goods">' + PET.furn.map(f => card(f[0], f[1], f[2], f[3])).join('') + '</div>';
    if (shopTab === 'room') h += '<div class="pt-goods rm">' + PET.room.map(f => card(f[0], '<span class="pt-rm">' + roomBg(f[0]) + '</span>', f[1], f[2])).join('') + '</div>';
    if (shopTab === 'ex') h += '<div class="pt-card"><p>「ごほうび ゲーム」の <b>ゲームトークン</b>と コインを 取りかえられます。</p><p>🎮 トークン <b>' + (State.gameTokens || 0) + '</b>こ　🪙 コイン <b>' + d.coin + '</b></p><button class="pt-btn" data-ex="1">🪙 20 → 🎮 1</button><button class="pt-btn" data-ex="2">🎮 1 → 🪙 20</button></div>';
    view(h, r => {
      r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); shop(b.dataset.t); });
      r.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { if (b.dataset.ex === '1') { if (!C.spend(20)) { snd('wrong'); return note('コインが 足りないよ。'); } State.gameTokens = (State.gameTokens || 0) + 1; } else { if (!(State.gameTokens > 0)) { snd('wrong'); return note('トークンが ないよ。'); } State.gameTokens--; D().coin += 20; } snd('unlock'); save(); shop(); });
      r.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const id = b.dataset.buy, pr = +b.dataset.pr; snd('click'); if (D().item[id]) return go(shopTab === 'wear' ? 'wear' : 'furn'); if (D().coin < pr) return note('あと 🪙 ' + (pr - D().coin) + ' 足りないよ。問題を といて ためよう!');
        over('<div class="pt-pic big">' + b.querySelector('.pt-pic').innerHTML + '</div><h3>' + b.querySelector('b').textContent + '</h3><p>🪙 ' + pr + ' で 買いますか?</p><button class="pt-btn" id="ptBuy">買う</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptBuy').onclick = () => { if (!C.spend(pr)) return c(); D().item[id] = 1; const p = cur(), W = PET.wear.find(w => w[0] === id); if (W && p && p.st >= 2) p.eq[slotOf(id)] = id; if (shopTab === 'room') D().room = id; if (shopTab === 'furn') place(id); save(); snd('unlock'); c(); const y = page().scrollTop; shop(); page().scrollTop = y; }; }); });
    });
  }
  const slotOf = id => ['hat', 'face', 'neck', 'back', 'hand'].find(s => PetArt.I[id] && PetArt.I[id][s]);
  function place(id) { const d = D(), f = PET.furn.find(x => x[0] === id) || SV[id]; if (!f) return; const same = d.furn.filter(x => ((PET.furn.find(y => y[0] === x) || SV[x]) || [])[4] === f[4]); if (same.length >= SLOT[f[4]].length) d.furn.splice(d.furn.indexOf(same[0]), 1); d.furn.push(id); }
  function wear() {
    const d = D(), p = cur(), own = PET.wear.filter(w => d.item[w[0]]);
    if (!p.st || p.st < 2) return view(top('👒 きがえ') + '<div class="pt-card pt-intro"><p>まだ 小さくて 服が 着られないよ。<br><b>こども</b>に なったら 着せて あげよう。</p></div><button class="pt-btn" data-pg="shop:wear">おみせを 見る</button>');
    const S = [['hat', 'ぼうし'], ['face', 'めがね'], ['neck', '首'], ['back', 'せなか'], ['hand', '手']];
    view(top('👒 きがえ') + '<div class="pt-mini big">' + art(p, { mood: 'open' }, 210) + '</div>' + (own.length ? S.map(s => { const L = own.filter(w => slotOf(w[0]) === s[0]); return L.length ? '<div class="pt-h">' + s[1] + '</div><div class="pt-goods sm">' + L.map(w => '<button data-w="' + w[0] + '" class="' + (p.eq[s[0]] === w[0] ? 'on' : '') + '"><span class="pt-pic">' + PetArt.icon(w[0]) + '</span><b>' + w[1] + '</b></button>').join('') + '</div>' : ''; }).join('') : '<p class="pt-note">まだ 服が ないよ。おみせで えらぼう。</p>') + '<button class="pt-btn" data-pg="shop:wear">おみせへ</button>' + (Object.keys(p.eq).length ? '<button class="pt-btn sub" id="ptOff">全部 ぬぐ</button>' : ''), r => {
      r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { snd('select'); const s = slotOf(b.dataset.w); if (p.eq[s] === b.dataset.w) delete p.eq[s]; else p.eq[s] = b.dataset.w; save(); const y = page().scrollTop; wear(); page().scrollTop = y; }); const o = $('ptOff'); if (o) o.onclick = () => { snd('click'); p.eq = {}; save(); wear(); };
    });
  }
  function decorate() {
    const d = D(), F = PET.furn.filter(f => d.item[f[0]]).concat(Object.values(SV).filter(f => d.item[f[0]])), R = PET.room.filter(r => d.item[r[0]]);
    view(top('🛋️ もようがえ') + '<div class="pt-room sm">' + roomBg(d.room) + furnHtml() + '</div><div class="pt-h">部屋</div><div class="pt-goods rm">' + R.map(f => '<button data-r="' + f[0] + '" class="' + (d.room === f[0] ? 'on' : '') + '"><span class="pt-pic"><span class="pt-rm">' + roomBg(f[0]) + '</span></span><b>' + f[1] + '</b></button>').join('') + '</div><div class="pt-h">家具と おみやげ <small>かべ 2つ・ゆか 3つまで</small></div>' + (F.length ? '<div class="pt-goods sm">' + F.map(f => '<button data-f="' + f[0] + '" class="' + (d.furn.indexOf(f[0]) >= 0 ? 'on' : '') + '"><span class="pt-pic">' + f[1] + '</span><b>' + f[2] + '</b></button>').join('') + '</div>' : '<p class="pt-note">まだ ないよ。おみせか おでかけで 手に 入る。</p>') + '<button class="pt-btn" data-pg="shop:furn">おみせへ</button>', r => {
      const re = () => { save(); const y = page().scrollTop; decorate(); page().scrollTop = y; };
      r.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { snd('select'); d.room = b.dataset.r; re(); });
      r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { snd('select'); const i = d.furn.indexOf(b.dataset.f); if (i >= 0) d.furn.splice(i, 1); else place(b.dataset.f); re(); });
    });
  }

  // ───── おでかけ ─────
  function trip() {
    const d = D(), p = cur(); if (p.st < 2) return view(top('✈️ おでかけ') + '<div class="pt-card pt-intro"><p>まだ 小さいから、おるすばん。<br><b>こども</b>に なったら 旅に 出られるよ。</p></div>');
    view(top('✈️ おでかけ') + '<p class="pt-note">旅に 出ると、<b>問題に 正解した 数だけ</b> 進んで、えはがきと おみやげを 持って 帰って くるよ。</p><div class="pt-trips">' + PET.trip.map(t => '<button data-tr="' + t.id + '" class="' + (d.coin < t.cost ? 'no' : '') + '"><img loading="lazy" src="assets/img/' + t.img + '.webp" alt=""><b>' + t.name + (d.card[t.id] ? ' 📮' : '') + '</b><small>🪙 ' + t.cost + ' · ' + t.need + '問 正解で 帰る</small></button>').join('') + '</div>', r => r.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => {
      const t = PET.trip.find(x => x.id === b.dataset.tr); snd('click'); if (D().coin < t.cost) return note('コインが 足りないよ。');
      over('<img class="pt-ph" src="assets/img/' + t.img + '.webp" alt=""><h3>' + t.name + '</h3><p>🪙 ' + t.cost + ' で 出発しますか?<br><small>' + t.need + '問 正解すると 帰って くるよ</small></p><button class="pt-btn" id="ptGo">いってらっしゃい!</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptGo').onclick = () => { if (!C.spend(t.cost)) return c(); pass(); D().trip = { id: t.id, n: 0, need: t.need }; Care.diary(p.nm + 'は ' + t.name + 'へ 出かけた。'); save(); snd('chime'); c(); home(); }; });
    }));
  }
  function arrive() {
    const d = D(), p = cur(), t = PET.trip.find(x => x.id === d.trip.id); snd('resolved');
    view('<div class="pt-evo pt-post"><div class="pt-mini">' + art(p, { mood: 'happy', eq: Object.assign({}, p.eq, { back: 'pack' }) }, 150) + '</div><h2>ただいま!</h2><div class="pt-pc"><img src="assets/img/' + t.img + '.webp" alt=""><div><b>' + t.name + '</b><p>' + t.fact + '</p></div></div><p>おみやげ: <b>' + t.sv[0] + ' ' + t.sv[1] + '</b></p><button class="pt-btn big" id="ptPq">えはがきの クイズ</button></div>', () => { $('ptPq').onclick = () => { snd('click'); ask(t.q[0], t.q[1], t.fact, ok => { const nw = !d.card[t.id]; d.card[t.id] = { d: Study.today(), ok: ok || (d.card[t.id] || {}).ok ? 1 : 0 }; d.item['sv_' + t.id] = 1; if (nw) place('sv_' + t.id); D().trip = null; p.joy = 100; p.hun = clamp(p.hun - 15); p.t = Date.now(); love(4); C.add(ok ? 25 : 10); save(); home(); setTimeout(() => say(ok ? 'クイズ 正解! コイン +25!' : '楽しかった! コイン +10', 'happy'), 100); }); }; });
  }

  // ───── 今日の できごと ─────
  function event() {
    const d = D(), p = cur(), e = PET.ev[(C.dayNo() * 7 + p.gen) % PET.ev.length]; d.evd = Study.today(); save(); snd('chime');
    over('<div class="pt-mini">' + art(p, { mood: 'wow' }, 120) + '</div><h3>今日の できごと</h3><p>' + esc(e[0]).replace(/\{n\}/g, esc(p.nm)) + '</p>' + e[1].map((c, i) => '<button class="pt-btn sub" data-c="' + i + '">' + esc(c[0]) + '</button>').join(''), (o, close) => o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = e[1][+b.dataset.c], g = c[2]; snd('unlock'); p.joy = clamp(p.joy + (g.j || 0)); if (g.c) C.add(g.c); if (g.f) d.food[g.f] = (d.food[g.f] || 0) + 1; love(2); save(); o.querySelector('.pt-box').innerHTML = '<div class="pt-mini">' + art(p, { mood: 'happy' }, 120) + '</div><p>' + esc(c[1]).replace(/\{n\}/g, esc(p.nm)) + '</p><p class="pt-note">' + (g.c ? '🪙 +' + g.c + ' ' : '') + (g.f ? foodOf(g.f)[1] + ' ' + foodOf(g.f)[2] + ' を もらった ' : '') + '💛 ごきげん アップ</p><button class="pt-btn">とじる</button>'; o.querySelector('.pt-btn').onclick = () => { snd('click'); close(); home(); }; }));
  }

  // ───── 旅立ちと 次の 世代 ─────
  const palSp = a => Object.assign(PetArt.tone(a[1]), { mark: a[2], dir: a[3], pat: a[4] });
  function partner() {
    const p = cur(); if (!(p && p.st === 4 && p.n - (p.adult || 38) >= NEXT_EGG)) return home();
    const L = shuffle(PET.pals).slice(0, 3);
    view(top('🎒 旅立ち') + '<div class="pt-mini">' + art(p, { mood: 'open' }, 150) + '</div><div class="pt-card pt-intro"><p><b>' + esc(p.nm) + '</b>は りっぱに 育った。精霊の 森で 新しい くらしを 始めるよ。</p><p>いっしょに 行く なかまを えらぶと、2人に にた <b>たまご</b>が やって くる。</p></div><div class="pt-eggs">' + L.map((a, i) => '<button data-pl="' + i + '">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 150) + '<b>' + a[0] + '</b><small>' + a[6] + '</small></button>').join('') + '</div><button class="pt-btn sub" id="ptSolo">1人で 旅に 出る</button><p class="pt-note">1人で 旅立つと、つぎは コラドン・コラリン・シロの たまごから えらべます。</p><p class="pt-note">旅立っても アルバムの「なかま」から いつでも 会えます。</p>', r => {
      const leave = () => { const d = D(); Care.diary(p.nm + 'が 旅立った。'); d.old.push({ id: p.id, nm: p.nm, kd: p.kd, sp: p.sp, form: p.form, eq: p.eq, f: p.f, gen: p.gen, lv: p.lv, born: p.born, left: Study.today() }); };
      r.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const a = L[+b.dataset.pl], A = spOf(p), B = palSp(a), t = 0.35 + Math.random() * 0.3, sp = Object.assign(PetArt.tone(PetArt.mix(A.body, B.body, t)), { mark: pick([A.mark, B.mark]), dir: pick([A.dir, B.dir]), pat: Math.random() < .75 ? B.pat || A.pat || '' : A.pat || '' });
        over('<h3>' + a[0] + 'と いっしょに 行く?</h3><p>' + esc(p.nm) + 'は 精霊の 森へ うつります。</p><button class="pt-btn" id="ptYes">おくり出す</button><button class="pt-btn sub" data-x>まだ いっしょに いる</button>', (o, c) => { $('ptYes').onclick = () => { leave(); const d = D(); d.old[d.old.length - 1].mate = a[0]; d.cur = newPet('mix', sp, p.gen + 1, [p.nm, a[0]]); C.add(100); save(); c(); view('<div class="pt-evo"><div class="pt-rays"></div><div class="pt-duo">' + PetArt.draw({ sp: A, st: 4, form: p.form, mood: 'happy' }, 140) + PetArt.draw({ sp: B, st: 4, form: a[5], mood: 'happy' }, 140) + '</div><div class="pt-e2 now">' + PetArt.draw({ sp: sp, st: 0 }, 150) + '</div><h2>新しい たまごが 来た!</h2><p>' + esc(p.nm) + ' と ' + a[0] + ' に そっくりの 色だね。(コイン +100)</p><button class="pt-btn big" data-pg="home">はじめまして!</button></div>', () => snd('resolved')); }; }); });
      $('ptSolo').onclick = () => { snd('click'); over('<p>' + esc(p.nm) + 'を おくり出して、新しい たまごを えらびますか?</p><button class="pt-btn" id="ptYes">おくり出す</button><button class="pt-btn sub" data-x>まだ いっしょに いる</button>', (o, c) => { $('ptYes').onclick = () => { leave(); D().cur = null; C.add(100); save(); c(); eggs(); }; }); };
    });
  }

  // ───── アルバム ─────
  function album(a) {
    if (a) tab = a; const d = D(), T = [['form', '姿 ' + Object.keys(d.forms).length + '/' + Object.keys(FORM).length], ['card', 'えはがき ' + Object.keys(d.card).length + '/' + PET.trip.length], ['old', 'なかま ' + d.old.length], ['food', '食べ物 ' + Object.keys(d.ate).length + '/' + PET.food.length], ['photo', '写真 ' + (d.photo || []).length], ['diary', '日記']];
    let h = top('📔 アルバム') + '<div class="jk-seg wrap">' + T.map(t => '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    if (tab === 'form') h += '<div class="pt-goods fm">' + Object.keys(FORM).map(k => { const g = d.forms[k]; return '<div class="' + (g ? '' : 'lock') + '"><span class="pt-pic">' + PetArt.draw({ sp: g ? (g.kd !== 'mix' && SP[g.kd]) || g.sp || SP.kd : SP.kd, st: 4, form: k }, 110) + '</span><b>' + (g ? FORM[k].n : '？？？') + '</b><small>' + (g ? esc(g.nm) : k === 'king' ? '5教科を 同じ くらい' : k === 'hero' ? 'にじの 実を たくさん + 算数と 理科' : k.split('+').map(x => FR[x][2]).join(' と ')) + '</small></div>'; }).join('') + '</div>';
    if (tab === 'card') h += Object.keys(d.card).length ? '<div class="pt-trips">' + PET.trip.filter(t => d.card[t.id]).map(t => '<div class="pt-pcs"><img loading="lazy" src="assets/img/' + t.img + '.webp" alt=""><b>' + t.sv[0] + ' ' + t.name + '</b><small>' + t.fact + '</small></div>').join('') + '</div>' : '<div class="pt-empty"><span>📮</span><p>おでかけすると、えはがきが たまるよ。</p></div>';
    if (tab === 'old') h += d.old.length ? '<div class="pt-goods fm">' + d.old.slice().reverse().map((o, i) => '<button data-o="' + (d.old.length - 1 - i) + '"><span class="pt-pic">' + PetArt.draw({ sp: (o.kd !== 'mix' && SP[o.kd]) || o.sp || SP.kd, st: 4, form: o.form, eq: o.eq || {}, mood: 'open' }, 110) + '</span><b>' + esc(o.nm) + '</b><small>' + o.gen + '代目 · ' + FORM[o.form].n + (o.mate ? '<br>' + o.mate + 'と いっしょ' : '') + '</small></button>').join('') + '</div>' : '<div class="pt-empty"><span>🎒</span><p>旅立った 精霊に ここで 会えるよ。</p></div>';
    if (tab === 'food') h += '<div class="pt-fl">' + PET.food.map(f => '<div class="' + (d.ate[f[0]] ? '' : 'lock') + '"><span>' + f[1] + '</span><div><b>' + f[2] + '</b><small>' + (d.ate[f[0]] ? f[6] : 'まだ 食べて いない') + '</small></div></div>').join('') + '</div>';
    if (tab === 'photo' || tab === 'diary') h += Care.albumTab(tab);
    view(h, r => { Care.bindAlbum(r); r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); album(b.dataset.t); }); r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = d.old[+b.dataset.o]; snd('chime'); over('<div class="pt-mini">' + PetArt.draw({ sp: (o.kd !== 'mix' && SP[o.kd]) || o.sp || SP.kd, st: 4, form: o.form, eq: o.eq || {}, mood: 'happy' }, 180) + '</div><h3>' + esc(o.nm) + '</h3><p>「' + pick(['会いに 来て くれたの? うれしい!', '森の くらし、とっても 楽しいよ。', '毎日 いっしょに 勉強したね。ずっと 覚えてるよ。', 'きみの おかげで ' + FORM[o.form].n + 'に なれたよ!']) + '」</p><p class="pt-note">' + o.born + ' 生まれ</p><button class="pt-btn" data-x>またね!</button>'); }); });
  }
  function help() {
    view(top('❓ コインと 実') + '<div class="pt-card"><div class="pt-h">🪙 コイン — ごはん・服・家具・旅</div><table class="jk-tbl"><tr><td>算数・理科 1問 正解</td><td>+2</td></tr><tr><td>ほかの 教科 1問 正解</td><td>+1</td></tr><tr><td>前に まちがえた 問題を 直せた (4教科 道場)</td><td>さらに +2</td></tr><tr><td>まちがいノートに 理由を 書く</td><td>+1</td></tr><tr><td>英語ニュースを 読む (1日 1回)</td><td>+10</td></tr><tr><td>Season 3 の 事件を 解決</td><td>+50</td></tr><tr><td>英検 模擬試験を 1回</td><td>+30</td></tr><tr><td>ミッション 1つ / 3つ 全部</td><td>+20 / +40</td></tr></table><p class="pt-note">同じ 教科で 1日 50問を こえると、そこからは 半分に なるよ。いろんな 教科を まぜよう。</p></div><div class="pt-card"><div class="pt-h">🌈 ちしきの 実 — 成長</div><p class="pt-note">毎日の ミッションを やりとげた ときだけ もらえる (1日 3つまで)。コインでは 買えないよ。</p><table class="jk-tbl"><tr><td>赤ちゃん</td><td>1こ</td></tr><tr><td>こども</td><td>4こ</td></tr><tr><td>わかもの</td><td>11こ</td></tr><tr><td>おとな</td><td>38こ</td></tr></table></div><div class="pt-card"><p class="pt-note">来られない 日が あっても だいじょうぶ。精霊は ねむって 待って います。いなく なったり しません。</p><p class="pt-note">かぜや 虫歯に なっても、薬 (無料) を あげれば かならず なおります。いそがしい ときは「ようす」から ほいくえんに あずけられます。</p></div>');
  }

  // ───── あそぶ: 3つの ゲーム ─────
  let game = null;
  function play() { const d = D(); view(top('⚽ あそぶ') + '<div class="jk-list">' + [['catch', '🧺', 'おやつ キャッチ', '左右に 動いて おやつを 集めよう。💣は よけて!'], ['fly', '✈️', 'ひこうき ジャンプ', 'タッチで 上がる。雲の すきまを 通ろう。'], ['memo', '🎵', 'まねっこ メロディー', '光った 順番を 覚えて タッチ。']].concat(Object.keys(Care.GAMES).map(k => [k].concat(Care.GAMES[k]))).map(g => '<button class="jk-row" data-pg="game:' + g[0] + '"><span>' + g[1] + '</span><span><b>' + g[2] + '</b><small>' + g[3] + '</small><em>🏆 ' + (d.best[g[0]] || 0) + '</em></span><i>›</i></button>').join('') + '</div><p class="pt-note">何回でも あそべるよ。ごきげんが 上がる! (コインは 勉強で ためよう)</p>'); }
  function sprite(cb) { const p = cur(), i = new Image(), s = art(p, { mood: 'open' }, 200).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '); i.onload = () => cb(i); i.onerror = () => cb(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }
  function endGame(id, n) { const d = D(), p = cur(), b = n > (d.best[id] || 0); if (b) d.best[id] = n; p.joy = clamp(p.joy + 25); p.hun = Math.max(20, p.hun - 5); love(3); Care.played(); save(); snd(b ? 'resolved' : 'chime'); over('<div class="pt-mini">' + art(p, { mood: 'happy' }, 140) + '</div><h3>' + n + '点!' + (b ? ' 🏆 新記録' : '') + '</h3><p>最高 ' + (d.best[id] || 0) + '点</p><button class="pt-btn" id="ptAg">もう一回</button><button class="pt-btn sub" id="ptEn">おうちへ</button>', (o, c) => { $('ptAg').onclick = () => { c(); startGame(id); }; $('ptEn').onclick = () => { snd('click'); c(); home(); }; }); }
  function startGame(id) {
    if (id === 'memo') return memo(); if (Care.GAMES[id]) return Care.game(id);
    view(top(id === 'catch' ? '🧺 おやつ キャッチ' : '✈️ ひこうき ジャンプ', 'play') + '<canvas id="ptCv" class="pt-cv" width="360" height="480"></canvas>');
    const cv = $('ptCv'), x = cv.getContext('2d'); let on = true, raf = 0, last = 0, sc = 0, over_ = false, im = null; const g = { stop: () => { on = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); } }; game = g; sprite(i => { im = i; });
    const T = (s, a, b, z, al) => { x.font = z + 'px sans-serif'; x.textAlign = al || 'center'; x.fillText(s, a, b); }, me = (a, b, s) => { if (im) x.drawImage(im, a - s * .46, b - s / 2, s * .925, s); else T('🙂', a, b, s * .6); }, fin = () => { if (over_) return; over_ = true; g.stop(); setTimeout(() => { if (page().classList.contains('active') && $('ptCv')) endGame(id, sc); }, 350); };
    const key = e => { if (e.key === 'ArrowLeft') tgt = Math.max(30, px - 60); else if (e.key === 'ArrowRight') tgt = Math.min(330, px + 60); else if (e.key === ' ') { tap(); e.preventDefault(); } }; document.addEventListener('keydown', key);
    let px = 180, tgt = 180, it = [], tm = 40, sp = 0, life = 3, vy = 0, py = 220, pipes = [], started = false; const tap = () => { if (id === 'fly') { started = true; vy = -285; snd('select'); } }, pos = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 360; };
    cv.onpointerdown = e => { e.preventDefault(); if (id === 'fly') tap(); else tgt = pos(e); }; cv.onpointermove = e => { if (id === 'catch' && (e.buttons || e.pointerType === 'mouse')) tgt = pos(e); };
    const sky = () => { const a = x.createLinearGradient(0, 0, 0, 480); a.addColorStop(0, '#9fd8f6'); a.addColorStop(1, '#eaf8ff'); x.fillStyle = a; x.fillRect(0, 0, 360, 480); };
    function cA(dt) { sky(); x.fillStyle = '#9ccf7a'; x.fillRect(0, 440, 360, 40); px += (tgt - px) * Math.min(1, dt * 12); px = Math.max(30, Math.min(330, px)); tm -= dt; sp -= dt; if (sp <= 0) { sp = .72 - Math.min(.4, (40 - tm) / 90); it.push({ x: 24 + rnd(312), y: -20, v: 130 + (40 - tm) * 4 + rnd(50), t: Math.random() < .22 ? '💣' : pick(['🍎', '🍊', '🍓', '🍩', '🍡', '🍙', '⭐']) }); }
      it.forEach(o => { o.y += o.v * dt; x.fillStyle = '#000'; T(o.t, o.x, o.y + 10, 30); if (!o.h && o.y > 360 && o.y < 440 && Math.abs(o.x - px) < 38) { o.h = 1; if (o.t === '💣') { life--; snd('wrong'); } else { sc += o.t === '⭐' ? 3 : 1; snd('clue'); } } }); it = it.filter(o => !o.h && o.y < 500); me(px, 396, 100); x.fillStyle = '#2a4a5a'; T('⭐ ' + sc, 12, 30, 20, 'left'); T('⏱ ' + Math.max(0, Math.ceil(tm)), 180, 30, 20); T('💛'.repeat(Math.max(0, life)), 348, 30, 18, 'right'); if (tm <= 0 || life <= 0) fin(); }
    function cB(dt) { sky(); if (started) { vy += 760 * dt; py += vy * dt; sp -= dt; if (sp <= 0) { sp = Math.max(1.35, 1.95 - sc * .02); pipes.push({ x: 400, g: 120 + rnd(230), p: 0 }); } } const V = 120 + Math.min(80, sc * 3), GP = Math.max(82, 104 - sc * .8);
      pipes.forEach(o => { if (started) o.x -= V * dt; [[0, o.g - GP], [o.g + GP, 480 - o.g - GP]].forEach((r, i) => { x.fillStyle = '#fff'; x.strokeStyle = '#8fbcd4'; x.lineWidth = 3; x.beginPath(); if (x.roundRect) x.roundRect(o.x - 26, i ? r[0] : -20, 52, i ? r[1] + 20 : r[1] + 20, 22); else x.rect(o.x - 26, i ? r[0] : -20, 52, r[1] + 20); x.fill(); x.stroke(); }); if (!o.p && o.x < 90) { o.p = 1; sc++; snd('clue'); } if (Math.abs(o.x - 90) < 26 + 18 && (py < o.g - GP + 20 || py > o.g + GP - 22)) { snd('wrong'); fin(); } }); pipes = pipes.filter(o => o.x > -40);
      x.save(); x.translate(90, py); x.rotate(Math.max(-.35, Math.min(.5, vy / 900))); me(0, 0, 74); x.restore(); x.fillStyle = '#2a4a5a'; T(String(sc), 180, 46, 34); if (!started) T('タッチで スタート!', 180, 330, 20); if (py > 490 || py < -40) fin(); }
    const loop = t => { if (!on) return; if (!page().classList.contains('active')) return g.stop(); const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; (id === 'catch' ? cA : cB)(dt); if (on) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    g._t = { fin: fin, set: n => { sc = n; } };
  }
  function beep(f) { try { const c = State.audioCtx; if (!c || !State.audioOn) return; const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.17, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .32); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .33); } catch (e) {} }
  function memo() {
    const K = [SP.kd, SP.kr, SP.sr, palSp(PET.pals[0])], TN = [523, 659, 784, 1046]; let seq = [], i = 0, lock = true, alive = true;
    view(top('🎵 まねっこ メロディー', 'play') + '<div class="pt-memo" id="ptM">' + K.map((s, k) => '<button data-m="' + k + '" style="--c:' + s.body + '">' + PetArt.draw({ sp: s, st: 2, mood: 'ok' }, 120) + '</button>').join('') + '</div><p class="pt-note" id="ptMt">よく 見てね…</p>');
    game = { stop: () => { alive = false; } }; const B = [...document.querySelectorAll('#ptM button')], lit = k => { const b = B[k]; b.classList.add('on'); beep(TN[k]); setTimeout(() => b.classList.remove('on'), 380); };
    const next = () => { if (!alive) return; seq.push(rnd(4)); i = 0; lock = true; $('ptMt').textContent = seq.length + '回目 · よく 見てね…'; seq.forEach((k, j) => setTimeout(() => alive && lit(k), 700 + j * Math.max(360, 620 - seq.length * 18))); setTimeout(() => { if (alive) { lock = false; $('ptMt').textContent = 'きみの 番!'; } }, 700 + seq.length * Math.max(360, 620 - seq.length * 18)); };
    B.forEach(b => b.onclick = () => { if (lock || !alive) return; const k = +b.dataset.m; lit(k); if (k !== seq[i]) { alive = false; snd('wrong'); game = null; return endGame('memo', seq.length - 1); } i++; if (i === seq.length) { lock = true; setTimeout(next, 500); } }); game._s = () => ({ seq: seq, lock: lock }); next();
  }

  const Care = PetCare({ C, D, cur, save, snd, say, view, over, home, top, art, spOf, palSp, roomBg, furnHtml, pop, anim, face, love, clamp, pick, shuffle, rnd, esc, note, endGame, setGame: g => { game = g; }, page, go, foodOf, ask, bars, act, sprite, STN, FORM });
  function open(v) { showPage('pagePet'); try { go(v || 'home'); } catch (e) { console.warn('Pet', e); home(); } }
  return { open: open, go: go, stop: stop, _: { D: D, cur: cur, stage: stage, formOf: formOf, event: event, game: () => game, evolve: evolve, newPet: newPet, pass: pass, care: Care } };
})();

;
