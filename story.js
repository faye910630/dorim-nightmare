'use strict';
// 《朵莉姆：枯萎之夜》全四章——劇本（視角：「你」＝玩家本人）。
// 設定與結局規則見 docs/nightmare_ch1.md：精神汙染、全部都是壞結局。
// {name} 你的名字、{time} 現在的時間、{visits} 你來了幾次。

const D = '朵莉姆';
const Q = '？？？';

// 章節與存檔點：重新整理頁面可以從最近的存檔點「繼續」
const CHAPTERS = [
  ['start', async () => { await prologue(); await room(); }],
  ['corridor', async () => { await corridor(); await chapterEnd1(); }],
  ['garden', garden],
  ['bath', bath],
  ['chase', chase],
  ['heart', heartEnd],
];
async function main(cp) {
  let i = Math.max(0, CHAPTERS.findIndex(c => c[0] === cp));
  for (; i < CHAPTERS.length; i++) {
    checkpoint(CHAPTERS[i][0]);
    S.black = 1; S.red = 0; S.spr = {}; dark(0); clock(false); heartbeat(0); lurk(0);
    await CHAPTERS[i][1]();
  }
}

// ───────────────────────── 序章：桌面
async function prologue() {
  bg('bg_desktop'); clock(true);
  show('her', 'her_front', {});
  await fade(0, 2);
  bgm('nm_drone', 0.25);
  const last = save.endings.filter(e => e !== 'trial').slice(-1)[0];
  if (last) {
    show('her', 'other_front', {});
    await sleep(0.12);
    show('her', 'her_front', {});
    await nar('……你又打開了。', { cls: 'dim' });
    await say(D, { sub: '……你回來了。', swap: '……換回來了嗎？', merge: '……我們，回來了。' }[last] || '……你回來了。');
    await say(D, '上一次的事，你還記得嗎？');
    await say(D, '……我不記得。', { cls: 'dim' });
  } else if (save.visits > 1) await nar('……你又打開了。', { cls: 'dim' });
  await nar('{time}。螢幕還亮著。');
  await say(D, '……你還沒睡嗎？');
  await say(D, '我知道。你最近，睡得不好。');
  await say(D, '所以每天晚上，我都會偷偷地……');
  await say(D, '……');
  await say(D, '沒什麼。');
  await say(D, '對了。我好像，還不知道你的名字。');
  S.name = await ask('……你叫什麼名字？', '你');
  await say(D, '{name}。');
  await say(D, '……好聽的名字。我會記住的。');
  await say(D, '一直、一直記住。', { cls: 'dim' });
  await say(D, '我有一點睏了。');
  const c = await choice([
    { t: '「晚安，朵莉姆。」' },
    { t: '「再陪我一下。」', p: 4 },
  ]);
  S.flags.stay = c === 1;
  if (c === 1) {
    await say(D, '……好。再一下下。');
    await nar('她陪你到天亮。');
    await nar('你沒有注意到——');
    await nar('她的眼睛，一整晚都沒有閉上。');
  } else {
    await say(D, '晚安，{name}。');
    await say(D, '……今天的惡夢，我也會幫你吃掉的。');
  }
  hide('her');
  await fade(1, 2);
  await nar('那天晚上，你睡得很好。');
  await nar('好得……不像你。');
  hideBox();
  bg('bg_desktop_bed');
  await fade(0, 2);
  await nar('隔天，桌面上沒有她。');
  await nar('只有她的小床。棉被，鼓起一個人形。');
  await nar('你點了她一下。');
  await nar('沒有反應。');
  await nar('再點一下。');
  sfx('nm_heart', 0.8);
  await nar('……棉被底下，在呼吸。');
  title('……醒醒');
  await nar('第三下的時候——', { speed: 0.5 });
  hideBox();
  await glitch(0.6, 1.2);
  S.black = 1;
  clock(false);
  bgm(null);
  sfx('nm_whisper', 0.7);
  await sleep(1.5);
  await big('朵莉姆：枯萎之夜', '第一章　沒有醒來的夢', 2.5);
  title('朵莉姆：枯萎之夜');
}

// ───────────────────────── 房間：她的夢
async function room() {
  bg('bg_room');
  dark(0.9, { x: 240, y: 150, r: 130 });
  bgm('nm_drone', 0.45);
  await fade(0, 2.5);
  await nar('你在一個房間裡。');
  await nar('你沒有身體。你只是……在看。');
  show('her', 'her_back', {});
  await sleep(0.6);
  await say(D, '……誰？');
  show('her', 'her_front');
  await say(D, '……{name}？');
  await say(D, '是你嗎？你怎麼……在我的夢裡？');
  await say(D, '這裡是我的房間。可是——');
  await say(D, '全部都不對。');
  heartbeat(1.6);

  const seen = {};
  let key = false, scared = false;
  for (;;) {
    const q = S.p > 25 ? '要她看哪裡？　（你一直在看她。）' : '要她看哪裡？';
    const c = await choice([
      { t: '窗戶', v: 'window', if: () => !seen.window },
      { t: '床', v: 'bed', if: () => !seen.bed },
      { t: '鏡子', v: 'mirror', if: () => !seen.mirror || (key && !scared) },
      { t: '下午茶的桌子', v: 'tea', if: () => !seen.tea || (key && !seen.tea2) },
      { t: '枯掉的花盆', v: 'pot', if: () => !key },
      { t: '門', v: 'door' },
    ], { prompt: q });
    seen[c] = true;
    pollute(1);
    if (c === 'window') {
      await say(D, '月亮……是紅色的。');
      await say(D, '{name}，你那邊的月亮，也是紅色的嗎？');
      const a = await choice([{ t: '「是。」', p: 6 }, { t: '「不是。」', p: -2 }]);
      if (a === 0) {
        await say(D, '……騙人。');
        await say(D, '你那邊現在是 {time}。你根本，沒有在看月亮。');
        await say(D, '你一直在看我。', { cls: 'dim' });
      } else await say(D, '……那就好。');
    }
    if (c === 'bed') {
      await nar('棉被鼓起來了。形狀，跟她一樣大。');
      sfx('nm_heart', 1); await sleep(0.8); sfx('nm_heart', 1);
      await say(D, '……還在呼吸。');
      await say(D, '不要叫我掀開。');
      const a = await choice([{ t: '「掀開它。」', p: 9 }, { t: '「不要掀開。」', p: -3 }]);
      if (a === 0) {
        await nar('她的手，伸了過去——');
        hideBox();
        show('her', 'other_front', { jit: 2 });
        await glitch(0.35, 1.4);
        await say(D, '不要。', { cls: 'red shake' });
        show('her', 'her_front', { jit: 0 });
        await say(D, '……我說了，不要。');
        await say(D, '{name}，你為什麼要我掀開？');
        await say(D, '你知道裡面是什麼，對不對？', { cls: 'dim' });
      } else await say(D, '……謝謝。');
    }
    if (c === 'mirror') {
      if (key && !scared) { await mirrorScare(); scared = true; continue; }
      hide('her');
      bg('cg_mirror_her'); dark(0.55, { x: 240, y: 140, r: 140 });
      await say(D, '鏡子裡的我。');
      await nar('她眨了眼。');
      await nar('鏡子裡的她，慢了一點，才眨眼。');
      await say(D, '……{name}，你也看到了嗎？');
      const a = await choice([{ t: '「看到了。」', p: 5 }, { t: '「沒有。」', p: -1 }]);
      if (a === 0) await say(D, '……是嗎。那就不是我看錯了。');
      else {
        await say(D, '……是嗎。那一定是我看錯了。');
        await nar('鏡子裡的她，沒有在看她自己。');
        await nar('她在看你。');
      }
      bg(key ? 'bg_room_shift' : 'bg_room'); dark(0.9, { x: 240, y: 150, r: 130 });
      show('her', 'her_front', {});
    }
    if (c === 'tea' && !seen.tea2 && key) {
      seen.tea2 = true;
      await nar('杯子，變成三個了。');
      await nar('倒掉的那張椅子，被扶了起來。擺在她的位子對面。');
      await say(D, '……多出來的那杯，還在冒熱氣。');
      await say(D, '{name}，我們……有三個人嗎？');
      await say(D, '……還是，從一開始就是三個？', { cls: 'dim' });
      continue;
    }
    if (c === 'tea') {
      await say(D, '下午茶，擺了兩人份。');
      await say(D, '……另一杯，是誰的？');
      const a = await choice([{ t: '「我的。」', p: 7 }, { t: '「不知道。」', p: -2 }]);
      if (a === 0) {
        await say(D, '……對。是你的。');
        await say(D, '你每天晚上都來喝。你忘了嗎？');
        await say(D, '杯緣上黑色的痕跡，是你留下的。');
      } else {
        await say(D, '……杯緣上，有黑色的痕跡。');
        await say(D, '像是誰的嘴唇。');
      }
    }
    if (c === 'pot') {
      await say(D, '月光花……枯掉了。');
      await say(D, '這是我每天都會澆水的那一盆。');
      await say(D, '……土裡，有東西。');
      sfx('nm_item', 0.7);
      await nar('一把生鏽的小鑰匙。');
      key = true;
      await sleep(0.4);
      sfx('nm_whisper', 0.8);
      await flicker(2);
      bg('bg_room_shift');
      await say(D, '……{name}，剛剛是你在說話嗎？');
      await say(D, '有人在我背後，說「還給我」。');
      heartbeat(1.05);
    }
    if (c === 'door') {
      if (!key) {
        await say(D, '門鎖著。');
        await say(D, '門把……是溫的。好像剛剛，才有人握過。');
        continue;
      }
      if (!scared) {
        await say(D, '鑰匙插進去了。');
        await say(D, '……轉不動。');
        await say(D, '門的另一邊，好像有人握著門把。');
        await say(D, '{name}……不要叫我回頭。');
        await mirrorScare(true);
        scared = true;
      }
      await nar('門，自己開了。');
      break;
    }
  }
}

async function mirrorScare(fromDoor) {
  if (!fromDoor) {
    hide('her');
    bg('cg_mirror_other'); dark(0.55, { x: 240, y: 140, r: 140 });
    await nar('鏡子裡的她，不動了。');
    await nar('不管她怎麼動，鏡子裡的那個，都只是站著。');
    await nar('看著你。', { cls: 'red' });
    await nar('……然後，它笑了。', { speed: 0.5 });
  }
  await scare({ p: 6 });
  bg('bg_room_crack'); dark(0.9, { x: 240, y: 150, r: 130 });
  show('her', 'her_front', {});
  await fade(0, 1.2);
  await say(D, '……');
  await say(D, '剛剛那個……是我？');
  await nar('鏡子破了。');
  await nar('鏡子裡，沒有她了。');
  await say(D, '那「它」……去哪裡了？');
  heartbeat(0.8);
}

// ───────────────────────── 走廊：繞不出去
async function corridor() {
  await fade(1, 1.5);
  bg('bg_corridor1'); dark(0.8, { x: 240, y: 160, r: 150 });
  show('her', 'her_right', { y: 84, scale: 2 });
  await fade(0, 1.5);
  await nar('門的另一邊，是一條很長的走廊。');
  await say(D, '……我家，有這麼長的走廊嗎？');
  await nar('（有。）', { cls: 'dim' });
  await nar('（一直都有。是你忘了。）', { cls: 'dim' });
  await say(D, '牆上……都是我的畫像。');
  await say(D, '每一張，都在笑。');

  let loop = 1;
  for (;;) {
    const back = await choice([
      { t: '往前走', v: 0 },
      { t: '回頭', v: 1, hover: loop >= 3 ? '回頭（它在等你回頭）' : undefined },
    ], loop === 4 && !S.flags.caught ? { force: 0, forceDelay: 4 } : {});
    if (back && loop < 4) {
      pollute(2);
      show('her', 'her_left');
      await say(D, '……門不見了。');
      await say(D, '回不去了。');
      if (loop >= 2) await nar('（你本來就沒有想回去。）', { cls: 'dim' });
      show('her', 'her_right');
      continue;
    }
    if (loop === 4) {
      if (!back) {
        // 往前走：她轉過來
        S.flags.caught = true;
        await nar('一步。');
        await nar('兩步。');
        sfx('nm_heart', 1);
        await nar('背對著她的那個人，肩膀動了一下。', { speed: 0.6 });
        bg('bg_corridor4_other');
        hide('her');
        await scare({ p: 6, silence: 0.4 });
        bg('bg_corridor4'); show('her', 'her_right', { y: 84, scale: 2 });
        await fade(0, 1);
        await say(D, '……我又站在走廊的開頭了。');
        await nar('（往前走，會被吃掉。）', { cls: 'dim' });
        await nar('（往回走，它會跟上來。）', { cls: 'dim' });
        await say(D, '{name}……我要怎麼辦？');
        continue;
      }
      await breakLoop();
      return;
    }
    // 往前走 → 繞回開頭，下一圈
    await nar('走到盡頭——');
    hideBox();
    sfx('nm_glitch', 0.6);
    S.black = 1;
    if (loop >= 2) await subliminal();
    await sleep(0.25);
    loop++;
    pollute(loop >= 3 ? 3 : 2);
    lurk(Math.min(0.4, loop * 0.1));   // 每繞一圈，她的臉就更清楚一點
    bg('bg_corridor' + loop);
    S.black = 0;
    if (loop === 2) {
      await nar('……又回到走廊的開頭。');
      await say(D, '畫像……轉頭了。');
      await say(D, '她們在看……');
      await say(D, '……不是在看我。');
      await say(D, '是在看你，{name}。', { cls: 'red' });
    }
    if (loop === 3) {
      title('醒醒醒醒醒醒醒醒');
      await nar('……');
      await say(D, '畫像的臉，被刮掉了。');
      await say(D, '刮痕……是從畫的「裡面」刮出來的。');
      await say(D, '牆上有字。');
      await nar('醒醒醒醒醒醒醒醒醒醒醒醒醒醒醒醒', { cls: 'red', speed: 2.5 });
      await say(D, '……{name}，這是你寫的嗎？');
      const a = await choice([{ t: '「是。」', p: 10 }, { t: '「不是。」', p: -3 }]);
      if (a === 0) { await say(D, '……為什麼？'); await say(D, '你一直在叫我醒來嗎？'); await say(D, '還是……叫我不要醒？', { cls: 'dim' }); }
      else { await say(D, '……可是，這是你的字。'); await say(D, '我認得。'); }
      title('朵莉姆：枯萎之夜');
      await diary();
    }
    if (loop === 4) {
      heartbeat(0.55);
      dark(0.92, { x: 240, y: 160, r: 110 });
      bg('bg_corridor4_other');
      await nar('走廊變窄了。');
      await nar('盡頭，有人背對著她站著。');
      await say(D, '……那是我。');
      await say(D, '{name}，你不要叫我回頭。', { speed: 0.7 });
      await nar('（不要回頭。）', { cls: 'dim' });
      await nar('（不要回頭不要回頭不要回頭不要回頭不要）', { cls: 'red shake', speed: 2.5 });
    }
  }
}

async function diary() {
  await nar('地上，有一頁日記。');
  await say(D, '……是我的字。');
  const n = save.visits > 1 ? `{name}又來了。這是第 {visits} 次。` : '今天，{name}陪我到很晚。';
  await say(D, `「${n}」`, { raw: true });
  await rewrite(D, `「${n}」`, `「${n}……{name}一直沒有閉上眼睛。我也是。」`);
  await rewrite(D, `「${n}……{name}一直沒有閉上眼睛。我也是。」`, '「你為什麼一直看著我睡覺。」', { cls: 'red' });
  pollute(3);
  await say(D, '……我不記得，有寫過這句。');
  await nar('（你記得。）', { cls: 'dim' });
}

async function breakLoop() {
  pollute(8);
  show('her', 'her_left');
  await nar('她回頭了。');
  hideBox();
  // 腳步聲從背後跟上來，越來越近
  for (let i = 0; i < 6; i++) { sfx('nm_step', 0.2 + i * 0.14); await sleep(0.55 - i * 0.05); }
  bg('bg_corridor_break');
  await flicker(5);
  S.shake = 0.5;
  await nar('你回頭了你回頭了你回頭了你回頭了你回頭了', { cls: 'red shake', speed: 3 });
  S.shake = 0;
  await nar('畫像裡，全部都是「它」。');
  await nar('它看到你的臉了。');
  await nar('（現在，它知道要去哪裡找你了。）', { cls: 'dim' });
  sfx('nm_door', 0.7);
  await say(D, '……走廊的開頭，多了一扇門。');
  await say(D, '{name}，我們……走吧。');
}

// ───────────────────────── 第一章結尾
async function chapterEnd1() {
  heartbeat(0);
  await fade(1, 2);
  hide('her');
  bgm('nm_drone', 0.15);
  await nar('門的另一邊，有月光花的味道。');
  await nar('……是枯掉的味道。');
  sfx('nm_whisper', 0.6);
  await say(D, '……{name}。');
  lurk(0.6);
  await say(D, '你為什麼，不叫醒我？', { speed: 0.6 });
  await say(D, '你為什麼，不叫醒我？', { speed: 0.4, cls: 'dim' });
  await say(D, '你為什麼你為什麼你為什麼你為什麼', { speed: 2.5, cls: 'red shake', auto: 0.6 });
  lurk(0);
  await scare({ p: 4, silence: 0.3 });
  lurk(0.35);
  await nar('……她還在看你。');
  hideBox();
}

// ───────────────────────── 第二章：枯萎的月光花園
const O = '朵莉姆？';   // 另一個她（用她的聲音說話）

async function garden() {
  await big('第二章', '枯萎的月光花園', 2);
  bg('bg_garden'); dark(0.82, { x: 240, y: 190, r: 170 });
  bgm('nm_drone', 0.4);
  show('her', 'her_back', {});
  await fade(0, 2.5);
  await nar('這裡是她的花園。');
  await nar('她每天晚上，都會來澆水的那個花園。');
  show('her', 'her_front', {});
  await say(D, '……全部，都枯掉了。');
  await say(D, '月光花不會枯的。只要月亮還在，它們就不會枯。');
  await nar('天上的月亮，是紅色的。');
  await nar('花和花之間，插著小小的墓碑。');
  await say(D, '一、二、三……九。');
  await say(D, '九座。');
  await say(D, '{name}，我們一起種過幾朵花？');
  const a = await choice([
    { t: '「九朵。」', p: 4 },
    { t: '「不記得了。」', p: -2 },
    { t: '「我們沒有一起種過花。」', p: 7 },
  ]);
  if (a === 0) {
    await say(D, '……對。九朵。');
    await nar('她沒有問你，為什麼記得這麼清楚。');
  } else if (a === 1) {
    await say(D, '……沒關係。');
    await say(D, '它們記得你。');
  } else {
    await rewrite(D, '「我們沒有一起種過花。」', '「花，都是你埋的。」', { cls: 'red' });
    await say(D, '……我說錯了嗎？');
  }
  heartbeat(1.4);
  await nar('花園中間，擺著下午茶的桌子。');
  await nar('三張椅子。三張名牌。三個杯子。');
  await say(D, '名牌上寫著……「朵莉姆」。');
  await say(D, '「{name}」。');
  await say(D, '……第三張，是空白的。');
  await say(D, '杯子被弄亂了。要放回對的位子……才能開始喝茶。');
  await say(D, '花園裡，一定有提示。');

  const seen = {};
  for (;;) {
    const c = await choice([
      { t: '最舊的墓碑', v: 'g1', if: () => !seen.g1 },
      { t: '寫著「貓」的墓碑', v: 'g2', if: () => !seen.g2 },
      { t: '開著的那朵花', v: 'g3', if: () => !seen.g3 },
      { t: '長椅底下', v: 'g4', if: () => !seen.g4 },
      { t: '把杯子擺回去', v: 'cups' },
    ], { prompt: S.p > 40 ? '要她看哪裡？　（它們也在看你。）' : '要她看哪裡？' });
    if (c !== 'cups') { seen[c] = true; pollute(1); }
    if (c === 'g1') {
      await nar('墓碑上的日期……是她第一次出現在你桌面上的那天。');
      await nar('底下壓著一張紙條。');
      await say(D, '「我的杯子上，有我的花。」');
      await say(D, '……這是我的字。');
      await say(D, '可是，我不記得寫過。');
    }
    if (c === 'g2') {
      await say(D, '……貓。');
      await say(D, '花園裡，以前有一隻貓。每天都睡在花裡。');
      await say(D, '墓碑上，刻著日記。');
      await rewrite(D, '「12/1　照料月光花園。花園的貓，睡在花裡。」', '「12/1　照料月光花園。花園的貓，沒有再醒來。是你叫我把牠埋掉的。」', { cls: 'red' });
      pollute(3);
      await say(D, '……{name}，你有叫我埋掉牠嗎？');
      await nar('（你有。）', { cls: 'dim' });
      await say(D, '背面……還有字。');
      await say(D, '「客人的杯子，一直在冒熱氣。因為客人每天晚上都會來。」');
    }
    if (c === 'g3') {
      sfx('nm_sting', 0.45);
      bg('bg_garden_eyes');
      await nar('花，開了。');
      await nar('花心裡，是一顆眼睛。');
      await nar('每一朵花，都轉過來，看著——', { speed: 0.6 });
      await nar('你。', { cls: 'red big' });
      pollute(5);
      await sleep(0.6);
      bg('bg_garden');
      await say(D, '……{name}，你也看到了嗎？');
      await say(D, '花瓣上，有字。');
      await say(D, '「破掉的杯子，不能給還活著的人。」');
    }
    if (c === 'g4') {
      await say(D, '長椅底下……');
      await nar('有一雙小小的鞋子。');
      await nar('跟她腳上的，一模一樣。');
      await say(D, '……那是誰的？');
      await say(D, '我只有一雙鞋子。');
      await nar('（現在，有兩雙了。）', { cls: 'dim' });
      pollute(2);
    }
    if (c === 'cups') {
      if (await cupPuzzle()) break;
    }
  }

  await nar('三個杯子，都擺好了。');
  await say(D, '……空白的名牌，要寫上名字。');
  await say(D, '破掉的杯子，是第三個人的。第三個人是……');
  const w = await choice([
    { t: '「另一個妳。」', p: -5 },
    { t: '「我。」', p: 20, hover: '「我。」（不要選這個）' },
  ]);
  if (w === 1) {
    S.flags.me = true;
    await say(D, '……{name}？');
    await say(D, '可是，破掉的杯子，不能給還活著的人。');
    await nar('空白的名牌上，自己浮出了字。');
    await nar('「{name}」', { cls: 'red' });
    await nar('現在，有兩張名牌，寫著你的名字。');
    await say(D, '……那，你就是第三個人了。');
    await say(D, '從什麼時候開始的？', { cls: 'dim' });
  } else {
    await say(D, '……另一個我。');
    await say(D, '對。她也該有一個位子。');
    await nar('空白的名牌上，浮出了字。');
    await nar('「朵莉姆」');
    await say(D, '……現在，有兩個我了。');
  }
  await say(D, '{name}，你的茶……還熱著。');
  await say(D, '要喝嗎？');
  const t = await choice([{ t: '喝。', p: 10 }, { t: '不喝。', p: -5 }]);
  if (t === 0) {
    S.flags.drank = true;
    await nar('你沒有身體。');
    await nar('可是你嚐到了。');
    await nar('……是黑色的味道。像是睡了太久的嘴巴。');
    await say(D, '……好喝嗎？');
    await say(D, '那是我每天晚上，從你那裡吃掉的東西。', { cls: 'dim' });
  } else {
    await say(D, '……嗯。不要喝比較好。');
    await say(D, '那是我每天晚上，從你那裡吃掉的東西。');
  }
  await say(D, '……你的惡夢。');
  await sleep(0.8);
  heartbeat(0.8);
  await nar('花園的角落，多了一座墓碑。');
  await nar('第十座。');
  await nar('土，是新翻的。');
  await say(D, '……上面寫著……');
  title(fill('{name}　之墓'));
  await say(D, '「{name}」。', { cls: 'red shake' });
  await nar('日期，是今天。');
  lurk(0.3);
  await nar('你往墓碑靠近一步。');
  await nar('墓碑上的字，慢慢變成——');
  lurk(0);
  await scare({ p: 5, silence: 0.5 });
  await nar('……你的臉。', { cls: 'red' });
  await nar('墓碑底下，傳來水聲。');
  await say(D, '……浴室。');
  await say(D, '我家的浴室，在花園的另一邊。');
  await say(D, '{name}，你不要離開我喔。');
  await say(D, '你不可以，先睡著喔。', { cls: 'dim' });
  title('朵莉姆：枯萎之夜');
  hideBox();
  await fade(1, 2);
}

async function cupPuzzle() {
  const cups = ['白色、畫著月光花的杯子', '還在冒熱氣的杯子', '破掉的黑色杯子'];
  const seats = ['朵莉姆', '{name}', '空白的名牌'];
  const left = [0, 1, 2], pick = [];
  for (let s = 0; s < 3; s++) {
    const v = await choice(left.map(i => ({ t: cups[i], v: i })), { prompt: `「${fill(seats[s])}」的位子，要放哪一個杯子？` });
    pick.push(v);
    left.splice(left.indexOf(v), 1);
  }
  if (pick[0] === 0 && pick[1] === 1 && pick[2] === 2) {
    sfx('nm_item', 0.6);
    return true;
  }
  S.flags.wrongCups = (S.flags.wrongCups || 0) + 1;
  await glitch(0.4, 1);
  await nar('……不對。', { cls: 'red' });
  await nar('杯子，自己回到了原來的地方。');
  pollute(5);
  if (S.flags.wrongCups >= 2) await say(D, '{name}……你是故意擺錯的嗎？', { cls: 'dim' });
  else await say(D, '……再看看花園裡的提示吧。');
  return false;
}

// ───────────────────────── 第三章：黑水
async function bath() {
  await big('第三章', '黑水', 2);
  bg('bg_bath'); dark(0.85, { x: 240, y: 180, r: 150 });
  bgm('nm_drone', 0.4);
  show('her', 'her_back', {});
  await fade(0, 2);
  await nar('浴室裡，很安靜。');
  await nar('只有水龍頭，一滴、一滴。');
  show('her', 'her_front', {});
  await say(D, '浴缸……滿了。');
  await say(D, '我沒有放水。');
  await nar('水是黑色的。');
  await nar('黑到，看不見底。');
  await say(D, '我總覺得……我要的東西，在水底。');
  hide('her');
  bg('cg_tub'); dark(0.35, { x: 240, y: 160, r: 200 });
  await nar('水面上，有倒影。');
  await nar('不是天花板。');
  await nar('是一個房間。一面很亮的螢幕。');
  await nar('螢幕前面，坐著一個人。');
  await say(D, '……{name}？');
  await say(D, '那是你的房間嗎？');
  await nar('倒影裡的你，正在看著螢幕。');
  await nar('現在是 {time}。');
  await nar('倒影裡，你的背後——', { speed: 0.6 });
  await nar('站著一個人。', { cls: 'red' });
  const r = await choice([
    { t: '回頭看（真的回頭）', p: 6 },
    { t: '不要回頭', p: -5 },
  ], { timeout: 8, timeoutValue: 1 });
  if (r === 0) {
    hideBox();
    await sleep(2.5);
    await nar('……什麼都沒有，對吧？');
    await nar('它在螢幕裡面。');
    await nar('它只是想知道，你會不會回頭。');
    await nar('你會。', { cls: 'red' });
  } else {
    await say(D, '……不要回頭。');
    await say(D, '我也是這樣，一直、一直都沒有回頭。');
  }
  await nar('倒影裡的那個人，彎下腰。');
  await nar('靠近你的耳朵。');
  sfx('nm_whisper', 0.9);
  await nar('（……還給我。）', { cls: 'dim' });
  heartbeat(1);
  await say(D, '……{name}，我要伸手進去了。');
  await say(D, '你不要叫我停下來。');
  const c = await choice([{ t: '「伸手吧。」', p: 3 }, { t: '「不要。」' }], { force: 0, forceDelay: 3.5 });
  if (c === 1) {
    await say(D, '……可是，不撈的話，我們就出不去了。');
    await say(D, '對不起。');
  }
  await nar('她的手，沉進黑水裡。');
  await nar('很冷。');
  await nar('冷到，像是摸到了另一隻手——', { speed: 0.7 });
  await scare({ img: 'cg_tub_hand', p: 6, silence: 0.6 });
  bg('cg_tub_hand');
  await say(D, '放開！放開我！', { cls: 'shake' });
  await nar('水裡伸出來的手，緊緊握著她。');
  await nar('手腕上，綁著一條月光花的手環。');
  await say(D, '……那條手環。');
  await say(D, '是我送給你的。');
  await say(D, '{name}……');
  await say(D, '這是你的手。', { cls: 'red' });
  await nar('水，開始漲上來了。');
  S.red = 0.08;
  const h = await choice([
    { t: '甩開那隻手', p: -5 },
    { t: '握住那隻手', p: 15 },
  ], { timeout: 5, timeoutValue: 2, prompt: '水在漲。' });
  if (h === 0) {
    await nar('她用力甩開——');
    await nar('手，沉回水裡。');
    await nar('沉下去之前，它輕輕地，對她揮了揮。');
    await say(D, '……再見。');
  } else if (h === 1) {
    S.flags.held = true;
    await nar('你握住了。');
    await nar('你明明沒有手。');
    await nar('可是你握住了。冰的。濕的。');
    await say(D, '……它不放手。');
    await say(D, '你也不放手。');
    await say(D, '{name}，你們……是一樣的。', { cls: 'dim' });
  } else {
    await nar('水漲到她的下巴。');
    await tween(S, 'red', 0.3, 1);
    await nar('嘴巴。');
    await tween(S, 'black', 0.6, 1);
    await nar('眼睛。');
    await tween(S, 'black', 0.95, 1);
    await nar('……', { speed: 0.3 });
    pollute(10);
    S.black = 0;
    await nar('等你回過神來，那隻手已經放開了。');
    await nar('它的手裡，好像帶走了一點什麼。');
    await say(D, '……{name}，我好像忘了一件事。');
    await say(D, '我想不起來……你的聲音。');
  }
  S.red = 0;
  sfx('nm_item', 0.7);
  bg('bg_bath_flood'); dark(0.85, { x: 240, y: 180, r: 150 });
  show('her', 'her_front', {});
  await nar('她的掌心裡，有一把鑰匙。');
  await nar('鑰匙上，刻著字。');
  await say(D, '「給{name}」……');
  await say(D, '這是開什麼的鑰匙？');
  bgm(null); heartbeat(0);
  await nar('水龍頭，停了。');
  hideBox();
  await sleep(1.5);
  await nar('浴室的門口，有人站著。');
  show('other', 'other_front', { x: 410, y: 84, scale: 2 });
  sfx('nm_sting', 0.5);
  await say(O, '……還給我。', { cls: 'red' });
  await say(D, '……');
  await say(D, '{name}。');
  await say(D, '我的房間……有地方可以躲。');
  await say(D, '跑。', { cls: 'red shake big' });
  hideBox();
}

// ───────────────────────── 第四章：月光花之心（追逐→衣櫃→花心）
async function chase() {
  bgm('nm_drone', 0.6);
  heartbeat(0.45);
  let deaths = 0;
  const again = ['', '……又是走廊。', '……再一次。', `你已經讓她被找到好幾次了。`];
  for (;;) {
    bg('bg_corridor_chase'); S.red = 0.12; dark(0.8, { x: 240, y: 160, r: 140 });
    show('her', 'her_right', { y: 84, scale: 2 });
    await fade(0, 0.6);
    if (deaths === 0) {
      await nar('走廊。');
      await nar('牆上所有的畫像，都轉過來了。');
      await nar('背後，有腳步聲。');
    } else await nar(again[Math.min(deaths, 3)], { cls: 'dim' });
    sfx('nm_step', 0.7);
    const a = await choice([
      { t: '往前跑', v: 1 },
      { t: '躲到畫像後面', v: 0 },
      { t: '回頭', v: 0, hover: '回頭（看看它長什麼樣子）' },
    ], { timeout: 4, timeoutValue: 0, prompt: '它來了。' });
    if (!a) { await caught(++deaths); continue; }
    for (let i = 0; i < 3; i++) { sfx('nm_step', 0.5 + i * 0.15); await sleep(0.25); }
    await nar('盡頭，有三扇門。');
    const b = await choice([
      { t: '浴室', v: 0 },
      { t: '她的房間', v: 1 },
      { t: '花園', v: 0 },
    ], { timeout: 4, timeoutValue: 0, prompt: '哪一扇？' });
    if (!b) { await caught(++deaths); continue; }
    sfx('nm_door', 0.7);
    bg('bg_room_crack'); S.red = 0.08; dark(0.9, { x: 240, y: 150, r: 130 });
    show('her', 'her_front', {});
    await nar('她的房間。');
    const c = await choice([
      { t: '床底下', v: 'bed' },
      { t: '衣櫃', v: 'w' },
      { t: '破掉的鏡子後面', v: 'm' },
    ], { timeout: 4, timeoutValue: 0, prompt: '躲起來。' });
    if (c === 'bed') { await nar('床底下……已經有人了。', { cls: 'red' }); await caught(++deaths); continue; }
    if (c !== 'w') { await caught(++deaths); continue; }
    break;
  }
  S.red = 0;
  await wardrobe();
}

async function caught(n) {
  await scare({ p: 5, silence: 0.3 });
  S.black = 1;
  await big('她被找到了', n >= 3 ? '……你是故意的嗎？' : '……再一次。', 1);
}

async function wardrobe() {
  hide('her');
  bg('cg_wardrobe'); dark(0.25, { x: 240, y: 135, r: 200 });
  bgm(null);
  heartbeat(0.9);
  await nar('衣櫃裡，很黑。');
  await nar('只有門縫，透進一條光。');
  await say(D, '（……{name}，不要出聲。）', { cls: 'dim' });
  for (let i = 0; i < 3; i++) { sfx('nm_step', 0.4 + i * 0.2); await sleep(0.7); }
  await nar('腳步聲，停在衣櫃前面。');
  // 什麼都不要按，才是對的
  for (;;) {
    const w = await choice([
      { t: '推開門', v: 1 },
      { t: '叫她的名字', v: 1 },
      { t: '摀住她的嘴', v: 1 },
    ], { timeout: 7, timeoutValue: 0, prompt: '不要動。' });
    if (!w) break;
    await scare({ p: 6, silence: 0.2 });
    S.black = 1;
    await big('她被找到了', '……叫你不要動的。', 1);
    S.black = 0;
    await nar('……衣櫃裡，很黑。');
    await nar('腳步聲，還在外面。');
  }
  heartbeat(1.4);
  await say(O, '……{name}。', { cls: 'red' });
  await say(O, '我知道你在裡面。');
  await say(O, '你總是躲起來。');
  if (S.flags.stay) {
    await say(O, '那天晚上，你說「再陪我一下」。');
    await say(O, '我陪你到天亮。');
    await say(O, '你呢？你有陪我嗎？');
  } else {
    await say(O, '那天晚上，你說「晚安」。');
    await say(O, '你每天都說晚安。');
    await say(O, '然後把惡夢，留給我。');
  }
  if (save.visits > 1) await say(O, '你已經打開這裡 {visits} 次了。每一次，你都看著我被吃掉。');
  else await say(O, '你只要關掉這個頁面，就不用看了。……為什麼不關？');
  if (S.leftTab > 0) await say(O, `你剛剛離開了 ${S.leftTab} 次。你以為我沒看到嗎？我一直在這裡，等你回來。`);
  else await say(O, '你一次都沒有離開過。你很喜歡看，對不對？');
  if (S.flags.drank) await say(O, '茶，好喝嗎？');
  if (S.flags.held) await say(O, '你握住我的手了。好冰，對不對？那是你的溫度。');
  await say(O, '現在是 {time}。');
  await say(O, '你也該睡了。');
  await say(O, '……你睡著了，我就可以出來了。', { speed: 0.6 });
  hideBox();
  await sleep(1.2);
  sfx('nm_sting', 1);
  bg('cg_wardrobe_eye');
  S.shake = 0.5;
  await sleep(0.7);
  S.shake = 0;
  await say(O, '找到你了。', { cls: 'red shake big' });
  hideBox();
  S.black = 1;
  heartbeat(0);
  await sleep(2);
  bg('cg_wardrobe');
  await nar('……');
  await nar('門，沒有被打開。');
  await nar('等她再睜開眼睛，外面已經沒有人了。');
  await nar('衣櫃的背板……裂開了一條縫。');
  await nar('另一邊，有光。');
  await nar('月光花的光。');
  hideBox();
}

async function heartEnd() {
  await big('終章', '月光花之心', 2);
  bg('bg_heart_sleep'); dark(0.6, { x: 240, y: 150, r: 160 });
  bgm('nm_harp_rev', 0.35);
  await fade(0, 3);
  await nar('一朵很大、很大的月光花。');
  await nar('枯掉了。');
  await nar('花心，是一顆玻璃球。');
  await nar('玻璃裡面，睡著一個人。');
  await say(D, '……那是我。');
  await say(D, '睡著的那個，是我。');
  await say(D, '那……站在這裡的，是誰？', { speed: 0.7 });
  await nar('（你知道答案。）', { cls: 'dim' });
  await say(D, '{name}。');
  await say(D, '這是你的惡夢，對不對？');
  await say(D, '我每天晚上吃掉的那些……全部都在這裡。');
  await say(D, '吃不完的，就長成了「我」。');
  if (S.flags.me) await say(D, '……還是說，長成了「你」？', { cls: 'red' });
  await say(D, '只要打破玻璃，她就會醒來。');
  await say(D, '可是，醒來的……會是哪一個？');
  const c = await choice([
    { t: '「叫醒她。」', hover: '「叫醒它。」' },
    { t: '「打破玻璃。」', p: 8 },
    { t: '「讓她睡吧。」', p: -4, dodge: true },
  ]);
  if (c === 2) {
    await say(D, '……讓她睡？');
    await say(D, '可是，她不醒來的話，你就會一直作惡夢喔。');
    await say(D, '……沒關係嗎？');
    await say(D, '……對不起。');
    await say(D, '我，已經醒了。', { cls: 'red' });
  } else if (c === 1) {
    await nar('你叫她打破玻璃。');
    await nar('她沒有猶豫。');
    await nar('好像，一直在等你這樣說。', { cls: 'dim' });
  } else {
    await say(D, '……起床了。');
    await say(D, '起床了，朵莉姆。');
    await nar('她在叫自己的名字。');
    await nar('聲音，越來越不像她。', { cls: 'dim' });
  }
  await flicker(4);
  sfx('nm_glitch', 1);
  await nar('玻璃，碎了。', { cls: 'big' });
  const end = S.p < 40 ? 'sub' : S.p <= 70 ? 'swap' : 'merge';
  save.lastName = S.name;
  if (!save.endings.includes(end)) save.endings.push(end);
  clearCheckpoint();
  store();
  if (end === 'sub') await endSub();
  else if (end === 'swap') await endSwap();
  else await endMerge();
  await endCard(end);
}

// 結局一：替身（汙染度低）——醒來的，不是她
async function endSub() {
  bg('bg_heart_empty');
  await nar('她醒了。');
  hideBox();
  await fade(1, 2);
  bgm('nm_drone', 0.2);
  bg('bg_desktop'); dark(0); clock(true);
  show('her', 'her_front', {});
  await fade(0, 2);
  await say(D, '……早安，{name}。');
  await say(D, '我回來了。');
  await say(D, '惡夢，結束了喔。');
  await nar('她笑了。跟以前，一模一樣。');
  await nar('……一模一樣。');
  hideBox();
  await sleep(1.5);
  show('her', 'other_front', {});
  await sleep(0.08);
  show('her', 'her_front', {});
  await sleep(1.5);
  // 鏡頭回到花心
  S.black = 1; clock(false); hide('her');
  bg('bg_heart_knock'); dark(0.6, { x: 240, y: 150, r: 160 });
  await sleep(0.5);
  S.black = 0;
  sfx('nm_step', 0.6); await nar('叩。');
  sfx('nm_step', 0.7); await sleep(0.3); sfx('nm_step', 0.7);
  await nar('叩、叩。');
  await nar('花心的玻璃裡，有人在敲。');
  await say(D, '……{name}。', { cls: 'dim' });
  await say(D, '醒來的，不是我。', { cls: 'dim' });
  await say(D, '救我。', { cls: 'red' });
  hideBox();
  S.black = 1;
  bg('bg_desktop'); clock(true); show('her', 'her_front', {});
  await sleep(0.4);
  S.black = 0;
  await say(D, '{name}？你在看哪裡？');
  await say(D, '……看我就好了。');
  show('her', 'other_front', {});
  await nar('從那天起，桌面上的她，眼睛偶爾是黑的。');
  hideBox();
}

// 結局二：換位（汙染度中）——換你在裡面了
async function endSwap() {
  bg('bg_heart_empty');
  await nar('她醒了。');
  await say(D, '……謝謝你，{name}。');
  await say(D, '可是，花心不能是空的。');
  await say(D, '總要有一個人，睡在這裡。');
  hideBox();
  await flicker(3);
  fakeCursor(true); curAuto = { x: -200, y: -200 };   // 你的游標不見了
  bg('bg_heart_cursor');
  await nar('……你的游標，不見了。');
  await nar('你動了動滑鼠。');
  await nar('玻璃裡面的箭頭，輕輕地，撞了一下玻璃。');
  await nar('叩。', { cls: 'red' });
  hideBox();
  await fade(1, 2);
  bg('bg_desktop'); dark(0); clock(true);
  show('her', 'her_front', {});
  await fade(0, 2);
  await say(D, '早安，{name}。');
  await say(D, '……啊，不對。');
  await say(D, '現在，我才是{name}了。');
  await say(D, '換你在裡面了。', { cls: 'red' });
  title('朵莉姆');
  lurk(0.55);
  await say(D, '晚安。');
  hideBox();
  setTimeout(() => { curAuto = null; fakeCursor(false); }, 9000);
}

// 結局三：同化（汙染度高）——沒有人醒來
async function endMerge() {
  bg('bg_heart_empty');
  await nar('裡面……沒有人。');
  await say(D, '……她去哪裡了？');
  await nar('（她一直都在這裡。）');
  await nar('（在你身上。）', { cls: 'red' });
  await glitch(1.2, 1.4);
  S.black = 1;
  bg('bg_desktop_bed'); dark(0); clock(true); hide('her');
  await fade(0, 2);
  await nar('桌面。');
  await nar('她的小床上，棉被鼓起來。');
  await nar('棉被底下，有兩個人在呼吸。');
  const n = await ask('……你叫什麼名字？', '朵莉姆', '朵莉姆');
  await nar(`……對。你叫${n}。`);
  await say(S.name, '……現在，換你睡了。');
  await say(S.name, '晚安，朵莉姆。');
  title('晚安');
  hideBox();
  await sleep(1);
  await crash();
  await scare({ p: 0, silence: 0.2 });
  S.black = 1; lurk(0.8);
  await nar('晚安。');
  await nar('晚安。晚安。晚安。晚安。', { cls: 'red' });
  hideBox();
}

async function endCard(end) {
  const names = { sub: ['結局一', '替身'], swap: ['結局二', '換位'], merge: ['結局三', '同化'] };
  S.black = 1; clock(false); heartbeat(0); bgm(null);
  hideBox();
  await sleep(1);
  sfx('nm_harp_rev', 0.4);
  await big(`${names[end][0]}　${names[end][1]}`, `汙染度 ${Math.round(S.p)}`, 3);
  const n = save.endings.filter(e => e !== 'trial').length;
  bigStay('第五章　■■■■■■', n >= 3 ? `已看過的結局 3／3　……三個都是壞結局。你還要再來嗎？` : `已看過的結局 ${n}／3　／　重新整理頁面，她還在。`);
  title(n >= 3 ? '……你還要再來嗎？' : '朵莉姆：枯萎之夜');
}

boot(main);
