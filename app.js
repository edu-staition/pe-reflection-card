(() => {
  'use strict';

  const STORAGE_KEY = 'pe_reflection_card_state_v1';
  const STORAGE_MYLIST_KEY = 'pe_reflection_card_mylist_v1';
  const MAX_HOURS = 8;
  const MIN_HOURS = 4;
  const MAX_UNDO = 35;
  const DRAG_MIME = 'application/x-pe-card-drag';

  const DEFAULT_RESULT_TEXT = '○ ・ △ ・ ×';
  const DEFAULT_EVAL_MARU = '◎ ○ △';
  const DEFAULT_EVAL_STAR = '☆ ☆ ☆';

  // =========================================================
  // Catalogs (京都市スタンダード 5・6年体育学習カード準拠)
  // =========================================================

  const COLUMN_DEFS = {
    date: { type: 'date', label: '日付', kind: 'mergeable', weight: 9, defaultText: '', placeholder: ' / ' },
    targetDist: {
      type: 'targetDist',
      label: '目標・記録\n（m）',
      kind: 'mergeable',
      weight: 15,
      defaultText: '目標　　m　cm\n記録　　m　cm',
      placeholder: '目標　　m',
    },
    targetTime: {
      type: 'targetTime',
      label: '目標タイム\n（秒）',
      kind: 'mergeable',
      weight: 15,
      defaultText: '目標　　　秒\n記録　　　秒',
      placeholder: '目標　　秒',
    },
    opponent: { type: 'opponent', label: '対戦相手', kind: 'match', weight: 14, defaultText: '', placeholder: '相手チーム' },
    score: { type: 'score', label: '得点', kind: 'match', weight: 11, defaultText: '', placeholder: '自 − 相' },
    result: { type: 'result', label: '勝ち負け', kind: 'match', weight: 11, defaultText: DEFAULT_RESULT_TEXT, placeholder: DEFAULT_RESULT_TEXT },
    goal: { type: 'goal', label: 'めあて', kind: 'mergeable', weight: 18, defaultText: '', placeholder: '今日のめあて' },
    caution: { type: 'caution', label: '気をつけること', kind: 'mergeable', weight: 18, defaultText: '', placeholder: '気をつけること' },
    eval: { type: 'eval', label: '自己評価', kind: 'mergeable', weight: 9, defaultText: DEFAULT_EVAL_MARU, placeholder: DEFAULT_EVAL_MARU },
    evalStar: { type: 'evalStar', label: '自己評価', kind: 'mergeable', weight: 9, defaultText: DEFAULT_EVAL_STAR, placeholder: DEFAULT_EVAL_STAR },
    reflection: { type: 'reflection', label: 'ふりかえり', kind: 'mergeable', weight: 32, defaultText: '', placeholder: 'ふりかえりを書こう' },
  };

  const BLOCK_DEFS = {
    friendMsg: { type: 'friendMsg', title: '友だちからのメッセージ', placeholder: '友だちのよいところやアドバイスを書こう' },
    teacherComment: { type: 'teacherComment', title: '先生からのコメント', placeholder: '' },
  };

  const UNITS = [
    { id: 'mat', name: 'マット運動', category: 'apparatus', categoryLabel: '器械運動系' },
    { id: 'vault', name: '跳び箱運動', category: 'apparatus', categoryLabel: '器械運動系' },
    { id: 'bar', name: '鉄棒', category: 'apparatus', categoryLabel: '器械運動系' },
    { id: 'longjump', name: '走り幅跳び', category: 'trackJump', categoryLabel: '陸上（跳躍）', autoTargetCol: 'targetDist' },
    { id: 'highjump', name: '走り高跳び', category: 'trackJump', categoryLabel: '陸上（跳躍）', autoTargetCol: 'targetDist' },
    { id: 'relay', name: 'リレー', category: 'trackRun', categoryLabel: '陸上（走）', autoTargetCol: 'targetTime' },
    { id: 'hurdle', name: 'ハードル走', category: 'trackRun', categoryLabel: '陸上（走）', autoTargetCol: 'targetTime' },
    { id: 'basketball', name: 'バスケットボール', category: 'ball', categoryLabel: 'ボール運動系' },
    { id: 'soccer', name: 'サッカー', category: 'ball', categoryLabel: 'ボール運動系' },
    { id: 'tagrugby', name: 'タグラグビー', category: 'ball', categoryLabel: 'ボール運動系' },
    { id: 'softvolley', name: 'ソフトバレーボール', category: 'ball', categoryLabel: 'ボール運動系' },
    { id: 'baseball', name: 'ベースボール', category: 'ball', categoryLabel: 'ボール運動系' },
    { id: 'fitness', name: '体つくり運動', category: 'fitness', categoryLabel: '体つくり系' },
    { id: 'free', name: '自由作成', category: 'free', categoryLabel: '自由作成' },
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

  const GOAL_PRESETS = {
    ball: ['攻め方', '守り方', 'チームの工夫', '個人の工夫', 'パスの仕方', 'シュートの仕方', 'スペースへの動き方'],
    apparatus: ['手をつく位置', '着地', '踏み切り', '助走のスピード', '回転の仕方', '体のしめ方'],
    trackJump: ['助走のリズム', 'スタート位置', '強い踏み切り', '足の引き上げ', '空中姿勢', 'ひざを曲げて着地'],
    trackRun: ['3歩・5歩のリズム', 'バトンパス', 'リードのタイミング', '低く走り越す', '腕のふり', '目標タイムに挑戦'],
    fitness: ['体のやわらかさ', 'リズムにのる', '力強い動き', '友だちと協力', 'いろいろな動き', 'めあての回数'],
    free: ['基本の動き', '安全に気をつける', '友だちと協力', '新しい技に挑戦', 'ルールを守る', '作戦の工夫'],
  };

  const REFLECT_POINTS = [
    'できるようになったこと',
    '工夫したこと',
    '友だちのよいところ',
    '次にいかしたいこと',
    'チームで協力できたこと',
  ];

  // =========================================================
  // State Factories & Templates
  // =========================================================

  let idSeq = 1;
  function makeId(prefix) {
    idSeq += 1;
    return `${prefix}_${Date.now().toString(36)}_${idSeq}`;
  }

  function getStandardGuideForUnit(unitId) {
    const src = STANDARD_GUIDES[unitId] || STANDARD_GUIDES.free;
    return {
      visible: true,
      title: src.title,
      body: src.body,
    };
  }

  function createColumn(type, customLabel) {
    const def = COLUMN_DEFS[type] || COLUMN_DEFS.reflection;
    const col = {
      id: makeId('col'),
      type: def.type,
      label: typeof customLabel === 'string' ? customLabel : def.label,
      kind: def.kind,
    };
    if (def.kind === 'match') {
      col.matchCells = Array.from({ length: MAX_HOURS }, () => [def.defaultText, def.defaultText]);
    } else {
      col.cells = Array.from({ length: MAX_HOURS }, () => ({ span: 1, text: def.defaultText }));
    }
    return col;
  }

  function createBlock(type, customTitle) {
    const def = BLOCK_DEFS[type] || BLOCK_DEFS.friendMsg;
    return {
      id: makeId('blk'),
      type: def.type,
      title: typeof customTitle === 'string' ? customTitle : def.title,
      body: '',
    };
  }

  function createDefaultHours(matchCount = 1) {
    return Array.from({ length: MAX_HOURS }, (_, i) => ({
      label: `${i + 1}時間目`,
      matchCount: matchCount === 2 ? 2 : 1,
    }));
  }

  function createDefaultState() {
    return {
      version: 3,
      orientation: 'portrait',
      colorMode: 'mono',
      hourCount: 6,
      zoom: 'fit',
      panelCollapsed: false,
      activeTab: 'basic',
      selectedUnitId: 'basketball',
      reflectInsertMode: 'cell',
      hourHeader: '時',
      header: {
        unitTitle: 'バスケットボール',
        grade: '',
        className: '',
        number: '',
        studentName: '',
      },
      standardGuide: getStandardGuideForUnit('basketball'),
      hours: createDefaultHours(1),
      columns: [
        createColumn('opponent'),
        createColumn('score'),
        createColumn('result'),
        createColumn('goal'),
        createColumn('eval'),
        createColumn('reflection'),
      ],
      blocks: [],
    };
  }

  function createTemplateState(templateKey, keepUI) {
    const base = createDefaultState();
    if (keepUI) {
      base.panelCollapsed = keepUI.panelCollapsed;
      base.activeTab = keepUI.activeTab;
      base.zoom = keepUI.zoom;
      base.colorMode = keepUI.colorMode || 'mono';
    }

    if (templateKey === 'ball') {
      base.orientation = 'landscape';
      base.hourCount = 6;
      base.selectedUnitId = 'basketball';
      base.header.unitTitle = 'バスケットボール';
      base.standardGuide = getStandardGuideForUnit('basketball');
      base.hours = createDefaultHours(2);

      const reflCol = createColumn('reflection', 'ふりかえり');
      for (let i = 0; i < 6; i += 2) {
        reflCol.cells[i].span = 2;
        reflCol.cells[i + 1].span = 0;
      }

      base.columns = [
        createColumn('opponent', '対戦相手'),
        createColumn('score', '得点（自・相）'),
        createColumn('result', '勝ち負け'),
        createColumn('goal', 'めあて'),
        createColumn('eval', '自己評価'),
        reflCol,
      ];
      base.blocks = [];
      return base;
    }

    if (templateKey === 'apparatus') {
      base.orientation = 'portrait';
      base.hourCount = 6;
      base.selectedUnitId = 'mat';
      base.header.unitTitle = 'マット運動';
      base.standardGuide = getStandardGuideForUnit('mat');
      base.hours = createDefaultHours(1);
      base.columns = [
        createColumn('date', '日付'),
        createColumn('goal', 'めあて'),
        createColumn('caution', '気をつけること'),
        createColumn('eval', '自己評価'),
        createColumn('reflection', '技のポイント＆ふりかえり'),
      ];
      base.blocks = [
        createBlock('friendMsg', '友だちからのメッセージ'),
        createBlock('teacherComment', '先生からのコメント'),
      ];
      return base;
    }

    if (templateKey === 'track') {
      base.orientation = 'portrait';
      base.hourCount = 6;
      base.selectedUnitId = 'longjump';
      base.header.unitTitle = '走り幅跳び';
      base.standardGuide = getStandardGuideForUnit('longjump');
      base.hours = createDefaultHours(1);
      base.columns = [
        createColumn('date', '日付'),
        createColumn('targetDist'),
        createColumn('goal', 'めあて'),
        createColumn('eval', '自己評価'),
        createColumn('reflection', 'ふりかえり'),
      ];
      base.blocks = [createBlock('teacherComment', '先生からのコメント')];
      return base;
    }

    // 'simple'
    base.orientation = 'portrait';
    base.hourCount = 6;
    base.selectedUnitId = 'free';
    base.header.unitTitle = '';
    base.standardGuide = getStandardGuideForUnit('free');
    base.hours = createDefaultHours(1);
    base.columns = [
      createColumn('date', '日付'),
      createColumn('goal', 'めあて'),
      createColumn('eval', '自己評価'),
      createColumn('reflection', 'ふりかえり'),
    ];
    base.blocks = [createBlock('teacherComment', '先生からのコメント')];
    return base;
  }

  // =========================================================
  // Normalization & Migration
  // =========================================================

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeMergeCells(cells, hourCount, colType) {
    const def = COLUMN_DEFS[colType] || COLUMN_DEFS.reflection;
    const defaultText = def.defaultText || '';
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

  function migrateV1ToV3(raw) {
    const base = createDefaultState();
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
      colGoal.cells = normalizeMergeCells(raw.mergeColumns.goal, base.hourCount, 'goal');
      colEval.cells = normalizeMergeCells(raw.mergeColumns.eval, base.hourCount, 'eval');
      colRefl.cells = normalizeMergeCells(raw.mergeColumns.reflection, base.hourCount, 'reflection');
    }

    base.columns = [colOpp, colScore, colResult, colGoal, colEval, colRefl];
    base.blocks = [];
    return base;
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return createDefaultState();
    if (raw.version === 1 || (!raw.columns && raw.mergeColumns)) {
      return migrateV1ToV3(raw);
    }

    const base = createDefaultState();
    base.orientation = raw.orientation === 'landscape' ? 'landscape' : 'portrait';
    base.colorMode = raw.colorMode === 'color' ? 'color' : 'mono';
    const hc = Number(raw.hourCount);
    base.hourCount = Number.isInteger(hc) && hc >= MIN_HOURS && hc <= MAX_HOURS ? hc : 6;
    base.zoom = ['fit', '100', '120'].includes(raw.zoom) ? raw.zoom : 'fit';
    base.panelCollapsed = Boolean(raw.panelCollapsed);
    base.activeTab = ['basic', 'parts', 'unit', 'reflect', 'save'].includes(raw.activeTab) ? raw.activeTab : 'basic';

    const mappedUnitId = raw.selectedUnitId === 'track' ? 'longjump' : raw.selectedUnitId;
    base.selectedUnitId = UNITS.some((u) => u.id === mappedUnitId) ? mappedUnitId : 'basketball';
    base.reflectInsertMode = raw.reflectInsertMode === 'header' ? 'header' : 'cell';
    if (typeof raw.hourHeader === 'string') base.hourHeader = raw.hourHeader;

    if (raw.header && typeof raw.header === 'object') {
      for (const k of Object.keys(base.header)) {
        if (typeof raw.header[k] === 'string') base.header[k] = raw.header[k];
      }
    }

    if (raw.standardGuide && typeof raw.standardGuide === 'object') {
      const fallback = getStandardGuideForUnit(base.selectedUnitId);
      base.standardGuide = {
        visible: raw.standardGuide.visible !== false,
        title: typeof raw.standardGuide.title === 'string' ? raw.standardGuide.title : fallback.title,
        body: typeof raw.standardGuide.body === 'string' ? raw.standardGuide.body : fallback.body,
      };
    } else {
      base.standardGuide = getStandardGuideForUnit(base.selectedUnitId);
    }

    if (Array.isArray(raw.hours)) {
      for (let i = 0; i < MAX_HOURS; i += 1) {
        const src = raw.hours[i];
        if (!src || typeof src !== 'object') continue;
        if (typeof src.label === 'string') base.hours[i].label = src.label;
        base.hours[i].matchCount = src.matchCount === 2 ? 2 : 1;
      }
    }

    if (Array.isArray(raw.columns) && raw.columns.length > 0) {
      base.columns = raw.columns
        .filter((c) => c && typeof c === 'object' && COLUMN_DEFS[c.type])
        .map((c) => {
          const def = COLUMN_DEFS[c.type];
          const col = {
            id: typeof c.id === 'string' && c.id ? c.id : makeId('col'),
            type: def.type,
            label: typeof c.label === 'string' ? c.label : def.label,
            kind: def.kind,
          };
          if (def.kind === 'match') {
            col.matchCells = Array.from({ length: MAX_HOURS }, (_, h) => {
              const pair = Array.isArray(c.matchCells) && Array.isArray(c.matchCells[h]) ? c.matchCells[h] : null;
              return [
                pair && typeof pair[0] === 'string' ? pair[0] : def.defaultText,
                pair && typeof pair[1] === 'string' ? pair[1] : def.defaultText,
              ];
            });
          } else {
            col.cells = normalizeMergeCells(c.cells, base.hourCount, def.type);
          }
          return col;
        });
      if (base.columns.length === 0) base.columns = createDefaultState().columns;
    }

    if (Array.isArray(raw.blocks)) {
      base.blocks = raw.blocks
        .filter((b) => b && typeof b === 'object' && BLOCK_DEFS[b.type])
        .map((b) => ({
          id: typeof b.id === 'string' && b.id ? b.id : makeId('blk'),
          type: b.type,
          title: typeof b.title === 'string' ? b.title : BLOCK_DEFS[b.type].title,
          body: typeof b.body === 'string' ? b.body : '',
        }));
    }

    return base;
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const initial = createDefaultState();
        if (window.innerWidth <= 960) initial.panelCollapsed = true;
        return initial;
      }
      return sanitizeState(JSON.parse(saved));
    } catch (err) {
      console.warn('状態の読み込みに失敗したため初期状態を使用します:', err);
      return createDefaultState();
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
  let isPrintPreview = false;
  let activeDrag = null;
  let fileDragCounter = 0;
  let undoStack = [];
  let redoStack = [];
  let pendingTextUndoSnapshot = null;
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
    panelPreviewBtn: document.getElementById('panelPreviewBtn'),
    printBtn: document.getElementById('printBtn'),
    resetBtn: document.getElementById('resetBtn'),
    topUndoBtn: document.getElementById('topUndoBtn'),
    topRedoBtn: document.getElementById('topRedoBtn'),
    topSaveAsBtn: document.getElementById('topSaveAsBtn'),
    topOpenFileBtn: document.getElementById('topOpenFileBtn'),
    topPreviewBtn: document.getElementById('topPreviewBtn'),
    topPrintBtn: document.getElementById('topPrintBtn'),
    previewBanner: document.getElementById('previewBanner'),
    previewMetaText: document.getElementById('previewMetaText'),
    previewPrintBtn: document.getElementById('previewPrintBtn'),
    exitPreviewBtn: document.getElementById('exitPreviewBtn'),
    a4Sheet: document.getElementById('a4Sheet'),
    standardGuideBox: document.getElementById('standardGuideBox'),
    standardGuideTitle: document.getElementById('standardGuideTitle'),
    standardGuideBody: document.getElementById('standardGuideBody'),
    canvasReapplyGuideBtn: document.getElementById('canvasReapplyGuideBtn'),
    canvasHideGuideBtn: document.getElementById('canvasHideGuideBtn'),
    recordTableSection: document.getElementById('recordTableSection'),
    recordColgroup: document.getElementById('recordColgroup'),
    recordThead: document.getElementById('recordThead'),
    recordTbody: document.getElementById('recordTbody'),
    sheetBlocksArea: document.getElementById('sheetBlocksArea'),
    floatingCellBar: document.getElementById('floatingCellBar'),
    floatingCellLabel: document.getElementById('floatingCellLabel'),
    floatMergeUpBtn: document.getElementById('floatMergeUpBtn'),
    floatMergeDownBtn: document.getElementById('floatMergeDownBtn'),
    floatSplitBtn: document.getElementById('floatSplitBtn'),
    floatingColBar: document.getElementById('floatingColBar'),
    floatingColLabel: document.getElementById('floatingColLabel'),
    floatColLeftBtn: document.getElementById('floatColLeftBtn'),
    floatColRightBtn: document.getElementById('floatColRightBtn'),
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
      dom.toolbarSaveStatus.textContent = '保存中...';
    } else if (mode === 'error') {
      dom.saveStatus.textContent = '保存エラー';
      dom.saveStatus.classList.remove('is-saving');
      dom.toolbarSaveStatus.textContent = '保存エラー';
    } else {
      const label = `自動保存済み (${formatTime(new Date())})`;
      dom.saveStatus.textContent = label;
      dom.saveStatus.classList.remove('is-saving');
      dom.toolbarSaveStatus.textContent = label;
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
    const base = title || '体育学習カード';
    return `${sanitizeFilename(base)}_${formatDateStamp(new Date())}`;
  }

  function buildJsonExportPayload(name, targetState) {
    return {
      app: 'pe-reflection-card',
      formatVersion: 3,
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
    const hasDouble = st.hours && st.hours.slice(0, st.hourCount).some((h) => h.matchCount === 2);
    const matchText = hasDouble ? '2試合あり' : '1試合';
    return `${orient}・${st.hourCount}時間・${matchText}`;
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
    dom.previewMetaText.textContent = `${orient}・${color}・${state.hourCount}時間`;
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
    const defaultText = (COLUMN_DEFS[info.col.type] && COLUMN_DEFS[info.col.type].defaultText) || '';
    info.col.cells[info.rowIndex].span = 1;
    for (let k = info.rowIndex + 1; k <= info.endIndex; k += 1) {
      info.col.cells[k].span = 1;
      info.col.cells[k].text = defaultText;
    }
    renderTable();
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
    const newCol = createColumn(type);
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
    const newBlock = createBlock(type);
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
    const desiredType = unit.autoTargetCol; // 'targetDist' | 'targetTime'
    const otherType = desiredType === 'targetDist' ? 'targetTime' : 'targetDist';

    // Already has desired column
    if (state.columns.some((c) => c.type === desiredType)) {
      return null;
    }

    // Replace the opposite track target column if present
    const otherIdx = state.columns.findIndex((c) => c.type === otherType);
    const freshCol = createColumn(desiredType);
    if (otherIdx !== -1) {
      state.columns.splice(otherIdx, 1, freshCol);
      return desiredType;
    }

    // Insert right after 'date' column if present at index 0, otherwise at index 0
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

    // Auto-fill unitTitle if empty or still matching a known unit name
    const currentTitle = (state.header.unitTitle || '').trim();
    const isAutoTitle =
      currentTitle === '' ||
      currentTitle === prevUnit.name ||
      UNITS.some((u) => u.name === currentTitle);

    if (isAutoTitle) {
      state.header.unitTitle = unit.id === 'free' ? '' : unit.name;
    }

    // Update Kyoto Standard examples box for the selected sport (keep visible)
    const nextGuide = getStandardGuideForUnit(unit.id);
    state.standardGuide = {
      visible: true,
      title: nextGuide.title,
      body: nextGuide.body,
    };

    // Auto-sync target distance (m) / target time (sec) column for track & field events
    const addedColType = syncTrackTargetColumnForUnit(unit);

    clearAllSelections();
    renderAll();
    flashElement(dom.standardGuideBody);
    saveStateNow();

    if (addedColType === 'targetDist') {
      showToast(`「${unit.name}」の例示と目標記録（m）欄を反映しました`);
    } else if (addedColType === 'targetTime') {
      showToast(`「${unit.name}」の例示と目標タイム（秒）欄を反映しました`);
    } else {
      showToast(`「${unit.name}」の京都市スタンダード例示に切り替えました`);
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
    state.standardGuide = getStandardGuideForUnit(unit.id);
    renderStandardGuide();
    flashElement(dom.standardGuideBody);
    saveStateNow();
    showToast(`「${unit.name}」の京都市スタンダード例示を再挿入しました`);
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
      const range =
        span > 1 ? `${target.rowIndex + 1}〜${target.rowIndex + span}時間目` : `${target.rowIndex + 1}時間目`;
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
    document.querySelectorAll('[data-reflect-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.reflectMode === state.reflectInsertMode));
    });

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
    const g = state.standardGuide || getStandardGuideForUnit(state.selectedUnitId);
    dom.standardGuideBox.hidden = !g.visible;
    if (dom.standardGuideTitle.innerText !== g.title) {
      dom.standardGuideTitle.textContent = g.title;
    }
    if (dom.standardGuideBody.innerText !== g.body) {
      dom.standardGuideBody.textContent = g.body;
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
    dom.unitChipGrid.innerHTML = '';
    UNITS.forEach((u) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `unit-chip${u.id === unit.id ? ' is-active' : ''}`;
      btn.dataset.unitId = u.id;
      btn.setAttribute('aria-pressed', String(u.id === unit.id));
      btn.textContent = u.name;
      dom.unitChipGrid.appendChild(btn);
    });

    dom.goalCategoryBadge.textContent = unit.categoryLabel;

    const keywords = GOAL_PRESETS[unit.category] || GOAL_PRESETS.free;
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
    dom.reflectPointChips.innerHTML = '';
    REFLECT_POINTS.forEach((phrase) => {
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

  function computeColWidthsPercent() {
    const hourWeight = state.orientation === 'landscape' ? 7 : 9;
    const weights = [hourWeight];
    state.columns.forEach((col) => {
      const def = COLUMN_DEFS[col.type] || COLUMN_DEFS.reflection;
      weights.push(def.weight);
    });
    const total = weights.reduce((acc, w) => acc + w, 0);
    return weights.map((w) => `${((w / total) * 100).toFixed(2)}%`);
  }

  function renderTable() {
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

    const thHour = document.createElement('th');
    thHour.scope = 'col';
    const hourThEditor = createEditableDiv({
      text: state.hourHeader,
      className: 'th-editor',
      attrs: { hourHeader: 'true' },
    });
    hourThEditor.setAttribute('aria-label', '時間の列見出し');
    thHour.appendChild(hourThEditor);
    headTr.appendChild(thHour);

    state.columns.forEach((col, colIdx) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.className = `th-draggable${selectedColId === col.id ? ' th-selected' : ''}`;
      th.draggable = true;
      th.dataset.colId = col.id;
      th.dataset.colIdx = String(colIdx);

      const inner = document.createElement('div');
      inner.className = 'th-inner';

      const handle = document.createElement('span');
      handle.className = 'col-drag-handle';
      handle.textContent = '⋮⋮ 移動・編集';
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
      headTr.appendChild(th);
    });
    dom.recordThead.appendChild(headTr);

    dom.recordTbody.innerHTML = '';
    for (let h = 0; h < state.hourCount; h += 1) {
      const hourData = state.hours[h];
      const subRowCount = effectiveMatchCount(h);
      const isDoubleVisual = subRowCount === 2;
      const isDoubleFlag = hourData.matchCount === 2;

      for (let m = 0; m < subRowCount; m += 1) {
        const tr = document.createElement('tr');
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
            attrs: { hourLabel: h },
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

            const ph = col.type === 'opponent' && isDoubleVisual ? `第${m + 1}試合` : def.placeholder;
            wrap.appendChild(
              createEditableDiv({
                text: col.matchCells[h][m],
                placeholder: ph,
                attrs: { matchCol: col.id, matchHour: h, matchIdx: m },
              })
            );
            td.appendChild(wrap);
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

          let placeholder = def.placeholder;
          if (col.type === 'reflection' && cellData.span > 1) {
            placeholder = `${h + 1}〜${h + cellData.span}時間目のふりかえり`;
          }

          const editor = createEditableDiv({
            text: cellData.text,
            placeholder,
            attrs: { mergeEditorCol: col.id, mergeEditorRow: h },
          });
          editor.setAttribute('aria-multiline', 'true');
          wrap.appendChild(editor);

          td.appendChild(wrap);
          tr.appendChild(td);
        });

        dom.recordTbody.appendChild(tr);
      }
    }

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
        placeholder: def.title,
        className: 'block-title-editor',
        attrs: { blockTitle: blk.id },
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
        placeholder: def.placeholder,
        className: 'block-body-editor',
        attrs: { blockBody: blk.id },
      });
      bodyEditor.setAttribute('aria-multiline', 'true');
      bodyEditor.setAttribute('aria-label', `${blk.title}の入力欄`);

      box.appendChild(header);
      box.appendChild(bodyEditor);
      dom.sheetBlocksArea.appendChild(box);
    });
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
        col.cells = normalizeMergeCells(col.cells, state.hourCount, col.type);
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

    dom.allOneMatchBtn.addEventListener('click', () => setAllMatchCounts(1));
    dom.allTwoMatchBtn.addEventListener('click', () => setAllMatchCounts(2));
    dom.hourMatchChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-hour]');
      if (btn) toggleHourMatchCount(Number(btn.dataset.toggleHour));
    });

    // Kyoto Standard Examples Box Controls (Panel & On-Canvas)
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
    dom.topOpenFileBtn.addEventListener('click', openFilePicker);
    dom.panelOpenFileBtn.addEventListener('click', openFilePicker);
    dom.jsonFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importJsonFile(file);
    });

    dom.topPreviewBtn.addEventListener('click', () => setPrintPreview(true));
    dom.panelPreviewBtn.addEventListener('click', () => setPrintPreview(true));
    dom.exitPreviewBtn.addEventListener('click', () => setPrintPreview(false));

    dom.topPrintBtn.addEventListener('click', triggerPrintPdf);
    dom.printBtn.addEventListener('click', triggerPrintPdf);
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

    // Merge / Split & Floating Toolbars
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

    dom.floatingColBar.addEventListener('mousedown', (e) => e.preventDefault());
    dom.floatColLeftBtn.addEventListener('click', () => { if (selectedColId) moveColumnById(selectedColId, -1); });
    dom.floatColRightBtn.addEventListener('click', () => { if (selectedColId) moveColumnById(selectedColId, 1); });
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
      state = createDefaultState();
      state.panelCollapsed = collapsed;
      state.activeTab = tab;
      dom.resetModal.hidden = true;
      clearAllSelections();
      lastEditableTarget = null;
      renderAll();
      saveStateNow();
      showToast('初期状態に戻しました');
    });

    // Contenteditable Input Sync (with 1-shot Undo capture per focus session)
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
      const th = e.target.closest('th.th-draggable');
      if (!th) { clearAllSelections(); return; }
      selectColumnHeader(th.dataset.colId);
    });

    dom.recordTbody.addEventListener('click', (e) => {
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
        return;
      }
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
    });

    document.addEventListener('keydown', (e) => {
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
})();
