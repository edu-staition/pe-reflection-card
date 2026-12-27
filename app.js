(() => {
  'use strict';

  const STORAGE_KEY = 'pe_reflection_card_state_v1';
  const STORAGE_MYLIST_KEY = 'pe_reflection_card_mylist_v1';
  const STORAGE_GUIDE_SEEN_KEY = 'pe_reflection_card_guide_seen_v1';
  const MAX_HOURS = 8;
  const MIN_HOURS = 4;
  const MIN_FONT_SCALE = 70;
  const MAX_FONT_SCALE = 150;
  const MAX_UNDO = 35;
  const DRAG_MIME = 'application/x-pe-card-drag';

  const DEFAULT_RESULT_TEXT = '○ ・ △ ・ ×';
  const DEFAULT_EVAL_MARU = '◎ ○ △';
  const DEFAULT_EVAL_STAR = '☆ ☆ ☆';

  // =========================================================
  // Catalogs (種目別めあて・ポイント例示 + 低学年ひらがな版)
  // =========================================================

  const COLUMN_DEFS = {
    date: {
      type: 'date',
      label: '日付',
      labelLower: 'ひづけ',
      kind: 'mergeable',
      weight: 9,
      defaultText: '',
      defaultTextLower: '',
      placeholder: ' / ',
      placeholderLower: ' / ',
    },
    targetDist: {
      type: 'targetDist',
      label: '目標・記録\n（m）',
      labelLower: 'もくひょう\n（m）',
      kind: 'mergeable',
      weight: 15,
      defaultText: '目標　　m　cm\n記録　　m　cm',
      defaultTextLower: 'もくひょう　m　cm\nきろく　　　m　cm',
      placeholder: '目標　　m',
      placeholderLower: 'もくひょう　m',
    },
    targetTime: {
      type: 'targetTime',
      label: '目標タイム\n（秒）',
      labelLower: 'もくひょう\n（びょう）',
      kind: 'mergeable',
      weight: 15,
      defaultText: '目標　　　秒\n記録　　　秒',
      defaultTextLower: 'もくひょう　びょう\nきろく　　　びょう',
      placeholder: '目標　　秒',
      placeholderLower: 'もくひょう　びょう',
    },
    opponent: {
      type: 'opponent',
      label: '対戦相手',
      labelLower: 'あいて',
      kind: 'match',
      weight: 14,
      defaultText: '',
      defaultTextLower: '',
      placeholder: '相手チーム',
      placeholderLower: 'あいてチーム',
    },
    score: {
      type: 'score',
      label: '得点',
      labelLower: 'てんすう',
      kind: 'match',
      weight: 11,
      defaultText: '',
      defaultTextLower: '',
      placeholder: '自 − 相',
      placeholderLower: 'じぶん − あいて',
    },
    result: {
      type: 'result',
      label: '勝ち負け',
      labelLower: 'かちまけ',
      kind: 'match',
      weight: 11,
      defaultText: DEFAULT_RESULT_TEXT,
      defaultTextLower: DEFAULT_RESULT_TEXT,
      placeholder: DEFAULT_RESULT_TEXT,
      placeholderLower: DEFAULT_RESULT_TEXT,
    },
    goal: {
      type: 'goal',
      label: 'めあて',
      labelLower: 'めあて',
      kind: 'mergeable',
      weight: 18,
      defaultText: '',
      defaultTextLower: '',
      placeholder: '今日のめあて',
      placeholderLower: 'きょうの めあて',
    },
    caution: {
      type: 'caution',
      label: '気をつけること',
      labelLower: 'きをつけること',
      kind: 'mergeable',
      weight: 18,
      defaultText: '',
      defaultTextLower: '',
      placeholder: '気をつけること',
      placeholderLower: 'きをつけること',
    },
    eval: {
      type: 'eval',
      label: '自己評価',
      labelLower: 'がんばり',
      kind: 'mergeable',
      weight: 9,
      defaultText: DEFAULT_EVAL_MARU,
      defaultTextLower: DEFAULT_EVAL_MARU,
      placeholder: DEFAULT_EVAL_MARU,
      placeholderLower: DEFAULT_EVAL_MARU,
    },
    evalStar: {
      type: 'evalStar',
      label: '自己評価',
      labelLower: 'がんばり',
      kind: 'mergeable',
      weight: 9,
      defaultText: DEFAULT_EVAL_STAR,
      defaultTextLower: DEFAULT_EVAL_STAR,
      placeholder: DEFAULT_EVAL_STAR,
      placeholderLower: DEFAULT_EVAL_STAR,
    },
    reflection: {
      type: 'reflection',
      label: 'ふりかえり',
      labelLower: 'ふりかえり',
      kind: 'mergeable',
      weight: 32,
      defaultText: '',
      defaultTextLower: '',
      placeholder: 'ふりかえりを書こう',
      placeholderLower: 'ふりかえりを かこう',
    },
  };

  const BLOCK_DEFS = {
    friendMsg: {
      type: 'friendMsg',
      title: '友だちからのメッセージ',
      titleLower: 'ともだちからの メッセージ',
      placeholder: '友だちのよいところやアドバイスを書こう',
      placeholderLower: 'ともだちの よいところを かこう',
    },
    teacherComment: {
      type: 'teacherComment',
      title: '先生からのコメント',
      titleLower: 'せんせいからの メッセージ',
      placeholder: '',
      placeholderLower: '',
    },
  };

  const UNITS = [
    { id: 'mat', name: 'マット運動', nameLower: 'マットあそび', category: 'apparatus', categoryLabel: '器械運動系', categoryLabelLower: 'きぐあそび' },
    { id: 'vault', name: '跳び箱運動', nameLower: 'とびばこあそび', category: 'apparatus', categoryLabel: '器械運動系', categoryLabelLower: 'きぐあそび' },
    { id: 'bar', name: '鉄棒', nameLower: 'てつぼうあそび', category: 'apparatus', categoryLabel: '器械運動系', categoryLabelLower: 'きぐあそび' },
    { id: 'longjump', name: '走り幅跳び', nameLower: 'はしりはばとび', category: 'trackJump', categoryLabel: '陸上（跳躍）', categoryLabelLower: 'とぶあそび', autoTargetCol: 'targetDist' },
    { id: 'highjump', name: '走り高跳び', nameLower: 'はしりたかとび', category: 'trackJump', categoryLabel: '陸上（跳躍）', categoryLabelLower: 'とぶあそび', autoTargetCol: 'targetDist' },
    { id: 'relay', name: 'リレー', nameLower: 'リレーあそび', category: 'trackRun', categoryLabel: '陸上（走）', categoryLabelLower: 'はしるあそび', autoTargetCol: 'targetTime' },
    { id: 'hurdle', name: 'ハードル走', nameLower: 'ハードルあそび', category: 'trackRun', categoryLabel: '陸上（走）', categoryLabelLower: 'はしるあそび', autoTargetCol: 'targetTime' },
    { id: 'basketball', name: 'バスケットボール', nameLower: 'ボールゲーム（バスケ）', category: 'ball', categoryLabel: 'ボール運動系', categoryLabelLower: 'ボールゲーム' },
    { id: 'soccer', name: 'サッカー', nameLower: 'ボールけりゲーム', category: 'ball', categoryLabel: 'ボール運動系', categoryLabelLower: 'ボールゲーム' },
    { id: 'tagrugby', name: 'タグラグビー', nameLower: 'おにごっこ・タグラグビー', category: 'ball', categoryLabel: 'ボール運動系', categoryLabelLower: 'ボールゲーム' },
    { id: 'softvolley', name: 'ソフトバレーボール', nameLower: 'ソフトバレーボール', category: 'ball', categoryLabel: 'ボール運動系', categoryLabelLower: 'ボールゲーム' },
    { id: 'baseball', name: 'ベースボール', nameLower: 'ベースボールがたゲーム', category: 'ball', categoryLabel: 'ボール運動系', categoryLabelLower: 'ボールゲーム' },
    { id: 'fitness', name: '体つくり運動', nameLower: 'からだつくりあそび', category: 'fitness', categoryLabel: '体つくり系', categoryLabelLower: 'からだつくり' },
    { id: 'free', name: '自由作成', nameLower: 'じゆうさくせい', category: 'free', categoryLabel: '自由作成', categoryLabelLower: 'じゆうさくせい' },
  ];

  const STANDARD_GUIDES = {
    mat: {
      title: 'めあて・気をつけるポイントの例（マット運動）',
      body: '①今できる技を連続して、または組み合わせて調子よく回る　②もう少しがんばればできそうな技に挑戦する\n③手をつく位置・視線・回転の勢いを意識する　④体をしめて、ピタッと美しく着地する',
    },
    vault: {
      title: 'めあて・気をつけるポイントの例（跳び箱運動）',
      body: '①今できる技で、高さやより美しくとぶことに挑戦する　②少しがんばればできそうな技に挑戦する\n③助走のスピードから力強く踏み切り、手をつく位置を意識する　④ひざを使って安定して着地する',
    },
    bar: {
      title: 'めあて・気をつけるポイントの例（鉄棒運動）',
      body: '①技カードから今できる技や挑戦する技を選ぶ　②ひじ・ひざ・目線など技のポイントを意識する\n③連続でスムーズに技をつなぐ組み合わせを工夫する　④安全に気をつけて、ピタッと着地する',
    },
    longjump: {
      title: 'めあて・気をつけるポイントの例（走り幅跳び）',
      body: '①スピードに乗って踏み切れるスタート位置を探す　②最後の一歩を短く素早く踏み切る\n③踏み切りとちがう足のひざを上に引き上げる　④空中で両足をそろえ、ひざを曲げて着地する',
    },
    highjump: {
      title: 'めあて・気をつけるポイントの例（走り高跳び）',
      body: '①3歩・5歩でリズミカルに助走する　②バー（ゴム）に近い足をふり上げる\n③かた足で力強く踏み切り、バーより高く足を上げる　④うでを引き上げて目標の高さに挑戦する',
    },
    relay: {
      title: 'めあて・気をつけるポイントの例（リレー）',
      body: '①走る順番やテイクオーバーゾーンを生かしたバトンパスを工夫する\n②スピードを落とさずにバトンを受けわたす（リードのタイミング・声かけ）　③仲間とはげまし合って目標タイムを縮める',
    },
    hurdle: {
      title: 'めあて・気をつけるポイントの例（ハードル走）',
      body: '①3歩または5歩のリズムで走れるインターバルを見つける　②リズミカルに踏み切り、ハードルを低く走り越す\n③前足を振り上げ、後ろ足をすばやく引きつける　④腕を大きく振り、スピードを落とさず目標タイムに挑戦する',
    },
    basketball: {
      title: 'めあて・気をつけるポイントの例（バスケットボール）',
      body: '①ボールをよく見て受け、味方をよく見てパスを出す　②じゃまをさけてシュートしやすい場所へ動く\n③いつでも投げやすい持ち方で味方をさがす　④よくねらって落ち着いてシュートする　⑤すぐせめて、すぐ守る',
    },
    soccer: {
      title: 'めあて・気をつけるポイントの例（サッカー）',
      body: '①すばやく動いてボールをとめる　②みんなからはなれてシュートしやすい所でパスをもらう\n③相手ゴール前によくねらってパスを出す・どんどんシュートする　④すぐせめてすぐ守り、相手のボールをとりにいく',
    },
    tagrugby: {
      title: 'めあて・気をつけるポイントの例（タグラグビー）',
      body: '①ボールを持ったら相手チームのすきを見つけて走りこむ　②フェイントを使ってディフェンスをかわす\n③味方が走りやすいようにパス（ロングパス・とばしパス等）をする　④相手の動きを考えて積極的にタグをとる',
    },
    softvolley: {
      title: 'めあて・気をつけるポイントの例（ソフトバレーボール）',
      body: '①ボールの正面に入り、低い姿勢でよく見てレシーブする　②味方の上にふわっとつなぎ、受けやすい位置に動く\n③相手コートのあいている所をめがけて返す　④攻撃の前にすばやく構え、ブロックで防ぐ',
    },
    baseball: {
      title: 'めあて・気をつけるポイントの例（ベースボール）',
      body: '①ボールをよく見て、遠くに飛ぶように強く打つ　②味方が受けやすいように投げ、ボールをしっかり受ける\n③相手のバッターによって守る位置を変える　④打ったら全力で走り、次のるいをねらう',
    },
    fitness: {
      title: 'めあて・気をつけるポイントの例（体つくり運動）',
      body: '①すばやくリズムよく体を動かし、たくみな動きを高める　②体のやわらかさ・力強い動き・持続する力を高める\n③自分の体の状態やペースを確かめながら取り組む　④友だちとはげまし合って目標の記録に挑戦する',
    },
    free: {
      title: 'めあて・気をつけるポイントの例',
      body: '①今日のめあてを決め、気をつけるポイントを意識して取り組もう\n②友だちと協力したり、よいところを見つけ合ったりしよう　③安全に気をつけて学習しよう',
    },
  };

  const STANDARD_GUIDES_LOWER = {
    mat: {
      title: 'めあて・きをつけることの れい（マットあそび）',
      body: '①てを つく ばしょや めせんに きをつけて まわろう　②できた わざを つづけて やってみよう\n③からだを まるめて くるっと まわろう　④さいごは ピタッと きれいに とまろう',
    },
    vault: {
      title: 'めあて・きをつけることの れい（とびばこあそび）',
      body: '①いきおいよく はしって、りょうあしで つよく ふみきろう　②てを つく ばしょに きをつけよう\n③おしりを たかく あげて とびこそう　④ひざを まげて ピタッと ちゃくちしよう',
    },
    bar: {
      title: 'めあて・きをつけることの れい（てつぼうあそび）',
      body: '①てつぼうを しっかり にぎって あんぜんに あそぼう　②おなかや あしを ぎゅっと ひきつけよう\n③できた わざや あたらしい わざに ちょうせんしよう　④おりるときは ピタッと ちゃくちしよう',
    },
    longjump: {
      title: 'めあて・きをつけることの れい（はしりはばとび）',
      body: '①いきおいよく はしって、せんの ちかくで つよく ふみきろう　②あしを たかく ふりあげて とぼう\n③りょうあしを そろえて、ひざを まげて ちゃくちしよう',
    },
    highjump: {
      title: 'めあて・きをつけることの れい（はしりたかとび）',
      body: '①リズムよく はしって、かたあしで つよく ふみきろう　②ゴム（バー）より たかく あしを ふりあげよう\n③うでを うえに ひきあげて、もくひょうの たかさに ちょうせんしよう',
    },
    relay: {
      title: 'めあて・きをつけることの れい（リレーあそび）',
      body: '①はしる じゅんばんや バトンパスを くふうしよう　②こえを かけあって、はやく バトンを わたそう\n③チームで はげましあって、もくひょうタイムに ちょうせんしよう',
    },
    hurdle: {
      title: 'めあて・きをつけることの れい（ハードルあそび）',
      body: '①リズムよく はしって、ハードルを ひくく とびこそう　②うでを おおきく ふって はしろう\n③スピードを おとさずに、もくひょうタイムに ちょうせんしよう',
    },
    basketball: {
      title: 'めあて・きをつけることの れい（ボールゲーム）',
      body: '①ボールを よく みて うけ、みかたを みて パスを だそう　②あいている ばしょへ うごこう\n③よく ねらって シュートしよう　④すぐ せめて、すぐ まもろう',
    },
    soccer: {
      title: 'めあて・きをつけることの れい（ボールけりゲーム）',
      body: '①すばやく うごいて ボールを とめよう　②あいている ばしょで パスを もらおう\n③ゴールを よく ねらって けろう　④なかまと きょうりょくして せめたり まもったり しよう',
    },
    tagrugby: {
      title: 'めあて・きをつけることの れい（タグラグビー）',
      body: '①ボールを もったら、あいている ところへ はしろう　②みかたが はしりやすいように パスしよう\n③あいての うごきを よく みて、すすんで タグを とろう',
    },
    softvolley: {
      title: 'めあて・きをつけることの れい（ソフトバレー）',
      body: '①ボールの まえに はいって、よく みて キャッチ・レシーブしよう　②みかたへ ふわっと つなごう\n③あいての あいている ところを ねらって かえそう',
    },
    baseball: {
      title: 'めあて・きをつけることの れい（ベースボールがた）',
      body: '①ボールを よく みて、とおくへ とぶように つよく うとう　②みかたへ やさしく なげて、しっかり とろう\n③うったら ぜんりょくで はしって、つぎの るいを ねらおう',
    },
    fitness: {
      title: 'めあて・きをつけることの れい（からだつくりあそび）',
      body: '①リズムよく からだを うごかそう　②いろいろな うごきや やわらかさに ちょうせんしよう\n③ともだちと きょうりょくして、たのしく からだを うごかそう',
    },
    free: {
      title: 'めあて・きをつけることの れい',
      body: '①きょうの めあてを きめて、きをつけることに いしきして がんばろう\n②ともだちと きょうりょくしたり、よいところを みつけあったり しよう',
    },
  };

  const GOAL_PRESETS = {
    ball: ['攻め方', '守り方', 'チームの工夫', '個人の工夫', 'パスの仕方', 'シュートの仕方', 'スペースへの動き方'],
    apparatus: ['手をつく位置', '着地', '踏み切り', '助走のスピード', '回転の仕方', '体のしめ方'],
    trackJump: ['助走のリズム', 'スタート位置', '強い踏み切り', '足の引き上げ', '空中姿勢', 'ひざを曲げて着地'],
    trackRun: ['3歩・5歩のリズム', 'バトンパス', 'リードのタイミング', '低く走り越す', '腕のふり', '目標タイムに挑戦'],
    fitness: ['体のやわらかさ', 'リズムにのる', '力強い動き', '友だちと協力', 'いろいろな動き', 'めあての回数'],
    free: ['基本の動き', '安全に気をつける', '友だちと協力', '新しい技に挑戦', 'ルールを守る', '作戦の工夫'],
  };

  const GOAL_PRESETS_LOWER = {
    ball: ['せめかた', 'まもりかた', 'チームの くふう', 'じぶんの くふう', 'パスの しかた', 'シュートの しかた', 'あいている ばしょへ うごく'],
    apparatus: ['てを つく ばしょ', 'ちゃくち', 'ふみきり', 'はしる はやさ', 'まわりかた', 'からだの しめかた'],
    trackJump: ['はしる リズム', 'スタートの ばしょ', 'つよい ふみきり', 'あしの ひきあげ', 'ひざを まげて ちゃくち'],
    trackRun: ['リズムよく はしる', 'バトンパス', 'こえかけ', 'ひくく とびこす', 'うでの ふり', 'もくひょうタイム'],
    fitness: ['からだの やわらかさ', 'リズムに のる', 'ちからづよい うごき', 'ともだちと きょうりょく', 'いろいろな うごき'],
    free: ['きほんの うごき', 'あんぜんに きをつける', 'ともだちと きょうりょく', 'あたらしい わざに ちょうせん', 'ルールを まもる'],
  };

  const REFLECT_POINTS = [
    'できるようになったこと',
    '工夫したこと',
    '友だちのよいところ',
    '次にいかしたいこと',
    'チームで協力できたこと',
  ];

  const REFLECT_POINTS_LOWER = [
    'できるようになった こと',
    'くふうした こと',
    'ともだちの よいところ',
    'つぎに がんばりたい こと',
    'みんなで きょうりょくできた こと',
  ];

  // =========================================================
  // State Factories & Templates
  // =========================================================

  let idSeq = 1;
  function makeId(prefix) {
    idSeq += 1;
    return `${prefix}_${Date.now().toString(36)}_${idSeq}`;
  }

  function isLowerMode(st = state) {
    return st && st.gradeMode === 'lower';
  }

  function getStandardGuideForUnit(unitId, gradeMode = 'upper') {
    const map = gradeMode === 'lower' ? STANDARD_GUIDES_LOWER : STANDARD_GUIDES;
    const src = map[unitId] || map.free;
    return {
      visible: true,
      title: src.title,
      body: src.body,
      height: null,
    };
  }

  function createColumn(type, customLabel, gradeMode = 'upper') {
    const def = COLUMN_DEFS[type] || COLUMN_DEFS.reflection;
    const lower = gradeMode === 'lower';
    const defLabel = lower ? def.labelLower : def.label;
    const defText = lower ? def.defaultTextLower : def.defaultText;
    const col = {
      id: makeId('col'),
      type: def.type,
      label: typeof customLabel === 'string' ? customLabel : defLabel,
      kind: def.kind,
      widthWeight: null,
    };
    if (def.kind === 'match') {
      col.matchCells = Array.from({ length: MAX_HOURS }, () => [defText, defText]);
    } else {
      col.cells = Array.from({ length: MAX_HOURS }, () => ({ span: 1, text: defText }));
    }
    return col;
  }

  function createBlock(type, customTitle, gradeMode = 'upper') {
    const def = BLOCK_DEFS[type] || BLOCK_DEFS.friendMsg;
    const lower = gradeMode === 'lower';
    return {
      id: makeId('blk'),
      type: def.type,
      title: typeof customTitle === 'string' ? customTitle : (lower ? def.titleLower : def.title),
      body: '',
      height: null,
    };
  }

  function createDefaultHours(matchCount = 1, gradeMode = 'upper') {
    const lower = gradeMode === 'lower';
    return Array.from({ length: MAX_HOURS }, (_, i) => ({
      label: lower ? `${i + 1}じかんめ` : `${i + 1}時間目`,
      matchCount: matchCount === 2 ? 2 : 1,
      height: null,
    }));
  }

  function createDefaultState(gradeMode = 'upper') {
    const lower = gradeMode === 'lower';
    const unit = UNITS.find((u) => u.id === 'basketball');
    return {
      version: 4,
      orientation: 'portrait',
      colorMode: 'mono',
      gradeMode: lower ? 'lower' : 'upper',
      fontScale: 100,
      partFontScales: {},
      hourCount: 6,
      zoom: 'fit',
      panelCollapsed: false,
      activeTab: 'basic',
      selectedUnitId: 'basketball',
      reflectInsertMode: 'cell',
      hourHeader: lower ? 'じかん' : '時',
      hourColWeight: null,
      header: {
        unitTitle: lower ? unit.nameLower : unit.name,
        grade: '',
        className: '',
        number: '',
        studentName: '',
      },
      standardGuide: getStandardGuideForUnit('basketball', gradeMode),
      hours: createDefaultHours(1, gradeMode),
      columns: [
        createColumn('opponent', undefined, gradeMode),
        createColumn('score', undefined, gradeMode),
        createColumn('result', undefined, gradeMode),
        createColumn('goal', undefined, gradeMode),
        createColumn('eval', undefined, gradeMode),
        createColumn('reflection', undefined, gradeMode),
      ],
      blocks: [],
    };
  }

  function createTemplateState(templateKey, keepUI) {
    const gradeMode = (keepUI && keepUI.gradeMode) || 'upper';
    const lower = gradeMode === 'lower';
    const base = createDefaultState(gradeMode);
    if (keepUI) {
      base.panelCollapsed = keepUI.panelCollapsed;
      base.activeTab = keepUI.activeTab;
      base.zoom = keepUI.zoom;
      base.colorMode = keepUI.colorMode || 'mono';
      base.fontScale = sanitizePositiveNumber(keepUI.fontScale, MIN_FONT_SCALE, MAX_FONT_SCALE) || 100;
    }

    if (templateKey === 'ball') {
      base.orientation = 'landscape';
      base.hourCount = 6;
      base.selectedUnitId = 'basketball';
      base.header.unitTitle = lower ? 'ボールゲーム（バスケ）' : 'バスケットボール';
      base.standardGuide = getStandardGuideForUnit('basketball', gradeMode);
      base.hours = createDefaultHours(2, gradeMode);

      const reflCol = createColumn('reflection', 'ふりかえり', gradeMode);
      for (let i = 0; i < 6; i += 2) {
        reflCol.cells[i].span = 2;
        reflCol.cells[i + 1].span = 0;
      }

      base.columns = [
        createColumn('opponent', undefined, gradeMode),
        createColumn('score', lower ? 'てんすう' : '得点（自・相）', gradeMode),
        createColumn('result', undefined, gradeMode),
        createColumn('goal', undefined, gradeMode),
        createColumn('eval', undefined, gradeMode),
        reflCol,
      ];
      base.blocks = [];
      return base;
    }

    if (templateKey === 'apparatus') {
      base.orientation = 'portrait';
      base.hourCount = 6;
      base.selectedUnitId = 'mat';
      base.header.unitTitle = lower ? 'マットあそび' : 'マット運動';
      base.standardGuide = getStandardGuideForUnit('mat', gradeMode);
      base.hours = createDefaultHours(1, gradeMode);
      base.columns = [
        createColumn('date', undefined, gradeMode),
        createColumn('goal', undefined, gradeMode),
        createColumn('caution', undefined, gradeMode),
        createColumn('eval', undefined, gradeMode),
        createColumn('reflection', lower ? 'わざのコツ・ふりかえり' : '技のポイント＆ふりかえり', gradeMode),
      ];
      base.blocks = [
        createBlock('friendMsg', undefined, gradeMode),
        createBlock('teacherComment', undefined, gradeMode),
      ];
      return base;
    }

    if (templateKey === 'track') {
      base.orientation = 'portrait';
      base.hourCount = 6;
      base.selectedUnitId = 'longjump';
      base.header.unitTitle = lower ? 'はしりはばとび' : '走り幅跳び';
      base.standardGuide = getStandardGuideForUnit('longjump', gradeMode);
      base.hours = createDefaultHours(1, gradeMode);
      base.columns = [
        createColumn('date', undefined, gradeMode),
        createColumn('targetDist', undefined, gradeMode),
        createColumn('goal', undefined, gradeMode),
        createColumn('eval', undefined, gradeMode),
        createColumn('reflection', undefined, gradeMode),
      ];
      base.blocks = [createBlock('teacherComment', undefined, gradeMode)];
      return base;
    }

    // 'simple'
    base.orientation = 'portrait';
    base.hourCount = 6;
    base.selectedUnitId = 'free';
    base.header.unitTitle = '';
    base.standardGuide = getStandardGuideForUnit('free', gradeMode);
    base.hours = createDefaultHours(1, gradeMode);
    base.columns = [
      createColumn('date', undefined, gradeMode),
      createColumn('goal', undefined, gradeMode),
      createColumn('eval', undefined, gradeMode),
      createColumn('reflection', undefined, gradeMode),
    ];
    base.blocks = [createBlock('teacherComment', undefined, gradeMode)];
    return base;
  }

  // =========================================================
  // Normalization & Migration
  // =========================================================

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeMergeCells(cells, hourCount, colType, gradeMode) {
    const def = COLUMN_DEFS[colType] || COLUMN_DEFS.reflection;
    const defaultText = (gradeMode === 'lower' ? def.defaultTextLower : def.defaultText) || '';
    const result = [];

    for (let i = 0; i < MAX_HOURS; i += 1) {
      const src = Array.isArray(cells) && cells[i] ? cells[i] : null;
      result.push({
        span: src && Number.isInteger(src.span) ? src.span : 1,
        text: src && typeof src.text === 'string' ? src.text : defaultText,
      });
    }

    let idx = 0;
    while (idx < hourCount) {
      let span = result[idx].span;
      if (!Number.isInteger(span) || span < 1) span = 1;
      if (idx + span > hourCount) span = hourCount - idx;
      result[idx].span = span;
      for (let k = idx + 1; k < idx + span; k += 1) {
        result[k].span = 0;
        result[k].text = '';
      }
      idx += span;
    }

    for (let j = hourCount; j < MAX_HOURS; j += 1) {
      if (result[j].span <= 0) {
        result[j].span = 1;
        if (!result[j].text && defaultText) result[j].text = defaultText;
      } else if (result[j].span > 1) {
        result[j].span = 1;
      }
    }

    return result;
  }

  function migrateV1ToCurrent(raw) {
    const base = createDefaultState('upper');
    base.orientation = raw.orientation === 'landscape' ? 'landscape' : 'portrait';
    const hc = Number(raw.hourCount);
    base.hourCount = Number.isInteger(hc) && hc >= MIN_HOURS && hc <= MAX_HOURS ? hc : 6;
    base.zoom = ['fit', '100', '120'].includes(raw.zoom) ? raw.zoom : 'fit';
    base.panelCollapsed = Boolean(raw.panelCollapsed);

    if (raw.header && typeof raw.header === 'object') {
      for (const k of Object.keys(base.header)) {
        if (typeof raw.header[k] === 'string') base.header[k] = raw.header[k];
      }
    }

    const ch = raw.columnHeaders || {};
    if (typeof ch.hour === 'string') base.hourHeader = ch.hour;

    const colOpp = createColumn('opponent', typeof ch.opponent === 'string' ? ch.opponent : '対戦相手');
    const colScore = createColumn('score', typeof ch.score === 'string' ? ch.score : '得点');
    const colResult = createColumn('result', typeof ch.result === 'string' ? ch.result : '勝ち負け');
    const colGoal = createColumn('goal', typeof ch.goal === 'string' ? ch.goal : 'めあて');
    const colEval = createColumn('eval', typeof ch.eval === 'string' ? ch.eval : '評価');
    const colRefl = createColumn('reflection', typeof ch.reflection === 'string' ? ch.reflection : 'ふりかえり');

    if (Array.isArray(raw.hours)) {
      for (let i = 0; i < MAX_HOURS; i += 1) {
        const src = raw.hours[i];
        if (!src) continue;
        if (typeof src.label === 'string') base.hours[i].label = src.label;
        base.hours[i].matchCount = src.matchCount === 2 ? 2 : 1;
        if (Array.isArray(src.matches)) {
          for (let m = 0; m < 2; m += 1) {
            const ms = src.matches[m];
            if (!ms) continue;
            if (typeof ms.opponent === 'string') colOpp.matchCells[i][m] = ms.opponent;
            if (typeof ms.score === 'string') colScore.matchCells[i][m] = ms.score;
            if (typeof ms.result === 'string') colResult.matchCells[i][m] = ms.result;
          }
        }
      }
    }

    if (raw.mergeColumns) {
      colGoal.cells = normalizeMergeCells(raw.mergeColumns.goal, base.hourCount, 'goal', 'upper');
      colEval.cells = normalizeMergeCells(raw.mergeColumns.eval, base.hourCount, 'eval', 'upper');
      colRefl.cells = normalizeMergeCells(raw.mergeColumns.reflection, base.hourCount, 'reflection', 'upper');
    }

    base.columns = [colOpp, colScore, colResult, colGoal, colEval, colRefl];
    base.blocks = [];
    return base;
  }

  function sanitizePositiveNumber(val, min, max) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return Math.min(Math.max(num, min), max);
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return createDefaultState('upper');
    if (raw.version === 1 || (!raw.columns && raw.mergeColumns)) {
      return migrateV1ToCurrent(raw);
    }

    const gradeMode = raw.gradeMode === 'lower' ? 'lower' : 'upper';
    const base = createDefaultState(gradeMode);
    base.orientation = raw.orientation === 'landscape' ? 'landscape' : 'portrait';
    base.colorMode = raw.colorMode === 'color' ? 'color' : 'mono';
    base.gradeMode = gradeMode;
    base.fontScale = sanitizePositiveNumber(raw.fontScale, MIN_FONT_SCALE, MAX_FONT_SCALE) || 100;
    base.partFontScales = {};
    if (raw.partFontScales && typeof raw.partFontScales === 'object') {
      for (const [k, v] of Object.entries(raw.partFontScales)) {
        const cleanV = sanitizePositiveNumber(v, MIN_FONT_SCALE, MAX_FONT_SCALE);
        if (cleanV) base.partFontScales[k] = Math.round(cleanV);
      }
    }
    const hc = Number(raw.hourCount);
    base.hourCount = Number.isInteger(hc) && hc >= MIN_HOURS && hc <= MAX_HOURS ? hc : 6;
    base.zoom = ['fit', '100', '120'].includes(raw.zoom) ? raw.zoom : 'fit';
    base.panelCollapsed = Boolean(raw.panelCollapsed);
    base.activeTab = ['basic', 'parts', 'unit', 'reflect', 'save'].includes(raw.activeTab) ? raw.activeTab : 'basic';

    const mappedUnitId = raw.selectedUnitId === 'track' ? 'longjump' : raw.selectedUnitId;
    base.selectedUnitId = UNITS.some((u) => u.id === mappedUnitId) ? mappedUnitId : 'basketball';
    base.reflectInsertMode = raw.reflectInsertMode === 'header' ? 'header' : 'cell';
    if (typeof raw.hourHeader === 'string') base.hourHeader = raw.hourHeader;
    base.hourColWeight = sanitizePositiveNumber(raw.hourColWeight, 3, 60);

    if (raw.header && typeof raw.header === 'object') {
      for (const k of Object.keys(base.header)) {
        if (typeof raw.header[k] === 'string') base.header[k] = raw.header[k];
      }
    }

    if (raw.standardGuide && typeof raw.standardGuide === 'object') {
      const fallback = getStandardGuideForUnit(base.selectedUnitId, gradeMode);
      base.standardGuide = {
        visible: raw.standardGuide.visible !== false,
        title: typeof raw.standardGuide.title === 'string' ? raw.standardGuide.title : fallback.title,
        body: typeof raw.standardGuide.body === 'string' ? raw.standardGuide.body : fallback.body,
        height: sanitizePositiveNumber(raw.standardGuide.height, 36, 260),
      };
    } else {
      base.standardGuide = getStandardGuideForUnit(base.selectedUnitId, gradeMode);
    }

    if (Array.isArray(raw.hours)) {
      for (let i = 0; i < MAX_HOURS; i += 1) {
        const src = raw.hours[i];
        if (!src || typeof src !== 'object') continue;
        if (typeof src.label === 'string') base.hours[i].label = src.label;
        base.hours[i].matchCount = src.matchCount === 2 ? 2 : 1;
        base.hours[i].height = sanitizePositiveNumber(src.height, 34, 340);
      }
    }

    if (Array.isArray(raw.columns) && raw.columns.length > 0) {
      base.columns = raw.columns
        .filter((c) => c && typeof c === 'object' && COLUMN_DEFS[c.type])
        .map((c) => {
          const def = COLUMN_DEFS[c.type];
          const defText = gradeMode === 'lower' ? def.defaultTextLower : def.defaultText;
          const col = {
            id: typeof c.id === 'string' && c.id ? c.id : makeId('col'),
            type: def.type,
            label: typeof c.label === 'string' ? c.label : (gradeMode === 'lower' ? def.labelLower : def.label),
            kind: def.kind,
            widthWeight: sanitizePositiveNumber(c.widthWeight, 3, 200),
          };
          if (def.kind === 'match') {
            col.matchCells = Array.from({ length: MAX_HOURS }, (_, h) => {
              const pair = Array.isArray(c.matchCells) && Array.isArray(c.matchCells[h]) ? c.matchCells[h] : null;
              return [
                pair && typeof pair[0] === 'string' ? pair[0] : defText,
                pair && typeof pair[1] === 'string' ? pair[1] : defText,
              ];
            });
          } else {
            col.cells = normalizeMergeCells(c.cells, base.hourCount, def.type, gradeMode);
          }
          return col;
        });
      if (base.columns.length === 0) base.columns = createDefaultState(gradeMode).columns;
    }

    if (Array.isArray(raw.blocks)) {
      base.blocks = raw.blocks
        .filter((b) => b && typeof b === 'object' && BLOCK_DEFS[b.type])
        .map((b) => ({
          id: typeof b.id === 'string' && b.id ? b.id : makeId('blk'),
          type: b.type,
          title:
            typeof b.title === 'string'
              ? b.title
              : (gradeMode === 'lower' ? BLOCK_DEFS[b.type].titleLower : BLOCK_DEFS[b.type].title),
          body: typeof b.body === 'string' ? b.body : '',
          height: sanitizePositiveNumber(b.height, 36, 260),
        }));
    }

    return base;
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const initial = createDefaultState('upper');
        if (window.innerWidth <= 960) initial.panelCollapsed = true;
        return initial;
      }
      return sanitizeState(JSON.parse(saved));
    } catch (err) {
      console.warn('状態の読み込みに失敗したため初期状態を使用します:', err);
      return createDefaultState('upper');
    }
  }

  function loadMyList() {
    try {
      const raw = localStorage.getItem(STORAGE_MYLIST_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => x && x.id && x.name && x.state) : [];
    } catch (_) {
      return [];
    }
  }

  function persistMyList(list) {
    try {
      localStorage.setItem(STORAGE_MYLIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('マイリストの保存に失敗:', err);
      showToast('マイリストの保存に失敗しました（容量上限の可能性があります）');
    }
  }

  // =========================================================
  // App Runtime State & DOM References
  // =========================================================

  let state = loadState();
  let myList = loadMyList();
  let selectedCell = null;
  let selectedColId = null;
  let lastEditableTarget = null;
  let activeFontTarget = null; // { key: string, label: string } | null
  let isPrintPreview = false;
  let activeDrag = null;
  let fileDragCounter = 0;
  let undoStack = [];
  let redoStack = [];
  let pendingTextUndoSnapshot = null;
  let pendingFontUndoSnapshot = null;
  let guideSlideIndex = 0;
  let saveTimer = null;
  let toastTimer = null;

  const dom = {
    appShell: document.getElementById('appShell'),
    controlPanel: document.getElementById('controlPanel'),
    panelCloseBtn: document.getElementById('panelCloseBtn'),
    panelOpenBtn: document.getElementById('panelOpenBtn'),
    saveStatus: document.getElementById('saveStatus'),
    toolbarSaveStatus: document.getElementById('toolbarSaveStatus'),
    matchModeStatus: document.getElementById('matchModeStatus'),
    allOneMatchBtn: document.getElementById('allOneMatchBtn'),
    allTwoMatchBtn: document.getElementById('allTwoMatchBtn'),
    hourMatchChips: document.getElementById('hourMatchChips'),
    activeColumnsList: document.getElementById('activeColumnsList'),
    allRowsShorterBtn: document.getElementById('allRowsShorterBtn'),
    allRowsTallerBtn: document.getElementById('allRowsTallerBtn'),
    resetGridSizesBtn: document.getElementById('resetGridSizesBtn'),
    unitChipGrid: document.getElementById('unitChipGrid'),
    guideVisibleBadge: document.getElementById('guideVisibleBadge'),
    toggleGuideBoxBtn: document.getElementById('toggleGuideBoxBtn'),
    reapplyStandardGuideBtn: document.getElementById('reapplyStandardGuideBtn'),
    goalCategoryBadge: document.getElementById('goalCategoryBadge'),
    goalTargetInfo: document.getElementById('goalTargetInfo'),
    goalPresetChips: document.getElementById('goalPresetChips'),
    reflectTargetInfo: document.getElementById('reflectTargetInfo'),
    reflectPointChips: document.getElementById('reflectPointChips'),
    selectionInfo: document.getElementById('selectionInfo'),
    panelMergeUpBtn: document.getElementById('panelMergeUpBtn'),
    panelMergeDownBtn: document.getElementById('panelMergeDownBtn'),
    panelSplitBtn: document.getElementById('panelSplitBtn'),
    quickSplitAllBtn: document.getElementById('quickSplitAllBtn'),
    quickPairMergeBtn: document.getElementById('quickPairMergeBtn'),
    quickMergeAllBtn: document.getElementById('quickMergeAllBtn'),
    panelSaveAsBtn: document.getElementById('panelSaveAsBtn'),
    panelOpenFileBtn: document.getElementById('panelOpenFileBtn'),
    myListCountBadge: document.getElementById('myListCountBadge'),
    myListContainer: document.getElementById('myListContainer'),
    resetBtn: document.getElementById('resetBtn'),
    topUndoBtn: document.getElementById('topUndoBtn'),
    topRedoBtn: document.getElementById('topRedoBtn'),
    topSaveAsBtn: document.getElementById('topSaveAsBtn'),
    fontTargetLabel: document.getElementById('fontTargetLabel'),
    topFontScaleSlider: document.getElementById('topFontScaleSlider'),
    unifyFontScaleBtn: document.getElementById('unifyFontScaleBtn'),
    topPreviewBtn: document.getElementById('topPreviewBtn'),
    topPrintBtn: document.getElementById('topPrintBtn'),
    topHelpBtn: document.getElementById('topHelpBtn'),
    previewBanner: document.getElementById('previewBanner'),
    previewMetaText: document.getElementById('previewMetaText'),
    previewPrintBtn: document.getElementById('previewPrintBtn'),
    exitPreviewBtn: document.getElementById('exitPreviewBtn'),
    a4Sheet: document.getElementById('a4Sheet'),
    unitBadgeText: document.getElementById('unitBadgeText'),
    unitTitle: document.getElementById('unitTitle'),
    gradeInput: document.getElementById('gradeInput'),
    lblGrade: document.getElementById('lblGrade'),
    lblClass: document.getElementById('lblClass'),
    lblNumber: document.getElementById('lblNumber'),
    lblName: document.getElementById('lblName'),
    standardGuideBox: document.getElementById('standardGuideBox'),
    standardGuideTitle: document.getElementById('standardGuideTitle'),
    standardGuideBody: document.getElementById('standardGuideBody'),
    canvasReapplyGuideBtn: document.getElementById('canvasReapplyGuideBtn'),
    canvasHideGuideBtn: document.getElementById('canvasHideGuideBtn'),
    recordTableSection: document.getElementById('recordTableSection'),
    recordTable: document.getElementById('recordTable'),
    recordColgroup: document.getElementById('recordColgroup'),
    recordThead: document.getElementById('recordThead'),
    recordTbody: document.getElementById('recordTbody'),
    sheetBlocksArea: document.getElementById('sheetBlocksArea'),
    floatingCellBar: document.getElementById('floatingCellBar'),
    floatingCellLabel: document.getElementById('floatingCellLabel'),
    floatMergeUpBtn: document.getElementById('floatMergeUpBtn'),
    floatMergeDownBtn: document.getElementById('floatMergeDownBtn'),
    floatSplitBtn: document.getElementById('floatSplitBtn'),
    floatRowShorterBtn: document.getElementById('floatRowShorterBtn'),
    floatRowTallerBtn: document.getElementById('floatRowTallerBtn'),
    floatingColBar: document.getElementById('floatingColBar'),
    floatingColLabel: document.getElementById('floatingColLabel'),
    floatColLeftBtn: document.getElementById('floatColLeftBtn'),
    floatColRightBtn: document.getElementById('floatColRightBtn'),
    floatColNarrowerBtn: document.getElementById('floatColNarrowerBtn'),
    floatColWiderBtn: document.getElementById('floatColWiderBtn'),
    floatColEvalToggleBtn: document.getElementById('floatColEvalToggleBtn'),
    floatColDeleteBtn: document.getElementById('floatColDeleteBtn'),
    toastMessage: document.getElementById('toastMessage'),
    jsonFileInput: document.getElementById('jsonFileInput'),
    fileDropOverlay: document.getElementById('fileDropOverlay'),
    saveAsModal: document.getElementById('saveAsModal'),
    saveNameInput: document.getElementById('saveNameInput'),
    saveDownloadJsonBtn: document.getElementById('saveDownloadJsonBtn'),
    saveToMyListBtn: document.getElementById('saveToMyListBtn'),
    saveBothBtn: document.getElementById('saveBothBtn'),
    saveAsCancelBtn: document.getElementById('saveAsCancelBtn'),
    resetModal: document.getElementById('resetModal'),
    resetCancelBtn: document.getElementById('resetCancelBtn'),
    resetConfirmBtn: document.getElementById('resetConfirmBtn'),
    guideModal: document.getElementById('guideModal'),
    guideStepPill: document.getElementById('guideStepPill'),
    guideSkipBtn: document.getElementById('guideSkipBtn'),
    guidePrevBtn: document.getElementById('guidePrevBtn'),
    guideNextBtn: document.getElementById('guideNextBtn'),
    guideFinishBtn: document.getElementById('guideFinishBtn'),
    guideDontShowAgain: document.getElementById('guideDontShowAgain'),
  };

  const dynamicPrintStyle = document.createElement('style');
  dynamicPrintStyle.id = 'dynamicPrintStyle';
  document.head.appendChild(dynamicPrintStyle);

  // =========================================================
  // Toast, Persistence, Undo & Redo
  // =========================================================

  function showToast(msg) {
    dom.toastMessage.textContent = msg;
    dom.toastMessage.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastMessage.hidden = true;
    }, 2800);
  }

  function formatTime(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function formatDateStamp(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatShortDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getMonth() + 1}/${d.getDate()} ${formatTime(d)}`;
  }

  function updateSaveStatus(mode) {
    if (mode === 'saving') {
      dom.saveStatus.textContent = '保存中...';
      dom.saveStatus.classList.add('is-saving');
    } else if (mode === 'error') {
      dom.saveStatus.textContent = '保存エラー';
      dom.saveStatus.classList.remove('is-saving');
    } else {
      const label = `自動保存済み (${formatTime(new Date())})`;
      dom.saveStatus.textContent = label;
      dom.saveStatus.classList.remove('is-saving');
    }
  }

  function saveStateNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateSaveStatus('saved');
    } catch (err) {
      console.error('localStorage保存エラー:', err);
      updateSaveStatus('error');
    }
  }

  function scheduleSave() {
    updateSaveStatus('saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveStateNow, 250);
  }

  function pushUndoSnapshot(customSnapshot) {
    undoStack.push(customSnapshot || cloneState(state));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack = [];
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    dom.topUndoBtn.disabled = undoStack.length === 0;
    dom.topRedoBtn.disabled = redoStack.length === 0;
  }

  function undoLastAction() {
    if (undoStack.length === 0) return;
    pendingTextUndoSnapshot = null;
    redoStack.push(cloneState(state));
    state = sanitizeState(undoStack.pop());
    clearAllSelections();
    renderAll();
    saveStateNow();
    showToast('元に戻しました');
  }

  function redoLastAction() {
    if (redoStack.length === 0) return;
    pendingTextUndoSnapshot = null;
    undoStack.push(cloneState(state));
    state = sanitizeState(redoStack.pop());
    clearAllSelections();
    renderAll();
    saveStateNow();
    showToast('やり直しました');
  }

  // =========================================================
  // Lower-Grade Mode (ひらがな表記切替)
  // =========================================================

  function setGradeMode(nextMode) {
    const next = nextMode === 'lower' ? 'lower' : 'upper';
    if (state.gradeMode === next) return;

    pushUndoSnapshot();
    const prev = state.gradeMode;
    const toLower = next === 'lower';
    state.gradeMode = next;

    // 1. Fixed Hour Header
    if ((toLower && state.hourHeader === '時') || (!toLower && state.hourHeader === 'じかん')) {
      state.hourHeader = toLower ? 'じかん' : '時';
    }

    // 2. Hour row labels ("1時間目" <-> "1じかんめ")
    state.hours.forEach((h) => {
      const m = (h.label || '').trim().match(/^([0-9０-９]+)(時間目|じかんめ)$/);
      if (m) {
        h.label = toLower ? `${m[1]}じかんめ` : `${m[1]}時間目`;
      }
    });

    // 3. Unit title (if matches any known unit's upper/lower name)
    const curTitle = (state.header.unitTitle || '').trim();
    const matchedUnit = UNITS.find((u) => u.name === curTitle || u.nameLower === curTitle);
    if (matchedUnit) {
      state.header.unitTitle = toLower ? matchedUnit.nameLower : matchedUnit.name;
    }

    // 4. Kyoto Standard Guide Box (if matches previous mode's default, switch cleanly)
    const prevGuide = getStandardGuideForUnit(state.selectedUnitId, prev);
    const nextGuide = getStandardGuideForUnit(state.selectedUnitId, next);
    if ((state.standardGuide.title || '').trim() === prevGuide.title.trim()) {
      state.standardGuide.title = nextGuide.title;
    }
    if ((state.standardGuide.body || '').trim() === prevGuide.body.trim()) {
      state.standardGuide.body = nextGuide.body;
    }

    // 5. Column headers & default cell texts
    const extraLabelPairs = [
      ['得点（自・相）', 'てんすう'],
      ['技のポイント＆ふりかえり', 'わざのコツ・ふりかえり'],
      ['評価', 'がんばり'],
    ];

    state.columns.forEach((col) => {
      const def = COLUMN_DEFS[col.type];
      if (!def) return;
      const curL = (col.label || '').trim();
      const prevDefLabel = prev === 'lower' ? def.labelLower : def.label;
      const nextDefLabel = toLower ? def.labelLower : def.label;

      if (curL === prevDefLabel.trim()) {
        col.label = nextDefLabel;
      } else {
        for (const [uL, lL] of extraLabelPairs) {
          if (toLower && curL === uL) { col.label = lL; break; }
          if (!toLower && curL === lL) { col.label = uL; break; }
        }
      }

      // Default cell texts (e.g., targetDist / targetTime)
      const prevDefText = prev === 'lower' ? def.defaultTextLower : def.defaultText;
      const nextDefText = toLower ? def.defaultTextLower : def.defaultText;
      if (prevDefText !== nextDefText && col.kind === 'mergeable' && Array.isArray(col.cells)) {
        col.cells.forEach((cell) => {
          if (cell.span >= 1 && (cell.text || '').trim() === prevDefText.trim()) {
            cell.text = nextDefText;
          }
        });
      }
    });

    // 6. Bottom block titles
    state.blocks.forEach((blk) => {
      const def = BLOCK_DEFS[blk.type];
      if (!def) return;
      const prevTitle = prev === 'lower' ? def.titleLower : def.title;
      const nextTitle = toLower ? def.titleLower : def.title;
      if ((blk.title || '').trim() === prevTitle.trim()) {
        blk.title = nextTitle;
      }
    });

    renderAll();
    saveStateNow();
    showToast(toLower ? '低学年モード（ひらがな表記）に切り替えました' : '通常モード（漢字表記）に切り替えました');
  }

  // =========================================================
  // Grid Sizing (Column Widths & Row/Box Heights)
  // =========================================================

  function getDefaultHourColWeight() {
    return state.orientation === 'landscape' ? 7 : 9;
  }

  function getAllColumnWeights() {
    const hourW = state.hourColWeight || getDefaultHourColWeight();
    const colWs = state.columns.map((c) => {
      const def = COLUMN_DEFS[c.type] || COLUMN_DEFS.reflection;
      return c.widthWeight || def.weight;
    });
    return [hourW, ...colWs];
  }

  function ensureExplicitColumnWeights() {
    const weights = getAllColumnWeights();
    state.hourColWeight = weights[0];
    state.columns.forEach((col, i) => {
      col.widthWeight = weights[i + 1];
    });
  }

  function computeColWidthsPercent() {
    const weights = getAllColumnWeights();
    const total = weights.reduce((acc, w) => acc + w, 0) || 100;
    return weights.map((w) => `${((w / total) * 100).toFixed(2)}%`);
  }

  function applyColgroupWidthsToDom() {
    const percents = computeColWidthsPercent();
    const cols = dom.recordColgroup.querySelectorAll('col');
    percents.forEach((p, idx) => {
      if (cols[idx]) cols[idx].style.width = p;
    });
  }

  function hasAnyCustomRowHeight() {
    for (let h = 0; h < state.hourCount; h += 1) {
      if (state.hours[h] && state.hours[h].height) return true;
    }
    return false;
  }

  function ensureCustomHourHeightsInitialized() {
    if (hasAnyCustomRowHeight()) return;
    // Measure current rendered height of each visible hour so other rows never jump!
    const measured = [];
    for (let h = 0; h < state.hourCount; h += 1) {
      const trs = dom.recordTbody.querySelectorAll(`tr[data-hour-idx="${h}"]`);
      let totalH = 0;
      trs.forEach((tr) => {
        totalH += tr.getBoundingClientRect().height;
      });
      measured.push(Math.max(44, Math.round(totalH || 90)));
    }
    for (let h = 0; h < state.hourCount; h += 1) {
      state.hours[h].height = measured[h];
    }
    dom.recordTable.classList.add('has-custom-heights');
    applyRowHeightsToDom();
  }

  function applyRowHeightsToDom() {
    const custom = hasAnyCustomRowHeight();
    dom.recordTable.classList.toggle('has-custom-heights', custom);
    for (let h = 0; h < state.hourCount; h += 1) {
      const trs = dom.recordTbody.querySelectorAll(`tr[data-hour-idx="${h}"]`);
      const hVal = state.hours[h].height;
      if (hVal && trs.length > 0) {
        const each = Math.round(hVal / trs.length);
        trs.forEach((tr) => {
          tr.style.height = `${each}px`;
        });
      } else {
        trs.forEach((tr) => {
          tr.style.height = '';
        });
      }
    }
  }

  function adjustColumnWidthByStep(colId, factor) {
    const idx = getColumnIndex(colId);
    if (idx === -1) return;
    pushUndoSnapshot();
    ensureExplicitColumnWeights();
    const total = getAllColumnWeights().reduce((a, b) => a + b, 0);
    const minW = Math.max(3, total * 0.05);
    const maxW = total * 0.65;
    const current = state.columns[idx].widthWeight;
    const next = Math.min(Math.max(current * factor, minW), maxW);
    state.columns[idx].widthWeight = Number(next.toFixed(2));
    applyColgroupWidthsToDom();
    if (selectedColId) updateColSelectionUI();
    saveStateNow();
  }

  function adjustSelectedRowHeightByDelta(deltaPx) {
    if (!selectedCell) return;
    const info = getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex);
    if (!info) return;

    pushUndoSnapshot();
    ensureCustomHourHeightsInitialized();
    const perHourDelta = Math.round(deltaPx / info.span);
    for (let h = info.rowIndex; h <= info.endIndex; h += 1) {
      const minH = effectiveMatchCount(h) === 2 ? 58 : 38;
      const cur = state.hours[h].height || 90;
      state.hours[h].height = Math.min(Math.max(cur + perHourDelta, minH), 340);
    }
    applyRowHeightsToDom();
    updateCellSelectionUI();
    saveStateNow();
  }

  function adjustAllRowHeightsByDelta(deltaPx) {
    pushUndoSnapshot();
    ensureCustomHourHeightsInitialized();
    for (let h = 0; h < state.hourCount; h += 1) {
      const minH = effectiveMatchCount(h) === 2 ? 58 : 38;
      const cur = state.hours[h].height || 90;
      state.hours[h].height = Math.min(Math.max(cur + deltaPx, minH), 340);
    }
    applyRowHeightsToDom();
    if (selectedCell) updateCellSelectionUI();
    saveStateNow();
    showToast(deltaPx > 0 ? 'すべての行の高さを広げました' : 'すべての行の高さを狭くしました');
  }

  function resetAllGridSizes() {
    pushUndoSnapshot();
    state.hourColWeight = null;
    state.columns.forEach((c) => { c.widthWeight = null; });
    state.hours.forEach((h) => { h.height = null; });
    if (state.standardGuide) state.standardGuide.height = null;
    state.blocks.forEach((b) => { b.height = null; });
    renderStandardGuide();
    renderTable();
    renderBlocks();
    saveStateNow();
    showToast('すべてのマスの幅・高さを標準サイズに戻しました');
  }

  // Pointer-based interactive resizing (mouse + touch)
  function startColumnResize(e, leftDividerIdx) {
    e.preventDefault();
    e.stopPropagation();

    const handleEl = e.currentTarget;
    const preSnapshot = cloneState(state);
    ensureExplicitColumnWeights();

    const tableWidth = dom.recordTable.getBoundingClientRect().width || 760;
    const weights = getAllColumnWeights();
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    // leftDividerIdx: 0 = hour column, 1..N-1 = state.columns[leftDividerIdx - 1]
    const leftIdx = leftDividerIdx;
    const rightIdx = leftDividerIdx + 1;
    if (rightIdx >= weights.length) return;

    const startX = e.clientX;
    const startLeftW = weights[leftIdx];
    const startRightW = weights[rightIdx];
    const pairSum = startLeftW + startRightW;
    const minW = Math.max(3, totalWeight * 0.045);
    let moved = false;

    handleEl.classList.add('is-resizing');
    document.body.classList.add('is-resizing-col');

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 1) moved = true;
      const deltaWeight = (dx / tableWidth) * totalWeight;
      let nextLeft = startLeftW + deltaWeight;
      nextLeft = Math.min(Math.max(nextLeft, minW), pairSum - minW);
      const nextRight = pairSum - nextLeft;

      if (leftIdx === 0) state.hourColWeight = Number(nextLeft.toFixed(2));
      else state.columns[leftIdx - 1].widthWeight = Number(nextLeft.toFixed(2));
      state.columns[rightIdx - 1].widthWeight = Number(nextRight.toFixed(2));

      applyColgroupWidthsToDom();
      if (selectedCell) updateCellSelectionUI();
      if (selectedColId) updateColSelectionUI();
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      handleEl.classList.remove('is-resizing');
      document.body.classList.remove('is-resizing-col');

      if (moved) {
        pushUndoSnapshot(preSnapshot);
        saveStateNow();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function startRowResize(e, hourIdx) {
    e.preventDefault();
    e.stopPropagation();

    const handleEl = e.currentTarget;
    const preSnapshot = cloneState(state);
    ensureCustomHourHeightsInitialized();

    const startY = e.clientY;
    const startH = state.hours[hourIdx].height || 90;
    const minH = effectiveMatchCount(hourIdx) === 2 ? 58 : 38;
    let moved = false;

    handleEl.classList.add('is-resizing');
    document.body.classList.add('is-resizing-row');

    const onMove = (ev) => {
      const dy = ev.clientY - startY;
      if (Math.abs(dy) > 1) moved = true;
      const nextH = Math.min(Math.max(Math.round(startH + dy), minH), 340);
      state.hours[hourIdx].height = nextH;
      applyRowHeightsToDom();
      if (selectedCell) updateCellSelectionUI();
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      handleEl.classList.remove('is-resizing');
      document.body.classList.remove('is-resizing-row');

      if (moved) {
        pushUndoSnapshot(preSnapshot);
        saveStateNow();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function startBoxResize(e, kind, blockId) {
    e.preventDefault();
    e.stopPropagation();

    const handleEl = e.currentTarget;
    const preSnapshot = cloneState(state);
    const targetBody =
      kind === 'guide'
        ? dom.standardGuideBody
        : dom.sheetBlocksArea.querySelector(`[data-block-body="${blockId}"]`);
    if (!targetBody) return;

    const startY = e.clientY;
    const startH = Math.round(targetBody.getBoundingClientRect().height);
    let moved = false;

    handleEl.classList.add('is-resizing');
    document.body.classList.add('is-resizing-row');

    const onMove = (ev) => {
      const dy = ev.clientY - startY;
      if (Math.abs(dy) > 1) moved = true;
      const nextH = Math.min(Math.max(Math.round(startH + dy), 36), 260);
      targetBody.style.minHeight = `${nextH}px`;
      if (kind === 'guide') {
        state.standardGuide.height = nextH;
      } else {
        const blk = state.blocks.find((b) => b.id === blockId);
        if (blk) blk.height = nextH;
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      handleEl.classList.remove('is-resizing');
      document.body.classList.remove('is-resizing-row');

      if (moved) {
        pushUndoSnapshot(preSnapshot);
        saveStateNow();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  // =========================================================
  // File Save (.json), Open, Drag-Drop & My List
  // =========================================================

  function sanitizeFilename(raw) {
    const cleaned = (raw || '')
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, '_')
      .trim();
    return cleaned || `体育学習カード_${formatDateStamp(new Date())}`;
  }

  function getDefaultSaveName() {
    const title = (state.header.unitTitle || '').trim();
    const base = title || (isLowerMode() ? 'たいいくカード' : '体育学習カード');
    return `${sanitizeFilename(base)}_${formatDateStamp(new Date())}`;
  }

  function buildJsonExportPayload(name, targetState) {
    return {
      app: 'pe-reflection-card',
      formatVersion: 4,
      savedAt: new Date().toISOString(),
      name,
      state: cloneState(targetState),
    };
  }

  function downloadJsonFile(name, targetState) {
    const safeName = sanitizeFilename(name);
    const payload = buildJsonExportPayload(safeName, targetState);
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName.endsWith('.json') ? safeName : `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return a.download;
  }

  function summarizeState(st) {
    const orient = st.orientation === 'landscape' ? 'A4よこ' : 'A4たて';
    const grade = st.gradeMode === 'lower' ? '・低学年' : '';
    const hasDouble = st.hours && st.hours.slice(0, st.hourCount).some((h) => h.matchCount === 2);
    const matchText = hasDouble ? '・2試合あり' : '';
    return `${orient}・${st.hourCount}時間${grade}${matchText}`;
  }

  function saveCurrentToMyList(name) {
    const cleanName = (name || '').trim() || getDefaultSaveName();
    const nowIso = new Date().toISOString();
    const existingIdx = myList.findIndex((item) => item.name === cleanName);

    const entry = {
      id: existingIdx !== -1 ? myList[existingIdx].id : makeId('saved'),
      name: cleanName,
      savedAt: nowIso,
      summary: summarizeState(state),
      state: cloneState(state),
    };

    if (existingIdx !== -1) myList.splice(existingIdx, 1);
    myList.unshift(entry);
    persistMyList(myList);
    renderMyList();
    return cleanName;
  }

  function loadFromMyList(id) {
    const item = myList.find((x) => x.id === id);
    if (!item) return;
    pushUndoSnapshot();
    const keepCollapsed = state.panelCollapsed;
    const keepTab = state.activeTab;
    state = sanitizeState(item.state);
    state.panelCollapsed = keepCollapsed;
    state.activeTab = keepTab;
    clearAllSelections();
    lastEditableTarget = null;
    renderAll();
    saveStateNow();
    showToast(`マイリストから「${item.name}」を開きました`);
  }

  function deleteFromMyList(id) {
    const idx = myList.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const [removed] = myList.splice(idx, 1);
    persistMyList(myList);
    renderMyList();
    showToast(`「${removed.name}」をマイリストから削除しました`);
  }

  function openSaveAsModal() {
    dom.saveNameInput.value = getDefaultSaveName();
    dom.saveAsModal.hidden = false;
    setTimeout(() => {
      dom.saveNameInput.focus();
      dom.saveNameInput.select();
    }, 30);
  }

  function closeSaveAsModal() {
    dom.saveAsModal.hidden = true;
  }

  function importJsonText(jsonText, fallbackName) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (_) {
      showToast('JSONファイルの形式が正しくありません');
      return false;
    }

    const candidate =
      parsed && typeof parsed === 'object' && parsed.state && typeof parsed.state === 'object'
        ? parsed.state
        : parsed;

    const looksValid =
      candidate &&
      typeof candidate === 'object' &&
      (Array.isArray(candidate.columns) ||
        Array.isArray(candidate.hours) ||
        candidate.header ||
        candidate.mergeColumns);

    if (!looksValid) {
      showToast('このJSONファイルは学習カードのデータではありません');
      return false;
    }

    pushUndoSnapshot();
    const keepCollapsed = state.panelCollapsed;
    state = sanitizeState(candidate);
    state.panelCollapsed = keepCollapsed;
    clearAllSelections();
    lastEditableTarget = null;
    renderAll();
    saveStateNow();

    const label = (parsed && parsed.name) || fallbackName || 'ファイル';
    showToast(`「${label}」を読み込みました`);
    return true;
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importJsonText(String(reader.result || ''), file.name.replace(/\.json$/i, ''));
    };
    reader.onerror = () => {
      showToast('ファイルの読み込みに失敗しました');
    };
    reader.readAsText(file, 'utf-8');
  }

  // =========================================================
  // Print Preview & Color Mode
  // =========================================================

  function updatePreviewMeta() {
    const orient = state.orientation === 'landscape' ? 'A4 よこ' : 'A4 たて';
    const color = state.colorMode === 'color' ? 'カラー' : 'モノクロ';
    const grade = isLowerMode() ? '・低学年' : '';
    dom.previewMetaText.textContent = `${orient}・${color}・${state.hourCount}時間${grade}`;
  }

  function setPrintPreview(active) {
    isPrintPreview = Boolean(active);
    if (isPrintPreview) {
      clearAllSelections();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
    document.body.classList.toggle('print-preview-mode', isPrintPreview);
    dom.previewBanner.hidden = !isPrintPreview;
    updatePreviewMeta();
  }

  function setColorMode(mode) {
    const next = mode === 'color' ? 'color' : 'mono';
    if (state.colorMode === next) return;
    pushUndoSnapshot();
    state.colorMode = next;
    renderSheetLayoutClasses();
    renderControlPanelButtons();
    updatePreviewMeta();
    saveStateNow();
    showToast(next === 'color' ? 'カラーモードに切り替えました' : 'モノクロ印刷モードに切り替えました');
  }

  function triggerPrintPdf() {
    clearAllSelections();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.print();
  }

  // =========================================================
  // Helpers: Column Lookup, Match Split, Merge Logic
  // =========================================================

  function getColumnById(colId) {
    return state.columns.find((c) => c.id === colId) || null;
  }

  function getColumnIndex(colId) {
    return state.columns.findIndex((c) => c.id === colId);
  }

  function hasMatchColumns() {
    return state.columns.some((c) => c.kind === 'match');
  }

  function effectiveMatchCount(hourIdx) {
    if (!hasMatchColumns()) return 1;
    return state.hours[hourIdx] && state.hours[hourIdx].matchCount === 2 ? 2 : 1;
  }

  function computeVisualRowSpan(startHour, hourSpan) {
    let total = 0;
    for (let h = startHour; h < startHour + hourSpan && h < state.hourCount; h += 1) {
      total += effectiveMatchCount(h);
    }
    return total;
  }

  function getMergeCellInfo(colId, rowIndex) {
    const col = getColumnById(colId);
    if (!col || col.kind !== 'mergeable' || rowIndex < 0 || rowIndex >= state.hourCount) return null;
    const cell = col.cells[rowIndex];
    if (!cell || cell.span < 1) return null;

    let prevIndex = -1;
    for (let i = rowIndex - 1; i >= 0; i -= 1) {
      if (col.cells[i].span >= 1) {
        prevIndex = i;
        break;
      }
    }

    const nextIndex = rowIndex + cell.span < state.hourCount ? rowIndex + cell.span : -1;

    return {
      col,
      colId,
      rowIndex,
      span: cell.span,
      endIndex: rowIndex + cell.span - 1,
      canMergeUp: prevIndex !== -1,
      prevIndex,
      canMergeDown: nextIndex !== -1,
      nextIndex,
      canSplit: cell.span > 1,
    };
  }

  function combineCellTexts(colType, textA, textB) {
    const a = (textA || '').trim();
    const b = (textB || '').trim();
    const isEval = colType === 'eval' || colType === 'evalStar';
    if (isEval && a === b) return a;
    if (!a) return b;
    if (!b) return a;
    return `${a}\n${b}`;
  }

  function mergeTwoCells(col, topIndex, bottomIndex) {
    const topCell = col.cells[topIndex];
    const bottomCell = col.cells[bottomIndex];
    if (!topCell || !bottomCell || topCell.span < 1 || bottomCell.span < 1) return false;

    const newSpan = topCell.span + bottomCell.span;
    topCell.text = combineCellTexts(col.type, topCell.text, bottomCell.text);
    topCell.span = newSpan;

    for (let k = topIndex + 1; k < topIndex + newSpan; k += 1) {
      col.cells[k].span = 0;
      col.cells[k].text = '';
    }
    return true;
  }

  function performMergeDown() {
    if (!selectedCell) return;
    const info = getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex);
    if (!info || !info.canMergeDown) return;

    pushUndoSnapshot();
    mergeTwoCells(info.col, info.rowIndex, info.nextIndex);
    renderTable();
    applyAllPartFontScales();
    selectMergeableCell(info.colId, info.rowIndex, false);
    saveStateNow();
  }

  function performMergeUp() {
    if (!selectedCell) return;
    const info = getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex);
    if (!info || !info.canMergeUp) return;

    pushUndoSnapshot();
    mergeTwoCells(info.col, info.prevIndex, info.rowIndex);
    renderTable();
    selectMergeableCell(info.colId, info.prevIndex, false);
    saveStateNow();
  }

  function performSplit() {
    if (!selectedCell) return;
    const info = getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex);
    if (!info || !info.canSplit) return;

    pushUndoSnapshot();
    const def = COLUMN_DEFS[info.col.type];
    const defaultText = def ? (isLowerMode() ? def.defaultTextLower : def.defaultText) : '';
    info.col.cells[info.rowIndex].span = 1;
    for (let k = info.rowIndex + 1; k <= info.endIndex; k += 1) {
      info.col.cells[k].span = 1;
      info.col.cells[k].text = defaultText;
    }
    renderTable();
    applyAllPartFontScales();
    selectMergeableCell(info.colId, info.rowIndex, false);
    saveStateNow();
  }

  function getPrimaryReflectionColumn() {
    if (selectedCell) {
      const selCol = getColumnById(selectedCell.colId);
      if (selCol && selCol.type === 'reflection') return selCol;
    }
    return state.columns.find((c) => c.type === 'reflection') || null;
  }

  function quickSplitAllReflection() {
    const col = getPrimaryReflectionColumn();
    if (!col) {
      showToast('「ふりかえり」列がありません。パーツタブから追加できます。');
      return;
    }
    pushUndoSnapshot();
    for (let i = 0; i < state.hourCount; i += 1) {
      if (col.cells[i].span > 1) col.cells[i].span = 1;
      else if (col.cells[i].span === 0) {
        col.cells[i].span = 1;
        col.cells[i].text = '';
      }
    }
    clearAllSelections();
    renderTable();
    saveStateNow();
    showToast('ふりかえり欄を1時間ごとに分解しました');
  }

  function quickPairMergeReflection() {
    const col = getPrimaryReflectionColumn();
    if (!col) {
      showToast('「ふりかえり」列がありません。パーツタブから追加できます。');
      return;
    }
    pushUndoSnapshot();
    for (let i = 0; i < state.hourCount; i += 1) {
      if (col.cells[i].span !== 1) col.cells[i].span = 1;
    }
    for (let i = 0; i + 1 < state.hourCount; i += 2) {
      mergeTwoCells(col, i, i + 1);
    }
    clearAllSelections();
    renderTable();
    saveStateNow();
    showToast('ふりかえり欄を2時間ずつ結合しました');
  }

  function quickMergeAllReflection() {
    const col = getPrimaryReflectionColumn();
    if (!col) {
      showToast('「ふりかえり」列がありません。パーツタブから追加できます。');
      return;
    }
    if (state.hourCount < 2) return;
    pushUndoSnapshot();
    const texts = [];
    for (let i = 0; i < state.hourCount; i += 1) {
      if (col.cells[i].span >= 1 && col.cells[i].text.trim()) {
        texts.push(col.cells[i].text.trim());
      }
    }
    col.cells[0].span = state.hourCount;
    col.cells[0].text = texts.join('\n');
    for (let i = 1; i < state.hourCount; i += 1) {
      col.cells[i].span = 0;
      col.cells[i].text = '';
    }
    renderTable();
    selectMergeableCell(col.id, 0, false);
    saveStateNow();
    showToast('ふりかえり欄をすべて結合しました');
  }

  // =========================================================
  // Dynamic Parts: Columns & Blocks
  // =========================================================

  function addColumnPart(type, insertIndex) {
    if (!COLUMN_DEFS[type]) return;
    pushUndoSnapshot();
    const newCol = createColumn(type, undefined, state.gradeMode);
    if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= state.columns.length) {
      state.columns.splice(insertIndex, 0, newCol);
    } else {
      state.columns.push(newCol);
    }
    clearAllSelections();
    renderAll();
    selectColumnHeader(newCol.id);
    saveStateNow();
    showToast(`「${newCol.label.replace(/\n/g, '')}」列を追加しました`);
  }

  function moveColumnById(colId, delta) {
    const idx = getColumnIndex(colId);
    if (idx === -1) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= state.columns.length) return;

    pushUndoSnapshot();
    const [moved] = state.columns.splice(idx, 1);
    state.columns.splice(targetIdx, 0, moved);
    renderTable();
    renderActiveColumnsList();
    if (selectedColId === colId) selectColumnHeader(colId);
    if (selectedCell) updateCellSelectionUI();
    saveStateNow();
  }

  function moveColumnToIndex(colId, targetIdx) {
    const fromIdx = getColumnIndex(colId);
    if (fromIdx === -1) return;
    let toIdx = Math.max(0, Math.min(state.columns.length, targetIdx));
    if (fromIdx < toIdx) toIdx -= 1;
    if (fromIdx === toIdx) return;

    pushUndoSnapshot();
    const [moved] = state.columns.splice(fromIdx, 1);
    state.columns.splice(toIdx, 0, moved);
    renderTable();
    renderActiveColumnsList();
    selectColumnHeader(colId);
    saveStateNow();
  }

  function deleteColumnById(colId) {
    if (state.columns.length <= 1) {
      showToast('表には少なくとも1つの列が必要です');
      return;
    }
    const idx = getColumnIndex(colId);
    if (idx === -1) return;

    pushUndoSnapshot();
    const [removed] = state.columns.splice(idx, 1);
    if (selectedColId === colId) selectedColId = null;
    if (selectedCell && selectedCell.colId === colId) selectedCell = null;
    if (lastEditableTarget && lastEditableTarget.colId === colId) lastEditableTarget = null;
    clearAllSelections();
    renderAll();
    saveStateNow();
    showToast(`「${removed.label.replace(/\n/g, '')}」列を削除しました`);
  }

  function toggleEvalColumnStyle(colId) {
    const col = getColumnById(colId);
    if (!col || (col.type !== 'eval' && col.type !== 'evalStar')) return;
    pushUndoSnapshot();
    const nextType = col.type === 'eval' ? 'evalStar' : 'eval';
    const oldDefault = col.type === 'eval' ? DEFAULT_EVAL_MARU : DEFAULT_EVAL_STAR;
    const newDefault = nextType === 'eval' ? DEFAULT_EVAL_MARU : DEFAULT_EVAL_STAR;
    col.type = nextType;
    col.cells.forEach((cell) => {
      if (cell.span >= 1 && (!cell.text.trim() || cell.text.trim() === oldDefault)) {
        cell.text = newDefault;
      }
    });
    renderTable();
    selectColumnHeader(colId);
    saveStateNow();
    showToast(`評価記号を「${newDefault}」に切り替えました`);
  }

  function addBlockPart(type, insertIndex) {
    if (!BLOCK_DEFS[type]) return;
    pushUndoSnapshot();
    const newBlock = createBlock(type, undefined, state.gradeMode);
    if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= state.blocks.length) {
      state.blocks.splice(insertIndex, 0, newBlock);
    } else {
      state.blocks.push(newBlock);
    }
    renderBlocks();
    saveStateNow();
    showToast(`「${newBlock.title}」を追加しました`);
  }

  function moveBlockById(blockId, delta) {
    const idx = state.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= state.blocks.length) return;
    pushUndoSnapshot();
    const [moved] = state.blocks.splice(idx, 1);
    state.blocks.splice(targetIdx, 0, moved);
    renderBlocks();
    saveStateNow();
  }

  function moveBlockToIndex(blockId, targetIdx) {
    const fromIdx = state.blocks.findIndex((b) => b.id === blockId);
    if (fromIdx === -1) return;
    let toIdx = Math.max(0, Math.min(state.blocks.length, targetIdx));
    if (fromIdx < toIdx) toIdx -= 1;
    if (fromIdx === toIdx) return;
    pushUndoSnapshot();
    const [moved] = state.blocks.splice(fromIdx, 1);
    state.blocks.splice(toIdx, 0, moved);
    renderBlocks();
    saveStateNow();
  }

  function deleteBlockById(blockId) {
    const idx = state.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    pushUndoSnapshot();
    const [removed] = state.blocks.splice(idx, 1);
    if (lastEditableTarget && lastEditableTarget.blockId === blockId) lastEditableTarget = null;
    renderBlocks();
    saveStateNow();
    showToast(`「${removed.title}」を削除しました`);
  }

  // =========================================================
  // Unit Selection, Kyoto Standard Guide & Goal/Reflect Presets
  // =========================================================

  function getSelectedUnit() {
    return UNITS.find((u) => u.id === state.selectedUnitId) || UNITS[0];
  }

  function syncTrackTargetColumnForUnit(unit) {
    if (!unit || !unit.autoTargetCol) return null;
    const desiredType = unit.autoTargetCol;
    const otherType = desiredType === 'targetDist' ? 'targetTime' : 'targetDist';

    if (state.columns.some((c) => c.type === desiredType)) return null;

    const otherIdx = state.columns.findIndex((c) => c.type === otherType);
    const freshCol = createColumn(desiredType, undefined, state.gradeMode);
    if (otherIdx !== -1) {
      state.columns.splice(otherIdx, 1, freshCol);
      return desiredType;
    }

    const insertPos = state.columns[0] && state.columns[0].type === 'date' ? 1 : 0;
    state.columns.splice(insertPos, 0, freshCol);
    return desiredType;
  }

  function selectUnit(unitId) {
    const unit = UNITS.find((u) => u.id === unitId);
    if (!unit) return;
    pushUndoSnapshot();
    const prevUnit = getSelectedUnit();
    state.selectedUnitId = unit.id;

    const lower = isLowerMode();
    const currentTitle = (state.header.unitTitle || '').trim();
    const isAutoTitle =
      currentTitle === '' ||
      currentTitle === prevUnit.name ||
      currentTitle === prevUnit.nameLower ||
      UNITS.some((u) => u.name === currentTitle || u.nameLower === currentTitle);

    if (isAutoTitle) {
      state.header.unitTitle = unit.id === 'free' ? '' : (lower ? unit.nameLower : unit.name);
    }

    const nextGuide = getStandardGuideForUnit(unit.id, state.gradeMode);
    state.standardGuide = {
      visible: true,
      title: nextGuide.title,
      body: nextGuide.body,
      height: state.standardGuide ? state.standardGuide.height : null,
    };

    const addedColType = syncTrackTargetColumnForUnit(unit);
    clearAllSelections();
    renderAll();
    flashElement(dom.standardGuideBody);
    saveStateNow();

    const displayName = lower ? unit.nameLower : unit.name;
    if (addedColType === 'targetDist') {
      showToast(`「${displayName}」の例示と目標記録（m）欄を反映しました`);
    } else if (addedColType === 'targetTime') {
      showToast(`「${displayName}」の例示と目標タイム（秒）欄を反映しました`);
    } else {
      showToast(`「${displayName}」の例示に切り替えました`);
    }
  }

  function setGuideBoxVisible(visible) {
    pushUndoSnapshot();
    state.standardGuide.visible = Boolean(visible);
    renderStandardGuide();
    updateInsertTargetDisplays();
    saveStateNow();
  }

  function reapplyStandardGuideForCurrentUnit() {
    const unit = getSelectedUnit();
    pushUndoSnapshot();
    const prevH = state.standardGuide ? state.standardGuide.height : null;
    state.standardGuide = getStandardGuideForUnit(unit.id, state.gradeMode);
    state.standardGuide.height = prevH;
    renderStandardGuide();
    flashElement(dom.standardGuideBody);
    saveStateNow();
    showToast(`「${isLowerMode() ? unit.nameLower : unit.name}」の標準例示を再挿入しました`);
  }

  function flashElement(el) {
    if (!el) return;
    el.classList.remove('just-inserted');
    void el.offsetWidth;
    el.classList.add('just-inserted');
  }

  function appendKeywordText(existing, keyword, style) {
    const cur = (existing || '').trim();
    if (style === 'reflectBullet') {
      const line = `・${keyword}：`;
      return cur ? `${cur}\n${line}` : line;
    }
    if (style === 'reflectHeader') {
      const base = cur || 'ふりかえり';
      if (base.includes(keyword)) return base;
      const match = base.match(/^([\s\S]*?)（([^）]*)）\s*$/);
      if (match) {
        const prefix = match[1];
        const inner = match[2].trim();
        return inner ? `${prefix}（${inner}・${keyword}）` : `${prefix}（${keyword}）`;
      }
      return `${base}\n（${keyword}）`;
    }
    if (!cur) return keyword;
    if (cur.endsWith('・') || cur.endsWith('、') || cur.endsWith('\n')) return `${cur}${keyword}`;
    return `${cur}・${keyword}`;
  }

  function applyTextToEditableTarget(target, textToInsert, style) {
    if (!target) return false;
    pushUndoSnapshot();

    if (target.kind === 'header' && target.field in state.header) {
      state.header[target.field] = appendKeywordText(state.header[target.field], textToInsert, style);
      renderHeaderFields();
      flashElement(dom.a4Sheet.querySelector(`[data-field="${target.field}"]`));
      saveStateNow();
      return true;
    }

    if (target.kind === 'guideBody') {
      state.standardGuide.visible = true;
      state.standardGuide.body = appendKeywordText(state.standardGuide.body, textToInsert, style);
      renderStandardGuide();
      flashElement(dom.standardGuideBody);
      saveStateNow();
      return true;
    }

    if (target.kind === 'colHeader') {
      const col = getColumnById(target.colId);
      if (!col) return false;
      col.label = appendKeywordText(col.label, textToInsert, style);
      renderTable();
      renderActiveColumnsList();
      flashElement(dom.recordThead.querySelector(`[data-col-header-id="${col.id}"]`));
      saveStateNow();
      return true;
    }

    if (target.kind === 'cell') {
      const col = getColumnById(target.colId);
      if (!col || col.kind !== 'mergeable' || !col.cells[target.rowIndex]) return false;
      col.cells[target.rowIndex].text = appendKeywordText(col.cells[target.rowIndex].text, textToInsert, style);
      renderTable();
      flashElement(
        dom.recordTbody.querySelector(
          `[data-merge-editor-col="${col.id}"][data-merge-editor-row="${target.rowIndex}"]`
        )
      );
      saveStateNow();
      return true;
    }

    if (target.kind === 'matchCell') {
      const col = getColumnById(target.colId);
      if (!col || col.kind !== 'match' || !col.matchCells[target.rowIndex]) return false;
      const m = target.matchIdx || 0;
      col.matchCells[target.rowIndex][m] = appendKeywordText(col.matchCells[target.rowIndex][m], textToInsert, style);
      renderTable();
      flashElement(
        dom.recordTbody.querySelector(
          `[data-match-col="${col.id}"][data-match-hour="${target.rowIndex}"][data-match-idx="${m}"]`
        )
      );
      saveStateNow();
      return true;
    }

    if (target.kind === 'blockBody') {
      const blk = state.blocks.find((b) => b.id === target.blockId);
      if (!blk) return false;
      blk.body = appendKeywordText(blk.body, textToInsert, style);
      renderBlocks();
      flashElement(dom.sheetBlocksArea.querySelector(`[data-block-body="${blk.id}"]`));
      saveStateNow();
      return true;
    }

    return false;
  }

  function resolveGoalTarget() {
    if (lastEditableTarget) {
      if (lastEditableTarget.kind === 'cell' && getColumnById(lastEditableTarget.colId)) return lastEditableTarget;
      if (lastEditableTarget.kind === 'guideBody' && state.standardGuide.visible) return lastEditableTarget;
      if (lastEditableTarget.kind === 'blockBody' && state.blocks.some((b) => b.id === lastEditableTarget.blockId)) {
        return lastEditableTarget;
      }
    }
    const goalCol = state.columns.find((c) => c.type === 'goal') || state.columns.find((c) => c.type === 'caution');
    if (goalCol) return { kind: 'cell', colId: goalCol.id, rowIndex: 0 };
    if (state.standardGuide.visible) return { kind: 'guideBody' };
    const firstMergeCol = state.columns.find((c) => c.kind === 'mergeable');
    return firstMergeCol ? { kind: 'cell', colId: firstMergeCol.id, rowIndex: 0 } : null;
  }

  function resolveReflectTarget() {
    const reflCol = getPrimaryReflectionColumn();
    if (state.reflectInsertMode === 'header') {
      return reflCol ? { kind: 'colHeader', colId: reflCol.id } : null;
    }
    if (selectedCell) {
      const col = getColumnById(selectedCell.colId);
      if (col && col.kind === 'mergeable') {
        return { kind: 'cell', colId: col.id, rowIndex: selectedCell.rowIndex };
      }
    }
    if (lastEditableTarget && lastEditableTarget.kind === 'cell' && getColumnById(lastEditableTarget.colId)) {
      return lastEditableTarget;
    }
    if (lastEditableTarget && lastEditableTarget.kind === 'blockBody' && state.blocks.some((b) => b.id === lastEditableTarget.blockId)) {
      return lastEditableTarget;
    }
    return reflCol ? { kind: 'cell', colId: reflCol.id, rowIndex: 0 } : null;
  }

  function describeTarget(target) {
    if (!target) return '該当する欄がありません（パーツタブから追加）';
    if (target.kind === 'header') return target.field === 'unitTitle' ? '単元名' : 'ヘッダー欄';
    if (target.kind === 'guideBody') return 'シート内の例示欄';
    if (target.kind === 'colHeader') {
      const col = getColumnById(target.colId);
      return col ? `「${col.label.split('\n')[0]}」の見出し` : '列見出し';
    }
    if (target.kind === 'cell') {
      const col = getColumnById(target.colId);
      if (!col) return 'セル';
      const span = col.cells[target.rowIndex] ? col.cells[target.rowIndex].span : 1;
      const unitStr = isLowerMode() ? 'じかんめ' : '時間目';
      const range =
        span > 1 ? `${target.rowIndex + 1}〜${target.rowIndex + span}${unitStr}` : `${target.rowIndex + 1}${unitStr}`;
      return `${range}「${col.label.split('\n')[0]}」`;
    }
    if (target.kind === 'blockBody') {
      const blk = state.blocks.find((b) => b.id === target.blockId);
      return blk ? `「${blk.title}」` : '下部ブロック';
    }
    return '選択中の枠';
  }

  function insertGoalKeyword(keyword) {
    const target = resolveGoalTarget();
    if (!target) {
      showToast('挿入先の枠がありません。パーツタブから「めあて」列を追加してください。');
      return;
    }
    if (applyTextToEditableTarget(target, keyword, 'goal')) {
      showToast(`「${keyword}」を挿入しました`);
    }
  }

  function insertReflectPoint(phrase) {
    const target = resolveReflectTarget();
    if (!target) {
      showToast('「ふりかえり」列がありません。パーツタブから追加してください。');
      return;
    }
    const style = state.reflectInsertMode === 'header' ? 'reflectHeader' : 'reflectBullet';
    if (applyTextToEditableTarget(target, phrase, style)) {
      showToast(`「${phrase}」を挿入しました`);
    }
  }

  // =========================================================
  // Rendering Functions
  // =========================================================

  function renderPanelState() {
    dom.appShell.classList.toggle('panel-collapsed', state.panelCollapsed);
    dom.panelOpenBtn.setAttribute('aria-expanded', String(!state.panelCollapsed));
  }

  function renderTabs() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-tab-pane]').forEach((pane) => {
      const active = pane.dataset.tabPane === state.activeTab;
      pane.classList.toggle('is-active', active);
      pane.hidden = !active;
    });
  }

  function renderSheetLayoutClasses() {
    const isLandscape = state.orientation === 'landscape';
    dom.a4Sheet.classList.toggle('orientation-portrait', !isLandscape);
    dom.a4Sheet.classList.toggle('orientation-landscape', isLandscape);

    const isColor = state.colorMode === 'color';
    dom.a4Sheet.classList.toggle('mode-mono', !isColor);
    dom.a4Sheet.classList.toggle('mode-color', isColor);

    const lower = isLowerMode();
    dom.a4Sheet.classList.toggle('mode-lower', lower);

    const scale = (state.fontScale || 100) / 100;
    dom.a4Sheet.style.setProperty('--sheet-font-scale', String(scale));

    dom.a4Sheet.classList.remove('zoom-fit', 'zoom-100', 'zoom-120');
    dom.a4Sheet.classList.add(`zoom-${state.zoom}`);

    dynamicPrintStyle.textContent = `@page { size: A4 ${state.orientation}; margin: 8mm; }`;
    updatePreviewMeta();
  }

  function renderControlPanelButtons() {
    document.querySelectorAll('[data-orientation]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.orientation === state.orientation));
    });
    document.querySelectorAll('[data-hours]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.hours) === state.hourCount));
    });
    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.zoom === state.zoom));
    });
    document.querySelectorAll('[data-color-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.colorMode === state.colorMode));
    });
    document.querySelectorAll('[data-grade-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.gradeMode === state.gradeMode));
    });
    document.querySelectorAll('[data-reflect-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.reflectMode === state.reflectInsertMode));
    });

    syncFontSliderUI();

    let doubleCount = 0;
    for (let i = 0; i < state.hourCount; i += 1) {
      if (state.hours[i].matchCount === 2) doubleCount += 1;
    }
    const allOne = doubleCount === 0;
    const allTwo = doubleCount === state.hourCount;
    dom.allOneMatchBtn.setAttribute('aria-pressed', String(allOne));
    dom.allTwoMatchBtn.setAttribute('aria-pressed', String(allTwo));

    if (allOne) dom.matchModeStatus.textContent = 'すべて 1試合';
    else if (allTwo) dom.matchModeStatus.textContent = 'すべて 2試合';
    else dom.matchModeStatus.textContent = `2試合: ${doubleCount}時間`;

    dom.hourMatchChips.innerHTML = '';
    for (let i = 0; i < state.hourCount; i += 1) {
      const isDouble = state.hours[i].matchCount === 2;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `hour-match-chip${isDouble ? ' is-double' : ''}`;
      chip.dataset.toggleHour = String(i);
      chip.setAttribute('aria-pressed', String(isDouble));
      chip.innerHTML = `
        <span class="hm-hour">${i + 1}時間目</span>
        <span class="hm-mode">${isDouble ? '2試合' : '1試合'}</span>
      `;
      dom.hourMatchChips.appendChild(chip);
    }
  }

  function renderStandardGuide() {
    const g = state.standardGuide || getStandardGuideForUnit(state.selectedUnitId, state.gradeMode);
    dom.standardGuideBox.hidden = !g.visible;
    if (dom.standardGuideTitle.innerText !== g.title) {
      dom.standardGuideTitle.textContent = g.title;
    }
    if (dom.standardGuideBody.innerText !== g.body) {
      dom.standardGuideBody.textContent = g.body;
    }
    dom.standardGuideBody.style.minHeight = g.height ? `${g.height}px` : '';

    // Ensure bottom resize handle exists inside guide box
    let handle = dom.standardGuideBox.querySelector('.box-resize-handle');
    if (!handle) {
      handle = document.createElement('div');
      handle.className = 'box-resize-handle';
      handle.title = '上下にドラッグして例示欄の高さを調整';
      handle.addEventListener('pointerdown', (e) => startBoxResize(e, 'guide', null));
      dom.standardGuideBox.appendChild(handle);
    }

    dom.guideVisibleBadge.textContent = g.visible ? '表示中' : '非表示';
    dom.toggleGuideBoxBtn.setAttribute('aria-pressed', String(g.visible));
    dom.toggleGuideBoxBtn.textContent = g.visible ? '例示欄を隠す' : '例示欄を表示';
  }

  function renderActiveColumnsList() {
    dom.activeColumnsList.innerHTML = '';
    state.columns.forEach((col, idx) => {
      const row = document.createElement('div');
      row.className = 'active-part-item';
      const title = col.label.replace(/\n/g, '') || COLUMN_DEFS[col.type].label.replace(/\n/g, '');
      row.innerHTML = `
        <span class="active-part-name">${escapeHtml(title)}</span>
        <span class="active-part-btns">
          <button type="button" class="mini-icon-btn" data-list-col-left="${col.id}" ${idx === 0 ? 'disabled' : ''} title="左へ移動">◀</button>
          <button type="button" class="mini-icon-btn" data-list-col-right="${col.id}" ${idx === state.columns.length - 1 ? 'disabled' : ''} title="右へ移動">▶</button>
          <button type="button" class="mini-icon-btn mini-icon-btn-del" data-list-col-del="${col.id}" ${state.columns.length <= 1 ? 'disabled' : ''} title="削除">×</button>
        </span>
      `;
      dom.activeColumnsList.appendChild(row);
    });
  }

  function renderUnitAndGoalPresets() {
    const unit = getSelectedUnit();
    const lower = isLowerMode();

    dom.unitChipGrid.innerHTML = '';
    UNITS.forEach((u) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `unit-chip${u.id === unit.id ? ' is-active' : ''}`;
      btn.dataset.unitId = u.id;
      btn.setAttribute('aria-pressed', String(u.id === unit.id));
      btn.textContent = lower ? u.nameLower : u.name;
      dom.unitChipGrid.appendChild(btn);
    });

    dom.goalCategoryBadge.textContent = lower ? unit.categoryLabelLower : unit.categoryLabel;

    const presetMap = lower ? GOAL_PRESETS_LOWER : GOAL_PRESETS;
    const keywords = presetMap[unit.category] || presetMap.free;
    dom.goalPresetChips.innerHTML = '';
    keywords.forEach((kw) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip';
      chip.draggable = true;
      chip.dataset.goalKeyword = kw;
      chip.textContent = `＋ ${kw}`;
      dom.goalPresetChips.appendChild(chip);
    });
    updateInsertTargetDisplays();
  }

  function renderReflectPointChips() {
    const list = isLowerMode() ? REFLECT_POINTS_LOWER : REFLECT_POINTS;
    dom.reflectPointChips.innerHTML = '';
    list.forEach((phrase) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip';
      chip.draggable = true;
      chip.dataset.reflectPoint = phrase;
      chip.textContent = `＋ ${phrase}`;
      dom.reflectPointChips.appendChild(chip);
    });
    updateInsertTargetDisplays();
  }

  function renderMyList() {
    dom.myListCountBadge.textContent = `${myList.length}件`;
    dom.myListContainer.innerHTML = '';

    if (myList.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'mylist-empty';
      empty.textContent = 'まだ保存されたカードはありません。「名前をつけて保存」からマイリストに登録できます。';
      dom.myListContainer.appendChild(empty);
      return;
    }

    myList.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'mylist-item';
      card.innerHTML = `
        <div class="mylist-item-title">${escapeHtml(item.name)}</div>
        <div class="mylist-item-meta">
          <span>${escapeHtml(item.summary || '')}</span>
          <span>${escapeHtml(formatShortDateTime(item.savedAt))}</span>
        </div>
        <div class="mylist-item-actions">
          <button type="button" class="mylist-btn mylist-btn-load" data-mylist-load="${item.id}">開く</button>
          <button type="button" class="mylist-btn" data-mylist-export="${item.id}" title="JSONファイルとして書き出し">JSON</button>
          <button type="button" class="mylist-btn mylist-btn-del" data-mylist-del="${item.id}">削除</button>
        </div>
      `;
      dom.myListContainer.appendChild(card);
    });
  }

  function updateInsertTargetDisplays() {
    dom.goalTargetInfo.textContent = `挿入先：${describeTarget(resolveGoalTarget())}`;
    dom.reflectTargetInfo.textContent = `挿入先：${describeTarget(resolveReflectTarget())}`;
  }

  function renderHeaderFields() {
    const lower = isLowerMode();
    dom.unitBadgeText.textContent = lower ? 'たいいく がくしゅうカード' : '体育 学習カード';
    dom.unitTitle.dataset.placeholder = lower
      ? 'たんげんめい（れい：マットあそび）'
      : '単元名（例：バスケットボール）';
    dom.gradeInput.dataset.placeholder = lower ? '1' : '5';
    dom.lblGrade.textContent = lower ? 'ねん' : '年';
    dom.lblClass.textContent = lower ? 'くみ' : '組';
    dom.lblNumber.textContent = lower ? 'ばん' : '番';
    dom.lblName.textContent = lower ? 'なまえ' : '名前';

    document.querySelectorAll('[data-field]').forEach((el) => {
      const field = el.dataset.field;
      if (field in state.header && el.innerText !== state.header[field]) {
        el.textContent = state.header[field];
      }
    });
  }

  function createEditableDiv({ text, placeholder, className, attrs }) {
    const div = document.createElement('div');
    div.className = className || 'cell-editor';
    div.contentEditable = 'true';
    div.setAttribute('role', 'textbox');
    if (placeholder !== undefined) div.dataset.placeholder = placeholder;
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        div.dataset[k] = String(v);
      }
    }
    div.textContent = text || '';
    return div;
  }

  function createColResizeHandle(dividerIdx) {
    const handle = document.createElement('div');
    handle.className = 'col-resize-handle';
    handle.title = '左右にドラッグして列の横幅を調整';
    handle.addEventListener('pointerdown', (e) => startColumnResize(e, dividerIdx));
    return handle;
  }

  function createRowResizeHandle(hourIdx) {
    const handle = document.createElement('div');
    handle.className = 'row-resize-handle';
    handle.title = '上下にドラッグして行の縦の高さを調整';
    handle.addEventListener('pointerdown', (e) => startRowResize(e, hourIdx));
    return handle;
  }

  function renderTable() {
    const lower = isLowerMode();
    const showMatchBadges = hasMatchColumns();
    const firstMatchColId =
      (state.columns.find((c) => c.type === 'opponent') ||
        state.columns.find((c) => c.kind === 'match') ||
        {}).id || null;

    dom.recordColgroup.innerHTML = '';
    computeColWidthsPercent().forEach((w) => {
      const col = document.createElement('col');
      col.style.width = w;
      dom.recordColgroup.appendChild(col);
    });

    dom.recordThead.innerHTML = '';
    const headTr = document.createElement('tr');

    // Column 0: Hour header (with right-edge resize handle)
    const thHour = document.createElement('th');
    thHour.scope = 'col';
    thHour.dataset.fontKey = 'hourHeader';
    const hourThEditor = createEditableDiv({
      text: state.hourHeader,
      className: 'th-editor',
      attrs: { hourHeader: 'true' },
    });
    hourThEditor.setAttribute('aria-label', '時間の列見出し');
    thHour.appendChild(hourThEditor);
    if (state.columns.length > 0) {
      thHour.appendChild(createColResizeHandle(0));
    }
    headTr.appendChild(thHour);

    // Dynamic Column Headers
    state.columns.forEach((col, colIdx) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.className = `th-draggable${selectedColId === col.id ? ' th-selected' : ''}`;
      th.draggable = true;
      th.dataset.colId = col.id;
      th.dataset.colIdx = String(colIdx);
      th.dataset.fontKey = `colHeader:${col.id}`;

      const inner = document.createElement('div');
      inner.className = 'th-inner';

      const handle = document.createElement('span');
      handle.className = 'col-drag-handle';
      handle.textContent = '⋮⋮';
      handle.setAttribute('aria-hidden', 'true');
      inner.appendChild(handle);

      const editor = createEditableDiv({
        text: col.label,
        className: 'th-editor',
        attrs: { colHeaderId: col.id },
      });
      editor.setAttribute('aria-label', `${col.label}の列見出し`);
      inner.appendChild(editor);

      th.appendChild(inner);

      // Right-edge column width resize handle on all except rightmost column
      if (colIdx < state.columns.length - 1) {
        th.appendChild(createColResizeHandle(colIdx + 1));
      }

      headTr.appendChild(th);
    });
    dom.recordThead.appendChild(headTr);

    // Tbody
    dom.recordTbody.innerHTML = '';
    for (let h = 0; h < state.hourCount; h += 1) {
      const hourData = state.hours[h];
      const subRowCount = effectiveMatchCount(h);
      const isDoubleVisual = subRowCount === 2;
      const isDoubleFlag = hourData.matchCount === 2;

      for (let m = 0; m < subRowCount; m += 1) {
        const isLastSubRow = m === subRowCount - 1;
        const tr = document.createElement('tr');
        tr.dataset.hourIdx = String(h);
        tr.className = isDoubleVisual
          ? (m === 0 ? 'hour-row-start row-double-first' : 'hour-row-second row-double-second')
          : 'hour-row-start row-single';

        if (m === 0) {
          const tdHour = document.createElement('td');
          tdHour.className = 'cell-hour';
          if (isDoubleVisual) tdHour.rowSpan = 2;

          const inner = document.createElement('div');
          inner.className = 'hour-cell-inner';

          const hourEditor = createEditableDiv({
            text: hourData.label,
            className: 'cell-editor hour-label-editor',
            attrs: { hourLabel: h, fontKey: `hourLabel:${h}` },
          });
          hourEditor.setAttribute('aria-label', `${h + 1}時間目の見出し`);
          inner.appendChild(hourEditor);

          if (showMatchBadges) {
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = `canvas-match-toggle${isDoubleFlag ? ' is-double' : ''}`;
            toggleBtn.dataset.canvasToggleHour = String(h);
            toggleBtn.textContent = isDoubleFlag ? '2試合' : '1試合';
            toggleBtn.title = `タップで${isDoubleFlag ? '1試合' : '2試合'}に切り替え`;
            inner.appendChild(toggleBtn);
          }

          tdHour.appendChild(inner);
          tdHour.appendChild(createRowResizeHandle(h));
          tr.appendChild(tdHour);
        }

        state.columns.forEach((col) => {
          const def = COLUMN_DEFS[col.type] || COLUMN_DEFS.reflection;

          if (col.kind === 'match') {
            const td = document.createElement('td');
            td.className = `cell-${col.type}`;
            const wrap = document.createElement('div');
            wrap.className = 'cell-match-wrap';

            if (isDoubleVisual && col.id === firstMatchColId) {
              const badge = document.createElement('span');
              badge.className = 'match-badge';
              badge.textContent = String(m + 1);
              badge.setAttribute('aria-label', `第${m + 1}試合`);
              wrap.appendChild(badge);
            }

            let ph = lower ? def.placeholderLower : def.placeholder;
            if (col.type === 'opponent' && isDoubleVisual) {
              ph = lower ? `${m + 1}かいめ` : `第${m + 1}試合`;
            }

            wrap.appendChild(
              createEditableDiv({
                text: col.matchCells[h][m],
                placeholder: ph,
                attrs: { matchCol: col.id, matchHour: h, matchIdx: m, fontKey: `match:${col.id}:${h}:${m}` },
              })
            );
            td.appendChild(wrap);
            if (isLastSubRow) {
              td.appendChild(createRowResizeHandle(h));
            }
            tr.appendChild(td);
            return;
          }

          if (m !== 0) return;
          const cellData = col.cells[h];
          if (!cellData || cellData.span < 1) return;

          const td = document.createElement('td');
          td.className = `cell-mergeable cell-${col.type}`;
          td.dataset.mergeCol = col.id;
          td.dataset.mergeRow = String(h);
          td.dataset.fontKey = `cell:${col.id}:${h}`;

          const visualRowSpan = computeVisualRowSpan(h, cellData.span);
          if (visualRowSpan > 1) td.rowSpan = visualRowSpan;

          const wrap = document.createElement('div');
          wrap.className = 'cell-mergeable-wrap';

          if (cellData.span > 1) {
            const badge = document.createElement('span');
            badge.className = 'merge-span-badge';
            badge.textContent = `${h + 1}〜${h + cellData.span}時間目結合`;
            wrap.appendChild(badge);
          }

          let placeholder = lower ? def.placeholderLower : def.placeholder;
          if (col.type === 'reflection' && cellData.span > 1) {
            placeholder = lower
              ? `${h + 1}〜${h + cellData.span}じかんめの ふりかえり`
              : `${h + 1}〜${h + cellData.span}時間目のふりかえり`;
          }

          const editor = createEditableDiv({
            text: cellData.text,
            placeholder,
            attrs: { mergeEditorCol: col.id, mergeEditorRow: h },
          });
          editor.setAttribute('aria-multiline', 'true');
          wrap.appendChild(editor);

          td.appendChild(wrap);
          // Bottom resize handle controls the last hour covered by this cell
          td.appendChild(createRowResizeHandle(h + cellData.span - 1));
          tr.appendChild(td);
        });

        dom.recordTbody.appendChild(tr);
      }
    }

    applyRowHeightsToDom();
    applyAllPartFontScales();

    if (selectedCell) {
      if (getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex)) updateCellSelectionUI();
      else clearCellSelection();
    }
    if (selectedColId) {
      if (getColumnById(selectedColId)) updateColSelectionUI();
      else clearColSelection();
    }
  }

  function renderBlocks() {
    const lower = isLowerMode();
    dom.sheetBlocksArea.innerHTML = '';
    const isEmpty = state.blocks.length === 0;
    dom.sheetBlocksArea.classList.toggle('is-empty', isEmpty);

    if (isEmpty) {
      dom.sheetBlocksArea.textContent = 'ここにブロック（友だちメッセージ・先生コメント）をドロップ';
      return;
    }

    state.blocks.forEach((blk, idx) => {
      const def = BLOCK_DEFS[blk.type] || BLOCK_DEFS.friendMsg;
      const box = document.createElement('div');
      box.className = 'sheet-block';
      box.draggable = true;
      box.dataset.blockId = blk.id;
      box.dataset.blockType = blk.type;
      box.dataset.blockIdx = String(idx);

      const header = document.createElement('div');
      header.className = 'sheet-block-header';

      const titleEditor = createEditableDiv({
        text: blk.title,
        placeholder: lower ? def.titleLower : def.title,
        className: 'block-title-editor',
        attrs: { blockTitle: blk.id, fontKey: `blockTitle:${blk.id}` },
      });
      titleEditor.setAttribute('aria-label', `${blk.title}の見出し`);
      header.appendChild(titleEditor);

      const ctrls = document.createElement('div');
      ctrls.className = 'block-controls';
      ctrls.innerHTML = `
        <button type="button" class="block-ctrl-btn" data-block-up="${blk.id}" ${idx === 0 ? 'disabled' : ''} title="上へ移動">▲</button>
        <button type="button" class="block-ctrl-btn" data-block-down="${blk.id}" ${idx === state.blocks.length - 1 ? 'disabled' : ''} title="下へ移動">▼</button>
        <button type="button" class="block-ctrl-btn block-ctrl-btn-del" data-block-del="${blk.id}" title="削除">×</button>
      `;
      header.appendChild(ctrls);

      const bodyEditor = createEditableDiv({
        text: blk.body,
        placeholder: lower ? def.placeholderLower : def.placeholder,
        className: 'block-body-editor',
        attrs: { blockBody: blk.id, fontKey: `blockBody:${blk.id}` },
      });
      bodyEditor.setAttribute('aria-multiline', 'true');
      bodyEditor.setAttribute('aria-label', `${blk.title}の入力欄`);
      if (blk.height) bodyEditor.style.minHeight = `${blk.height}px`;

      const resizeHandle = document.createElement('div');
      resizeHandle.className = 'box-resize-handle';
      resizeHandle.title = '上下にドラッグして欄の高さを調整';
      resizeHandle.addEventListener('pointerdown', (e) => startBoxResize(e, 'block', blk.id));

      box.appendChild(header);
      box.appendChild(bodyEditor);
      box.appendChild(resizeHandle);
      dom.sheetBlocksArea.appendChild(box);
    });
    applyAllPartFontScales();
  }

  function renderAll() {
    renderPanelState();
    renderTabs();
    renderSheetLayoutClasses();
    renderControlPanelButtons();
    renderStandardGuide();
    renderActiveColumnsList();
    renderUnitAndGoalPresets();
    renderReflectPointChips();
    renderMyList();
    renderHeaderFields();
    renderTable();
    renderBlocks();
    applyAllPartFontScales();
    syncFontSliderUI();
    updateCellSelectionUI();
    updateColSelectionUI();
    updateUndoRedoButtons();
  }

  // =========================================================
  // Selection & Floating Toolbars
  // =========================================================

  function clearCellSelection() {
    selectedCell = null;
    document.querySelectorAll('.cell-mergeable.is-selected').forEach((el) => el.classList.remove('is-selected'));
    dom.floatingCellBar.hidden = true;
    dom.selectionInfo.textContent =
      'キャンバス上の「めあて」「気をつけること」「自己評価」「ふりかえり」セルをタップすると、結合・分解できます。';
    dom.panelMergeUpBtn.disabled = true;
    dom.panelMergeDownBtn.disabled = true;
    dom.panelSplitBtn.disabled = true;
  }

  function clearColSelection() {
    selectedColId = null;
    document.querySelectorAll('th.th-selected').forEach((el) => el.classList.remove('th-selected'));
    dom.floatingColBar.hidden = true;
  }

  function clearAllSelections() {
    clearCellSelection();
    clearColSelection();
  }

  function selectMergeableCell(colId, rowIndex, shouldFocusEditor) {
    if (isPrintPreview) return;
    const info = getMergeCellInfo(colId, rowIndex);
    if (!info) {
      clearCellSelection();
      return;
    }
    clearColSelection();
    selectedCell = { colId, rowIndex };
    lastEditableTarget = { kind: 'cell', colId, rowIndex };
    updateCellSelectionUI();
    updateInsertTargetDisplays();

    if (shouldFocusEditor) {
      const td = getSelectedTd();
      const editor = td && td.querySelector('.cell-editor');
      if (editor && document.activeElement !== editor) editor.focus();
    }
  }

  function selectColumnHeader(colId) {
    if (isPrintPreview) return;
    if (!getColumnById(colId)) {
      clearColSelection();
      return;
    }
    clearCellSelection();
    selectedColId = colId;
    lastEditableTarget = { kind: 'colHeader', colId };
    updateColSelectionUI();
    updateInsertTargetDisplays();
  }

  function getSelectedTd() {
    if (!selectedCell) return null;
    return dom.recordTbody.querySelector(
      `td[data-merge-col="${selectedCell.colId}"][data-merge-row="${selectedCell.rowIndex}"]`
    );
  }

  function positionFloatingBarOverElement(barEl, anchorEl) {
    const sheetRect = dom.a4Sheet.getBoundingClientRect();
    const elRect = anchorEl.getBoundingClientRect();
    const barRect = barEl.getBoundingClientRect();

    const relTop = elRect.top - sheetRect.top;
    const relBottom = elRect.bottom - sheetRect.top;
    const relLeft = elRect.left - sheetRect.left;

    let top = relTop - barRect.height - 8;
    if (top < 8) {
      top = Math.min(sheetRect.height - barRect.height - 8, relBottom + 8);
    }

    let left = relLeft + elRect.width / 2 - barRect.width / 2;
    const minLeft = 10;
    const maxLeft = Math.max(minLeft, sheetRect.width - barRect.width - 10);
    left = Math.min(Math.max(left, minLeft), maxLeft);

    barEl.style.top = `${Math.round(top)}px`;
    barEl.style.left = `${Math.round(left)}px`;
  }

  function updateCellSelectionUI() {
    document.querySelectorAll('.cell-mergeable.is-selected').forEach((el) => el.classList.remove('is-selected'));

    if (!selectedCell || isPrintPreview) {
      dom.floatingCellBar.hidden = true;
      dom.panelMergeUpBtn.disabled = true;
      dom.panelMergeDownBtn.disabled = true;
      dom.panelSplitBtn.disabled = true;
      return;
    }

    const info = getMergeCellInfo(selectedCell.colId, selectedCell.rowIndex);
    const td = getSelectedTd();
    if (!info || !td) {
      clearCellSelection();
      return;
    }

    td.classList.add('is-selected');
    const colTitle = (info.col.label.split('\n')[0] || COLUMN_DEFS[info.col.type].label).trim();
    const rangeLabel =
      info.span > 1
        ? `${info.rowIndex + 1}〜${info.endIndex + 1}時間目（${info.span}時間結合）`
        : `${info.rowIndex + 1}時間目`;

    dom.selectionInfo.innerHTML = `選択中：<strong>「${escapeHtml(colTitle)}」${escapeHtml(rangeLabel)}</strong>`;
    dom.panelMergeUpBtn.disabled = !info.canMergeUp;
    dom.panelMergeDownBtn.disabled = !info.canMergeDown;
    dom.panelSplitBtn.disabled = !info.canSplit;

    dom.floatingCellLabel.textContent = `${colTitle}・${
      info.span > 1 ? `${info.rowIndex + 1}〜${info.endIndex + 1}時間目` : `${info.rowIndex + 1}時間目`
    }`;
    dom.floatMergeUpBtn.disabled = !info.canMergeUp;
    dom.floatMergeDownBtn.disabled = !info.canMergeDown;
    dom.floatSplitBtn.disabled = !info.canSplit;
    dom.floatSplitBtn.hidden = !info.canSplit;

    dom.floatingCellBar.hidden = false;
    positionFloatingBarOverElement(dom.floatingCellBar, td);
  }

  function updateColSelectionUI() {
    document.querySelectorAll('th.th-selected').forEach((el) => el.classList.remove('th-selected'));

    if (!selectedColId || isPrintPreview) {
      dom.floatingColBar.hidden = true;
      return;
    }

    const col = getColumnById(selectedColId);
    const idx = getColumnIndex(selectedColId);
    const th = dom.recordThead.querySelector(`th[data-col-id="${selectedColId}"]`);
    if (!col || idx === -1 || !th) {
      clearColSelection();
      return;
    }

    th.classList.add('th-selected');
    const colTitle = (col.label.replace(/\n/g, '') || COLUMN_DEFS[col.type].label).trim();
    dom.floatingColLabel.textContent = `列：${colTitle}`;
    dom.floatColLeftBtn.disabled = idx === 0;
    dom.floatColRightBtn.disabled = idx === state.columns.length - 1;
    dom.floatColDeleteBtn.disabled = state.columns.length <= 1;
    dom.floatColEvalToggleBtn.hidden = !(col.type === 'eval' || col.type === 'evalStar');

    dom.floatingColBar.hidden = false;
    positionFloatingBarOverElement(dom.floatingColBar, th);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================
  // Basic Settings Mutators
  // =========================================================

  function setOrientation(nextOrientation) {
    if (state.orientation === nextOrientation) return;
    pushUndoSnapshot();
    state.orientation = nextOrientation;
    renderSheetLayoutClasses();
    renderControlPanelButtons();
    renderTable();
    saveStateNow();
  }

  function setHourCount(nextCount) {
    if (nextCount < MIN_HOURS || nextCount > MAX_HOURS || nextCount === state.hourCount) return;
    pushUndoSnapshot();
    state.hourCount = nextCount;
    state.columns.forEach((col) => {
      if (col.kind === 'mergeable') {
        col.cells = normalizeMergeCells(col.cells, state.hourCount, col.type, state.gradeMode);
      }
    });
    if (selectedCell && selectedCell.rowIndex >= state.hourCount) clearCellSelection();
    renderControlPanelButtons();
    renderTable();
    updatePreviewMeta();
    saveStateNow();
  }

  function setAllMatchCounts(count) {
    const val = count === 2 ? 2 : 1;
    if (val === 2 && !hasMatchColumns()) {
      showToast('試合用パーツ（対戦相手・得点・勝ち負け）を追加すると2段分割されます');
    }
    let changed = false;
    for (let i = 0; i < state.hourCount; i += 1) {
      if (state.hours[i].matchCount !== val) {
        changed = true;
        break;
      }
    }
    if (!changed) return;

    pushUndoSnapshot();
    for (let i = 0; i < state.hourCount; i += 1) {
      state.hours[i].matchCount = val;
    }
    renderControlPanelButtons();
    renderTable();
    saveStateNow();
  }

  function toggleHourMatchCount(hourIdx) {
    if (hourIdx < 0 || hourIdx >= state.hourCount) return;
    pushUndoSnapshot();
    const nextVal = state.hours[hourIdx].matchCount === 2 ? 1 : 2;
    state.hours[hourIdx].matchCount = nextVal;
    if (nextVal === 2 && !hasMatchColumns()) {
      showToast('試合用パーツを追加すると2段分割されます');
    }
    renderControlPanelButtons();
    renderTable();
    saveStateNow();
  }

  function setZoom(nextZoom) {
    if (!['fit', '100', '120'].includes(nextZoom) || state.zoom === nextZoom) return;
    state.zoom = nextZoom;
    renderSheetLayoutClasses();
    renderControlPanelButtons();
    if (selectedCell) requestAnimationFrame(() => updateCellSelectionUI());
    if (selectedColId) requestAnimationFrame(() => updateColSelectionUI());
    saveStateNow();
  }

  function setPanelCollapsed(collapsed) {
    state.panelCollapsed = Boolean(collapsed);
    renderPanelState();
    saveStateNow();
    setTimeout(() => {
      if (selectedCell) updateCellSelectionUI();
      if (selectedColId) updateColSelectionUI();
    }, 240);
  }

  function setActiveTab(tabKey) {
    if (!['basic', 'parts', 'unit', 'reflect', 'save'].includes(tabKey)) return;
    state.activeTab = tabKey;
    renderTabs();
    updateInsertTargetDisplays();
    saveStateNow();
  }

  function applyTemplate(templateKey) {
    pushUndoSnapshot();
    state = createTemplateState(templateKey, {
      panelCollapsed: state.panelCollapsed,
      activeTab: state.activeTab,
      zoom: state.zoom,
      colorMode: state.colorMode,
      gradeMode: state.gradeMode,
      fontScale: state.fontScale,
    });
    clearAllSelections();
    lastEditableTarget = null;
    renderAll();
    saveStateNow();

    const names = {
      ball: '① ボール運動',
      apparatus: '② 器械運動',
      track: '③ 陸上運動',
      simple: '④ シンプル汎用型',
    };
    showToast(`テンプレート「${names[templateKey] || templateKey}」を適用しました`);
  }

  // =========================================================
  // Selected-Part Font Size Slider & Unify All + Onboarding Guide
  // =========================================================

  function ensureStaticFontKeys() {
    dom.unitTitle.dataset.fontKey = 'header:unitTitle';
    const studentBox = dom.a4Sheet.querySelector('.student-info-box');
    if (studentBox) studentBox.dataset.fontKey = 'header:studentInfo';
    dom.standardGuideTitle.dataset.fontKey = 'guide:title';
    dom.standardGuideBody.dataset.fontKey = 'guide:body';
  }

  function applyAllPartFontScales() {
    ensureStaticFontKeys();
    const map = state.partFontScales || {};
    dom.a4Sheet.querySelectorAll('[data-font-key]').forEach((el) => {
      const key = el.dataset.fontKey;
      const val = map[key];
      if (val) {
        el.style.setProperty('--part-font-scale', String(val / 100));
      } else {
        el.style.removeProperty('--part-font-scale');
      }
    });
  }

  function getActiveFontScaleValue() {
    if (activeFontTarget && state.partFontScales && state.partFontScales[activeFontTarget.key]) {
      return state.partFontScales[activeFontTarget.key];
    }
    return state.fontScale || 100;
  }

  function syncFontSliderUI() {
    const val = getActiveFontScaleValue();
    document.querySelectorAll('[data-font-scale-slider]').forEach((input) => {
      if (Number(input.value) !== val) input.value = String(val);
    });
    document.querySelectorAll('[data-font-scale-display]').forEach((el) => {
      el.textContent = `${val}%`;
    });
    if (dom.fontTargetLabel) {
      if (activeFontTarget) {
        dom.fontTargetLabel.textContent = activeFontTarget.label;
        dom.fontTargetLabel.classList.add('is-specific');
        dom.fontTargetLabel.title = `選択中：${activeFontTarget.label}（この部分だけ文字サイズを変更）`;
      } else {
        dom.fontTargetLabel.textContent = '全体';
        dom.fontTargetLabel.classList.remove('is-specific');
        dom.fontTargetLabel.title = '枠を選ぶとその部分だけ変更できます（未選択時は全体）';
      }
    }
  }

  function setActiveFontTarget(target) {
    activeFontTarget = target;
    syncFontSliderUI();
  }

  function setFontScaleLive(nextScale) {
    const clamped = Math.min(Math.max(Math.round(Number(nextScale) || 100), MIN_FONT_SCALE), MAX_FONT_SCALE);
    if (activeFontTarget) {
      if (!state.partFontScales) state.partFontScales = {};
      state.partFontScales[activeFontTarget.key] = clamped;
      const el = dom.a4Sheet.querySelector(`[data-font-key="${CSS.escape(activeFontTarget.key)}"]`);
      if (el) el.style.setProperty('--part-font-scale', String(clamped / 100));
    } else {
      state.fontScale = clamped;
      dom.a4Sheet.style.setProperty('--sheet-font-scale', String(clamped / 100));
    }
    syncFontSliderUI();
    if (selectedCell) updateCellSelectionUI();
    if (selectedColId) updateColSelectionUI();
    scheduleSave();
  }

  function resetFontScale() {
    const current = getActiveFontScaleValue();
    if (activeFontTarget) {
      const hasOverride = state.partFontScales && activeFontTarget.key in state.partFontScales;
      if (!hasOverride && current === 100) return;
      pushUndoSnapshot();
      if (state.fontScale === 100) {
        delete state.partFontScales[activeFontTarget.key];
      } else {
        state.partFontScales[activeFontTarget.key] = 100;
      }
      applyAllPartFontScales();
      syncFontSliderUI();
      saveStateNow();
      showToast(`「${activeFontTarget.label}」の文字サイズを 100% に戻しました`);
      return;
    }
    if (state.fontScale === 100) return;
    pushUndoSnapshot();
    state.fontScale = 100;
    dom.a4Sheet.style.setProperty('--sheet-font-scale', '1');
    syncFontSliderUI();
    saveStateNow();
    showToast('全体の文字サイズを標準（100%）に戻しました');
  }

  function unifyAllFontScales() {
    const targetVal = getActiveFontScaleValue();
    pushUndoSnapshot();
    state.fontScale = targetVal;
    state.partFontScales = {};
    dom.a4Sheet.style.setProperty('--sheet-font-scale', String(targetVal / 100));
    applyAllPartFontScales();
    syncFontSliderUI();
    if (selectedCell) updateCellSelectionUI();
    if (selectedColId) updateColSelectionUI();
    saveStateNow();
    showToast(`カード全体の文字サイズを ${targetVal}% にそろえました`);
  }

  function resolveFontTargetFromElement(el) {
    if (!el || !(el instanceof HTMLElement)) return null;
    if (el.dataset.field === 'unitTitle') return { key: 'header:unitTitle', label: '単元名' };
    if (el.closest('.student-info-box')) return { key: 'header:studentInfo', label: '年・組・名前' };
    if (el.dataset.guideField === 'title') return { key: 'guide:title', label: '例示の見出し' };
    if (el.dataset.guideField === 'body') return { key: 'guide:body', label: '例示の本文' };
    if (el.dataset.hourHeader === 'true') return { key: 'hourHeader', label: '時間の見出し' };
    if (el.dataset.hourLabel !== undefined) {
      const h = Number(el.dataset.hourLabel);
      return { key: `hourLabel:${h}`, label: `${h + 1}時間目` };
    }
    if (el.dataset.colHeaderId) {
      const col = getColumnById(el.dataset.colHeaderId);
      const name = col ? col.label.split('\n')[0] : '列';
      return { key: `colHeader:${el.dataset.colHeaderId}`, label: `見出し・${name}` };
    }
    const th = el.closest('th[data-col-id]');
    if (th) {
      const col = getColumnById(th.dataset.colId);
      const name = col ? col.label.split('\n')[0] : '列';
      return { key: `colHeader:${th.dataset.colId}`, label: `見出し・${name}` };
    }
    const mergeTd = el.closest('td.cell-mergeable');
    if (mergeTd) {
      const colId = mergeTd.dataset.mergeCol;
      const rowIdx = Number(mergeTd.dataset.mergeRow);
      const col = getColumnById(colId);
      const name = col ? col.label.split('\n')[0] : 'セル';
      return { key: `cell:${colId}:${rowIdx}`, label: `${rowIdx + 1}時間目・${name}` };
    }
    const matchEd = el.closest('[data-match-col]');
    if (matchEd) {
      const colId = matchEd.dataset.matchCol;
      const h = Number(matchEd.dataset.matchHour);
      const m = Number(matchEd.dataset.matchIdx);
      const col = getColumnById(colId);
      const name = col ? col.label.split('\n')[0] : '試合';
      return { key: `match:${colId}:${h}:${m}`, label: `${h + 1}時間目・${name}` };
    }
    if (el.dataset.blockTitle) {
      const blk = state.blocks.find((b) => b.id === el.dataset.blockTitle);
      return { key: `blockTitle:${el.dataset.blockTitle}`, label: `${(blk && blk.title) || 'ブロック'}見出し` };
    }
    if (el.dataset.blockBody) {
      const blk = state.blocks.find((b) => b.id === el.dataset.blockBody);
      return { key: `blockBody:${el.dataset.blockBody}`, label: (blk && blk.title) || 'コメント欄' };
    }
    return null;
  }

  function renderGuideSlide() {
    const slides = document.querySelectorAll('[data-guide-slide]');
    const total = slides.length;
    guideSlideIndex = Math.min(Math.max(guideSlideIndex, 0), total - 1);

    slides.forEach((s, idx) => {
      s.hidden = idx !== guideSlideIndex;
    });
    document.querySelectorAll('[data-guide-dot]').forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === guideSlideIndex);
    });

    dom.guideStepPill.textContent = `ステップ ${guideSlideIndex + 1} / ${total}`;
    dom.guidePrevBtn.hidden = guideSlideIndex === 0;
    dom.guideNextBtn.hidden = guideSlideIndex === total - 1;
    dom.guideFinishBtn.hidden = guideSlideIndex !== total - 1;
  }

  function openGuideModal(startSlide = 0) {
    guideSlideIndex = startSlide;
    renderGuideSlide();
    try {
      dom.guideDontShowAgain.checked = true;
    } catch (_) {
      // ignore
    }
    dom.guideModal.hidden = false;
  }

  function closeGuideModal() {
    dom.guideModal.hidden = true;
    try {
      if (dom.guideDontShowAgain.checked) {
        localStorage.setItem(STORAGE_GUIDE_SEEN_KEY, '1');
      } else {
        localStorage.removeItem(STORAGE_GUIDE_SEEN_KEY);
      }
    } catch (_) {
      // ignore
    }
  }

  function maybeShowGuideOnFirstVisit() {
    try {
      if (localStorage.getItem(STORAGE_GUIDE_SEEN_KEY) !== '1') {
        openGuideModal(0);
      }
    } catch (_) {
      openGuideModal(0);
    }
  }

  // =========================================================
  // Drag & Drop (Internal Parts/Keywords + External .json Files)
  // =========================================================

  function clearDropIndicators() {
    document
      .querySelectorAll('.drop-before, .drop-after, .drop-target-cell, .drop-target-area')
      .forEach((el) => {
        el.classList.remove('drop-before', 'drop-after', 'drop-target-cell', 'drop-target-area');
      });
    dom.sheetBlocksArea.classList.remove('show-drop-zone');
  }

  function isExternalFileDrag(e) {
    if (activeDrag) return false;
    const dt = e.dataTransfer;
    if (!dt || !dt.types) return false;
    const types = Array.from(dt.types);
    return types.includes('Files') && !types.includes(DRAG_MIME);
  }

  function getDragPayload(e) {
    if (activeDrag) return activeDrag;
    try {
      const raw = e.dataTransfer && e.dataTransfer.getData(DRAG_MIME);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      return null;
    }
    return null;
  }

  function startDrag(e, payload) {
    activeDrag = payload;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'copyMove';
      e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
      e.dataTransfer.setData('text/plain', payload.text || payload.type || 'part');
    }
    if (payload.dragType === 'add-block' || payload.dragType === 'move-block') {
      dom.sheetBlocksArea.classList.add('show-drop-zone');
    }
  }

  function extractEditableTargetFromElement(el) {
    if (!el) return null;
    const guideEl = el.closest('[data-guide-field="body"]');
    if (guideEl) return { kind: 'guideBody', el: guideEl };
    const fieldEl = el.closest('[data-field]');
    if (fieldEl && fieldEl.dataset.field in state.header) {
      return { kind: 'header', field: fieldEl.dataset.field, el: fieldEl };
    }
    const thEditor = el.closest('[data-col-header-id]');
    if (thEditor) return { kind: 'colHeader', colId: thEditor.dataset.colHeaderId, el: thEditor };
    const th = el.closest('th[data-col-id]');
    if (th) return { kind: 'colHeader', colId: th.dataset.colId, el: th };
    const mergeTd = el.closest('td.cell-mergeable');
    if (mergeTd) {
      return {
        kind: 'cell',
        colId: mergeTd.dataset.mergeCol,
        rowIndex: Number(mergeTd.dataset.mergeRow),
        el: mergeTd,
      };
    }
    const matchEditor = el.closest('[data-match-col]');
    if (matchEditor) {
      return {
        kind: 'matchCell',
        colId: matchEditor.dataset.matchCol,
        rowIndex: Number(matchEditor.dataset.matchHour),
        matchIdx: Number(matchEditor.dataset.matchIdx),
        el: matchEditor.closest('td') || matchEditor,
      };
    }
    const blkBody = el.closest('[data-block-body]');
    if (blkBody) return { kind: 'blockBody', blockId: blkBody.dataset.blockBody, el: blkBody };
    const blkBox = el.closest('.sheet-block');
    if (blkBox) return { kind: 'blockBody', blockId: blkBox.dataset.blockId, el: blkBox };
    return null;
  }

  function bindDragAndDropEvents() {
    window.addEventListener('dragenter', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      fileDragCounter += 1;
      dom.fileDropOverlay.hidden = false;
    });

    window.addEventListener('dragover', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      dom.fileDropOverlay.hidden = false;
    });

    window.addEventListener('dragleave', (e) => {
      if (!isExternalFileDrag(e)) return;
      fileDragCounter = Math.max(0, fileDragCounter - 1);
      if (fileDragCounter === 0 || e.relatedTarget === null) {
        fileDragCounter = 0;
        dom.fileDropOverlay.hidden = true;
      }
    });

    window.addEventListener('drop', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      fileDragCounter = 0;
      dom.fileDropOverlay.hidden = true;
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length > 0) importJsonFile(files[0]);
    });

    dom.controlPanel.addEventListener('dragstart', (e) => {
      const partChip = e.target.closest('.part-chip');
      if (partChip) {
        const kind = partChip.dataset.partKind;
        startDrag(e, { dragType: kind === 'block' ? 'add-block' : 'add-column', type: partChip.dataset.partType });
        return;
      }
      const goalChip = e.target.closest('[data-goal-keyword]');
      if (goalChip) {
        startDrag(e, { dragType: 'insert-keyword', style: 'goal', text: goalChip.dataset.goalKeyword });
        return;
      }
      const reflectChip = e.target.closest('[data-reflect-point]');
      if (reflectChip) {
        startDrag(e, { dragType: 'insert-keyword', style: 'reflect', text: reflectChip.dataset.reflectPoint });
      }
    });

    dom.recordThead.addEventListener('dragstart', (e) => {
      if (e.target.closest('.col-resize-handle')) {
        e.preventDefault();
        return;
      }
      const th = e.target.closest('th.th-draggable');
      if (!th) return;
      const activeEl = document.activeElement;
      if (activeEl && activeEl.classList.contains('th-editor') && th.contains(activeEl)) {
        const sel = window.getSelection();
        if (sel && sel.toString().length > 0) return;
      }
      startDrag(e, { dragType: 'move-column', colId: th.dataset.colId });
    });

    dom.sheetBlocksArea.addEventListener('dragstart', (e) => {
      if (e.target.closest('.box-resize-handle')) {
        e.preventDefault();
        return;
      }
      const blk = e.target.closest('.sheet-block');
      if (!blk || e.target.closest('.block-body-editor')) return;
      startDrag(e, { dragType: 'move-block', blockId: blk.dataset.blockId });
    });

    document.addEventListener('dragend', () => {
      activeDrag = null;
      fileDragCounter = 0;
      dom.fileDropOverlay.hidden = true;
      clearDropIndicators();
    });

    dom.a4Sheet.addEventListener('dragover', (e) => {
      if (isExternalFileDrag(e)) return;
      const payload = getDragPayload(e);
      if (!payload) return;
      clearDropIndicators();

      if (payload.dragType === 'add-column' || payload.dragType === 'move-column') {
        e.preventDefault();
        const th = e.target.closest('th.th-draggable');
        if (th) {
          const rect = th.getBoundingClientRect();
          th.classList.add(e.clientX < rect.left + rect.width / 2 ? 'drop-before' : 'drop-after');
        } else if (e.target.closest('#recordTableSection')) {
          dom.recordTableSection.classList.add('drop-target-area');
        }
        return;
      }

      if (payload.dragType === 'add-block' || payload.dragType === 'move-block') {
        e.preventDefault();
        dom.sheetBlocksArea.classList.add('show-drop-zone');
        const blk = e.target.closest('.sheet-block');
        if (blk) {
          const rect = blk.getBoundingClientRect();
          blk.classList.add(e.clientY < rect.top + rect.height / 2 ? 'drop-before' : 'drop-after');
        } else {
          dom.sheetBlocksArea.classList.add('drop-target-area');
        }
        return;
      }

      if (payload.dragType === 'insert-keyword') {
        const target = extractEditableTargetFromElement(e.target);
        if (target) {
          e.preventDefault();
          target.el.classList.add('drop-target-cell');
        }
      }
    });

    dom.a4Sheet.addEventListener('drop', (e) => {
      if (isExternalFileDrag(e)) return;
      const payload = getDragPayload(e);
      clearDropIndicators();
      activeDrag = null;
      if (!payload) return;

      if (payload.dragType === 'add-column' || payload.dragType === 'move-column') {
        e.preventDefault();
        const th = e.target.closest('th.th-draggable');
        let insertIndex = state.columns.length;
        if (th) {
          const idx = Number(th.dataset.colIdx);
          const rect = th.getBoundingClientRect();
          insertIndex = e.clientX < rect.left + rect.width / 2 ? idx : idx + 1;
        }
        if (payload.dragType === 'add-column') addColumnPart(payload.type, insertIndex);
        else moveColumnToIndex(payload.colId, insertIndex);
        return;
      }

      if (payload.dragType === 'add-block' || payload.dragType === 'move-block') {
        e.preventDefault();
        const blk = e.target.closest('.sheet-block');
        let insertIndex = state.blocks.length;
        if (blk) {
          const idx = Number(blk.dataset.blockIdx);
          const rect = blk.getBoundingClientRect();
          insertIndex = e.clientY < rect.top + rect.height / 2 ? idx : idx + 1;
        }
        if (payload.dragType === 'add-block') addBlockPart(payload.type, insertIndex);
        else moveBlockToIndex(payload.blockId, insertIndex);
        return;
      }

      if (payload.dragType === 'insert-keyword') {
        const target = extractEditableTargetFromElement(e.target);
        if (!target) return;
        e.preventDefault();
        let style = 'goal';
        if (payload.style === 'reflect') {
          style = target.kind === 'colHeader' ? 'reflectHeader' : 'reflectBullet';
        }
        if (applyTextToEditableTarget(target, payload.text, style)) {
          showToast(`「${payload.text}」を挿入しました`);
        }
      }
    });
  }

  // =========================================================
  // Event Listeners
  // =========================================================

  function bindEvents() {
    dom.panelCloseBtn.addEventListener('click', () => setPanelCollapsed(true));
    dom.panelOpenBtn.addEventListener('click', () => setPanelCollapsed(false));

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-template]').forEach((btn) => {
      btn.addEventListener('click', () => applyTemplate(btn.dataset.template));
    });

    document.querySelectorAll('[data-orientation]').forEach((btn) => {
      btn.addEventListener('click', () => setOrientation(btn.dataset.orientation));
    });

    document.querySelectorAll('[data-hours]').forEach((btn) => {
      btn.addEventListener('click', () => setHourCount(Number(btn.dataset.hours)));
    });

    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => setZoom(btn.dataset.zoom));
    });

    document.querySelectorAll('[data-color-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setColorMode(btn.dataset.colorMode));
    });

    document.querySelectorAll('[data-grade-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setGradeMode(btn.dataset.gradeMode));
    });

    // Font Size Sliders (Left = smaller, Right = larger)
    document.querySelectorAll('[data-font-scale-slider]').forEach((slider) => {
      const capturePre = () => {
        if (!pendingFontUndoSnapshot) {
          pendingFontUndoSnapshot = cloneState(state);
        }
      };
      slider.addEventListener('pointerdown', capturePre);
      slider.addEventListener('keydown', capturePre);
      slider.addEventListener('input', (e) => {
        if (!pendingFontUndoSnapshot) pendingFontUndoSnapshot = cloneState(state);
        setFontScaleLive(e.target.value);
      });
      slider.addEventListener('change', () => {
        if (pendingFontUndoSnapshot) {
          const changed =
            pendingFontUndoSnapshot.fontScale !== state.fontScale ||
            JSON.stringify(pendingFontUndoSnapshot.partFontScales) !== JSON.stringify(state.partFontScales);
          if (changed) pushUndoSnapshot(pendingFontUndoSnapshot);
        }
        pendingFontUndoSnapshot = null;
        saveStateNow();
      });
    });

    document.querySelectorAll('[data-font-scale-reset]').forEach((btn) => {
      btn.addEventListener('click', resetFontScale);
    });

    if (dom.unifyFontScaleBtn) {
      dom.unifyFontScaleBtn.addEventListener('click', unifyAllFontScales);
    }

    // Onboarding Guide Modal
    dom.topHelpBtn.addEventListener('click', () => openGuideModal(0));
    dom.guideSkipBtn.addEventListener('click', closeGuideModal);
    dom.guideFinishBtn.addEventListener('click', closeGuideModal);
    dom.guidePrevBtn.addEventListener('click', () => {
      guideSlideIndex -= 1;
      renderGuideSlide();
    });
    dom.guideNextBtn.addEventListener('click', () => {
      guideSlideIndex += 1;
      renderGuideSlide();
    });
    dom.guideModal.addEventListener('click', (e) => {
      if (e.target === dom.guideModal) closeGuideModal();
    });

    dom.allOneMatchBtn.addEventListener('click', () => setAllMatchCounts(1));
    dom.allTwoMatchBtn.addEventListener('click', () => setAllMatchCounts(2));
    dom.hourMatchChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-hour]');
      if (btn) toggleHourMatchCount(Number(btn.dataset.toggleHour));
    });

    // Grid Resize Panel Buttons
    dom.allRowsShorterBtn.addEventListener('click', () => adjustAllRowHeightsByDelta(-14));
    dom.allRowsTallerBtn.addEventListener('click', () => adjustAllRowHeightsByDelta(14));
    dom.resetGridSizesBtn.addEventListener('click', resetAllGridSizes);

    // Kyoto Standard Examples Box Controls
    dom.toggleGuideBoxBtn.addEventListener('click', () => setGuideBoxVisible(!state.standardGuide.visible));
    dom.reapplyStandardGuideBtn.addEventListener('click', reapplyStandardGuideForCurrentUnit);
    dom.canvasReapplyGuideBtn.addEventListener('click', reapplyStandardGuideForCurrentUnit);
    dom.canvasHideGuideBtn.addEventListener('click', () => {
      setGuideBoxVisible(false);
      showToast('例示欄を非表示にしました（「単元」タブから再表示できます）');
    });

    // Top Action Bar & Panel Save/Open/Preview/Print
    dom.topUndoBtn.addEventListener('click', undoLastAction);
    dom.topRedoBtn.addEventListener('click', redoLastAction);

    dom.topSaveAsBtn.addEventListener('click', openSaveAsModal);
    dom.panelSaveAsBtn.addEventListener('click', openSaveAsModal);

    const openFilePicker = () => {
      dom.jsonFileInput.value = '';
      dom.jsonFileInput.click();
    };
    dom.panelOpenFileBtn.addEventListener('click', openFilePicker);
    dom.jsonFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importJsonFile(file);
    });

    dom.topPreviewBtn.addEventListener('click', () => setPrintPreview(true));
    dom.exitPreviewBtn.addEventListener('click', () => setPrintPreview(false));

    dom.topPrintBtn.addEventListener('click', triggerPrintPdf);
    dom.previewPrintBtn.addEventListener('click', triggerPrintPdf);

    // Save As Modal
    dom.saveAsCancelBtn.addEventListener('click', closeSaveAsModal);
    dom.saveAsModal.addEventListener('click', (e) => {
      if (e.target === dom.saveAsModal) closeSaveAsModal();
    });

    dom.saveDownloadJsonBtn.addEventListener('click', () => {
      const name = dom.saveNameInput.value.trim() || getDefaultSaveName();
      const filename = downloadJsonFile(name, state);
      closeSaveAsModal();
      showToast(`「${filename}」を保存しました`);
    });

    dom.saveToMyListBtn.addEventListener('click', () => {
      const savedName = saveCurrentToMyList(dom.saveNameInput.value);
      closeSaveAsModal();
      showToast(`マイリストに「${savedName}」を保存しました`);
    });

    dom.saveBothBtn.addEventListener('click', () => {
      const name = dom.saveNameInput.value.trim() || getDefaultSaveName();
      const savedName = saveCurrentToMyList(name);
      const filename = downloadJsonFile(savedName, state);
      closeSaveAsModal();
      showToast(`「${filename}」とマイリストに保存しました`);
    });

    // Panel delegated clicks
    dom.controlPanel.addEventListener('click', (e) => {
      const partChip = e.target.closest('.part-chip');
      if (partChip) {
        if (partChip.dataset.partKind === 'block') addBlockPart(partChip.dataset.partType);
        else addColumnPart(partChip.dataset.partType);
        return;
      }

      const leftBtn = e.target.closest('[data-list-col-left]');
      if (leftBtn) { moveColumnById(leftBtn.dataset.listColLeft, -1); return; }
      const rightBtn = e.target.closest('[data-list-col-right]');
      if (rightBtn) { moveColumnById(rightBtn.dataset.listColRight, 1); return; }
      const delBtn = e.target.closest('[data-list-col-del]');
      if (delBtn) { deleteColumnById(delBtn.dataset.listColDel); return; }

      const unitBtn = e.target.closest('[data-unit-id]');
      if (unitBtn) { selectUnit(unitBtn.dataset.unitId); return; }

      const goalBtn = e.target.closest('[data-goal-keyword]');
      if (goalBtn) { insertGoalKeyword(goalBtn.dataset.goalKeyword); return; }

      const reflectModeBtn = e.target.closest('[data-reflect-mode]');
      if (reflectModeBtn) {
        state.reflectInsertMode = reflectModeBtn.dataset.reflectMode === 'header' ? 'header' : 'cell';
        renderControlPanelButtons();
        updateInsertTargetDisplays();
        saveStateNow();
        return;
      }

      const reflectBtn = e.target.closest('[data-reflect-point]');
      if (reflectBtn) { insertReflectPoint(reflectBtn.dataset.reflectPoint); return; }

      const loadBtn = e.target.closest('[data-mylist-load]');
      if (loadBtn) { loadFromMyList(loadBtn.dataset.mylistLoad); return; }

      const exportBtn = e.target.closest('[data-mylist-export]');
      if (exportBtn) {
        const item = myList.find((x) => x.id === exportBtn.dataset.mylistExport);
        if (item) {
          const filename = downloadJsonFile(item.name, item.state);
          showToast(`「${filename}」を書き出しました`);
        }
        return;
      }

      const delMyBtn = e.target.closest('[data-mylist-del]');
      if (delMyBtn) { deleteFromMyList(delMyBtn.dataset.mylistDel); }
    });

    // Merge / Split & Floating Toolbars (including Row Height & Column Width step buttons)
    dom.panelMergeUpBtn.addEventListener('click', performMergeUp);
    dom.panelMergeDownBtn.addEventListener('click', performMergeDown);
    dom.panelSplitBtn.addEventListener('click', performSplit);
    dom.quickSplitAllBtn.addEventListener('click', quickSplitAllReflection);
    dom.quickPairMergeBtn.addEventListener('click', quickPairMergeReflection);
    dom.quickMergeAllBtn.addEventListener('click', quickMergeAllReflection);

    dom.floatingCellBar.addEventListener('mousedown', (e) => e.preventDefault());
    dom.floatMergeUpBtn.addEventListener('click', performMergeUp);
    dom.floatMergeDownBtn.addEventListener('click', performMergeDown);
    dom.floatSplitBtn.addEventListener('click', performSplit);
    dom.floatRowShorterBtn.addEventListener('click', () => adjustSelectedRowHeightByDelta(-16));
    dom.floatRowTallerBtn.addEventListener('click', () => adjustSelectedRowHeightByDelta(16));

    dom.floatingColBar.addEventListener('mousedown', (e) => e.preventDefault());
    dom.floatColLeftBtn.addEventListener('click', () => { if (selectedColId) moveColumnById(selectedColId, -1); });
    dom.floatColRightBtn.addEventListener('click', () => { if (selectedColId) moveColumnById(selectedColId, 1); });
    dom.floatColNarrowerBtn.addEventListener('click', () => { if (selectedColId) adjustColumnWidthByStep(selectedColId, 0.82); });
    dom.floatColWiderBtn.addEventListener('click', () => { if (selectedColId) adjustColumnWidthByStep(selectedColId, 1.22); });
    dom.floatColEvalToggleBtn.addEventListener('click', () => { if (selectedColId) toggleEvalColumnStyle(selectedColId); });
    dom.floatColDeleteBtn.addEventListener('click', () => { if (selectedColId) deleteColumnById(selectedColId); });

    // Reset Modal
    dom.resetBtn.addEventListener('click', () => { dom.resetModal.hidden = false; });
    dom.resetCancelBtn.addEventListener('click', () => { dom.resetModal.hidden = true; });
    dom.resetModal.addEventListener('click', (e) => { if (e.target === dom.resetModal) dom.resetModal.hidden = true; });
    dom.resetConfirmBtn.addEventListener('click', () => {
      pushUndoSnapshot();
      const collapsed = state.panelCollapsed;
      const tab = state.activeTab;
      const gm = state.gradeMode;
      state = createDefaultState(gm);
      state.panelCollapsed = collapsed;
      state.activeTab = tab;
      dom.resetModal.hidden = true;
      clearAllSelections();
      lastEditableTarget = null;
      renderAll();
      saveStateNow();
      showToast('初期状態に戻しました');
    });

    // Contenteditable Input Sync
    dom.a4Sheet.addEventListener('input', (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;

      if (pendingTextUndoSnapshot) {
        pushUndoSnapshot(pendingTextUndoSnapshot);
        pendingTextUndoSnapshot = null;
      }

      if (el.dataset.guideField === 'title') {
        state.standardGuide.title = el.innerText;
        scheduleSave();
        return;
      }
      if (el.dataset.guideField === 'body') {
        state.standardGuide.body = el.innerText;
        scheduleSave();
        return;
      }
      if (el.dataset.field && el.dataset.field in state.header) {
        state.header[el.dataset.field] = el.innerText;
        scheduleSave();
        return;
      }
      if (el.dataset.hourHeader === 'true') {
        state.hourHeader = el.innerText;
        scheduleSave();
        return;
      }
      if (el.dataset.colHeaderId) {
        const col = getColumnById(el.dataset.colHeaderId);
        if (col) {
          col.label = el.innerText;
          renderActiveColumnsList();
          if (selectedColId === col.id) updateColSelectionUI();
          updateInsertTargetDisplays();
          scheduleSave();
        }
        return;
      }
      if (el.dataset.hourLabel !== undefined) {
        const idx = Number(el.dataset.hourLabel);
        if (state.hours[idx]) {
          state.hours[idx].label = el.innerText;
          scheduleSave();
        }
        return;
      }
      if (el.dataset.matchCol !== undefined) {
        const col = getColumnById(el.dataset.matchCol);
        const h = Number(el.dataset.matchHour);
        const m = Number(el.dataset.matchIdx);
        if (col && col.matchCells && col.matchCells[h]) {
          col.matchCells[h][m] = el.innerText;
          scheduleSave();
        }
        return;
      }
      if (el.dataset.mergeEditorCol !== undefined) {
        const col = getColumnById(el.dataset.mergeEditorCol);
        const rowIdx = Number(el.dataset.mergeEditorRow);
        if (col && col.cells && col.cells[rowIdx]) {
          col.cells[rowIdx].text = el.innerText;
          scheduleSave();
        }
        return;
      }
      if (el.dataset.blockTitle) {
        const blk = state.blocks.find((b) => b.id === el.dataset.blockTitle);
        if (blk) {
          blk.title = el.innerText;
          updateInsertTargetDisplays();
          scheduleSave();
        }
        return;
      }
      if (el.dataset.blockBody) {
        const blk = state.blocks.find((b) => b.id === el.dataset.blockBody);
        if (blk) {
          blk.body = el.innerText;
          scheduleSave();
        }
      }
    });

    dom.a4Sheet.addEventListener('focusin', (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      if (el.contentEditable === 'true') {
        pendingTextUndoSnapshot = cloneState(state);
      }

      const fontTarget = resolveFontTargetFromElement(el);
      if (fontTarget) {
        setActiveFontTarget(fontTarget);
      }

      if (el.dataset.guideField === 'body') {
        lastEditableTarget = { kind: 'guideBody' };
        clearAllSelections();
        updateInsertTargetDisplays();
        return;
      }
      if (el.dataset.field && el.dataset.field in state.header) {
        lastEditableTarget = { kind: 'header', field: el.dataset.field };
        clearAllSelections();
        updateInsertTargetDisplays();
        return;
      }
      if (el.dataset.colHeaderId) {
        selectColumnHeader(el.dataset.colHeaderId);
        return;
      }
      if (el.dataset.blockBody) {
        lastEditableTarget = { kind: 'blockBody', blockId: el.dataset.blockBody };
        clearAllSelections();
        updateInsertTargetDisplays();
        return;
      }
      const td = el.closest('td.cell-mergeable');
      if (td) {
        const colId = td.dataset.mergeCol;
        const rowIndex = Number(td.dataset.mergeRow);
        if (!selectedCell || selectedCell.colId !== colId || selectedCell.rowIndex !== rowIndex) {
          selectMergeableCell(colId, rowIndex, false);
        }
      }
    });

    dom.a4Sheet.addEventListener('focusout', () => {
      pendingTextUndoSnapshot = null;
    });

    dom.a4Sheet.addEventListener('paste', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement) || target.contentEditable !== 'true') return;
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text);
    });

    dom.recordThead.addEventListener('click', (e) => {
      if (e.target.closest('.col-resize-handle')) return;
      const th = e.target.closest('th.th-draggable');
      if (!th) {
        const fontTarget = resolveFontTargetFromElement(e.target);
        if (fontTarget) setActiveFontTarget(fontTarget);
        clearAllSelections();
        return;
      }
      selectColumnHeader(th.dataset.colId);
      const fontTarget = resolveFontTargetFromElement(th);
      if (fontTarget) setActiveFontTarget(fontTarget);
    });

    dom.recordTbody.addEventListener('click', (e) => {
      if (e.target.closest('.row-resize-handle')) return;
      const toggleBtn = e.target.closest('[data-canvas-toggle-hour]');
      if (toggleBtn) {
        e.stopPropagation();
        toggleHourMatchCount(Number(toggleBtn.dataset.canvasToggleHour));
        return;
      }
      const td = e.target.closest('td.cell-mergeable');
      if (td) {
        const colId = td.dataset.mergeCol;
        const rowIndex = Number(td.dataset.mergeRow);
        const tappedEditor = Boolean(e.target.closest('.cell-editor'));
        selectMergeableCell(colId, rowIndex, !tappedEditor);
        const fontTarget = resolveFontTargetFromElement(td);
        if (fontTarget) setActiveFontTarget(fontTarget);
        return;
      }
      const fontTarget = resolveFontTargetFromElement(e.target);
      if (fontTarget) setActiveFontTarget(fontTarget);
      clearAllSelections();
    });

    dom.sheetBlocksArea.addEventListener('click', (e) => {
      const upBtn = e.target.closest('[data-block-up]');
      if (upBtn) { moveBlockById(upBtn.dataset.blockUp, -1); return; }
      const downBtn = e.target.closest('[data-block-down]');
      if (downBtn) { moveBlockById(downBtn.dataset.blockDown, 1); return; }
      const delBtn = e.target.closest('[data-block-del]');
      if (delBtn) { deleteBlockById(delBtn.dataset.blockDel); }
    });

    document.addEventListener('click', (e) => {
      if (
        window.innerWidth <= 960 &&
        !state.panelCollapsed &&
        !isPrintPreview &&
        !e.target.closest('#controlPanel') &&
        !e.target.closest('#panelOpenBtn')
      ) {
        setPanelCollapsed(true);
        return;
      }

      if (
        !e.target.closest('#recordThead') &&
        !e.target.closest('#recordTbody') &&
        !e.target.closest('#floatingCellBar') &&
        !e.target.closest('#floatingColBar') &&
        !e.target.closest('#controlPanel')
      ) {
        clearAllSelections();
      }

      // Reset font target back to "全体" when clicking empty workspace background
      if (
        !e.target.closest('#a4Sheet') &&
        !e.target.closest('.toolbar-font-control') &&
        !e.target.closest('#controlPanel')
      ) {
        setActiveFontTarget(null);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!dom.guideModal.hidden) {
        if (e.key === 'Escape') {
          closeGuideModal();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (guideSlideIndex < 2) {
            guideSlideIndex += 1;
            renderGuideSlide();
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (guideSlideIndex > 0) {
            guideSlideIndex -= 1;
            renderGuideSlide();
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        if (!dom.saveAsModal.hidden) closeSaveAsModal();
        else if (!dom.resetModal.hidden) dom.resetModal.hidden = true;
        else if (isPrintPreview) setPrintPreview(false);
        else clearAllSelections();
        return;
      }

      const active = document.activeElement;
      const inEditable =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.isContentEditable);

      if (!inEditable && (e.ctrlKey || e.metaKey)) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          undoLastAction();
        } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
          e.preventDefault();
          redoLastAction();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (selectedCell) updateCellSelectionUI();
      if (selectedColId) updateColSelectionUI();
    });

    bindDragAndDropEvents();
  }

  // =========================================================
  // Initialize
  // =========================================================

  renderAll();
  bindEvents();
  updateSaveStatus('saved');
  maybeShowGuideOnFirstVisit();
})();
