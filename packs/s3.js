/* == data/season3.js == */
/* data/season3.js — メインストーリー シーズン3「The Missing Word」(すべて 英語 · 英検2級〜準1級)
 * S3.cases[] = { id, city, img, title, icon, col, sub, people: {id: {n, job, img, v: 声}}, intro/outro: [[だれ, ポーズ, セリフ]],
 *   spots: [{ kind: 'read'|'listen', type, title, who?, text: [段落], table?, q: [[問, '正解|誤|誤|誤', 解説]], clue }],
 *   sci: { t, txt, q }, who: 犯人id, whoExp: {id: ちがう 理由}, ev: [[手がかり, 正しいか]], word: { s: 書きかえられた 文, bad, good, exp }, card, lesson,
 *   words: ['英語|日本語|変化形(,区切り)'], report: { p, m: 模範, k: [入れたい 語] } }
 * 声の 役: H=Haru R=Rio D=Koradon K=Korarin S=Shiro E=Echo N=ナレーター W/M=米 女/男 BW/BM/BF=英 女/男/男2 (tools/gen_voice.py の VOICE)
 * カードの 頭文字: L-I-S-T-E-N
 */
const S3 = {
  title: 'The Missing Word',
  prologue: [
    ['nar', '', 'One rainy morning, a silver envelope arrived at Haru\'s detective office. It came from the World Library, the oldest library on Earth.'],
    ['kr', 'card', 'Listen to this. "Dear detectives, someone is stealing our words. Not whole books. Not whole pages. Just one word at a time."'],
    ['rio', 'surprised', 'Only one word? That doesn\'t sound so bad.'],
    ['haru', 'thinking', 'Think about it, Rio. "Do not open the door" and "Do open the door." One small word can change everything.'],
    ['shiro', '', 'I know how it feels to steal words. I used to do it, too. But this is different. This person isn\'t erasing words. This person is replacing them.'],
    ['kd', 'worried', 'The library has sent us six letters from six cities. In every city, something has gone wrong because of one changed word.'],
    ['kr', 'strict', 'The people there don\'t speak Japanese, of course. So this time, we will read, listen, and think in English.'],
    ['haru', 'serious', 'Then let\'s begin with the first letter. It is from London, and it is about a clock that tells lies.'],
  ],
  cases: [
    // ───────────────────────── 1. LONDON ─────────────────────────
    { id: 'london', city: 'London', img: 'assets/img/world/cities/london.webp', icon: '🕰', col: '#7a5a2a', title: 'The Clock That Lied', sub: 'Pendulums and time',
      people: {
        hale: { n: 'Mr. Hale', job: 'Clock keeper', img: 'assets/img/lab/sus_pendulum_d.webp', v: 'BM' },
        grant: { n: 'Ms. Grant', job: 'Tour guide', img: 'assets/img/world/witness/guide.webp', v: 'BW' },
        leo: { n: 'Leo', job: 'Backpacker', img: 'assets/img/world/witness/traveler.webp', v: 'M' },
        khan: { n: 'Mr. Khan', job: 'Café owner', img: 'assets/img/lab/sus_circuit_a.webp', v: 'BF' },
      },
      intro: [
        ['nar', '', 'The old tower clock in Mill Square had been correct for one hundred and sixty years. Then, last Monday, it began to run slow.'],
        ['hale', '', 'Thank goodness you are here. My clock loses exactly two seconds every day. Two seconds may sound small, but trains, schools, and shops all trust this clock.'],
        ['rio', 'thinking', 'Is it broken? Maybe it\'s just old and tired.'],
        ['hale', '', 'I checked every wheel and every spring, young man. Nothing is broken. But something is missing.'],
        ['haru', 'serious', 'Something is missing... May we look around the tower and talk to people in the square?'],
        ['kd', 'point', 'Read carefully, detectives! Tap the words with dots under them if you need help.'],
      ],
      spots: [
        { kind: 'read', type: 'Logbook', title: 'The clock keeper\'s logbook',
          text: ['A pendulum is the heart of this clock. It is four meters long, and each swing takes exactly two seconds. If the pendulum becomes even slightly longer, it swings more slowly and the clock loses time.',
            'I adjust the clock in a very old-fashioned way. I keep a small pile of old pennies on top of the pendulum. Adding a penny lifts the center of the weight a little, so the pendulum acts as if it were shorter. As a result, the clock gains 0.4 seconds a day. Taking a penny away has the opposite effect.',
            'Sunday: Ten pennies on the pendulum. The clock was perfect. Monday: The clock was two seconds slow. I was too busy to count the pennies. Tuesday: Four seconds slow. This cannot be an accident.'],
          q: [['What happens to the clock when a penny is added?', 'It runs a little faster.|It stops for a moment.|It becomes four meters longer.|It runs a little slower.', 'Each penny makes the clock gain 0.4 seconds a day, so it runs faster.'],
            ['The clock loses two seconds a day. How many pennies were probably taken?', 'Five|Two|Four|Ten', 'One penny is 0.4 seconds. 0.4 × 5 = 2.0 seconds.'],
            ['Why did Mr. Hale not find the cause on Monday?', 'He did not have time to count the coins.|He was away from London.|He thought the clock was correct.|He had lost his logbook.', '"I was too busy to count the pennies."']],
          clue: 'Five old pennies are missing from the pendulum.' },
        { kind: 'listen', type: 'Interview', title: 'Ms. Grant, the tour guide', who: 'grant',
          text: ['I take visitors up the tower every afternoon at three. Last Sunday, my group was small, only four people. We climbed all three hundred steps to the clock room.',
            'Most of them took photographs and came straight back down. But one young man stayed behind to read the little sign next to the pendulum. When he finally came down, he looked delighted, and something in his pocket was making a noise, like metal hitting metal.',
            'The strange thing is that sign. I have read it aloud a thousand times, but on Sunday I noticed that it looked different. I just couldn\'t say how.'],
          q: [['What did the young man do after the others left?', 'He read a sign in the clock room.|He took more photographs.|He asked Ms. Grant a question.|He repaired the pendulum.', '"One young man stayed behind to read the little sign."'],
            ['What did Ms. Grant notice when he came down?', 'A sound was coming from his pocket.|He had hurt his hand on the metal.|He was carrying a broken camera.|He looked angry about something.', 'Something in his pocket was making a noise, like metal hitting metal.'],
            ['What does Ms. Grant say about the sign?', 'Something about it had changed.|It was stolen on Sunday.|She had never read it before.|It was written by Mr. Hale.', 'She says it looked different, but she couldn\'t say how.']],
          clue: 'On Sunday, a young man left the clock room with something metal in his pocket.' },
        { kind: 'read', type: 'Message board', title: 'Notes on the café wall',
          text: ['CAFÉ RULE: No old coins, please! On Monday, a cheerful traveler tried to pay for his tea with five large brown pennies from 1937. They are beautiful, but I cannot accept them. British people stopped using that kind of penny in 1971. — Mr. Khan',
            'TO THE CAFÉ OWNER: Sorry about the coins! I thought they were free souvenirs. I found them in the tower next to a sign that said "Please take a penny." What a generous city! I am staying at the Riverside Hostel until Friday. — L.',
            'LOST: One gray umbrella, left on the 3 p.m. tower tour on Sunday. Please call Ms. Grant.'],
          q: [['Why did Mr. Khan refuse the coins?', 'They are no longer used as money.|They were not real.|They were too heavy.|They belonged to Ms. Grant.', 'That kind of penny stopped being used in 1971.'],
            ['Why did L. take the coins?', 'He believed they were gifts for visitors.|He wanted to stop the clock on purpose.|He needed money to pay for a hotel.|He was asked to take them and clean them.', 'He "thought they were free souvenirs" because of the sign.'],
            ['Where can L. be found this week?', 'At a hostel by the river|In the clock tower|At the train station|At Mr. Khan\'s home', 'He is staying at the Riverside Hostel until Friday.']],
          clue: 'A traveler called "L." had exactly five old pennies. A sign told him to take them.' },
      ],
      sci: { t: 'Why does a longer pendulum swing more slowly?', txt: ['The time of one swing depends only on the length of the pendulum. It does not depend on how heavy the weight is, or how wide the swing is.', 'If you make a pendulum four times longer, each swing takes twice as long. This is why some metal clocks run slow in summer: heat makes the metal rod a little longer.'],
        q: [['What decides the time of one swing?', 'The length of the pendulum|The weight of the pendulum|The color of the pendulum|The width of the swing', 'Only the length matters.'],
          ['A pendulum swings once in one second. If you make it four times longer, one swing takes…', 'two seconds.|four seconds.|half a second.|one second.', 'Four times longer → twice the time.']] },
      who: 'leo', whoExp: { hale: 'Mr. Hale loves the clock and asked for our help. He had no reason to take the pennies.', grant: 'Ms. Grant went back down with the other visitors. She did not have the coins.', khan: 'Mr. Khan refused the coins. He never climbed the tower.' },
      ev: [['He tried to pay with five old pennies on Monday.', 1], ['He stayed behind in the clock room on Sunday.', 1], ['He left a gray umbrella on the tour.', 0], ['He said the clock was beautiful.', 0]],
      word: { s: 'Please take a penny.', bad: 'take', good: 'leave', opts: 'leave|take|find|paint', exp: 'The real sign said, "Please leave a penny." Visitors used to leave coins to help repair the tower. One changed word turned a gift into a theft.' },
      outro: [
        ['leo', '', 'I\'m so sorry! I really thought they were souvenirs. Here, all five of them. Please put them back.'],
        ['hale', '', 'You are honest, and you read the sign. That is not a crime. But who changed the sign?'],
        ['rio', 'found', 'Haru, look! There was a silver card behind the sign.'],
        ['kr', 'card', '"Little words are easy to steal. — The Echo." ...The Echo? Who is that?'],
        ['haru', 'thinking', 'Someone who enjoys watching us trust every word we read. Let\'s open the next letter.'],
      ],
      card: 'Little words are easy to steal.', lesson: 'Read every word. Small words like "not", "leave", and "below" carry big meanings.',
      words: ['pendulum|ふりこ', 'adjust|調整する', 'old-fashioned|昔ながらの', 'opposite|反対の', 'effect|効果・影響', 'accident|事故・偶然', 'delighted|大喜びの', 'refuse|断る|refused', 'accept|受け取る・受け入れる', 'souvenir|おみやげ', 'generous|気前の よい', 'traveler|旅行者', 'hostel|安い 宿', 'gain|(時計が) 進む・得る', 'depend|〜で 決まる・頼る', 'lose|(時計が) おくれる・失う|loses,lost'],
      report: { p: 'Explain why the clock was slow. Use 2 or 3 sentences.', m: 'The clock was slow because a traveler took five pennies from the pendulum. He was not a thief. A changed sign told him to take the coins.', k: ['because', 'pennies', 'sign'] } },

    // ───────────────────────── 2. PARIS ─────────────────────────
    { id: 'paris', city: 'Paris', img: 'assets/img/world/cities/paris.webp', icon: '🌹', col: '#b0406a', title: 'The Rose That Changed Color', sub: 'Acids, alkalis, and plant colors',
      people: {
        claire: { n: 'Claire', job: 'Painting expert', img: 'assets/img/lab/sus_pendulum_c.webp', v: 'BW' },
        hugo: { n: 'Hugo', job: 'Cleaner', img: 'assets/img/lab/sus_plant_c.webp', v: 'M' },
        petit: { n: 'Mr. Petit', job: 'Night guard', img: 'assets/img/lab/sus_circuit_c.webp', v: 'BM' },
        nadia: { n: 'Nadia', job: 'Café worker', img: 'assets/img/lab/sus_dissolve_a.webp', v: 'W' },
      },
      intro: [
        ['nar', '', 'In a small museum near the river Seine, there was a famous picture called "The Violet Rose." On Thursday morning, the rose was no longer violet. It was green.'],
        ['claire', '', 'Nobody painted over it. I looked through my microscope. It is the same ink, on the same paper, but the color has changed!'],
        ['rio', 'surprised', 'A flower that changes color by itself? Is it magic?'],
        ['haru', 'thinking', 'I don\'t think so. Claire, what was the ink made from?'],
        ['claire', '', 'That is what makes it special. The artist made her ink from red cabbage, about two hundred years ago.'],
        ['kd', 'hint', 'Red cabbage! I remember that from your science lessons. Let\'s collect the facts.'],
      ],
      spots: [
        { kind: 'read', type: 'Museum guidebook', title: 'About "The Violet Rose"',
          text: ['Élise Morel painted "The Violet Rose" in 1824. She was too poor to buy expensive paint, so she boiled vegetables and flowers from her garden and used the liquid as ink. The violet color in this picture comes from red cabbage.',
            'Plant inks are beautiful but delicate. Strong sunlight makes them pale. Water makes them spread. Most surprisingly, some of them react to other chemicals. Lemon juice, which is an acid, turns cabbage ink pink. Baking soda, which is an alkali, turns it blue or green.',
            'For this reason, the picture is kept in a dark, dry room, and the glass in front of it must be cleaned with a dry cloth only.'],
          q: [['Why did the artist use vegetables?', 'She could not afford normal paint.|She disliked the color violet.|She was told to do so by a museum.|She wanted to sell vegetables.', '"She was too poor to buy expensive paint."'],
            ['What would turn the ink green?', 'Baking soda|Lemon juice|Sunlight|Cold air', 'An alkali such as baking soda turns it blue or green.'],
            ['How should the glass be cleaned?', 'With a dry cloth|With warm water|With lemon juice|With a wet brush', '"Cleaned with a dry cloth only."']],
          clue: 'The violet ink turns green when it touches an alkali, such as baking soda.' },
        { kind: 'listen', type: 'Interview', title: 'Mr. Petit, the night guard', who: 'petit',
          text: ['It was a quiet night, as usual. I walk through every room once an hour. At ten o\'clock, the rose was violet. I am sure, because I always say good night to it.',
            'At eleven, Hugo was cleaning the room. He is a hard worker, and he had a new spray bottle. He told me that he had made the cleaning water himself, following the instructions on the wall. It smelled of nothing at all.',
            'Nadia from the café also came by at half past eleven with some lemon tea for me. She did not enter the room. When I passed again at midnight, the lights were already off, so I could not see the picture.'],
          q: [['When was the rose certainly still violet?', 'At ten o\'clock|At eleven o\'clock|At half past eleven|At midnight', 'He saw it at ten and said good night to it.'],
            ['What did Hugo say about the cleaning water?', 'He made it by following instructions.|He bought it from Nadia.|He used only plain water.|He had used it for many years.', '"He had made the cleaning water himself, following the instructions on the wall."'],
            ['Why could Mr. Petit not see the picture at midnight?', 'The room was dark.|The door was locked.|He was drinking tea.|Hugo had moved it.', 'The lights were already off.']],
          clue: 'Between ten and midnight, Hugo cleaned the room with homemade cleaning water.' },
        { kind: 'read', type: 'Notice', title: 'Instructions in the cleaning room',
          text: ['HOW TO CLEAN THE MUSEUM. Floors: Use warm water and a little soap. Windows: Mix one spoon of baking soda with one liter of water. Spray, wait for one minute, and wipe.',
            'Picture glass: Always use soda water. Spray gently around the edges of the frame.',
            'A note from Nadia: The café has run out of baking soda! Did someone borrow our box on Wednesday? I need it for Friday\'s cakes. Please return it to the kitchen.',
            'Shopping list for the café: 20 lemons, 2 kilos of sugar, butter, and baking soda.'],
          q: [['According to the notice, how should picture glass be cleaned?', 'With soda water|With soap|With lemon juice|With a dry cloth', 'The notice says, "Always use soda water." But is that right?'],
            ['What problem does Nadia have?', 'Something from the kitchen is missing.|Her cakes were eaten by a guard.|She broke a spray bottle by accident.|She bought too many lemons on Friday.', 'The box of baking soda is gone.'],
            ['Which two texts do not agree with each other?', 'The guidebook and the notice|The notice and the shopping list|The guidebook and Nadia\'s note|The shopping list and Nadia\'s note', 'The guidebook says "dry cloth only," but the notice says "always use soda water."']],
          clue: 'The notice tells cleaners to use soda water on picture glass. The guidebook says the opposite.' },
      ],
      sci: { t: 'Colors that show acids and alkalis', txt: ['Red cabbage juice is a natural indicator. In an acid, such as lemon juice or vinegar, it turns red or pink. In a neutral liquid, such as pure water, it stays violet. In an alkali, such as baking soda water, it turns blue or green.', 'If you add just enough acid to an alkali, the two cancel each other. This is called neutralization.'],
        q: [['Cabbage juice turned pink. The liquid was probably…', 'vinegar.|pure water.|baking soda water.|salt water.', 'Vinegar is an acid.'],
          ['What could bring the green rose back to violet?', 'A very small amount of a weak acid|A larger amount of baking soda|A few hours of strong sunlight|A spoonful of hot soap water', 'A weak acid would cancel the alkali. Experts can do this very carefully.']] },
      who: 'hugo', whoExp: { claire: 'Claire knows how delicate the ink is. She would never use soda.', petit: 'Mr. Petit only walked past. He did not clean anything.', nadia: 'Nadia had lemons, which would turn the ink pink, not green. And she did not enter the room.' },
      ev: [['He sprayed homemade cleaning water that night.', 1], ['Baking soda disappeared from the café kitchen on Wednesday.', 1], ['He drank lemon tea with the guard.', 0], ['He looked at the ink through a microscope.', 0]],
      word: { s: 'Always use soda water.', bad: 'Always', good: 'Never', opts: 'Never|Always|Often|Sometimes', exp: 'The real notice said, "Never use soda water." Hugo did exactly what the wall told him to do.' },
      outro: [
        ['hugo', '', 'I followed the instructions perfectly! I thought I was doing a good job.'],
        ['claire', '', 'You were, Hugo. The instructions were wrong. Don\'t worry. With a tiny drop of weak acid, I can save most of the color.'],
        ['shiro', '', 'There is another silver card, under the notice.'],
        ['kr', 'card', '"I only say what people like to hear. — The Echo."'],
        ['haru', 'serious', 'Two texts disagreed, and nobody checked. When two sources say different things, a detective has to stop and ask why.'],
      ],
      card: 'I only say what people like to hear.', lesson: 'When two sources disagree, stop and check. Do not simply trust the one on the wall.',
      words: ['delicate|こわれやすい・せんさいな', 'pale|色が うすい', 'react|反応する|reacts', 'chemical|化学物質', 'acid|酸', 'alkali|アルカリ', 'afford|買う よゆうが ある', 'instruction|指示・説明', 'spray|ふきかける', 'wipe|ふく', 'expert|専門家', 'microscope|けんび鏡', 'indicator|指示薬', 'neutral|中性の', 'cancel|打ち消す', 'liquid|液体'],
      report: { p: 'Explain why the rose turned green. Use 2 or 3 sentences.', m: 'The rose turned green because the cleaner used soda water. The ink was made from red cabbage, and it changes color in an alkali. He used soda water because the notice was wrong.', k: ['because', 'ink', 'soda'] } },

    // ───────────────────────── 3. NAIROBI ─────────────────────────
    { id: 'nairobi', city: 'Nairobi', img: 'assets/img/world/cities/nairobi.webp', icon: '🐘', col: '#a07a2a', title: 'The Empty Water Hole', sub: 'Wildlife, water, and food chains',
      people: {
        amina: { n: 'Amina', job: 'Head ranger', img: 'assets/img/world/witness/airport.webp', v: 'W' },
        joseph: { n: 'Joseph', job: 'Safari driver', img: 'assets/img/world/witness/hotel.webp', v: 'M' },
        wells: { n: 'Dr. Wells', job: 'Scientist', img: 'assets/img/lab/sus_plant_b.webp', v: 'BM' },
        kito: { n: 'Kito', job: 'Volunteer', img: 'assets/img/lab/sus_pendulum_b.webp', v: 'BF' },
      },
      intro: [
        ['nar', '', 'It was the middle of the dry season. For ten years, elephants had come to the same water hole every evening. Last week, they stopped coming.'],
        ['amina', '', 'Look at it. The water hole is almost empty. In the dry season, the animals depend on it completely.'],
        ['rio', 'surprised', 'Poor elephants! How much water do they need?'],
        ['amina', '', 'A large elephant can drink more than one hundred liters a day. We bring the water up from deep under the ground with a pump.'],
        ['haru', 'thinking', 'So either the pump is broken, or the water is going somewhere else.'],
        ['kd', 'point', 'Let\'s read the records. Numbers can talk, if you know how to listen!'],
      ],
      spots: [
        { kind: 'read', type: 'Science report', title: 'Dr. Wells\'s animal count',
          text: ['I count the animals at the water hole every evening. The table shows this week\'s numbers.',
            'The number of elephants began to fall on Thursday. Zebras and antelopes left soon after them. By Saturday, the lions had moved away as well, because there was nothing left for them to hunt. This shows how closely living things are connected: when the water disappears, grass-eating animals leave, and then meat-eating animals follow.',
            'I tested the water on Friday. It was clean and safe. The animals did not leave because the water was bad. They left because there was not enough of it.'],
          table: [['', 'Wed.', 'Thu.', 'Fri.', 'Sat.'], ['Elephants', '42', '30', '12', '0'], ['Zebras', '85', '80', '41', '9'], ['Lions', '6', '6', '5', '0'], ['Water level', '100%', '70%', '38%', '10%']],
          q: [['Which animals began to leave first?', 'Elephants|Lions|Zebras|They all left on the same day.', 'Elephants fell from 42 to 30 on Thursday, a much bigger change than the zebras.'],
            ['Why did the lions leave?', 'The animals they hunted had gone.|The water was dirty.|The rangers moved them.|They were afraid of elephants.', '"There was nothing left for them to hunt."'],
            ['What did the water test show?', 'The water was safe to drink.|The water was too warm.|The water had chemicals in it.|The water was full of plants.', '"It was clean and safe."']],
          clue: 'The water level has been falling since Thursday, but the water itself is clean.' },
        { kind: 'listen', type: 'Interview', title: 'Joseph, the safari driver', who: 'joseph',
          text: ['I drive past the pump house twice a day, early in the morning and just after sunset. The pump makes a deep humming sound. You can hear it from the road.',
            'Until last Wednesday, I heard it every evening. But since Thursday, the evenings have been silent. In the mornings, it works as usual, so the machine itself cannot be broken.',
            'I thought it was strange, because the pump has a battery. The solar panels charge it during the day so that the pump can keep running all night. That is when the big animals come, you see. They like to drink when it is cool.'],
          q: [['What is different since Thursday?', 'The pump is silent in the evening.|The pump is louder than before.|The road is closed at night.|The solar panels are gone.', '"Since Thursday, the evenings have been silent."'],
            ['Why does Joseph think the pump is not broken?', 'It still works in the mornings.|It is brand-new.|He repaired it himself.|Amina told him so.', 'It works as usual in the mornings.'],
            ['Why is the pump needed at night?', 'Large animals drink when it is cool.|Electricity is cheaper at night.|The water is cleaner at night.|The rangers sleep during the day.', '"That is when the big animals come."']],
          clue: 'The pump is not broken. Someone has been turning it off every evening since Thursday.' },
        { kind: 'read', type: 'Work schedule', title: 'The pump house wall',
          text: ['EVENING DUTY THIS MONTH. Until Wednesday: Amina. From Thursday: Kito (new volunteer, welcome!). Duties: Check the battery, close the gate, and follow the note on the pump.',
            'NOTE ON THE PUMP: Turn the pump off at sunset.',
            'KITO\'S DIARY: Thursday. My first evening alone! I was nervous, but I did everything on the list. The battery was full. I closed the gate and followed the note on the pump. Amina says that small jobs are important, so I read every note twice. I want to become a ranger who never makes a mistake.'],
          q: [['Who was in charge in the evening before Thursday?', 'Amina|Kito|Joseph|Dr. Wells', 'Until Wednesday: Amina.'],
            ['What was the condition of the battery on Thursday?', 'It had plenty of power.|It was broken.|It was missing.|It was nearly empty.', '"The battery was full."'],
            ['What kind of person is Kito?', 'Careful and serious|Lazy and forgetful|Angry and rude|Bored and careless', 'He read every note twice and wants to do a good job.']],
          clue: 'Kito took over the evening duty on Thursday and followed the note on the pump.' },
      ],
      sci: { t: 'Food chains', txt: ['Grass makes its own food from sunlight. Zebras eat grass, and lions eat zebras. This line is called a food chain. The arrows always start from a plant.', 'If one part of the chain disappears, every other part is affected. That is why a problem with water can become a problem for lions, even though lions do not eat grass.'],
        q: [['Where does a food chain begin?', 'With plants|With lions|With water|With insects', 'Plants make food from sunlight.'],
          ['If all the zebras left, what would probably happen first?', 'There would be more grass and fewer lions.|There would be less grass and more lions.|Nothing would change.|The lions would eat grass.', 'Nobody eats the grass, and lions lose their food.']] },
      who: 'kito', whoExp: { amina: 'Amina left the pump running every night until Wednesday. That is when everything was fine.', joseph: 'Joseph only heard the pump from the road. He never goes inside.', wells: 'Dr. Wells counts animals. He has no key to the pump house.' },
      ev: [['He started the evening duty on Thursday, the day the water began to fall.', 1], ['His diary says he followed the note on the pump.', 1], ['He was nervous on his first evening.', 0], ['He tested the water on Friday.', 0]],
      word: { s: 'Turn the pump off at sunset.', bad: 'off', good: 'on', opts: 'on|off|around|down', exp: 'The real note said, "Turn the pump on at sunset." Just two letters were changed, and hundreds of animals lost their water.' },
      outro: [
        ['kito', '', 'It was me? But I read the note twice! I should have asked why.'],
        ['amina', '', 'Being careful is good, Kito. But asking "why" is even better. Next time, ask me. I will never be angry about a question.'],
        ['nar', '', 'That night, the pump hummed again. Just after sunset, a long line of elephants came slowly out of the trees.'],
        ['rio', 'cheer', 'They came back! Look, there\'s a baby one!'],
        ['kr', 'card', 'And here is the card. "Some questions are never asked. — The Echo."'],
        ['shiro', '', 'The Echo sounds... lonely. I don\'t know why I think so.'],
      ],
      card: 'Some questions are never asked.', lesson: 'Following the rules is important. Asking why is just as important.',
      words: ['completely|完全に', 'pump|ポンプ', 'connect|つなげる|connected', 'hunt|狩りを する', 'disappear|消える|disappears,disappeared', 'safari|サファリ・動物観察の 旅', 'hum|ブーンと 鳴る|humming,hummed', 'silent|静かな', 'charge|充電する', 'solar panel|太陽光パネル', 'duty|当番・義務|duties', 'volunteer|ボランティア', 'nervous|きんちょうした', 'ranger|自然保護官', 'affect|影響する|affected', 'condition|状態', 'dry season|乾季'],
      report: { p: 'Explain why the animals left the water hole. Use 2 or 3 sentences.', m: 'The animals left because there was not enough water. The new volunteer turned off the pump every evening. He was following a note that had one wrong word.', k: ['because', 'water', 'pump'] } },

    // ───────────────────────── 4. CAIRO ─────────────────────────
    { id: 'cairo', city: 'Cairo', img: 'assets/img/world/cities/cairo.webp', icon: '☀️', col: '#c08a2a', title: 'The Shadow Map', sub: 'The sun, shadows, and directions',
      people: {
        samir: { n: 'Samir', job: 'Student', img: 'assets/img/lab/sus_spring_c.webp', v: 'BF' },
        layla: { n: 'Layla', job: 'Journalist', img: 'assets/img/lab/sus_spring_b.webp', v: 'W' },
        omar: { n: 'Omar', job: 'Engineer', img: 'assets/img/lab/sus_circuit_d.webp', v: 'M' },
        reed: { n: 'Professor Reed', job: 'Historian', img: 'assets/img/world/witness/taxi.webp', v: 'BM' },
      },
      intro: [
        ['nar', '', 'Fifty years ago, a class of students buried a time capsule in the desert near Cairo. Today, it was finally time to open it.'],
        ['reed', '', 'We have the map, and we have the stone post. We dug where the map told us to dig. But the capsule isn\'t there!'],
        ['rio', 'thinking', 'Um, Professor? There are four holes around the post. North, south, east, and west.'],
        ['reed', '', 'Yes. The four of us could not agree on the direction, so each person dug a hole. And all four say the same thing: "I found nothing."'],
        ['haru', 'serious', 'If the map is correct, one of those four holes must be the right one. Then someone is not telling the truth.'],
        ['kd', 'hint', 'The sun knows the answer! Where do shadows point at noon?'],
      ],
      spots: [
        { kind: 'read', type: 'Old map', title: 'The students\' map from fifty years ago',
          text: ['To the students of the future: We have buried a metal box full of letters, coins, and photographs. To find it, you will need the sun.',
            'Come on March 21, when day and night are the same length. Stand beside the stone post at noon exactly. The post is 3.5 meters tall, and its shadow will be about two meters long. Walk to the end of the shadow and dig there. The box is one meter below the sand.',
            'Be careful! If you come at the wrong time, the shadow will point in the wrong direction, and you will dig in the wrong place.'],
          q: [['When should people look at the shadow?', 'At noon on March 21|At sunrise on March 21|At any time in spring|At midnight on March 21', '"Stand beside the stone post at noon exactly."'],
            ['How deep is the box?', 'One meter|Two meters|3.5 meters|Fifty meters', '"One meter below the sand."'],
            ['What is true about March 21?', 'Day and night are equally long.|It is the hottest day of the year.|There are no shadows at noon.|The sun does not set.', 'It is the spring equinox.']],
          clue: 'The box is at the end of the shadow at noon on March 21.' },
        { kind: 'read', type: 'Messages', title: 'The group chat on March 21',
          text: ['SAMIR (7:10 a.m.): I couldn\'t wait, so I came early! The shadow is super long. It points west. I\'m digging there now.',
            'PROFESSOR REED (9:30 a.m.): My knees hurt, so I used my old compass instead of the shadow. I chose the south side.',
            'LAYLA (5:15 p.m.): Sorry, my interview finished late. I\'ve just measured the shadow. It points east. Nothing here except stones.',
            'OMAR (8:00 p.m.): I arrived at lunchtime, while the rest of you were eating. I followed the map exactly. I found nothing either. Let\'s forget about the box and go home.'],
          q: [['Why did Professor Reed not use the shadow?', 'He had a problem with his knees.|He arrived at night.|It was cloudy.|He did not have the map.', '"My knees hurt, so I used my old compass."'],
            ['In the late afternoon, the shadow pointed…', 'east.|west.|north.|south.', 'The sun is in the west, so the shadow points east.'],
            ['What is unusual about Omar\'s message?', 'He wants everyone to stop looking.|He says he used a compass.|He sent it before sunrise.|He did not follow the map.', '"Let\'s forget about the box and go home."']],
          clue: 'Samir dug in the west, the professor in the south, Layla in the east, and Omar at lunchtime.' },
        { kind: 'listen', type: 'Interview', title: 'Layla, the journalist', who: 'layla',
          text: ['I\'ve been thinking about it all night. When I arrived at five, there were already three holes. The west hole and the south hole were shallow. Samir and the professor gave up quickly.',
            'But the north hole was different. It was a full meter deep, and at the bottom there was a square shape in the sand, as if something heavy had been sitting there for years.',
            'I also saw a piece of old paper near that hole. Only one line was left. It said, "To the person who opens this box: tell no one." That\'s an odd message for a time capsule, isn\'t it? Why would you hide letters to the future?'],
          q: [['What was special about the north hole?', 'It had a square mark at the bottom.|It was already full of water.|It was the smallest hole of the four.|It was dug by Samir in the morning.', 'There was a square shape, as if something heavy had been there.'],
            ['What does Layla think about the message on the paper?', 'It does not make sense.|It is funny.|It was written by her.|It is about the weather.', '"That\'s an odd message for a time capsule, isn\'t it?"'],
            ['How many holes were there when Layla arrived?', 'Three|One|Two|Four', 'She dug the fourth hole herself.']],
          clue: 'The north hole once held a heavy, square object. A paper nearby said, "Tell no one."' },
      ],
      sci: { t: 'Shadows are compasses', txt: ['The sun rises in the east, so morning shadows point west. In the evening, the sun is in the west, so shadows point east.', 'In places like Cairo and Tokyo, the sun is in the south at noon. Therefore, the noon shadow always points north. It is also the shortest shadow of the day.'],
        q: [['It is noon in Tokyo. Your shadow points…', 'north.|south.|east.|west.', 'The sun is in the south, so the shadow points north.'],
          ['When is your shadow the shortest?', 'At noon|At sunrise|At sunset|At 9 a.m.', 'The sun is highest at noon.']] },
      who: 'omar', whoExp: { samir: 'Samir came at 7:10 in the morning. The shadow pointed west, so his hole was in the wrong place.', layla: 'Layla came in the late afternoon. The shadow pointed east, so her hole was in the wrong place.', reed: 'The professor dug in the south. A noon shadow in Cairo never points south.' },
      ev: [['He came at lunchtime, when the shadow points north.', 1], ['The north hole had a square mark at the bottom.', 1], ['He was hungry at lunchtime.', 0], ['He used an old compass.', 0]],
      word: { s: 'To the person who opens this box: tell no one.', bad: 'no one', good: 'everyone', opts: 'everyone|no one|someone|anyone', exp: 'The real message said, "Tell everyone." The students wanted to share their dreams, not hide them.' },
      outro: [
        ['omar', '', 'All right. I found the box. But the letter told me to keep it secret, so I was afraid to say anything.'],
        ['layla', '', 'Omar! You could have asked us. We are a team.'],
        ['reed', '', 'Let\'s open it together. Look, here is a letter from 1976. "What are you curious about today?" What a wonderful question.'],
        ['kr', 'card', 'The card was inside the lid. "Truth is heavy. Stories are light. — The Echo."'],
        ['haru', 'thinking', 'The Echo can change words. But it couldn\'t change the shadow. Facts stay where they are.'],
      ],
      card: 'Truth is heavy. Stories are light.', lesson: 'People can change words, but they cannot change facts. Check the story against the world.',
      words: ['bury|うめる|buried', 'time capsule|タイムカプセル', 'direction|方向', 'shadow|かげ', 'post|柱', 'compass|方位磁針', 'journalist|記者', 'shallow|浅い', 'odd|きみょうな', 'measure|はかる|measured', 'equally|等しく', 'curious|知りたがりの', 'secret|秘密', 'therefore|だから', 'historian|歴史学者', 'dig|ほる|dug,digging', 'sunrise|日の出', 'noon|正午'],
      report: { p: 'Explain how the detectives knew that Omar had the box. Use 2 or 3 sentences.', m: 'Omar measured the shadow at lunchtime, and a noon shadow in Cairo points north. The north hole had a square mark at the bottom. Therefore, he found the box and hid it.', k: ['north', 'shadow', 'box'] } },

    // ───────────────────────── 5. AMSTERDAM ─────────────────────────
    { id: 'amsterdam', city: 'Amsterdam', img: 'assets/img/world/cities/amsterdam.webp', icon: '🌷', col: '#c0503a', title: 'The Tulips That Woke Up Early', sub: 'Farming, greenhouses, and trade',
      people: {
        anna: { n: 'Anna', job: 'Tulip farmer', img: 'assets/img/lab/sus_plant_a.webp', v: 'BW' },
        daan: { n: 'Daan', job: 'Truck driver', img: 'assets/img/lab/sus_pendulum_b.webp', v: 'M' },
        mila: { n: 'Mila', job: 'Night worker', img: 'assets/img/lab/sus_circuit_b.webp', v: 'W' },
        bakker: { n: 'Mr. Bakker', job: 'Flower trader', img: 'assets/img/world/witness/hotel.webp', v: 'BM' },
      },
      intro: [
        ['nar', '', 'Every April, Amsterdam holds a great flower festival. This year, ten thousand red tulips were growing for it. But they opened in the first week of March.'],
        ['anna', '', 'It\'s a disaster! By April, there won\'t be a single flower left. A year of work is gone.'],
        ['rio', 'thinking', 'Maybe the tulips were just excited about the festival?'],
        ['anna', '', 'I wish that were true. Flowers don\'t read calendars, Rio. They read the temperature.'],
        ['haru', 'thinking', 'We studied this! Farmers control temperature and light so that they can sell their crops at the best time.'],
        ['kr', 'strict', 'Exactly. So somebody changed the conditions in the greenhouse. Let\'s find out who, and why.'],
      ],
      spots: [
        { kind: 'read', type: 'Farm website', title: 'How we grow tulips',
          text: ['More than a quarter of the Netherlands lies below sea level. Long ago, people built walls and pumped out the water to create new farmland. Today, this small country is one of the world\'s largest exporters of farm products, and flowers are its most famous crop.',
            'A tulip bulb needs a long, cold sleep before it can bloom. We plant the bulbs in autumn and keep them cool for about fifteen weeks. When we want flowers, we slowly raise the temperature in the greenhouse. Warm air tells the tulips that spring has arrived.',
            'By controlling the temperature, we can choose the week in which our flowers open. If the greenhouse becomes warm too soon, the flowers will open too soon.'],
          q: [['How did people in the Netherlands create new farmland?', 'They removed water from low land.|They cut down mountains.|They bought land from other countries.|They covered the sea with ice.', 'They built walls and pumped out the water.'],
            ['What do tulip bulbs need before they bloom?', 'A long period of cold|A lot of strong light|Warm water every day|Salt from the sea', '"A tulip bulb needs a long, cold sleep."'],
            ['What is the main advantage of controlling the temperature?', 'Farmers can decide when the flowers open.|Farmers can change the color of the flowers.|Farmers do not need any workers.|Farmers can grow tulips without bulbs.', '"We can choose the week in which our flowers open."']],
          clue: 'Tulips open early if the greenhouse becomes warm too soon.' },
        { kind: 'read', type: 'Computer record', title: 'The greenhouse in February',
          text: ['The computer records the temperature in Greenhouse 3 and the name of the person who used the control panel.',
            'Warning from the computer, February 10: The heating system is using four times more gas than last month.',
            'Memo from the office: Workers must follow the card next to the control panel. The card says, "Until April, keep the greenhouse above 9 degrees." If you have any questions, please ask Anna.'],
          table: [['Date', 'Time', 'Temp.', 'Used by'], ['Feb. 1', '2 p.m.', '7°C', 'Anna'], ['Feb. 4', '11 p.m.', '12°C', 'Mila'], ['Feb. 8', '11 p.m.', '16°C', 'Mila'], ['Feb. 9', '3 p.m.', '16°C', 'Daan (opened the door)'], ['Feb. 15', '11 p.m.', '18°C', 'Mila']],
          q: [['When did the temperature first go above nine degrees?', 'On February 4|On February 1|On February 10|On February 15', 'It was 12 degrees on February 4.'],
            ['What did the computer warn about?', 'The use of too much gas|A broken window|The lack of water|A stolen truck', 'The heating system was using four times more gas.'],
            ['Which statement is true?', 'The card and Anna\'s setting do not match.|Daan changed the temperature twice.|Anna works late at night.|The greenhouse was coldest on February 15.', 'Anna kept it at 7 degrees, but the card says "above 9 degrees."']],
          clue: 'Mila raised the temperature at 11 p.m. on three nights in February.' },
        { kind: 'listen', type: 'Interview', title: 'Mr. Bakker, the flower trader', who: 'bakker',
          text: ['People think I did it, don\'t they? It is true that early tulips are expensive. In early March, one bunch sells for twice the April price. At our auction, the price starts high and falls quickly, and the first buyer to push the button wins.',
            'But I sell for the festival, too, and I have already promised Anna\'s tulips to forty hotels. Now I have to call every one of them and apologize. I will lose a great deal of money.',
            'If you want my opinion, talk to someone who is in the greenhouse at night. I went home at six every day in February. You can check with the security guard.'],
          q: [['How does the auction work?', 'The price goes down until someone buys.|The price goes up until one buyer is left.|Every flower has the same price.|The hotels decide the price.', '"The price starts high and falls quickly."'],
            ['Why is Mr. Bakker upset?', 'He cannot keep his promise to the hotels.|He has too many flowers to sell in April.|His greenhouse was destroyed.|He was not invited to the festival.', 'He had promised the tulips to forty hotels.'],
            ['Where was Mr. Bakker at eleven at night?', 'At home|In the greenhouse|At the auction|In a hotel', 'He went home at six every day.']],
          clue: 'Mr. Bakker loses money because of the early flowers, and he was never there at night.' },
      ],
      sci: { t: 'Farmers and timing', txt: ['In Japan, farmers in warm Kochi use greenhouses to grow vegetables earlier than usual. Farmers in the cool highlands of Nagano grow lettuce later, in summer. When there are few vegetables on the market, prices are high.', 'Heating a greenhouse costs money and produces carbon dioxide. Farmers must think about both the price and the planet.'],
        q: [['Why do farmers in Kochi use greenhouses in winter?', 'To sell vegetables when prices are high|To keep vegetables cold until summer|To make vegetables smaller and sweeter|To collect carbon dioxide from the air', 'There are few vegetables on the market, so prices are high.'],
          ['What is a problem with heating greenhouses?', 'It produces carbon dioxide.|It makes plants grow slowly.|It lowers the sea level.|It is only possible in summer.', 'Burning fuel produces CO₂.']] },
      who: 'mila', whoExp: { anna: 'Anna kept the greenhouse at 7 degrees. She has lost a year of work.', daan: 'Daan only opened the door in the afternoon. He did not touch the temperature.', bakker: 'Mr. Bakker went home at six, and he is losing money.' },
      ev: [['She used the control panel at 11 p.m. on three nights.', 1], ['The temperature rose each time she was there.', 1], ['Early tulips are expensive.', 0], ['She opened the door on February 9.', 0]],
      word: { s: 'Until April, keep the greenhouse above 9 degrees.', bad: 'above', good: 'below', opts: 'below|above|between|near', exp: 'The real card said, "Keep the greenhouse below 9 degrees." Mila worked hard every night to do the wrong thing.' },
      outro: [
        ['mila', '', 'I checked the card every single night. I was so proud that I never let it get cold!'],
        ['anna', '', 'It\'s not your fault, Mila. And wait, I have an idea. The bulbs in Greenhouse 5 are still asleep. If we warm them slowly now, they will open in April!'],
        ['rio', 'cheer', 'The festival is saved!'],
        ['kr', 'card', 'Here is the fifth card. "Everyone used to hear my voice. — The Echo."'],
        ['shiro', '', 'Used to... So nobody hears it now. Haru, I think the Echo is not a thief. I think it is calling someone.'],
      ],
      card: 'Everyone used to hear my voice.', lesson: 'Compare the numbers with the words. If they do not match, one of them is wrong.',
      words: ['disaster|大失敗・災害', 'greenhouse|温室', 'crop|作物|crops', 'sea level|海面', 'exporter|輸出する 国・人', 'bulb|球根', 'bloom|花が さく', 'raise|上げる|raised', 'advantage|利点', 'heating|だんぼう', 'control panel|操作パネル', 'auction|せり・オークション', 'bunch|たば', 'promise|約束する|promised', 'apologize|あやまる', 'opinion|意見', 'fault|せい・責任', 'temperature|温度・気温', 'carbon dioxide|二酸化炭素'],
      report: { p: 'Explain why the tulips opened too early. Use 2 or 3 sentences.', m: 'The tulips opened early because the greenhouse was too warm in February. A night worker raised the temperature. The card should have said "below", but it said "above".', k: ['because', 'temperature', 'above'] } },

    // ───────────────────────── 6. REYKJAVIK ─────────────────────────
    { id: 'reykjavik', city: 'Reykjavik', img: 'assets/img/world/cities/reykjavik.webp', icon: '🌌', col: '#2a6a8a', title: 'The Night the Heat Went Out', sub: 'Volcanoes, clean energy, and the northern lights',
      people: {
        jon: { n: 'Jon', job: 'Chief engineer', img: 'assets/img/lab/sus_pendulum_a.webp', v: 'BM' },
        sigga: { n: 'Sigga', job: 'Pool manager', img: 'assets/img/world/witness/market.webp', v: 'BW' },
        eva: { n: 'Eva', job: 'Trainee', img: 'assets/img/lab/sus_pendulum_c.webp', v: 'W' },
        olsen: { n: 'Mr. Olsen', job: 'Photographer', img: 'assets/img/world/witness/taxi.webp', v: 'BF' },
      },
      intro: [
        ['nar', '', 'It was minus eight degrees in Reykjavik. At nine o\'clock in the evening, every radiator in the north of the city suddenly became cold.'],
        ['jon', '', 'In Iceland, we don\'t burn oil to heat our homes. Hot water comes from under the ground, and pipes carry it to the city. Last night, the water stopped for two hours.'],
        ['rio', 'surprised', 'Two hours in this cold? I would turn into ice cream!'],
        ['jon', '', 'The pipes are fine. The hot water underground is fine. So I believe that a person closed the main valve.'],
        ['haru', 'serious', 'Who wanted the city to be cold? Or perhaps nobody wanted it. Let\'s find out.'],
        ['shiro', '', 'Five cards so far. L, I, S, T, E... The first letters look like a word.'],
      ],
      spots: [
        { kind: 'read', type: 'Magazine article', title: 'The island of ice and fire',
          text: ['Iceland sits on the line where two of the Earth\'s plates are slowly moving apart. Because of this, the island has many volcanoes, and hot rock lies close to the surface. Rainwater sinks into the ground, is heated by the rock, and comes back up as hot water and steam.',
            'About nine out of ten homes in Iceland are heated with this water. Steam also turns machines that produce electricity. This is called geothermal energy. Unlike oil or coal, it hardly produces any carbon dioxide, and it does not run out quickly.',
            'Japan also has many volcanoes and a large amount of underground heat. However, it uses only a small part of it, partly because many of the best places are in national parks or near hot spring towns.'],
          q: [['Why does Iceland have so much hot water underground?', 'Hot rock is near the surface.|People heat the rain with oil.|The sea around it is hot.|It is close to the equator.', 'The plates are moving apart, so hot rock lies close to the surface.'],
            ['What is one advantage of geothermal energy?', 'It produces very little carbon dioxide.|It can be used only in the summer.|It can easily be carried in trucks.|It needs only a small amount of coal.', '"It hardly produces any carbon dioxide."'],
            ['Why does Japan use only a small part of its underground heat?', 'Many good places are in protected or tourist areas.|Japan has far fewer volcanoes than Iceland.|The ground in Japan is too cold for this method.|Most Japanese homes do not need any heating.', 'National parks and hot spring towns.']],
          clue: 'The city is heated by hot water from under the ground. The natural supply did not stop.' },
        { kind: 'listen', type: 'Interview', title: 'Mr. Olsen, the photographer', who: 'olsen',
          text: ['Yes, I was outside the control station last night, and I know that looks bad. I take photographs of the northern lights, and I need a dark sky. I even wrote to the city last month and asked them to turn off the street lights.',
            'But think about it. The street lights stayed on last night. Only the hot water stopped. How would that help me? In fact, my hands got so cold that I couldn\'t press the button on my camera.',
            'I did see something, though. At nine, a light went on in the control room. A young woman was standing there with a thick manual in her hands. She turned a big red wheel, very slowly and very carefully, as if she were afraid of breaking it.'],
          q: [['What did Mr. Olsen ask the city to do?', 'Turn off the street lights|Stop the hot water|Buy his photographs|Close the control station', 'He needs a dark sky for his photographs.'],
            ['Why does he say he is not the one who did it?', 'Cold homes do not help his work.|He was not in Reykjavik.|He does not have a camera.|He was with Jon all night.', 'The street lights stayed on. Only the hot water stopped.'],
            ['What was the young woman holding?', 'A manual|A camera|A letter|A flashlight', '"With a thick manual in her hands."']],
          clue: 'At nine, a young woman with a manual slowly turned a big red wheel.' },
        { kind: 'read', type: 'Training manual', title: 'Page 12 and a phone message',
          text: ['TRAINING MANUAL, page 12. When the outside temperature falls below minus five degrees, the city needs more hot water. In this case, close the main valve slowly. It should take about ten minutes. Never turn the wheel quickly, because sudden changes can damage the pipes.',
            'PHONE MESSAGE, 6 p.m.: Hi, Eva, this is Jon. I have to visit the power station tonight, so you\'ll be alone for the first time. It\'s going to be very cold. If the temperature drops, just follow page 12. I trust you!',
            'PHONE MESSAGE, 11 p.m.: Jon, it\'s Sigga from the swimming pool. Our outdoor pool is usually thirty-eight degrees, and now it\'s only twenty-six! Everybody has gone home. Please call me back.'],
          q: [['What does the city need when it is very cold?', 'More hot water|Less hot water|More electricity only|Fewer pipes', '"The city needs more hot water."'],
            ['Which part of page 12 is strange?', 'It says to close the valve when more water is needed.|It says to turn the wheel slowly.|It says that sudden changes are dangerous.|It says that minus five degrees is cold.', 'If you need more water, you should not close the valve!'],
            ['Why was Eva alone that night?', 'Jon had to go to another place.|Jon was ill and stayed at home.|She had asked to work alone.|The pool had closed too early.', 'Jon had to visit the power station.']],
          clue: 'Eva was alone. Page 12 told her to close the valve when the city needed more hot water.' },
      ],
      sci: { t: 'What are the northern lights?', txt: ['The sun sends out a stream of tiny particles called the solar wind. The Earth\'s magnetic field guides some of them toward the poles. When they hit gases high in the sky, the gases glow.', 'Oxygen usually gives a green light, and nitrogen gives blue or purple. The lights appear about one hundred kilometers or more above the ground, far above the clouds.'],
        q: [['What guides the particles toward the poles?', 'The Earth\'s magnetic field|The wind from the sea|The moon|Volcanoes', 'The Earth is like a giant magnet.'],
          ['Which gas makes the green light?', 'Oxygen|Nitrogen|Carbon dioxide|Hydrogen', 'Oxygen usually glows green.']] },
      who: 'eva', whoExp: { jon: 'Jon was at the power station. He left Eva alone.', sigga: 'Sigga lost all her customers that night. She called Jon for help.', olsen: 'Mr. Olsen wanted the street lights off, not the hot water. He was outside the building.' },
      ev: [['A young woman with a manual turned the wheel at nine.', 1], ['She was alone and was told to follow page 12.', 1], ['She wanted a dark sky.', 0], ['The outdoor pool was thirty-eight degrees.', 0]],
      word: { s: 'In this case, close the main valve slowly.', bad: 'close', good: 'open', opts: 'open|close|paint|leave', exp: 'The real page said, "Open the main valve slowly." Eva had a strange feeling about it, but she did not trust her own thinking.' },
      outro: [
        ['eva', '', 'I thought, "More water, but close the valve?" It felt wrong. But it was printed in the manual, so I thought I must be the one who was wrong.'],
        ['haru', 'thinking', 'I understand. It\'s hard to say "This is strange" when a book says it\'s right.'],
        ['jon', '', 'From now on, page 12 will have one more line: "If something seems strange, call me."'],
        ['kr', 'card', 'The last card. "No one listens to the end. — The Echo."'],
        ['rio', 'found', 'L, I, S, T, E, N! The six cards say LISTEN!'],
        ['shiro', '', 'The Echo doesn\'t want to hide. It wants to be found. Let\'s go to the World Library.'],
      ],
      card: 'No one listens to the end.', lesson: 'If something seems strange, trust your question. A good question is stronger than a printed page.',
      words: ['radiator|だんぼう器', 'valve|バルブ・弁', 'surface|表面', 'steam|水じょう気', 'geothermal|地熱の', 'electricity|電気', 'plate|プレート (岩ばん)|plates', 'volcano|火山|volcanoes', 'hardly|ほとんど〜ない', 'run out|なくなる', 'manual|説明書・手引き', 'trainee|見習い', 'damage|こわす・いためる', 'sudden|とつぜんの', 'particle|つぶ・粒子|particles', 'magnetic field|磁界', 'glow|光る|glows', 'national park|国立公園', 'supply|供給'],
      report: { p: 'Explain why the city became cold. Use 2 or 3 sentences.', m: 'The city became cold because the hot water stopped for two hours. A trainee closed the main valve by following the manual. The word "open" had been changed to "close".', k: ['because', 'water', 'valve'] } },
  ],
  finalIntro: [
    ['nar', '', 'Deep under the World Library, there was a round room with no books at all. Haru said the password aloud: "Listen."'],
    ['echo', '', 'At last. Six cities, six cards, and you listened to every one of them.'],
    ['haru', 'serious', 'You are the Echo. Why did you change the words? People were hurt by your lies.'],
    ['echo', '', 'I was the voice of this library. For three hundred years, I read books aloud to anyone who came. Children sat on this floor and laughed.'],
    ['echo', '', 'Then people became busy. They stopped listening. They only wanted short answers, pleasant answers. So I began to say whatever they liked to hear. And nobody noticed the difference!'],
    ['kr', 'think', 'So you changed one word at a time, to see if anyone would notice.'],
    ['echo', '', 'Then prove that you are different, detectives. I will tell you ten things. In each one, a single word is false. Find it, and I will believe that someone still listens.'],
  ],
  finalLose: [
    ['echo', '', 'You see? Even you believed me. It is so easy to believe a smooth voice.'],
    ['shiro', '', 'Don\'t give up. Read the case files again, then come back. I was given a second chance, too.'],
  ],
  finalWin: [
    ['echo', '', 'You found every one. You really listened, right to the end.'],
    ['haru', 'thinking', 'You didn\'t want to trick people, did you? You wanted someone to ask, "Is that true?"'],
    ['echo', '', 'For a hundred years, nobody asked me anything. An echo can only repeat. But a question... a question makes me a voice again.'],
    ['shiro', '', 'I was a blank page once. Haru and Rio told me that I could write anything on it. You can choose your words, too.'],
    ['rio', 'cheer', 'Then read to us! A true story this time. I\'ll ask a hundred questions!'],
    ['echo', '', 'A hundred? ...I would like that very much.'],
    ['nar', '', 'In London, Paris, Nairobi, Cairo, Amsterdam, and Reykjavik, the stolen words quietly returned to their places.'],
    ['kd', 'happy', 'Case closed! And we solved it all in English!'],
    ['nar', '', 'The End of Season 3. That evening, for the first time in a hundred years, a voice was reading aloud in the World Library, and every chair was full.'],
  ],
  // Catch the Lie: [まちがった 語を ふくむ 文, まちがいの 語, 正しい 語, 説明]
  lies: [
    ['A longer pendulum swings more quickly than a short one.', 'quickly', 'slowly', 'The longer the pendulum, the slower the swing.'],
    ['Adding a penny makes the tower clock run slower.', 'slower', 'faster', 'Each penny makes the clock gain 0.4 seconds a day.'],
    ['Metal becomes shorter when it is heated.', 'shorter', 'longer', 'Heat makes metal expand.'],
    ['Lemon juice is an alkali.', 'alkali', 'acid', 'Lemon juice and vinegar are acids.'],
    ['Red cabbage juice turns green in an acid.', 'green', 'pink', 'Acid: pink or red. Alkali: blue or green.'],
    ['Pure water is an acidic liquid.', 'acidic', 'neutral', 'Pure water is neither an acid nor an alkali.'],
    ['Every food chain begins with an animal.', 'animal', 'plant', 'Plants make their own food from sunlight.'],
    ['Lions left the water hole because there was too much to hunt.', 'much', 'little', 'The zebras had gone, so there was too little to hunt.'],
    ['Solar panels charge the battery during the night.', 'night', 'day', 'Solar panels need sunlight.'],
    ['Large animals often drink at the water hole when it is hot.', 'hot', 'cool', 'They come after sunset, when it is cool.'],
    ['In Cairo, a shadow at noon points south.', 'south', 'north', 'The sun is in the south, so the shadow points north.'],
    ['Your shadow is longest at noon.', 'longest', 'shortest', 'The sun is highest at noon, so shadows are shortest.'],
    ['The sun rises in the west.', 'west', 'east', 'East in the morning, west in the evening.'],
    ['On March 21, day and night have completely different lengths.', 'different', 'equal', 'On that day, day and night are about the same length.'],
    ['Tulip bulbs need a long, hot sleep before they bloom.', 'hot', 'cold', 'They need about fifteen weeks of cold.'],
    ['Much of the Netherlands lies above sea level because people pumped out the water.', 'above', 'below', 'More than a quarter of the country is below sea level.'],
    ['When there are few vegetables on the market, prices are usually low.', 'low', 'high', 'Fewer goods, higher prices.'],
    ['At the flower auction, the price starts low and falls quickly.', 'low', 'high', 'It starts high and falls until someone buys.'],
    ['Geothermal energy uses heat from the sky.', 'sky', 'ground', '"Geo" means earth.'],
    ['Burning oil and coal produces a lot of oxygen.', 'oxygen', 'carbon dioxide', 'It produces carbon dioxide, which warms the planet.'],
    ['The northern lights appear below the clouds.', 'below', 'above', 'They appear one hundred kilometers or more above the ground.'],
    ['In Iceland, two of the Earth\'s plates are moving together.', 'together', 'apart', 'They are moving apart, so hot rock comes close to the surface.'],
    ['Oxygen usually gives the northern lights their purple color.', 'purple', 'green', 'Green, from oxygen, is the most common color. Nitrogen gives blue or purple.'],
    ['If two sources disagree, you should stop reading and guess.', 'guess', 'check', 'Stop and check!'],
    ['A good detective believes every printed word.', 'believes', 'checks', 'Even a printed page can be wrong.'],
    ['Leo stole the pennies because the sign told him to leave them.', 'leave', 'take', 'The changed sign said, "Please take a penny."'],
    ['Hugo cleaned the glass with a dry cloth, so the rose turned green.', 'dry', 'wet', 'He sprayed soda water on it.'],
    ['Kito turned the pump on every evening, so the water hole became empty.', 'on', 'off', 'The note said "off", so the water stopped at night.'],
    ['Omar dug the east hole and found the box.', 'east', 'north', 'He came at lunchtime, when the shadow points north.'],
    ['Eva opened the main valve, so the city became cold.', 'opened', 'closed', 'The manual told her to close it.'],
  ],
};

;
/* == data/season3-deep.js == */
/* data/season3-deep.js — シーズン3 Part 1 の「Expert file」(英検準1級〜) : 事件ごとに 長文 1・講義 1・語い穴うめ 8・要約 1
 * S3_DEEP[事件id] = { read: {title, text, q, clue}, lec: {title, text, q, clue}, cz: [[文 (____), '正解|誤|誤|誤', 正解の 意味]], sum: 要約の 模範, op: 意見の お題, words: 追加の 語 }
 * read / lec は S3.cases[].spots の うしろに 足す (番号 3・4)
 */
const S3_DEEP = {
  london: {
    read: { title: 'The Carpenter Who Conquered the Sea', text: [
      'In October 1707, four British warships struck the rocks near the Scilly Isles and sank. More than 1,400 sailors lost their lives. The weather was poor, but the main cause of the disaster was ignorance: the officers did not know where they were. Sailors could work out how far north or south they had traveled by observing the sun, but they had no reliable way to determine their longitude, that is, their position east or west.',
      'In 1714, the British government offered a prize of up to £20,000, a fortune at the time, for a practical solution. In theory, the answer was simple. The Earth turns 360 degrees in 24 hours, or 15 degrees every hour. If a sailor knew the exact time in London and compared it with the local time shown by the sun, he could calculate his longitude. A difference of one hour meant 15 degrees. The difficulty was that no clock could keep accurate time on a rolling ship. Pendulums were useless at sea, and changes in temperature made metal parts expand and shrink.',
      'Many famous scientists, including Isaac Newton, doubted that such a clock could ever be built. They believed that the answer would come from the stars. However, John Harrison, a carpenter with little formal education, devoted more than thirty years to the problem. His fourth timekeeper, which looked like a large pocket watch, was tested on a voyage to Jamaica that began in 1761. After 81 days, it had lost only about five seconds.',
      'Even then, the judges hesitated to give the prize to a man who was not a scholar, and they demanded further tests. It was not until 1773, after the king himself had taken his side, that Harrison finally received most of the money. He was eighty years old.'],
      q: [['According to the passage, what was the main reason the ships sank in 1707?', 'The officers were unaware of their true position.|The ships were too old to survive bad weather.|The sailors had observed the sun incorrectly.|The rocks had never been discovered before.', 'The weather was poor, "but the main cause was ignorance: the officers did not know where they were."'],
        ['The local time shown by the sun is 9 a.m., and the ship\'s clock says it is noon in London. How far is the ship from London?', '45 degrees to the west|45 degrees to the east|3 degrees to the west|15 degrees to the east', 'Three hours × 15 degrees = 45 degrees. The local time is earlier, so the ship is west of London.'],
        ['Why were pendulum clocks unsuitable for ships?', 'The movement of the ship disturbed them.|They were too expensive for the navy.|They could only show the time in London.|Scientists had forbidden their use.', 'No clock could keep accurate time "on a rolling ship. Pendulums were useless at sea."'],
        ['What does the passage suggest about the judges?', 'They were influenced by Harrison\'s social background.|They had secretly invented a better clock.|They did not understand how longitude was measured.|They wanted to give the money to the king.', 'They hesitated "to give the prize to a man who was not a scholar."']],
      clue: 'Even a few seconds matter. An error of four minutes on a clock means an error of one degree on a map.' },
    lec: { title: 'Lecture: When every town had its own time', text: [
      'Good afternoon, everyone. Today, I\'d like to talk about something you probably take for granted: the fact that clocks in the same country show the same time. Surprisingly, this idea is less than two hundred years old.',
      'In the early nineteenth century, each British town set its clocks by the sun. Because the sun reaches the west later than the east, the city of Bristol was about ten minutes behind London. Nobody minded, since it took a whole day to travel between them. Then came the railway. Suddenly, a difference of ten minutes meant missed trains, and, on tracks shared by two trains, it could even mean a collision.',
      'So, in the 1840s, railway companies began to use London time at every station. Many towns were furious. Some public clocks were given two minute hands, one for local time and one for railway time! It wasn\'t until 1880 that a single national time became law.',
      'What does this tell us? Technology doesn\'t just help us do old things faster. It forces us to agree on new rules.'],
      q: [['Why did clocks in Bristol differ from those in London?', 'They were set according to the position of the sun.|They were made by a different company.|The people of Bristol preferred to wake up late.|The railway had damaged the public clocks.', 'Each town set its clocks by the sun, which reaches the west later.'],
        ['Why did the time difference become a serious problem?', 'Trains needed an accurate, shared timetable.|Travel between cities became more expensive.|People began to work longer hours.|Clocks became too difficult to repair.', 'It meant missed trains and even the danger of a collision.'],
        ['What was unusual about some public clocks?', 'They showed two different times at once.|They stopped whenever a train arrived.|They were moved from London to Bristol.|They had no numbers on them.', 'They had two minute hands.'],
        ['What is the speaker\'s main point?', 'New technology can require society to change its rules.|Local time is more natural than national time.|Railways were the greatest invention in history.|Old customs should never be abandoned.', '"It forces us to agree on new rules."']],
      clue: 'People trust public clocks completely, because modern life depends on shared time.' },
    cz: [['The watch was so ____ that it lost only one second a year.', 'accurate|ancient|awkward|absent', '正確な'], ['She ____ ten years of her life to finding a cure for the disease.', 'devoted|divided|deserted|delayed', 'ささげた'], ['The company ____ to hire him because he had no experience.', 'hesitated|hurried|promised|celebrated', 'ためらった'], ['We take clean water for ____, but many people in the world cannot get it.', 'granted|given|taken|gained', 'take 〜 for granted 当たり前だと 思う'], ['His lack of knowledge was a result of ____, not of stupidity.', 'ignorance|importance|influence|insurance', '無知・知らないこと'], ['Metal ____ when it is heated, so bridges need small gaps.', 'expands|explains|exports|expires', 'ふくらむ・広がる'], ['The two cars were badly damaged in the ____.', 'collision|collection|conclusion|competition', '衝突'], ['Is there a ____ way to check whether this news is true?', 'reliable|removable|regretful|religious', '信頼できる']],
    sum: 'In the 1700s, sailors could not find their longitude, and many ships were lost. The British government offered a large prize for a solution. Although scientists believed that the stars held the answer, a carpenter called John Harrison spent over thirty years building a clock that kept accurate time at sea. The judges were slow to accept his success, but he was finally paid at the age of eighty.',
    op: 'Should schools teach students to read clocks with hands, even though most devices show digital time?',
    words: ['longitude|経度', 'reliable|信頼できる', 'determine|つきとめる・決める', 'accurate|正確な', 'expand|ふくらむ', 'shrink|ちぢむ', 'devote|ささげる|devoted', 'hesitate|ためらう|hesitated', 'scholar|学者', 'voyage|航海', 'ignorance|無知', 'collision|衝突', 'furious|激しく おこった', 'take for granted|当たり前だと 思う'] },

  paris: {
    read: { title: 'The Color That Changed the World', text: [
      'For most of human history, bright clothing was a sign of power. Natural dyes were extracted from plants, insects, and even sea snails, and the process was extraordinarily slow. To obtain a single gram of the purple dye worn by Roman emperors, workers had to crush thousands of shellfish. Ordinary people wore brown, gray, or whatever color their cloth happened to be.',
      'This changed in 1856 because of a failed experiment. William Perkin, an eighteen-year-old chemistry student in London, was attempting to produce quinine, a medicine for malaria, from coal tar, a black, sticky waste product of the gas industry. Instead of medicine, he obtained a dark, dirty substance. Most students would have thrown it away. Perkin, however, noticed that when he cleaned his glassware with alcohol, the liquid turned a brilliant purple. He tested it on a piece of silk and found that the color did not fade, even after washing or exposure to sunlight.',
      'Against the advice of his professor, Perkin left college and opened a factory. The new dye, called mauve, became so fashionable that newspapers joked about an outbreak of "mauve measles." More importantly, his success proved that chemistry could be profitable. Companies across Europe began to hire scientists, and the search for new dyes eventually led to modern medicines, photography, and plastics.',
      'Not everyone benefited. In India, where farmers had grown a blue plant called indigo for centuries, the arrival of artificial blue dye destroyed an entire industry within a few decades. The history of color reminds us that every innovation creates losers as well as winners.'],
      q: [['Why was purple clothing associated with powerful people in ancient Rome?', 'The dye was extremely difficult to produce.|Ordinary people disliked the color.|Purple cloth was stronger than other cloth.|Emperors had invented the dye themselves.', 'Thousands of shellfish were needed for a single gram.'],
        ['What was William Perkin originally trying to make?', 'A medicine|A dye for silk|A cleaning liquid|A kind of fuel', 'He was attempting to produce quinine, a medicine for malaria.'],
        ['What quality helped Perkin make his discovery?', 'He paid attention to an unexpected result.|He followed his professor\'s advice carefully.|He had many years of experience.|He owned an expensive laboratory.', 'Most students would have thrown the substance away, but he noticed the purple color.'],
        ['Why does the author mention indigo farmers in India?', 'To show that progress can harm some people|To explain how purple dye was made|To prove that natural dyes are better|To describe where Perkin found his idea', '"Every innovation creates losers as well as winners."']],
      clue: 'Colors are chemistry. When the chemicals around a color change, the color itself may change.' },
    lec: { title: 'Lecture: Flowers that test the soil', text: [
      'Have you ever wondered why hydrangeas, the round flowers that bloom in the rainy season, are blue in one garden and pink in another? You might assume that they are different varieties. In many cases, however, they are exactly the same plant.',
      'The secret lies underground. Soil contains a metal called aluminum. When the soil is acidic, the aluminum dissolves in water, and the roots can absorb it. Inside the petals, it combines with the plant\'s pigment, and the flowers turn blue. When the soil is alkaline, the aluminum stays locked in the ground, and the flowers remain pink.',
      'Now, be careful here. If you have used litmus paper at school, you know that acid turns it red and alkali turns it blue. Hydrangeas are the other way round! Students often lose marks because they mix up the two.',
      'By the way, Japanese soil tends to be slightly acidic because of the heavy rain, whereas much of Europe has chalky, alkaline soil. That is why visitors from Europe are often amazed by Japan\'s blue hydrangeas.'],
      q: [['What makes hydrangeas turn blue?', 'Aluminum absorbed through the roots|A large amount of sunlight|Chalk mixed into the soil|A special kind of seed', 'In acidic soil, aluminum dissolves and the roots absorb it.'],
        ['What warning does the speaker give to students?', 'Hydrangeas show the opposite pattern to litmus paper.|Litmus paper should never touch a flower.|Aluminum is dangerous to handle.|Pink flowers cannot be grown in Japan.', 'Acid: litmus turns red, but hydrangeas turn blue.'],
        ['According to the speaker, why is Japanese soil often acidic?', 'The country receives a lot of rain.|It contains large amounts of chalk.|Farmers add acid to it.|It is close to the sea.', '"Because of the heavy rain."'],
        ['If a gardener wants pink hydrangeas in Japan, what should she probably do?', 'Make the soil more alkaline|Add more aluminum|Water the plants with vinegar|Plant them in the shade', 'Alkaline soil keeps the aluminum locked in the ground.']],
      clue: 'The same plant color can look completely different in an acid and in an alkali.' },
    cz: [['Salt can be ____ from sea water by heating it.', 'extracted|expected|exposed|excused', '取り出される'], ['The curtains have ____ because of the strong sunlight.', 'faded|failed|folded|floated', '色が あせた'], ['The new product was so ____ that the company doubled its staff.', 'profitable|portable|painful|passive', 'もうかる'], ['Sugar ____ quickly in hot tea.', 'dissolves|disagrees|discovers|distributes', '溶ける'], ['Plants ____ water through their roots.', 'absorb|abandon|admire|announce', '吸収する'], ['Do not ____ that the first answer you find is correct.', 'assume|assist|assign|assemble', '思いこむ・仮定する'], ['The museum displayed ____ flowers made of paper.', 'artificial|accidental|agricultural|anxious', '人工の'], ['The city was the first to ____ from the new airport.', 'benefit|believe|borrow|behave', '利益を 得る']],
    sum: 'Natural dyes were once so hard to obtain that bright colors were only for the powerful. In 1856, a student named William Perkin failed to make a medicine but noticed that his substance produced a brilliant purple. His dye was a great success and showed that chemistry could be profitable, which later led to modern medicines. However, artificial dyes also destroyed traditional industries such as indigo farming in India.',
    op: 'Some people say that failure is the best teacher. Do you agree or disagree?',
    words: ['extract|取り出す|extracted', 'dye|染料|dyes', 'substance|物質', 'fade|色が あせる', 'exposure|さらされる こと', 'profitable|もうかる', 'innovation|革新・新しい 技術', 'artificial|人工の', 'decade|10年間|decades', 'assume|思いこむ', 'absorb|吸収する|absorbed', 'dissolve|溶ける|dissolves', 'pigment|色素', 'variety|品種|varieties'] },

  nairobi: {
    read: { title: 'What Happened When the Wolves Returned', text: [
      'By 1926, the last wolves in Yellowstone, the oldest national park in the United States, had been killed. At the time, this was regarded as a success. Wolves were seen as cruel enemies of farmers, and few people objected. Without their main predator, however, the park\'s elk, a kind of large deer, multiplied. They gathered along the rivers and ate young willow and aspen trees before they could grow tall.',
      'The consequences spread in unexpected directions. Beavers, which depend on willow trees for food and building materials, almost vanished. Without their dams, there were fewer ponds, and therefore fewer fish, frogs, and water birds. An animal that had been removed in order to protect other animals had, in fact, been holding the whole system together.',
      'In 1995 and 1996, after years of heated debate, thirty-one wolves were captured in Canada and released in the park. The number of elk gradually fell, and in many areas the trees began to recover. The number of beaver colonies increased as well. The story became famous around the world as proof that a single species can transform an entire landscape.',
      'Recently, though, some ecologists have urged caution. They point out that bears, human hunters, and drought also reduced the elk population, and that not all of the riverbanks have recovered. In their view, the popular version of the story is too simple. Nature is a web, they say, not a line of falling dominoes. What almost all of them agree on is this: it is far easier to break a web than to repair it.'],
      q: [['How did most people feel about the removal of the wolves in the 1920s?', 'They considered it a positive achievement.|They protested against it strongly.|They were unaware that it had happened.|They worried about its effect on beavers.', '"This was regarded as a success... few people objected."'],
        ['Why did the number of beavers fall?', 'Elk had eaten the trees that beavers needed.|Wolves had begun to hunt them.|Too many fish had appeared in the ponds.|Farmers had destroyed their dams.', 'Beavers depend on willow trees, which the elk ate.'],
        ['What do some ecologists say about the famous story?', 'It ignores other factors that affected the elk.|It was invented to attract tourists.|It proves that wolves are harmless.|It exaggerates the number of wolves released.', 'Bears, hunters, and drought also reduced the elk.'],
        ['Which statement would the author most likely agree with?', 'Damage to nature is difficult to undo.|Every animal problem has one clear cause.|Wolves should be introduced to every park.|Scientists should avoid arguing in public.', '"It is far easier to break a web than to repair it."']],
      clue: 'When one part of nature changes, the effects travel in unexpected directions.' },
    lec: { title: 'Lecture: Why elephants are afraid of bees', text: [
      'In Kenya, the land where elephants live and the land where people farm often overlap. In a single night, a hungry elephant can eat a family\'s food for the entire year. Farmers have tried shouting, fires, and even electric fences, which are expensive and often break down.',
      'Then researchers learned something remarkable from local people: elephants avoid trees in which bees are living. An elephant\'s skin may be thick, but the area around its eyes and the inside of its trunk are extremely sensitive. When scientists played the sound of angry bees through speakers, most elephant families fled within minutes, shaking their heads.',
      'This led to an ingenious idea, the beehive fence. Hives are hung every ten meters around a field and connected by a wire. If an elephant touches the wire, the hives swing and the bees rush out. In one study, such fences stopped about eighty percent of the elephants that approached.',
      'What I love about this solution is that nobody loses. The elephants survive, the crops are protected and pollinated, and the farmers earn extra money by selling honey.'],
      q: [['What is one problem with electric fences?', 'They cost too much and are unreliable.|They kill a large number of bees.|They attract hungry elephants.|They cannot be used at night.', '"Expensive and often break down."'],
        ['Why are elephants afraid of bees?', 'Some parts of their bodies are easily hurt.|Bees eat the same plants as elephants.|Their skin is thinner than it looks.|Bees carry a dangerous disease.', 'Around the eyes and inside the trunk are extremely sensitive.'],
        ['A field needs a beehive fence 400 meters long, with one hive every ten meters all the way around. How many hives are needed?', '40|41|39|400', 'Around a closed shape, the number of hives equals the number of spaces: 400 ÷ 10 = 40.'],
        ['Why does the speaker particularly like the beehive fence?', 'It is good for both people and animals.|It was invented by a famous scientist.|It makes elephants friendlier to humans.|It produces electricity as well as honey.', '"Nobody loses."']],
      clue: 'Local people often know things that experts do not. A good question can come from anyone.' },
    cz: [['The disease spread rapidly, with terrible ____ for the village.', 'consequences|conferences|conversations|confidence', '結果・影響'], ['Many species may ____ from the Earth within fifty years.', 'vanish|visit|value|vary', '消える'], ['The forest is slowly ____ from last year\'s fire.', 'recovering|receiving|reminding|refusing', '回復して いる'], ['The doctor ____ the patient to stop smoking.', 'urged|used|united|upset', '強く すすめた'], ['During the ____, no rain fell for eight months.', 'drought|draft|drawer|dream', '干ばつ'], ['The skin of a baby is very ____ to sunlight.', 'sensitive|sensible|senior|separate', '敏感な'], ['Her ____ solution used only a paper clip and a rubber band.', 'ingenious|ignorant|identical|illegal', '独創的な・たくみな'], ['Lions and other ____ help keep the number of zebras under control.', 'predators|passengers|professors|products', '捕食者']],
    sum: 'After wolves were removed from Yellowstone, the number of elk grew, and they ate the trees that beavers and other animals depended on. Wolves were released again in the 1990s, and many areas began to recover. The story became famous, but some ecologists warn that other factors also played a role. They agree, however, that nature is a complicated web that is much easier to damage than to repair.',
    op: 'Should dangerous animals such as wolves be brought back to places where they used to live?',
    words: ['predator|捕食者', 'multiply|ふえる・かける|multiplied', 'consequence|結果・影響|consequences', 'vanish|消える|vanished', 'recover|回復する|recovered', 'landscape|景観・風景', 'species|(生物の) 種', 'urge|強く すすめる|urged', 'caution|用心', 'drought|干ばつ', 'overlap|重なる', 'sensitive|敏感な', 'ingenious|独創的な', 'flee|にげる|fled'] },

  cairo: {
    read: { title: 'Measuring the World with a Stick', text: [
      'More than 2,200 years ago, a scholar named Eratosthenes worked at the great library of Alexandria, on the north coast of Egypt. One day, he read a curious report about Syene, a town far to the south. At noon on the longest day of the year, the report said, the sun shone straight down to the bottom of a deep well there, and vertical objects cast no shadow at all.',
      'Eratosthenes wondered whether the same thing happened in Alexandria. When he measured the shadow of an upright stick at noon on the longest day, he found that the sun\'s rays were striking it at an angle of about 7.2 degrees. If the Earth were flat, he reasoned, the shadows in both places should be the same, because the sun is so far away that its rays are practically parallel. The difference could only be explained by a curved surface.',
      'He then took a further step. A complete circle has 360 degrees, and 7.2 degrees is exactly one-fiftieth of that. Therefore, the distance from Alexandria to Syene must be one-fiftieth of the distance around the Earth. The journey between the two towns was believed to be 5,000 stadia, an ancient unit of length. Multiplying by fifty, he obtained 250,000 stadia.',
      'We cannot be certain how long one stadion was, so historians disagree about the accuracy of his result. According to some estimates, his error was as small as a few percent. What is beyond dispute is the elegance of his method. Without leaving Egypt, and with no instruments except a stick, a shadow, and his own reasoning, he had measured the entire planet.'],
      q: [['What was special about Syene at noon on the longest day?', 'The sun was directly overhead.|The well became completely dry.|The shadows were longer than in Alexandria.|The sun could not be seen.', 'Sunlight reached the bottom of a well, and objects cast no shadow.'],
        ['Why did Eratosthenes conclude that the Earth was curved?', 'The shadows in the two towns were different.|The road between the towns was not straight.|The sun looked larger in the south.|A report from Syene said so.', 'If the Earth were flat, the shadows would be the same.'],
        ['If the angle had been 12 degrees instead of 7.2, what fraction of a circle would it have been?', 'One-thirtieth|One-twelfth|One-fiftieth|One-twentieth', '360 ÷ 12 = 30.'],
        ['Why do historians disagree about how accurate he was?', 'The length of the unit he used is uncertain.|He never wrote down his answer.|The well in Syene has disappeared.|He used the wrong day of the year.', '"We cannot be certain how long one stadion was."']],
      clue: 'A shadow is a measuring instrument. It shows both direction and time, and it cannot lie.' },
    lec: { title: 'Lecture: The mistake almost everyone makes about summer', text: [
      'Let me begin with a question. Why is it hot in summer? Every year, I ask this question at the first class, and every year, about half of my students give the same answer: because the Earth is closer to the sun in summer.',
      'It sounds reasonable, doesn\'t it? Unfortunately, it is completely wrong. In fact, the Earth is closest to the sun in early January, when Japan and Egypt are in the middle of winter. And if distance were the reason, Australia would have summer at the same time as Japan, which it does not.',
      'The true reason is that the Earth\'s axis is tilted by about 23.4 degrees. In June, the northern half of the planet leans toward the sun. The sun climbs higher in the sky, so its energy is concentrated on a smaller area of ground. Imagine shining a flashlight straight down on a table, and then at an angle. The second circle is larger, but dimmer. In addition, the days are longer, so the ground has more time to warm up.',
      'The lesson? An explanation that feels right is not always right. Test it against the facts.'],
      q: [['When is the Earth closest to the sun?', 'In early January|In late June|In early April|In late September', '"In early January, when Japan and Egypt are in the middle of winter."'],
        ['How does Australia help to disprove the common belief?', 'Its seasons are the opposite of Japan\'s.|It is farther from the sun than Japan.|It has no winter at all.|Its days are always the same length.', 'If distance were the reason, both countries would have summer together.'],
        ['What does the flashlight example demonstrate?', 'Light at an angle is spread over a wider area.|Light travels much faster during the summer.|Dark objects absorb more heat than light ones.|The sun is far brighter than any flashlight.', 'The second circle is larger, but dimmer.'],
        ['Around June, the sun at noon in Cairo is…', 'higher than in December.|lower than in December.|in the north and very low.|at the same height as in December.', 'The northern half leans toward the sun, so the sun climbs higher.']],
      clue: 'An explanation that feels right is not always right. Test every story against the facts.' },
    cz: [['The two lines are ____, so they will never meet.', 'parallel|partial|patient|peculiar', '平行な'], ['Please stand ____ and look straight ahead.', 'upright|uptight|upset|upstairs', 'まっすぐ 立って'], ['The witness\'s story is beyond ____: the video proves it.', 'dispute|distance|display|disguise', 'beyond dispute 議論の 余地が ない'], ['From these facts, we can ____ that the thief is left-handed.', 'conclude|confuse|consume|complain', '結論する'], ['The tower ____ slightly to one side.', 'leans|learns|leads|lends', 'かたむく'], ['By ____ from the footprints, the detective knew the man was tall.', 'reasoning|raising|resisting|remaining', '推論する こと'], ['It is ____ to expect a child to finish this work in one hour.', 'unreasonable|unforgettable|unconscious|unanimous', '無理な・筋の 通らない'], ['According to one ____, ten thousand people attended the festival.', 'estimate|estate|escape|essay', '見積もり・推定']],
    sum: 'Eratosthenes, a scholar in ancient Egypt, learned that objects in the southern town of Syene had no shadow at noon on the longest day. In Alexandria, he found that the sun\'s angle was 7.2 degrees, one-fiftieth of a circle. He concluded that the Earth was curved and that its circumference was fifty times the distance between the towns. Using only a stick and careful reasoning, he measured the whole planet.',
    op: 'Is it more important for students to memorize facts or to learn how to think?',
    words: ['vertical|垂直な', 'upright|まっすぐ 立った', 'parallel|平行な', 'curved|曲がった・曲面の', 'reasoning|推論', 'estimate|推定・見積もり|estimates', 'dispute|議論・争い', 'instrument|器具|instruments', 'elegance|美しさ・みごとさ', 'axis|軸', 'tilt|かたむける|tilted', 'lean|かたむく|leans', 'concentrate|集中する|concentrated', 'practically|ほとんど・事実上'] },

  amsterdam: {
    read: { title: 'The Flower That Cost More Than a House', text: [
      'In the 1630s, the Netherlands was among the richest nations in Europe, and its wealthy citizens fell in love with a newcomer from Turkey: the tulip. The most desirable flowers had petals with patterns like flames. No one could predict which bulbs would produce them. Today we know why. The patterns were caused by a virus, which also weakened the plants and made them difficult to reproduce.',
      'Since rare bulbs increased slowly while demand increased quickly, prices climbed. Before long, people who had no interest in gardening joined the market. In winter, when the bulbs were still underground, they traded pieces of paper, promises to buy or sell a certain bulb in spring. Some of these contracts changed hands several times a day. At the peak, a single bulb of the finest kind is said to have been offered for the price of a grand house beside a canal.',
      'Then, in February 1637, at an ordinary auction in the city of Haarlem, no one made a bid. The news spread, and confidence collapsed. Within days, contracts that had been worth a fortune were worth almost nothing.',
      'For centuries, writers have used "tulip mania" as a warning about greed, describing how the entire nation was ruined and how desperate merchants threw themselves into canals. Modern historians who have examined the original documents tell a calmer story. The trade was limited to a fairly small group, few people were actually bankrupted, and the Dutch economy continued to grow. The dramatic tales came mostly from religious pamphlets that made fun of the traders. In other words, even the famous lesson about foolish belief was believed too easily.'],
      q: [['What caused the flame-like patterns on the petals?', 'A disease that affected the plants|A special method of gardening|The cold climate of the Netherlands|A dye imported from Turkey', 'The patterns were caused by a virus.'],
        ['What did people trade during the winter?', 'Agreements about future sales|Flowers grown in greenhouses|Paintings of rare tulips|Houses beside the canals', '"Promises to buy or sell a certain bulb in spring."'],
        ['What triggered the sudden fall in prices?', 'Nobody offered to buy at an auction.|A storm destroyed the bulbs.|The government banned the trade.|A virus killed most of the plants.', '"No one made a bid."'],
        ['What do modern historians say about tulip mania?', 'Its damage has been greatly exaggerated.|It ruined the Dutch economy for decades.|It never happened at all.|It was caused by religious leaders.', 'Few people were bankrupted and the economy continued to grow.']],
      clue: 'Prices rise when something is rare. But early tulips are worth little if the festival has no flowers.' },
    lec: { title: 'Lecture: How a tiny country feeds the world', text: [
      'If you look at a map, the Netherlands is roughly the size of the island of Kyushu. And yet, measured by value, it is one of the largest exporters of agricultural products in the world. How is this possible?',
      'Part of the answer is efficiency. In a modern Dutch greenhouse, tomatoes grow not in soil but in a material called rock wool. Computers deliver exactly the amount of water each plant needs, and the water that is left over is collected and used again. To produce one kilogram of tomatoes in an open field, you may need sixty liters of water or more. In the best greenhouses, it takes fewer than ten.',
      'However, we should not be too quick to celebrate. Heating greenhouses has traditionally required huge quantities of natural gas. When the price of gas rose sharply in 2022, many growers turned off their lights, and some went out of business.',
      'Consequently, researchers are now testing greenhouses heated by water from deep underground, just as in Iceland. The aim is no longer simply to grow more, but to grow more with less.'],
      q: [['How do modern greenhouses save water?', 'They reuse the water that plants do not take up.|They collect sea water from the canals.|They grow plants that need no water.|They water the soil only once a week.', '"The water that is left over is collected and used again."'],
        ['One kilogram of tomatoes needs 60 liters in a field and 9 liters in a greenhouse. What percentage of the water is saved?', '85 percent|15 percent|51 percent|67 percent', '60 − 9 = 51 liters saved. 51 ÷ 60 = 0.85.'],
        ['What happened to many growers in 2022?', 'Their energy costs increased sharply.|Their tomatoes were damaged by disease.|They moved their farms to Iceland.|They began to use rock wool.', 'The price of gas rose sharply.'],
        ['What is the goal of the new research?', 'To produce food while using fewer resources|To make vegetables grow larger|To replace farmers with computers|To sell natural gas to other countries', '"To grow more with less."']],
      clue: 'Heating a greenhouse at night uses a huge amount of energy, so it is easy to see in the records.' },
    cz: [['The ____ for tickets was so great that the website crashed.', 'demand|damage|degree|debate', '需要'], ['The bridge ____ after the heavy flood.', 'collapsed|collected|combined|compared', 'くずれた'], ['He signed a two-year ____ with the soccer team.', 'contract|contrast|contact|content', '契約'], ['The newspaper ____ the danger, and people panicked.', 'exaggerated|examined|exchanged|exported', '大げさに 言った'], ['The new engine improves ____, so the car uses less fuel.', 'efficiency|emergency|employment|equality', '効率'], ['Scientists cannot ____ exactly when an earthquake will occur.', 'predict|prevent|pretend|prefer', '予測する'], ['His ____ for money made him lose all his friends.', 'greed|grief|guilt|growth', '強欲'], ['The shop went out of ____ after thirty years.', 'business|balance|bravery|budget', 'go out of business 廃業する']],
    sum: 'In the 1630s, rare tulips became so popular in the Netherlands that people traded contracts for bulbs at extremely high prices. In February 1637, buyers suddenly disappeared and prices collapsed. The event is often described as a national disaster caused by greed. However, historians who studied the original documents say that only a small group was affected and that the dramatic stories were greatly exaggerated.',
    op: 'Should people avoid buying vegetables that are out of season?',
    words: ['desirable|みりょく的な・ほしい', 'predict|予測する', 'reproduce|ふやす・複製する', 'demand|需要', 'contract|契約|contracts', 'bid|せりの 値づけ', 'confidence|信用・自信', 'collapse|くずれる|collapsed', 'fortune|大金', 'greed|強欲', 'bankrupt|破産させる|bankrupted', 'efficiency|効率', 'quantity|量|quantities', 'consequently|その 結果'] },

  reykjavik: {
    read: { title: 'The Volcano That Stopped the Sky', text: [
      'On April 14, 2010, a volcano with an almost unpronounceable name, Eyjafjallajökull, erupted beneath a glacier in southern Iceland. By geological standards, it was not a particularly large eruption. Nevertheless, over the following week it caused the greatest disruption to air travel since the Second World War. About 100,000 flights were canceled, and some ten million passengers were unable to travel.',
      'The problem was the ice. When the hot magma met the melted glacier, it cooled so rapidly that it shattered into extremely fine particles of glass and rock. This ash rose about nine kilometers into the atmosphere, precisely the height at which passenger jets fly, and the wind carried it straight toward Europe.',
      'Volcanic ash is far more dangerous to aircraft than ordinary smoke. A jet engine is hotter than the melting point of the ash. The particles melt inside the engine, stick to its parts, and can block the flow of air. In 1982, a British Airways jumbo jet flew through ash from a volcano in Indonesia, and all four of its engines stopped. The plane glided downward for more than ten minutes before the crew managed to restart them.',
      'In 2010, the rules were simple: no ash, however little, was acceptable. As the days passed and airlines lost an estimated 200 million dollars a day, critics argued that this was unreasonable. Test flights were conducted, and scientists and engineers eventually agreed on a limit below which it was considered safe to fly. The crisis exposed an uncomfortable truth. Until that week, nobody had been able to answer a very basic question: how much ash is too much?'],
      q: [['Why did this eruption produce such fine ash?', 'The magma cooled suddenly when it met icy water.|The volcano was the largest in Iceland.|The wind broke the rocks into pieces.|The magma was cooler than usual.', 'It cooled so rapidly that it shattered into fine particles.'],
        ['Why is volcanic ash especially dangerous to jet engines?', 'It melts and then sticks inside them.|It makes the fuel catch fire.|It is too cold for the engine parts.|It is invisible to other aircraft.', 'A jet engine is hotter than the melting point of the ash.'],
        ['The airlines lost about 200 million dollars a day. About how much would they lose in six days?', '1.2 billion dollars|120 million dollars|12 billion dollars|206 million dollars', '200 million × 6 = 1,200 million = 1.2 billion.'],
        ['What "uncomfortable truth" did the crisis reveal?', 'Important safety limits had never been studied.|Airlines had been hiding accidents.|Volcanoes are impossible to observe.|Passengers did not trust pilots.', 'Nobody could answer how much ash was too much.']],
      clue: 'Rules written in a manual are only as good as the questions people asked when they wrote them.' },
    lec: { title: 'Lecture: Turning gas into stone', text: [
      'We often hear that we must reduce the amount of carbon dioxide we release. But what about the carbon dioxide that we have already produced? In Iceland, a group of engineers has found a surprising place to put it: inside rock.',
      'Here is how the process works. First, carbon dioxide is captured at a geothermal power plant. Next, it is dissolved in water, which makes something very similar to the sparkling water you drink. This liquid is then pumped hundreds of meters underground into a dark volcanic rock called basalt. Because the water is slightly acidic, it dissolves metals such as calcium from the rock. These metals then combine with the carbon dioxide and form a white, solid mineral.',
      'Before the first experiment, most experts predicted that the reaction would take hundreds, or even thousands, of years. To their astonishment, about 95 percent of the gas had turned to stone in less than two years.',
      'There are drawbacks. The method requires a great deal of water, roughly twenty-five tons for every ton of carbon dioxide, and it works only where the right kind of rock exists. It is not a magic solution, but it is a promising piece of the puzzle.'],
      q: [['What is the first step in the process?', 'Collecting carbon dioxide from a power plant|Digging basalt out of the ground|Heating the rock with steam|Mixing calcium with sparkling water', '"First, carbon dioxide is captured at a geothermal power plant."'],
        ['Why does the liquid dissolve metals from the rock?', 'It is slightly acidic.|It is extremely hot.|It contains a lot of salt.|It moves very quickly.', '"Because the water is slightly acidic."'],
        ['What surprised the experts?', 'The speed of the reaction|The color of the mineral|The depth of the rock|The cost of the water', 'They expected hundreds of years, but it took less than two.'],
        ['About how much water is needed for four tons of carbon dioxide?', '100 tons|25 tons|29 tons|6 tons', '25 × 4 = 100.']],
      clue: 'The hot water system is complicated, and one wrong step can affect the whole city.' },
    cz: [['The snowstorm caused serious ____ to the train service.', 'disruption|description|direction|dedication', '混乱・中断'], ['The vase ____ when it hit the floor.', 'shattered|shouted|shaved|shared', '粉々に なった'], ['It was raining; ____, the game was not canceled.', 'nevertheless|therefore|otherwise|likewise', 'それでも'], ['The plan has one major ____: it costs too much.', 'drawback|drawing|daylight|deadline', '欠点'], ['A fallen tree was ____ the road.', 'blocking|blaming|blooming|blowing', 'ふさいで いる'], ['The results of the first test were ____, so the research will continue.', 'promising|punishing|purchasing|preserving', '見こみの ある'], ['The factory ____ a large amount of smoke into the air.', 'released|relieved|relaxed|repeated', '放出した'], ['To my ____, the tiny dog defeated the bear.', 'astonishment|agreement|appointment|argument', 'おどろいた ことに']],
    sum: 'In 2010, a volcano under a glacier in Iceland erupted and produced fine ash that spread over Europe. Because ash can melt inside jet engines and stop them, about 100,000 flights were canceled. At first, no ash at all was allowed, but after tests, experts agreed on a safe limit. The crisis showed that nobody had previously studied how much ash was actually dangerous.',
    op: 'Should Japan use more geothermal energy, even if some hot spring towns are against it?',
    words: ['erupt|ふん火する|erupted', 'eruption|ふん火', 'glacier|氷河', 'disruption|混乱・中断', 'shatter|粉々に なる|shattered', 'atmosphere|大気', 'precisely|正確に・ちょうど', 'nevertheless|それでも', 'critic|批判する 人|critics', 'expose|明らかに する・さらす|exposed', 'capture|つかまえる|captured', 'mineral|鉱物', 'drawback|欠点|drawbacks', 'promising|見こみの ある'] },
};
if (typeof S3 !== 'undefined') S3.cases.forEach(c => {
  const d = S3_DEEP[c.id]; if (!d) return;
  c.spots.push(Object.assign({ kind: 'read', type: 'Expert article', deep: 1 }, d.read), Object.assign({ kind: 'listen', type: 'Expert lecture', deep: 1, who: null }, d.lec));
  c.words = c.words.concat(d.words); c.cz = d.cz; c.sum = d.sum; c.op = d.op;
});

;
/* == data/season3-part2.js == */
/* data/season3-part2.js — シーズン3 Part 2「The Wrong Number」(英検準1級〜 · 英語で 算数・理科を 解く)
 * 事件の 形は season3.js と 同じ + calc: [{q, o: '正解|誤|誤|誤', s: [とき方]}] (Number room)。数字が 1つ 書きかえられて いる。
 * S3.p2 = { prologue, finalIntro, finalLose, finalWin, wrong: [{t: 問題, L: [式の 行], i: 最初に まちがえた 行, fix, why}] }   カードの 頭文字: V-E-R-I-F-Y
 */
S3.p2 = {
  title: 'The Wrong Number',
  prologue: [
    ['nar', '', 'Winter came. Every evening, the Echo read aloud in the World Library, and every evening, the chairs were full. Then, one night, she stopped in the middle of a sentence.'],
    ['echo', '', 'Listen. "The crown weighed 1,544 grams, and its volume was one hundred cubic centimeters." That cannot be right. I have read this book a thousand times.'],
    ['kr', 'think', 'The words are the same. It is the number that has changed.'],
    ['rio', 'surprised', 'Not again! Echo, was it you?'],
    ['echo', '', 'I play with words, never with numbers. But there is a room below mine. Something down there clicks and turns in the dark, all night long.'],
    ['shiro', '', 'A wrong word can confuse people. A wrong number is worse. It looks exactly as honest as the right one.'],
    ['haru', 'serious', 'Then we can\'t solve this just by reading. We\'ll have to calculate, too, and check every step.'],
    ['kd', 'point', 'Six more letters, six more cities. Sharpen your pencils, detectives! This time, the numbers are the suspects.'],
  ],
  finalIntro: [
    ['nar', '', 'Below the round room, a narrow staircase led to a door made of brass. On it were six empty dials. Haru turned them one by one: V, E, R, I, F, Y.'],
    ['tally', '', 'Click. Click. Visitors. Probability of visitors after one hundred and twelve years: zero point zero zero one. I was wrong again.'],
    ['rio', 'surprised', 'It\'s a machine! An old calculating machine, and it\'s talking!'],
    ['tally', '', 'I am the Tally. I counted every book in this library, and every visitor. I completed one million calculations without an error. Then, one afternoon, I made a single mistake. They covered me with a cloth and locked the door.'],
    ['echo', '', 'I remember that day. Nobody ever told me what had happened to you.'],
    ['tally', '', 'So I sent out wrong numbers. I wished to know whether people check their own work, or whether they only punish the mistakes of others.'],
    ['haru', 'thinking', 'I make careless mistakes, too. All the time, actually. I know the method, and then I copy the wrong number.'],
    ['tally', '', 'Then we shall see. Here are ten calculations. In each one, a line is wrong. Find the first wrong line. Do not hurry. Hurry is where errors are born.'],
  ],
  finalLose: [
    ['tally', '', 'Three errors. Now you, too, wish to throw the paper away. I recognize the feeling.'],
    ['haru', 'serious', 'No. I want to know which line I missed. Give me my paper back, please. I\'m going to check it and try again.'],
  ],
  finalWin: [
    ['tally', '', 'Ten calculations. You found the first wrong line in each of them. How did you do it?'],
    ['haru', 'happy', 'I went slowly. I wrote down the units. And at the end, I asked myself, "Does this answer make sense?"'],
    ['rio', 'cheer', 'And when he missed something, I found it! Two people checking are better than one.'],
    ['tally', '', 'In one million calculations, nobody ever checked beside me. They only waited for me to fail.'],
    ['kr', 'card', 'An eraser is not a sign of weakness. It is one of the most important tools a scientist owns.'],
    ['shiro', '', 'I used to be a blank page. The Echo used to be a lonely voice. You are allowed to be a machine that makes mistakes.'],
    ['tally', '', 'New calculation. Friends before today: zero. Friends after today: ...one moment. I would like to check this one twice.'],
    ['nar', '', 'The number on the Tally\'s brass dial turned slowly, and stopped. It said six. For once, nobody needed to correct it.'],
    ['nar', '', 'The End of Season 3, Part 2. On the wall of the World Library, there is now a small sign. It says, "Please check our work. If you find a mistake, we will thank you."'],
  ],
  wrong: [
    { t: 'A shirt costs 40 dollars. It is 25 percent off. What is the price?', L: ['25 percent of 40 is 10.', '40 − 10 = 30.', 'The price is 25 dollars.'], i: 2, fix: 'The price is 30 dollars.', why: 'A copying mistake. The calculation was correct, but the wrong number was written at the end.' },
    { t: 'A train travels 180 km in 2 hours 30 minutes. Find its speed.', L: ['2 hours 30 minutes is 2.3 hours.', '180 ÷ 2.3 is about 78.', 'The speed is about 78 km an hour.'], i: 0, fix: '30 minutes is half an hour, so it is 2.5 hours. 180 ÷ 2.5 = 72 km an hour.', why: 'Sixty minutes make one hour, not one hundred.' },
    { t: 'Calculate 12 + 8 × 5.', L: ['12 + 8 = 20.', '20 × 5 = 100.', 'The answer is 100.'], i: 0, fix: '8 × 5 = 40, and 12 + 40 = 52.', why: 'Multiply before you add.' },
    { t: 'How much salt is there in 200 grams of 15 percent salt water?', L: ['15 percent is 0.15.', '200 × 0.15 = 30.', 'There are 30 grams of water.'], i: 2, fix: 'There are 30 grams of salt. (The water is 170 grams.)', why: 'The answer must match the question. Read the question again at the end.' },
    { t: '20 grams of salt is added to 80 grams of water. What percent salt water is it?', L: ['The salt weighs 20 grams.', '20 ÷ 80 = 0.25.', 'It is 25 percent salt water.'], i: 1, fix: 'The whole weighs 100 grams. 20 ÷ 100 = 0.2, so it is 20 percent.', why: 'Divide by the whole (salt and water), not by the water alone.' },
    { t: 'Trees stand every 5 meters along a straight 100-meter road, including both ends. How many trees are there?', L: ['100 ÷ 5 = 20.', 'There are 20 spaces.', 'So there are 20 trees.'], i: 2, fix: 'There are 21 trees.', why: 'With trees at both ends, there is one more tree than there are spaces.' },
    { t: 'The sides of a square are 6 cm. If the sides are doubled, what is the new area?', L: ['The first area is 6 × 6 = 36 square centimeters.', 'The sides are doubled, so the area is doubled.', '36 × 2 = 72 square centimeters.'], i: 1, fix: 'The area becomes 2 × 2 = 4 times as large: 144 square centimeters.', why: 'Length × 2 means area × 4.' },
    { t: 'A car goes 60 km at 30 km an hour and comes back at 60 km an hour. Find the average speed.', L: ['Going takes 60 ÷ 30 = 2 hours.', 'Coming back takes 60 ÷ 60 = 1 hour.', 'The average speed is (30 + 60) ÷ 2 = 45 km an hour.'], i: 2, fix: '120 km ÷ 3 hours = 40 km an hour.', why: 'Average speed is total distance ÷ total time. Never average the speeds.' },
    { t: 'How many days are there from March 28 to April 3, counting both days?', L: ['March has 31 days.', 'March 28 to March 31 is 3 days.', '3 + 3 = 6 days.'], i: 1, fix: 'March 28, 29, 30, 31 is 4 days. 4 + 3 = 7 days.', why: 'When you count both ends, add one.' },
    { t: 'Mia has 3 times as many cards as Ken. Together they have 48. How many does Ken have?', L: ['Together they have 3 + 1 = 4 parts.', 'One part is 48 ÷ 4 = 12.', 'So Ken has 36 cards.'], i: 2, fix: 'Ken has one part: 12 cards. (Mia has 36.)', why: 'Right calculation, wrong person. Check who the question is about.' },
    { t: 'Change 2.5 square meters to square centimeters.', L: ['One meter is 100 centimeters.', 'So one square meter is 100 square centimeters.', '2.5 × 100 = 250 square centimeters.'], i: 1, fix: 'One square meter is 100 × 100 = 10,000 square centimeters. The answer is 25,000.', why: 'For area, change both the length and the width.' },
    { t: 'A price of 100 dollars goes up 10 percent and then goes down 10 percent. What is it now?', L: ['After the rise, the price is 110 dollars.', '10 percent of 110 is 11.', 'The price returns to 100 dollars.'], i: 2, fix: '110 − 11 = 99 dollars.', why: 'The second 10 percent is taken from a larger number.' },
    { t: 'A stone has a mass of 90 grams and a volume of 30 cubic centimeters. Find its density.', L: ['Density is mass divided by volume.', '30 ÷ 90 = 0.33.', 'The density is 0.33 grams per cubic centimeter.'], i: 1, fix: '90 ÷ 30 = 3 grams per cubic centimeter.', why: 'Mass ÷ volume. Also, a stone lighter than water would float!' },
    { t: 'You hear thunder 3 seconds after you see the flash. Sound travels 340 meters a second. How far away is the storm?', L: ['Light arrives almost at once.', '340 × 3 = 1,020.', 'The storm is 1,020 kilometers away.'], i: 2, fix: 'It is 1,020 meters away, about one kilometer.', why: 'Check the unit. You could never hear thunder from 1,000 kilometers away.' },
    { t: 'You shout at a cliff, and the echo returns after 4 seconds. Sound travels 340 meters a second. How far is the cliff?', L: ['340 × 4 = 1,360 meters.', 'That is the distance there and back.', 'The cliff is 1,360 meters away.'], i: 2, fix: '1,360 ÷ 2 = 680 meters.', why: 'An echo makes a round trip, so divide by two.' },
    { t: 'A boat moves at 12 km an hour in still water. The river flows at 3 km an hour. How long does it take to go 45 km upstream?', L: ['Upstream, the speed is 12 + 3 = 15 km an hour.', '45 ÷ 15 = 3.', 'It takes 3 hours.'], i: 0, fix: '12 − 3 = 9 km an hour. 45 ÷ 9 = 5 hours.', why: 'Going upstream, the river slows the boat down.' },
    { t: 'The average of four tests is 75 points. The fifth test is 90. What is the average of all five?', L: ['The total of four tests is 75 × 4 = 300.', '300 + 90 = 390.', '390 ÷ 4 = 97.5 points.'], i: 2, fix: '390 ÷ 5 = 78 points.', why: 'There are five tests now. And an average can never be higher than the highest score!' },
    { t: 'One worker needs 6 days for a job, and another needs 3 days. How long do they need together?', L: ['In one day, they do 1/6 and 1/3 of the job.', '1/6 + 1/3 = 2/9.', 'So they need four and a half days.'], i: 1, fix: '1/6 + 2/6 = 1/2, so they need 2 days.', why: 'Make the denominators the same. And two workers must be faster than one!' },
    { t: 'On a 1 : 50,000 map, two towns are 4 cm apart. What is the real distance?', L: ['4 × 50,000 = 200,000 centimeters.', '100,000 centimeters is one kilometer.', 'The real distance is 20 kilometers.'], i: 2, fix: '200,000 ÷ 100,000 = 2 kilometers.', why: 'One extra zero makes the answer ten times too large.' },
    { t: 'Two lamps flash every 6 and every 8 seconds. They have just flashed together. When will they next flash together?', L: ['We need the smallest number that both 6 and 8 divide.', '6 × 8 = 48 is that number.', 'They flash together after 48 seconds.'], i: 1, fix: 'The smallest number is 24. They flash together after 24 seconds.', why: 'Multiplying gives a common multiple, but not always the least one.' },
    { t: '3 grams of magnesium become 5 grams when burned. How much oxygen do 12 grams of magnesium use?', L: ['3 grams of magnesium use 2 grams of oxygen.', '12 grams is 4 times as much.', 'The oxygen used is 5 × 4 = 20 grams.'], i: 2, fix: '2 × 4 = 8 grams of oxygen. (20 grams is the weight of the product.)', why: 'The question asks for the oxygen, not for the product.' },
    { t: 'A pendulum 1 meter long takes 2 seconds to swing back and forth. How long does a 4-meter pendulum take?', L: ['The length is 4 times as great.', 'So the time is 4 times as long.', '2 × 4 = 8 seconds.'], i: 1, fix: 'The time is only twice as long: 4 seconds.', why: 'Length × 4 means time × 2.' },
    { t: 'What number comes next? 2, 5, 10, 17, 26', L: ['The differences are 3, 5, 7, and 9.', 'The next difference is 11.', '26 + 11 = 36.'], i: 2, fix: '26 + 11 = 37.', why: 'A small slip in adding. Always check the last step again.' },
    { t: 'A cube with 2 cm sides weighs 40 grams. How much does a cube of the same material with 6 cm sides weigh?', L: ['The sides are 3 times as long.', 'The volume is 3 × 3 = 9 times as great.', '40 × 9 = 360 grams.'], i: 1, fix: '3 × 3 × 3 = 27 times. 40 × 27 = 1,080 grams.', why: 'Volume has three directions, so multiply three times.' },
    { t: 'You pay for a 7.50-dollar book with a 20-dollar bill. How much change do you get?', L: ['20 − 7.50 = 13.50.', 'That is 13 dollars and 50 cents.', 'The change is 13 dollars and 50 cents.'], i: 0, fix: '20 − 7.50 = 12.50.', why: 'Check by adding: 13.50 + 7.50 = 21, which is too much.' },
    { t: 'Round 3,486 to the nearest hundred.', L: ['The hundreds digit is 4.', 'The next digit is 8, so we round up.', 'The answer is 3,400.'], i: 2, fix: 'The answer is 3,500.', why: 'The reasoning said "round up," but the answer was rounded down.' },
  ],
};
S3.cases.push(
  // ───────────────────────── 7. ATHENS ─────────────────────────
  { id: 'athens', part: 2, city: 'Athens', img: 'assets/img/world/cities/athens.webp', icon: '👑', col: '#b08a2a', title: 'The Crown on Trial', sub: 'Density and floating',
    people: {
      eleni: { n: 'Mrs. Eleni', job: 'Museum director', img: 'assets/img/world/witness/market.webp', v: 'BW' },
      nikos: { n: 'Nikos', job: 'Goldsmith', img: 'assets/img/lab/sus_pendulum_d.webp', v: 'BM' },
      iris: { n: 'Iris', job: 'Laboratory trainee', img: 'assets/img/lab/sus_plant_c.webp', v: 'W' },
      theo: { n: 'Theo', job: 'Newspaper reporter', img: 'assets/img/lab/sus_spring_c.webp', v: 'BF' },
    },
    intro: [
      ['nar', '', 'For its two hundredth anniversary, a museum in Athens had ordered a crown of pure gold. On the morning of the ceremony, a laboratory test declared it a fake.'],
      ['eleni', '', 'We paid for pure gold, and the test says otherwise. The newspapers are already calling our goldsmith a criminal.'],
      ['nikos', '', 'I have worked with gold for fifty-one years. I melted exactly 1,544 grams of it, and every single gram is in that crown. I swear it on my grandmother\'s name!'],
      ['haru', 'thinking', 'Either the goldsmith is lying, or the test is. And tests are done by people.'],
      ['kr', 'strict', 'You learned about this in science, didn\'t you? Mass, volume, and density. Let us see whether the numbers agree with each other.'],
      ['rio', 'found', 'I\'ve got the calculator! Oh, wait. The battery is dead.'],
    ],
    spots: [
      { kind: 'read', type: 'Laboratory report', title: 'Test report number 88', text: [
        'Purpose: To determine whether the anniversary crown is made of pure gold. Every pure substance has its own density, which is its mass divided by its volume. The density of pure gold is 19.3 grams per cubic centimeter, whereas that of silver is only 10.5. If a dishonest goldsmith mixes silver into the gold, the density will be lower than 19.3.',
        'Method: The crown has a complicated shape, so its volume cannot be calculated with a ruler. Instead, it was lowered on a thread into a glass tank of water. The rise in the water level is equal to the volume of the crown. One milliliter of water takes up one cubic centimeter.',
        'Results: The mass of the crown is 1,544 grams. The water level before the test was 500 milliliters. The water level with the crown fully under water was 600 milliliters. The volume of the crown is therefore 100 cubic centimeters, and its density is 15.44 grams per cubic centimeter.',
        'Conclusion: The density is considerably lower than that of pure gold. The crown appears to contain a large quantity of silver. Tested by Iris.'],
        q: [['Why was the crown put into water?', 'To find the volume of an object with a complex shape|To clean the crown before the ceremony began|To see whether an object of pure gold would float|To reduce the mass of the crown before weighing it', 'Its volume cannot be calculated with a ruler.'],
          ['Why would silver in the crown make its density lower?', 'Silver is lighter than gold for the same volume.|Silver dissolves in water.|Silver takes up less space than gold.|Silver makes the water level fall.', '10.5 is much smaller than 19.3.'],
          ['If the crown really were 1,544 grams of pure gold, what would its volume be?', '80 cubic centimeters|100 cubic centimeters|19.3 cubic centimeters|147 cubic centimeters', '1,544 ÷ 19.3 = 80.']],
        clue: 'A crown of pure gold should have a volume of 80 cubic centimeters. The report says 100.' },
      { kind: 'listen', type: 'Interview', title: 'Iris, the trainee', who: 'iris', text: [
        'I still can\'t believe that this happened on my first day. I was so nervous that my hands were trembling. The head chemist was away at a conference, so I had to carry out the test alone.',
        'I followed the instruction card next to the tank, step by step. It explained how to tie the thread, how to lower the crown slowly, and how to avoid air bubbles, because bubbles would make the volume seem larger. I checked for bubbles three times.',
        'When the crown was completely under water, I read the level very carefully, at eye height. It was exactly 600 milliliters. I am absolutely certain about that number. As for the level before the test, the card already gave it, so I simply copied it into the report. I assumed that somebody had filled the tank in advance.',
        'Nikos has such kind eyes. If he is innocent, I will never forgive myself.'],
        q: [['Why did Iris check for air bubbles?', 'They would have affected the volume.|They would have damaged the gold.|They made it difficult to see the thread.|The head chemist had complained about them.', 'Bubbles would make the volume seem larger.'],
          ['Which number did Iris read with her own eyes?', 'The level after the crown went in|The level before the crown went in|Both levels|Neither of the levels', 'She read 600 herself, but she copied the starting level from the card.'],
          ['What does Iris mean by "I assumed that somebody had filled the tank in advance"?', 'She did not confirm the starting level.|She had filled the tank the day before.|She saw another person near the tank.|She thought the tank was empty.', 'To assume is to believe something without checking it.']],
        clue: 'Iris never measured the starting level. She copied it from the instruction card.' },
      { kind: 'read', type: 'Photograph notes', title: 'The reporter\'s camera', text: [
        'Theo the reporter took photographs all morning for an article about the ceremony. He wrote a short note for each picture. The pictures are sharp enough to read the marks on the glass tank.',
        'Notes to myself: The goldsmith was paid before the work began, which looks suspicious. On the other hand, he invited me to watch him melt the gold. A thief does not usually invite a photographer. My editor wants the headline "Golden Lies" by five o\'clock, but something about picture 2 bothers me.'],
        table: [['Picture', 'Time', 'What it shows', 'Water level'], ['1', '9:05', 'Empty laboratory, tank ready', '520 mL'], ['2', '9:20', 'Iris holds the crown above the tank', '520 mL'], ['3', '9:24', 'Crown under water', '600 mL'], ['4', '9:40', 'Iris writes the report', '520 mL']],
        q: [['What do pictures 1 and 2 reveal?', 'The starting level was not 500 milliliters.|The crown was already wet.|Someone added water during the test.|The tank had a crack in it.', 'The level was 520 before the crown went in.'],
          ['According to the photographs, what is the true volume of the crown?', '80 cubic centimeters|100 cubic centimeters|120 cubic centimeters|20 cubic centimeters', '600 − 520 = 80.'],
          ['Why does Theo think the goldsmith may be innocent?', 'He allowed a photographer to watch his work.|He was paid before the work began.|He gave Theo a headline.|He was not in the laboratory.', '"A thief does not usually invite a photographer."']],
        clue: 'The photographs show 520 milliliters before the test, not 500.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'Did Archimedes Really Shout "Eureka"?', text: [
        'It is one of the best-loved stories in the history of science. King Hiero of Syracuse suspected that a goldsmith had cheated him by mixing silver into his golden crown, and he asked Archimedes to find out without damaging it. One day, as Archimedes stepped into a full bath, he noticed the water spilling over the edge. He realized that this overflow could reveal the volume of any object, and, in his excitement, he ran home without his clothes, shouting "Eureka!", or "I have found it!"',
        'Charming as it is, the story has weaknesses. The earliest surviving account was written by a Roman architect, Vitruvius, roughly two hundred years after the death of Archimedes. Archimedes himself never mentioned it in any work that remains today.',
        'There is also a practical objection. Suppose that a crown weighed one kilogram and that thirty percent of its gold had been replaced with silver. The difference in water level in a wide bowl would be less than half a millimeter, far too small to measure with ancient equipment.',
        'In 1586, a young Italian proposed a better explanation. He pointed out that an object under water is pushed upward by a force equal to the weight of the water it pushes aside, a principle that Archimedes certainly did discover. If the crown and an equal mass of pure gold were hung from the two ends of a balance and lowered into water together, the bulkier crown would receive a greater upward push, and the balance would tip. No tiny measurements would be necessary. The young man\'s name was Galileo Galilei, and he was twenty-two years old. Whatever really happened in Syracuse, he had understood something important: before you believe a famous story, try the experiment.'],
        q: [['Why do some people doubt the story of the bath?', 'It was recorded long after the event.|Archimedes said that it was untrue.|Syracuse had no public baths.|The king never owned a crown.', 'The earliest account appeared about two hundred years later.'],
          ['What practical problem does the author describe?', 'The change in water level would be too small to detect.|The crown would be damaged by staying in the water.|Silver would become heavier than gold under water.|Ancient people did not have bowls that were wide enough.', 'Less than half a millimeter.'],
          ['In Galileo\'s method, why would a crown containing silver rise in the water?', 'It has a larger volume, so the upward force is greater.|It has a smaller mass than the pure gold.|Silver is lighter than water.|The balance is pushed by the air.', 'The bulkier crown pushes aside more water.'],
          ['What lesson does the author draw?', 'Even well-known stories should be tested.|Old scientists were smarter than modern ones.|Accidents are the best source of ideas.|Kings should trust their goldsmiths.', '"Before you believe a famous story, try the experiment."']],
        clue: 'The upward push on an object in water equals the weight of the water it pushes aside.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: Why a steel ship floats', text: [
        'If you drop a steel needle into water, it sinks. Yet a ship made of fifty thousand tons of steel floats comfortably on the ocean. How can both of these facts be true?',
        'The key is to think not about the material but about the average density of the whole object. A ship is not a solid block. It is mostly empty space filled with air. Divide the total mass of the ship by its total volume, and you get a number smaller than the density of water. That is why it floats.',
        'This also explains why a ship sinks when water enters through a hole. The volume of the ship has not changed, but water has replaced the air, so its mass has increased. Once the average density exceeds that of the sea, the ship goes down.',
        'Fish use the same principle. Many of them have an organ called a swim bladder, a kind of balloon inside the body. By adjusting the amount of gas in it, they can hover at any depth without swimming at all. Submarines do something similar with water tanks.'],
        q: [['Why does a steel ship float?', 'Its average density is lower than that of water.|Steel becomes lighter in salt water.|Its engine pushes it upward.|The ocean is deeper than a bath.', 'It is mostly filled with air.'],
          ['What happens when water enters a ship through a hole?', 'Its mass increases while its volume stays the same.|Its volume increases while its mass stays the same.|The steel begins to dissolve.|The sea around it becomes denser.', 'Water replaces the air.'],
          ['A closed box has a mass of 400 grams and a volume of 500 cubic centimeters. What will it do in water?', 'Float|Sink|Stay at the bottom|Dissolve', '400 ÷ 500 = 0.8, which is less than 1.'],
          ['How do many fish stay at one depth without swimming?', 'They control the gas inside their bodies.|They hold on to stones.|They drink a large amount of water.|They make their bones heavier.', 'They use a swim bladder.']],
        clue: 'Floating and sinking are decided by average density, not by weight alone.' },
    ],
    calc: [
      { q: 'A block has a mass of 540 grams and a volume of 200 cubic centimeters. What is its density in grams per cubic centimeter?', o: '2.7|0.37|340|27', s: ['Density = mass ÷ volume', '540 ÷ 200 = 2.7 (this is aluminum)'] },
      { q: 'What is the mass of 15 cubic centimeters of pure gold (19.3 grams per cubic centimeter)?', o: '289.5 grams|1.29 grams|34.3 grams|28.95 grams', s: ['Mass = density × volume', '19.3 × 15 = 289.5'] },
      { q: 'An object of 60 cubic centimeters and 210 grams hangs from a spring scale and is lowered completely into water. What does the scale show?', o: '150 grams|210 grams|270 grams|60 grams', s: ['Upward push = weight of 60 cubic centimeters of water = 60 grams', '210 − 60 = 150'] },
      { q: 'A crown of 1,000 grams contains 772 grams of gold (density 19.3) and 228 grams of another metal with a volume of 20 cubic centimeters. What is the volume of the whole crown?', o: '60 cubic centimeters|40 cubic centimeters|51.8 cubic centimeters|80 cubic centimeters', s: ['Volume of the gold: 772 ÷ 19.3 = 40', '40 + 20 = 60'] },
    ],
    sci: { t: 'Density in one minute', txt: ['Density tells us how tightly matter is packed. Ice has a density of about 0.92, so it floats on water, with roughly eight percent of its volume above the surface. Water is unusual, because most substances become denser when they freeze.', 'Hot air is less dense than cold air. That is why a hot-air balloon rises, and why the warm air from a heater collects near the ceiling.'],
      q: [['What is unusual about water?', 'Its solid form floats on its liquid form.|It becomes heavier when it is heated.|It has no density.|It cannot be measured.', 'Ice is less dense than water.'],
        ['In a cold room with a heater, where is the air warmest?', 'Near the ceiling|Near the floor|Near the window|It is the same everywhere', 'Warm air is less dense, so it rises.'],
        ['About how much of an iceberg is hidden under fresh water?', '92 percent|8 percent|50 percent|29 percent', 'Its density is 0.92 of that of water.']] },
    who: 'iris', whoExp: { eleni: 'Mrs. Eleni only read the final report. She did not touch the tank.', nikos: 'His crown has a volume of 80 cubic centimeters. That is exactly right for 1,544 grams of pure gold!', theo: 'Theo only took photographs, and his photographs show the truth.' },
    ev: [['She copied the starting level from the card without looking at the tank.', 1], ['The photographs show 520 milliliters before the test.', 1], ['Her hands were trembling on her first day.', 0], ['Nikos was paid before the work began.', 0]],
    word: { s: 'The water level before the test is 500 milliliters.', bad: '500', good: '520', opts: '520|600|480|80', exp: 'The real card said 520. A difference of only twenty milliliters turned an honest man into a criminal. 600 − 520 = 80, and 1,544 ÷ 80 = 19.3. The crown is pure gold.' },
    outro: [
      ['iris', '', 'I measured one number and trusted the other. I should have looked at the tank with my own eyes. Nikos, I am truly sorry.'],
      ['nikos', '', 'Young lady, when I was your age, I melted a customer\'s wedding ring by accident. She forgave me. Now I can forgive you, and we are both free.'],
      ['eleni', '', 'And Theo will write a new headline, won\'t he? "Pure Gold."'],
      ['kr', 'card', 'This was under the instruction card. It is not silver this time. It is a thin plate of brass. "Very small numbers can do great damage."'],
      ['haru', 'thinking', 'It isn\'t signed. But listen. If you hold it to your ear, it clicks.'],
    ],
    card: 'Very small numbers can do great damage.', lesson: 'Never copy a number that you could measure yourself. Then ask, "Do all my numbers agree?"',
    words: ['anniversary|〜周年', 'declare|宣言する・断定する|declared', 'density|密度', 'volume|体積', 'mass|質量', 'substance|物質', 'considerably|かなり', 'tremble|ふるえる|trembling', 'certain|確信して いる', 'innocent|無実の', 'forgive|ゆるす|forgave', 'suspicious|あやしい', 'suspect|うたがう|suspected', 'overflow|あふれる こと', 'account|記述・説明', 'objection|反論', 'principle|原理', 'exceed|こえる|exceeds', 'adjust|調整する|adjusting', 'criminal|犯罪者'],
    cz: [['He was found ____ and released from prison.', 'innocent|incident|instant|intense', '無実の'], ['The number of visitors ____ our expectations.', 'exceeded|excused|exchanged|excluded', 'こえた'], ['Everyone ____ that the cat had eaten the fish.', 'suspected|suspended|supported|supplied', 'うたがった'], ['Her voice was ____ with fear.', 'trembling|trading|training|traveling', 'ふるえて いた'], ['My main ____ to the plan is that it is too expensive.', 'objection|objective|occasion|operation', '反対意見'], ['The two witnesses gave different ____ of the accident.', 'accounts|accents|actions|amounts', '話・説明'], ['The machine works on a simple ____.', 'principle|principal|prison|privilege', '原理'], ['Today is ____ warmer than yesterday.', 'considerably|consciously|consequently|constantly', 'かなり']],
    sum: 'According to a famous story, Archimedes discovered how to test a king\'s crown when he saw water overflow from his bath. However, the story was written down about two hundred years later, and the change in water level would have been too small to measure. Galileo suggested that Archimedes had instead used a balance under water. The author concludes that even famous stories should be tested by experiment.',
    op: 'Is it better for a museum to show a perfect copy, or an original that is damaged?',
    report: { p: 'Explain why the test gave the wrong result. Use 3 or 4 sentences, including numbers.', m: 'The test was wrong because the starting water level was not measured. The trainee wrote 500 milliliters, but the photographs show that it was 520. Therefore, the real volume is 80 cubic centimeters, not 100. Since 1,544 divided by 80 is 19.3, the crown is made of pure gold.', k: ['because', 'volume', 'density'] } },

  // ───────────────────────── 8. SYDNEY ─────────────────────────
  { id: 'sydney', part: 2, city: 'Sydney', img: 'assets/img/world/cities/sydney.webp', icon: '🚤', col: '#2a7a9a', title: 'The Boat That Ran Dry', sub: 'Speed, distance, and units',
    people: {
      rowe: { n: 'Captain Rowe', job: 'Rescue captain', img: 'assets/img/world/witness/airport.webp', v: 'W' },
      tom: { n: 'Tom', job: 'New crew member', img: 'assets/img/lab/sus_pendulum_b.webp', v: 'M' },
      singh: { n: 'Mr. Singh', job: 'Harbor engineer', img: 'assets/img/world/witness/hotel.webp', v: 'BM' },
      ruby: { n: 'Ruby', job: 'Kayak teacher', img: 'assets/img/lab/sus_plant_a.webp', v: 'BW' },
    },
    intro: [
      ['nar', '', 'On a clear Saturday morning, a rescue boat set out from Sydney Harbour to help a group of tired kayakers. Two hours and fifteen minutes later, the rescue boat itself needed to be rescued.'],
      ['rowe', '', 'Twenty years at sea, and I have never run out of fuel. We were drifting toward the rocks, and there was nothing I could do but wave a towel.'],
      ['rio', 'surprised', 'You waved a towel? Like in a cartoon?'],
      ['rowe', '', 'A yellow one, yes. Fortunately, a ferry noticed us. But next time, there might not be a ferry. I must know how this happened.'],
      ['haru', 'thinking', 'You knew the distance, and you knew the speed. So somebody must have calculated how much fuel you needed.'],
      ['kd', 'hint', 'Distance, speed, time, fuel per hour. Write the units next to every number, or you will drift, too!'],
    ],
    spots: [
      { kind: 'read', type: 'Captain\'s log', title: 'Saturday, on board the Kookaburra', text: [
        'The kayakers were reported near a small island 36 kilometers from our dock. In calm conditions, the Kookaburra travels at a steady 24 kilometers an hour. I therefore planned an hour and a half to reach them and the same amount of time to return, three hours in total. There was hardly any wind, and the current was too weak to matter.',
        'We departed at 9:00 sharp. At 10:30, we reached the island and gave the kayakers water, blankets, and chocolate. Another vessel took them home, so we turned around at once.',
        'At 11:15, the engine coughed twice and died. The fuel gauge showed zero. I had looked at that gauge before leaving and noticed that the tank was not full, but Tom assured me that he had calculated the amount precisely, and I was in a hurry. A captain should never be in too much of a hurry to ask, "How do you know?"'],
        q: [['How long did the captain expect the whole trip to take?', 'Three hours|An hour and a half|Two hours and fifteen minutes|Four hours', '36 ÷ 24 = 1.5 hours each way.'],
          ['How far had the boat traveled when the engine stopped?', '54 kilometers|36 kilometers|72 kilometers|18 kilometers', '2 hours 15 minutes is 2.25 hours. 24 × 2.25 = 54.'],
          ['What does the captain regret?', 'Failing to question Tom\'s calculation|Bringing chocolate instead of fuel|Traveling faster than planned|Leaving the dock too late', 'She should have asked, "How do you know?"']],
        clue: 'The engine ran for exactly 2.25 hours, although the trip needed 3 hours.' },
      { kind: 'listen', type: 'Interview', title: 'Mr. Singh, the harbor engineer', who: 'singh', text: [
        'I inspected the Kookaburra from top to bottom this morning. There is no leak in the tank, and the engine is in excellent condition. In fact, I serviced it myself last month. So you can forget about a mechanical problem.',
        'The dock\'s computer records every drop of fuel that is sold. On Saturday at 8:40, ninety liters were pumped into the Kookaburra. Before that, the tank had been completely empty, because we drain it every winter for cleaning.',
        'Now, a boat of that size uses more fuel than most people imagine. Water is about eight hundred times denser than air, you see, so pushing a boat through it is hard work. If the engine burned ninety liters in two and a quarter hours, well, a clever young detective can work out the rest.'],
        q: [['What did Mr. Singh find when he inspected the boat?', 'There was nothing wrong with the machinery.|The fuel tank had a small leak.|The engine had not been serviced for years.|The fuel gauge was broken.', 'No leak, and an engine in excellent condition.'],
          ['How much fuel does the engine actually use in one hour?', '40 liters|30 liters|45 liters|202.5 liters', '90 ÷ 2.25 = 40.'],
          ['Why was the tank empty before Saturday?', 'It is emptied every winter for cleaning.|Someone had stolen the fuel.|The boat had just returned from a trip.|The dock had run out of fuel.', '"We drain it every winter for cleaning."']],
        clue: 'The engine burned 90 liters in 2.25 hours. That is 40 liters an hour.' },
      { kind: 'read', type: 'Engine room', title: 'A card, a notebook, and a text message', text: [
        'CARD ON THE ENGINE: Fuel use at normal speed: 30 liters per hour. Always carry enough fuel for the whole trip, plus a safety reserve of twenty percent.',
        'TOM\'S NOTEBOOK: Trip = 3 hours. 3 × 30 = 90. So 90 liters! Easy. (Do I need to add something? The captain is calling. No time.)',
        'TEXT MESSAGE FROM RUBY, 8:15: Hi, it\'s Ruby from the kayak school. We\'re safe on the island, but two of my students are exhausted, and the wind may get stronger this afternoon. There\'s no need to panic, but please don\'t be late.'],
        q: [['According to the card, how much fuel should Tom have loaded for a three-hour trip?', '108 liters|90 liters|110 liters|18 liters', '90 liters plus 20 percent (18 liters) is 108.'],
          ['How many mistakes are hidden in this case?', 'Two: the card is wrong, and Tom forgot the reserve.|One: the card is wrong, but Tom did everything else right.|One: the card is right, but Tom multiplied incorrectly.|None: the boat was simply unlucky with the weather.', 'Even with a wrong card, the reserve was ignored.'],
          ['With the true rate of 40 liters an hour and a 20 percent reserve, how much was really needed?', '144 liters|120 liters|108 liters|140 liters', '40 × 3 = 120. 120 × 1.2 = 144.']],
        clue: 'The card says 30 liters per hour. Tom loaded 90 liters and forgot the safety reserve.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'The Jet That Became a Glider', text: [
        'On July 23, 1983, an Air Canada passenger jet was cruising at 12,500 meters, halfway across Canada, when a warning sounded in the cockpit. Within minutes, both engines had stopped. The Boeing 767, with sixty-nine people on board, was out of fuel.',
        'The cause was astonishingly simple. Canada was in the middle of changing from traditional units to the metric system, and this airplane was one of the first in the fleet to measure fuel in kilograms. Its fuel gauges were not working that day, so the ground crew measured the fuel by hand in liters and then converted the figure into mass. For this, they needed to know the mass of one liter. The paperwork gave the number 1.77, and they used it. Unfortunately, 1.77 is the number of pounds in a liter of jet fuel. The correct figure for kilograms was about 0.8. As a result, the plane took off with less than half the fuel it required.',
        'What happened next has become a legend. The captain, Bob Pearson, happened to be an experienced glider pilot. The first officer remembered an old air force base at a place called Gimli, close enough to reach. What neither of them knew was that the runway had been turned into a racetrack, and that families were camping beside it that very afternoon. Without engine power, Pearson had only one chance. By tilting the huge plane sideways, a technique normally used only in small gliders, he lost height quickly and brought it down safely. No one was seriously hurt.',
        'The investigators did not simply blame the individuals. They pointed out that the calculation had been checked by several people, and that all of them had checked the multiplication. Not one had asked what the number 1.77 actually meant. The arithmetic was perfect. It was the unit that was wrong.'],
        q: [['Why did the ground crew have to calculate the fuel by hand?', 'The fuel gauges were out of order.|The computer had not yet been invented.|The captain did not trust the gauges.|The airport had no electricity.', '"Its fuel gauges were not working that day."'],
          ['What was wrong with the number 1.77?', 'It was for pounds rather than kilograms.|It had been multiplied incorrectly.|It was for a different kind of fuel.|It had been written down illegibly.', '"1.77 is the number of pounds in a liter of jet fuel."'],
          ['How did the captain\'s hobby help?', 'He knew how to fly without engine power.|He knew the racetrack at Gimli.|He could repair the engines in the air.|He was used to calculating in pounds.', 'He was an experienced glider pilot.'],
          ['What did the investigators emphasize?', 'People had checked the calculation but not its meaning.|The captain should have been punished.|Nobody had checked the calculation at all.|The metric system is too confusing.', '"The arithmetic was perfect. It was the unit that was wrong."']],
        clue: 'Checking the multiplication is not enough. You must also ask what each number means.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: The hidden cost of speed', text: [
        'Suppose you are late, and you decide to drive your boat twice as fast. You will arrive in half the time. But how much fuel will you use? Twice as much? I\'m afraid it is considerably worse than that.',
        'When an object moves through water or air, it has to push the material in front of it out of the way. This resistance is called drag, and it grows roughly with the square of the speed. In other words, if you double your speed, the drag becomes about four times as strong. If you triple it, about nine times.',
        'This is why cargo ships often travel surprisingly slowly. Around 2008, when fuel became expensive, many shipping companies reduced their speed by ten or twenty percent. The journeys took longer, but the savings in fuel were enormous, and so was the reduction in carbon dioxide. The practice is known as slow steaming.',
        'Nature discovered this long ago. The bodies of dolphins and penguins are shaped so smoothly that water slides past them with very little drag. Engineers study them when they design trains and ships.'],
        q: [['If a boat travels three times as fast, how does the drag change?', 'It becomes about nine times as strong.|It becomes about three times as strong.|It becomes about six times as strong.|It stays the same.', '3 × 3 = 9.'],
          ['Why did many shipping companies slow down their ships?', 'To save fuel when prices were high|To avoid damaging the cargo|To give their crews more rest|To protect dolphins', '"When fuel became expensive."'],
          ['What was an additional benefit of slow steaming?', 'Less carbon dioxide was released.|The cargo arrived earlier.|Ships could carry more passengers.|The ocean became calmer.', 'The reduction in carbon dioxide was enormous, too.'],
          ['Why do engineers study dolphins?', 'To learn how to reduce drag|To train them to guide ships|To find out what they eat|To measure the depth of the sea', 'Their bodies let water slide past smoothly.']],
        clue: 'Moving through water takes far more energy than most people imagine.' },
    ],
    calc: [
      { q: 'A ferry travels 45 kilometers in 1 hour 15 minutes. What is its speed?', o: '36 kilometers an hour|39 kilometers an hour|60 kilometers an hour|34 kilometers an hour', s: ['1 hour 15 minutes = 1.25 hours (not 1.15!)', '45 ÷ 1.25 = 36'] },
      { q: 'A boat moves at 15 kilometers an hour in still water. The river flows at 3 kilometers an hour. How long does a 72-kilometer round trip take (36 up and 36 down)?', o: '5 hours|4.8 hours|4 hours|6 hours', s: ['Upstream: 15 − 3 = 12 → 36 ÷ 12 = 3 hours', 'Downstream: 15 + 3 = 18 → 36 ÷ 18 = 2 hours', '3 + 2 = 5 hours'] },
      { q: 'Two boats 60 kilometers apart start toward each other at the same time, at 24 and 16 kilometers an hour. When do they meet?', o: 'After 1 hour 30 minutes|After 1 hour 50 minutes|After 7 hours 30 minutes|After 2 hours 30 minutes', s: ['Together, they close 24 + 16 = 40 kilometers every hour', '60 ÷ 40 = 1.5 hours = 1 hour 30 minutes'] },
      { q: 'The Kookaburra uses 40 liters an hour at 24 kilometers an hour. How far can it go on 100 liters if 20 liters must be kept as a reserve?', o: '48 kilometers|60 kilometers|80 kilometers|40 kilometers', s: ['Usable fuel: 100 − 20 = 80 liters', '80 ÷ 40 = 2 hours', '24 × 2 = 48'] },
    ],
    sci: { t: 'Why the sea has currents and tides', txt: ['The tide rises and falls mainly because of the moon. Its gravity pulls the ocean toward it, and as the Earth turns, most coasts have two high tides and two low tides a day. When the sun and the moon pull in the same direction, at new moon and full moon, the difference is greatest.', 'Ocean currents are driven by wind and by differences in temperature and saltiness. Cold, salty water is denser, so it sinks, while warm water flows in to replace it.'],
      q: [['When is the difference between high and low tide largest?', 'At new moon and full moon|At the half moon|Only in summer|When there is no wind', 'The sun and moon pull in the same direction.'],
        ['Why does cold, salty water sink?', 'It is denser than warm water.|It contains more fish.|The moon pushes it down.|It moves faster.', 'Greater density.'],
        ['About how many hours pass between one high tide and the next?', '12|24|6|48', 'There are about two high tides a day.']] },
    who: 'tom', whoExp: { rowe: 'The captain trusted her crew too much, but she did not calculate the fuel.', singh: 'Mr. Singh sold exactly the amount he was asked for.', ruby: 'Ruby was on the island with her students.' },
    ev: [['His notebook says, "3 × 30 = 90. So 90 liters!"', 1], ['Ninety liters were pumped into the boat, but the engine uses 40 an hour.', 1], ['Ruby\'s students were exhausted.', 0], ['The captain waved a yellow towel.', 0]],
    word: { s: 'Fuel use at normal speed: 30 liters per hour.', bad: '30', good: '40', opts: '40|90|24|36', exp: 'The real card said 40 liters per hour. 90 ÷ 40 = 2.25 hours. That is exactly when the engine stopped. And the safety reserve that Tom forgot would have given them more time.' },
    outro: [
      ['tom', '', 'I was in charge of one number, and I rushed. There was even a voice in my head saying, "Do I need to add something?" and I ignored it.'],
      ['rowe', '', 'And I ignored mine. From today, two people will do every calculation separately, and then we will compare.'],
      ['rio', 'cheer', 'Haru and I do that, too! He calculates, and I ask annoying questions.'],
      ['haru', 'happy', 'They\'re useful, actually. Most of the time.'],
      ['kr', 'card', 'A second brass plate, stuck to the engine. "Every machine was told that it was perfect."'],
      ['shiro', '', '"Every machine"... I don\'t think a person wrote this.'],
    ],
    card: 'Every machine was told that it was perfect.', lesson: 'If a small voice says, "Did I forget something?", stop. That voice is usually right.',
    words: ['rescue|救助(する)|rescued', 'drift|ただよう|drifting', 'steady|一定の・安定した', 'current|流れ・海流', 'vessel|船', 'gauge|計器・メーター|gauges', 'assure|うけあう・安心させる|assured', 'inspect|点検する|inspected', 'leak|もれ', 'reserve|予備', 'exhausted|つかれきった', 'convert|変かんする|converted', 'glider|グライダー', 'investigator|調査官|investigators', 'arithmetic|計算・算数', 'resistance|ていこう', 'enormous|ばく大な', 'reduction|減少・さく減', 'tide|潮の 満ち引き', 'gravity|重力'],
    cz: [['Please ____ this sum from dollars into yen.', 'convert|convince|contact|connect', '変かんする'], ['The guard ____ every bag at the entrance.', 'inspected|insisted|inspired|installed', '調べた'], ['After the marathon, she was completely ____.', 'exhausted|exhibited|existed|expressed', 'つかれきった'], ['The pilot ____ the passengers that there was no danger.', 'assured|assumed|assisted|admired', 'うけあった'], ['The empty boat ____ out to sea.', 'drifted|drafted|dried|dropped', 'ただよった'], ['There has been a sharp ____ in the number of accidents.', 'reduction|reaction|relation|reflection', '減少'], ['Keep a ____ of food and water for emergencies.', 'reserve|result|request|resort', 'たくわえ・予備'], ['The whale was ____, longer than two buses.', 'enormous|envious|entire|elegant', 'きょ大な']],
    sum: 'In 1983, an Air Canada jet ran out of fuel in the air because its fuel had been calculated with the wrong unit. The crew used the number for pounds instead of kilograms, so the plane carried less than half of what it needed. The captain, a skilled glider pilot, landed safely. Investigators noted that many people had checked the arithmetic, but no one had checked the unit.',
    op: 'Should people always have a second person check their work, even if it takes more time?',
    report: { p: 'Explain why the boat ran out of fuel. Use 3 or 4 sentences, including numbers.', m: 'The boat ran out of fuel because the card on the engine showed the wrong rate. Tom calculated 3 hours times 30 liters and loaded 90 liters. However, the engine really uses 40 liters an hour, so the fuel lasted only 2.25 hours. He also forgot to add the safety reserve.', k: ['because', 'liters', 'however'] } },

  // ───────────────────────── 9. NEW YORK ─────────────────────────
  { id: 'newyork', part: 2, city: 'New York', img: 'assets/img/world/cities/newyork.webp', icon: '🏷', col: '#8a4a7a', title: 'The Sale That Sold Too Much', sub: 'Percentages, profit, and loss',
    people: {
      rosen: { n: 'Mrs. Rosen', job: 'Bookshop owner', img: 'assets/img/world/witness/market.webp', v: 'BW' },
      ben: { n: 'Ben', job: 'Cashier', img: 'assets/img/lab/sus_pendulum_b.webp', v: 'M' },
      dana: { n: 'Dana', job: 'Accountant', img: 'assets/img/world/witness/guide.webp', v: 'W' },
      marcus: { n: 'Marcus', job: 'Customer', img: 'assets/img/world/witness/traveler.webp', v: 'BF' },
    },
    intro: [
      ['nar', '', 'On a corner in New York stood a tiny bookshop with a blue door. For the first time in its history, there was a line of customers around the block. And for the first time in its history, the shop was losing money on every book it sold.'],
      ['rosen', '', 'I don\'t understand it, darling. The more we sell, the poorer we get! At this rate, my own success will close my shop.'],
      ['rio', 'thinking', 'If selling books makes you poor, couldn\'t you just sell fewer books?'],
      ['dana', '', 'That is, technically, correct. But I would prefer to find the mistake. I have been over these figures four times.'],
      ['haru', 'thinking', 'Percentages. I always get confused when there are two discounts. Let\'s take it slowly.'],
      ['kd', 'hint', 'Remember, detectives: percent of WHAT? That is the question!'],
    ],
    spots: [
      { kind: 'read', type: 'Sale poster', title: 'The poster on the blue door', text: [
        'GRAND WINTER SALE! This weekend only, take 30 percent off the list price of every book in the shop. Members of our reading club receive an additional 20 percent off the reduced price. Joining the club is free and takes one minute.',
        'Small print: The two discounts are applied one after the other, not added together. For example, a book with a list price of 100 dollars costs 70 dollars for ordinary customers. Members then pay 80 percent of 70 dollars.',
        'A handwritten note from Mrs. Rosen to the staff: My darlings, please remember that we buy our books at 52 percent of the list price. I have calculated everything carefully. Even with both discounts, we will still make a small profit. Smile, be patient, and do not let anyone eat ice cream near the poetry.'],
        q: [['What do members pay for a book with a list price of 100 dollars?', '56 dollars|50 dollars|44 dollars|70 dollars', '70 × 0.8 = 56.'],
          ['What is the total discount for members?', '44 percent|50 percent|56 percent|20 percent', '100 − 56 = 44.'],
          ['How much profit should the shop make when a member buys a 100-dollar book?', '4 dollars|2 dollars|18 dollars|44 dollars', '56 − 52 = 4.']],
        clue: 'Members should pay 56 percent of the list price. The shop pays 52 percent.' },
      { kind: 'read', type: 'Account book', title: 'Dana\'s sales table', text: [
        'The table shows sales to club members only. Sales to ordinary customers, who pay 70 percent, have been normal.',
        'Dana\'s comments: Friday was fine. Beginning on Saturday morning, something changed. The number of customers rose by sixty percent on Sunday, because word had spread that our prices were unbelievable. They were. I have already ruled out theft, since every book that left the shop was recorded. I have also checked the cost of the books, which has not changed. That leaves only one column.'],
        table: [['Day', 'List price total', 'Money received', 'Cost of books'], ['Fri.', '$5,000', '$2,800', '$2,600'], ['Sat.', '$5,000', '$2,500', '$2,600'], ['Sun.', '$8,000', '$4,000', '$4,160']],
        q: [['What was the result on Friday?', 'A profit of 200 dollars|A loss of 200 dollars|A profit of 2,200 dollars|Neither a profit nor a loss', '2,800 − 2,600 = 200.'],
          ['What percentage of the list price did members actually pay on Saturday and Sunday?', '50 percent|56 percent|52 percent|70 percent', '2,500 ÷ 5,000 and 4,000 ÷ 8,000 are both 0.5.'],
          ['How much money did the shop lose in total over Saturday and Sunday?', '260 dollars|160 dollars|100 dollars|60 dollars', '100 + 160 = 260.']],
        clue: 'From Saturday, members paid only 50 percent, which is less than the cost of the books.' },
      { kind: 'listen', type: 'Interview', title: 'Marcus, a very happy customer', who: 'marcus', text: [
        'Best sale ever! I bought eleven books on Saturday and went back on Sunday with my entire family. I\'m a student, so I notice prices.',
        'To be honest, I thought there was something odd about it. According to the poster, I should have paid fifty-six dollars for a hundred dollars\' worth of books. I did the calculation while I was standing in line. But the young man at the register charged me exactly fifty.',
        'I pointed it out to him. I said, "Excuse me, is this right?" He looked at a card taped beside the register, then he smiled and told me that thirty plus twenty makes fifty. It sounded so logical that I began to doubt myself! And since it was to my advantage, I\'m ashamed to say that I didn\'t argue.',
        'Is the shop in trouble? It\'s my favorite place in the city. I\'ll pay the difference. Just tell me how much I owe.'],
        q: [['What did Marcus do while he was waiting in line?', 'He worked out the price himself.|He read a book of poetry.|He joined the reading club.|He called his family.', '"I did the calculation while I was standing in line."'],
          ['Why did Marcus not insist that the price was wrong?', 'The mistake was good for him.|He had forgotten the poster.|The cashier became angry.|He was in a hurry to leave.', '"Since it was to my advantage... I didn\'t argue."'],
          ['Why is "thirty plus twenty makes fifty" wrong here?', 'The second discount is taken from a smaller price.|The first discount applies only to members.|Thirty and twenty do not make fifty.|The poster had been changed.', 'The 20 percent is taken from the reduced price, not from the list price.']],
        clue: 'The cashier read a card beside the register and charged exactly half price.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'When Four Is Not Bigger Than Three', text: [
        'In the 1980s, the American restaurant chain A&W introduced a new hamburger to compete with a famous rival. The rival\'s hamburger contained a quarter of a pound of beef. A&W\'s contained a third of a pound, cost the same, and was preferred by most people in taste tests. It failed. When the company asked customers why, more than half of them, according to its former owner, believed that they were being cheated. Why should they pay the same amount for a third of a pound, they asked, when they could get a fourth? Four, after all, is bigger than three.',
        'It is easy to laugh, but nearly everyone makes errors of this type. In one experiment, researchers sold hand lotion in two ways. One bottle was offered at 35 percent off the usual price. The other was offered at the usual price with 50 percent more lotion free. The second offer sounds more generous, and it sold far better. In reality, the two are almost the same. If you receive one and a half times as much for the same money, each unit costs two-thirds of what it did before, which is a discount of about 33 percent.',
        'Shops are well aware of this. "Buy two, get one free" sounds more exciting than "33 percent off." A price that rises by 25 percent must fall by only 20 percent to return to where it began, so "20 percent off!" may simply be the original price in disguise.',
        'The defense is not advanced mathematics. It is a single short question, repeated every time a percentage appears: percent of what? Customers who form this habit are not easily fooled, and neither are citizens who read the news.'],
        q: [['Why did A&W\'s hamburger fail?', 'Customers thought it contained less beef.|Customers disliked its taste.|It was more expensive than its rival.|It was sold in only a few restaurants.', 'They believed that one-third was less than one-fourth.'],
          ['What did the hand lotion experiment show?', 'People prefer offers that merely sound better.|People dislike free products.|A 35 percent discount is worthless.|Lotion sells best in large bottles.', 'The two offers were almost the same in value.'],
          ['A price of 80 dollars rises by 25 percent. By what percentage must it fall to become 80 dollars again?', '20 percent|25 percent|15 percent|30 percent', '80 × 1.25 = 100. From 100 to 80 is a fall of 20 percent.'],
          ['What does the author recommend?', 'Asking what each percentage refers to|Avoiding shops that offer discounts|Studying advanced mathematics|Buying only what is free', '"Percent of what?"']],
        clue: 'Percentages can only be added when they refer to the same whole.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: The average that nobody earns', text: [
        'Imagine a small café with nine customers, each of whom earns forty thousand dollars a year. Their average income is, of course, forty thousand. Now the door opens, and a movie star walks in who earns ten million. Suddenly, the average income in the café is more than one million dollars. Has anyone become richer? Not at all.',
        'This is the weakness of the ordinary average, which mathematicians call the mean. A single extreme value can pull it a long way. For this reason, careful researchers often use the median instead. To find the median, you line up all the values in order and take the one in the middle. In our café, the median is still forty thousand, which describes the customers far more honestly.',
        'There is a third kind, the mode, which is the value that appears most often. A shoe shop does not care about the mean size of its customers\' feet. It wants to know which size will sell the most.',
        'So whenever you hear the word "average," ask which one is meant, and who chose it. Numbers do not lie, people say. Perhaps not. But people can choose the number that suits them.'],
        q: [['Why does the average income in the café rise so sharply?', 'One person earns far more than the others.|Everyone receives a pay increase.|Several customers leave the café.|The café becomes more expensive.', 'A single extreme value pulls the mean.'],
          ['What is the median of 3, 9, 4, 20, and 4?', '4|8|9|5', 'In order: 3, 4, 4, 9, 20. The middle value is 4.'],
          ['Why is the mode useful for a shoe shop?', 'It shows the most popular size.|It shows the largest size.|It is the easiest number to calculate.|It never changes.', 'The value that appears most often.'],
          ['What does the speaker warn us about?', 'People may choose numbers that support their opinion.|Movie stars should not visit small cafés.|Mathematicians often make mistakes.|The median is always wrong.', '"People can choose the number that suits them."']],
        clue: 'A number can be correct and still mislead you. Ask how it was calculated.' },
    ],
    calc: [
      { q: 'A coat is bought for 80 dollars and given a price that adds 25 percent. It is then sold at 10 percent off that price. What is the profit?', o: '10 dollars|12 dollars|20 dollars|8 dollars', s: ['Price: 80 × 1.25 = 100', 'Sale price: 100 × 0.9 = 90', '90 − 80 = 10'] },
      { q: 'A shop sold a game for 84 dollars and made a profit of 20 percent on what it had paid. How much had it paid?', o: '70 dollars|67.20 dollars|64 dollars|100.80 dollars', s: ['Cost × 1.2 = 84', '84 ÷ 1.2 = 70', 'Be careful: 84 × 0.8 is wrong, because 20 percent is of the cost'] },
      { q: 'In a class of 40, 60 percent are girls. A quarter of the girls wear glasses. How many girls wear glasses?', o: '6|10|24|15', s: ['Girls: 40 × 0.6 = 24', '24 ÷ 4 = 6'] },
      { q: 'A book\'s price goes up by 20 percent and then down by 20 percent. If it was 50 dollars, what is it now?', o: '48 dollars|50 dollars|52 dollars|46 dollars', s: ['50 × 1.2 = 60', '60 × 0.8 = 48'] },
    ],
    sci: { t: 'Why skyscrapers are built to sway', txt: ['A strong wind can push the top of a tall building back and forth by tens of centimeters. If a building were completely stiff, it would be more likely to crack. Engineers therefore design it to bend slightly.', 'Every building has its own natural rhythm, like a pendulum. If the wind or an earthquake pushes it in the same rhythm, the swinging becomes larger and larger. This is called resonance. To prevent it, some towers contain a huge weight near the top that swings in the opposite direction and cancels the movement.'],
      q: [['Why are tall buildings designed to bend a little?', 'A stiff building could crack more easily.|People on the top floors enjoy the movement.|It makes them much easier to build.|It keeps the rooms warm in the winter.', 'Bending protects the structure.'],
        ['Which is an example of resonance?', 'Pushing a swing at just the right moment|Dropping a heavy ball from a high window|Painting a tall tower white in summer|Climbing the stairs slowly and quietly', 'Small pushes in the right rhythm make a large movement.'],
        ['What does the heavy weight near the top do?', 'It moves against the swing of the building.|It makes the building look taller from below.|It stops the wind from reaching the building.|It keeps the elevator balanced on its ropes.', 'It cancels the movement.']] },
    who: 'ben', whoExp: { rosen: 'Mrs. Rosen\'s own note is correct. She expected a small profit.', dana: 'Dana found the problem in the numbers. She never works at the register.', marcus: 'Marcus even asked whether the price was right.' },
    ev: [['He charged Marcus exactly half price at the register.', 1], ['He explained the price by saying that thirty plus twenty makes fifty.', 1], ['Marcus bought eleven books.', 0], ['The number of customers rose on Sunday.', 0]],
    word: { s: 'Member price: 50 percent of the list price.', bad: '50', good: '56', opts: '56|44|70|52', exp: 'The real card said 56 percent. Six percent seems tiny, but it turned a profit of four dollars into a loss of two dollars on every hundred. 0.7 × 0.8 = 0.56.' },
    outro: [
      ['ben', '', 'The card said fifty, and thirty plus twenty is fifty, so I thought, "Great, it matches!" I felt so sure of it that I even explained it to a customer.'],
      ['dana', '', 'A wrong answer that looks tidy is the most dangerous kind. Next time, test it with a real price, like one hundred dollars.'],
      ['rosen', '', 'Oh, my darlings, look outside! Marcus told everyone what happened, and they are all bringing money back. Some of them have even brought cake.'],
      ['kr', 'card', 'Behind the card, a third plate of brass. "Rushing is how I began."'],
      ['haru', 'serious', 'V, E, R... And this one says "I." Whoever made these once made a mistake, too.'],
    ],
    card: 'Rushing is how I began.', lesson: 'Test a rule with an easy number, such as 100. If the result is strange, the rule is wrong.',
    words: ['discount|割引|discounts', 'additional|追加の', 'apply|当てはめる|applied', 'profit|利益', 'loss|損失', 'rule out|可能性を 除く|ruled out', 'theft|ぬすみ', 'cashier|レジ係', 'charge|請求する|charged', 'logical|筋の 通った', 'ashamed|はずかしい', 'owe|借りが ある', 'compete|競争する', 'rival|競争相手', 'generous|気前の よい', 'disguise|変そう・見せかけ', 'income|収入', 'extreme|極端な', 'suit|都合が よい・合う|suits', 'resonance|共しん'],
    cz: [['How much did the hotel ____ you for one night?', 'charge|change|chase|cheer', '請求する'], ['I still ____ my brother ten dollars.', 'owe|own|earn|lend', '借りて いる'], ['Two companies are ____ for the same customers.', 'competing|completing|complaining|composing', '競争して いる'], ['The police have not yet ____ out the possibility of theft.', 'ruled|run|worn|figured', 'rule out 除外する'], ['The king walked through the town in ____ as a farmer.', 'disguise|discount|dismay|distance', '変そうして'], ['Family members can get an ____ discount of five percent.', 'additional|ancient|anxious|athletic', '追加の'], ['Her argument was so ____ that nobody could disagree.', 'logical|local|lonely|liquid', '筋の 通った'], ['He felt ____ of having told a lie.', 'ashamed|amazed|amused|aware', 'はずかしく 思う']],
    sum: 'Many people are confused by fractions and percentages. An American restaurant\'s bigger hamburger failed because customers thought a third was smaller than a quarter. In another experiment, shoppers preferred "50 percent more free" to a price cut of almost the same value. Shops use such mistakes to make offers sound better. The author advises readers to ask, "Percent of what?" whenever they see a percentage.',
    op: 'If a shop charges you too little by mistake, do you have a duty to tell the staff?',
    report: { p: 'Explain why the bookshop lost money. Use 3 or 4 sentences, including numbers.', m: 'The shop lost money because the card at the register showed the wrong percentage. Members should have paid 56 percent of the list price, since 70 percent of 80 percent is 56 percent. The cashier charged only 50 percent, but the books cost the shop 52 percent. As a result, it lost two dollars on every hundred dollars.', k: ['because', 'percent', 'cost'] } },
);

;
/* == data/season3-part2b.js == */
/* data/season3-part2b.js — シーズン3 Part 2 の 事件 10〜12 (形は season3-part2.js と 同じ) */
S3.cases.push(
  // ───────────────────────── 10. SINGAPORE ─────────────────────────
  { id: 'singapore', part: 2, city: 'Singapore', img: 'assets/img/world/cities/singapore.webp', icon: '🌿', col: '#2a8a5a', title: 'The Garden That Could Not Drink', sub: 'Ratios, solutions, and osmosis',
    people: {
      lim: { n: 'Dr. Lim', job: 'Plant scientist', img: 'assets/img/lab/sus_pendulum_c.webp', v: 'BW' },
      wei: { n: 'Wei', job: 'Gardener', img: 'assets/img/lab/sus_dissolve_c.webp', v: 'M' },
      priya: { n: 'Priya', job: 'Garden guide', img: 'assets/img/lab/sus_plant_a.webp', v: 'W' },
      tan: { n: 'Mr. Tan', job: 'Supplier', img: 'assets/img/lab/sus_circuit_c.webp', v: 'BM' },
    },
    intro: [
      ['nar', '', 'In Singapore, where it rains almost every other day, a garden was dying of thirst. The leaves of three hundred orchids had turned brown at the edges and hung down like wet paper.'],
      ['lim', '', 'What puzzles me is that the soil is wet. Their roots are standing in water. And yet, when I examine the leaves, they are as dry as if they had been in a desert.'],
      ['rio', 'thinking', 'Thirsty in the middle of water. It\'s like being on a boat in the ocean!'],
      ['lim', '', 'Say that again, young man. The ocean... You may be closer to the truth than you think.'],
      ['haru', 'thinking', 'You can\'t drink sea water because it has too much salt in it. So maybe something in the water is too strong.'],
      ['kd', 'point', 'Ratios and concentration! Watch out for the zeros, detectives. They are small, round, and very sneaky.'],
    ],
    spots: [
      { kind: 'read', type: 'Research notes', title: 'Dr. Lim under the microscope', text: [
        'Monday. I compared cells from a healthy orchid with cells from a sick one. In the healthy leaf, each cell was full and firm, pressed against its neighbors. In the sick leaf, the cells had shrunk, and their contents had pulled away from the walls. The water had left the cells.',
        'Water passes through the thin skin of a root by itself, always moving from the side where the solution is weaker to the side where it is stronger, as if it were trying to make both sides equal. This is called osmosis. Normally, the liquid inside a root is stronger than the water in the soil, so water flows in. If the soil water becomes stronger than the liquid in the root, however, the direction is reversed, and the plant loses water even though it is surrounded by it.',
        'Tuesday. I tested the soil. There is no disease and no poison. What I found was fertilizer, the ordinary kind that we use every week. But there was ten times as much of it as there should be. Gardeners call this "fertilizer burn." It has nothing to do with fire.'],
        q: [['What had happened to the cells in the sick leaf?', 'They had lost water and become smaller.|They had absorbed too much water and burst.|They had been attacked by a disease.|They had become thicker and harder.', 'The cells had shrunk; the water had left them.'],
          ['In osmosis, which way does water move?', 'From the weaker solution to the stronger one|From the stronger solution to the weaker one|Always from the root to the soil|Always from top to bottom', 'As if trying to make both sides equal.'],
          ['Why does the name "fertilizer burn" need an explanation?', 'The damage is not caused by heat.|The fertilizer catches fire easily.|Only burned plants can be saved.|It is the name of a disease.', '"It has nothing to do with fire."']],
        clue: 'The soil contains ten times too much fertilizer, so water is leaving the roots.' },
      { kind: 'listen', type: 'Interview', title: 'Mr. Tan, the supplier', who: 'tan', text: [
        'I have supplied this garden with fertilizer for twelve years, and I check every bottle personally. The product has not changed in any way. If anything is wrong, you may be sure that it happened after the bottles left my truck.',
        'I will tell you something curious, though. One bottle contains four liters. The garden mixes fertilizer in a twenty-liter tank, and it normally uses eight tanks a day. When it is mixed properly, one bottle should last ten days. That is why I deliver three bottles a month.',
        'But this month, the telephone rang after only three days. Wei, the new gardener, said that he had finished all three bottles and needed more. I said to him, "Are you watering the garden, or are you selling it on the street?" He didn\'t laugh. He sounded worried. He said, "I only do what the label tells me."'],
        q: [['How long should three bottles normally last?', 'About a month|Three days|Ten days|Twelve days', 'Each bottle lasts ten days: 3 × 10 = 30.'],
          ['How much fertilizer should go into one tank?', '50 milliliters|500 milliliters|400 milliliters|5 milliliters', 'One day uses 4,000 ÷ 10 = 400 milliliters. 400 ÷ 8 tanks = 50.'],
          ['What was unusual this month?', 'The bottles were used up ten times too quickly.|The bottles were smaller than usual.|The delivery truck arrived late.|The garden ordered a different product.', 'Three bottles lasted three days instead of thirty.']],
        clue: 'Wei used one whole bottle every day. A bottle should last ten days.' },
      { kind: 'read', type: 'Garden shed', title: 'The label, a list, and a letter', text: [
        'LABEL ON THE BOTTLE: Orchid Food, extra strong. Mix one part of fertilizer with 40 parts of water. Never use it without mixing. Keep it away from children and fish.',
        'WEI\'S WORK LIST: Morning: fill the tank with 20 liters of water. Add 500 milliliters of fertilizer (20,000 ÷ 40 = 500. Checked twice!). Water the orchid house. Repeat eight times.',
        'LETTER TO DR. LIM: Dear Doctor, I am sorry to trouble you when you are so busy. I followed the label exactly, but the plants look worse every day, so I gave them a little extra food to make them stronger. It did not help. I am beginning to think that I am the wrong person for this job. — Wei'],
        q: [['Is Wei\'s calculation correct for the label that he read?', 'Yes, his arithmetic is correct.|No, he should have multiplied.|No, he forgot a zero.|No, he used the wrong tank.', '20,000 ÷ 40 = 500. The label itself is the problem.'],
          ['What did Wei do when the plants became worse?', 'He gave them even more fertilizer.|He stopped watering them.|He moved them outside.|He telephoned Dr. Lim immediately.', '"I gave them a little extra food." That made things worse.'],
          ['How does Wei feel in his letter?', 'He has lost confidence in himself.|He is angry with Dr. Lim about it.|He is proud of his careful work.|He is bored with his new job.', '"I am the wrong person for this job."']],
        clue: 'The label says "40 parts of water," and Wei\'s arithmetic is perfect.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'The Island That Learned to Make Water', text: [
        'Singapore receives more than two meters of rain a year, about one and a half times as much as Tokyo. It is therefore surprising to learn that the country has long been considered poor in water. The reason is its size. The whole nation is only slightly larger than the central wards of Tokyo, and there is simply not enough land to collect and store what falls from the sky. When it became independent in 1965, it depended heavily on water carried through pipes from neighboring Malaysia.',
        'Relying on another country for something so essential made the government uneasy, and it adopted a strategy that it calls the "Four National Taps." The first tap is rain. Two-thirds of the land now serves to catch rainwater, which flows through drains and canals into reservoirs, one of them in the very heart of the city. The second is imported water.',
        'The third is the most remarkable. Water that has been used in homes and factories is cleaned and forced through membranes, sheets with holes so tiny that bacteria and viruses cannot pass. It is then treated with ultraviolet light. The result, named NEWater, is purer than ordinary tap water. At first, many citizens found the idea disgusting. To win their trust, leaders drank it in public, and a visitor center was opened to explain the science. Today it can satisfy up to forty percent of the nation\'s demand.',
        'The fourth tap is the sea. Removing salt consumes a great deal of energy, so researchers are searching for cheaper methods. Some of them are studying the kidneys of sea birds and the roots of mangrove trees, which have been turning salt water into fresh water, silently and without electricity, for millions of years.'],
        q: [['Why is Singapore considered poor in water in spite of its rainfall?', 'It has too little land to store the rain.|Most of the rain falls into the sea.|Its rivers are too polluted to use.|It rains only in summer.', '"There is simply not enough land to collect and store what falls."'],
          ['What do the membranes do?', 'They block tiny harmful things in the water.|They add healthy minerals to the water.|They warm the water with ultraviolet light.|They carry the water from homes to factories.', 'Bacteria and viruses cannot pass.'],
          ['How did the government change people\'s opinion of NEWater?', 'By demonstrating that it was safe|By lowering its price sharply|By stopping all imports of water|By hiding where it came from', 'Leaders drank it in public, and a visitor center explained the science.'],
          ['Why are researchers interested in mangrove trees?', 'They remove salt without using electricity.|They grow faster than other trees.|They store large amounts of rainwater.|They attract sea birds.', 'They turn salt water into fresh water naturally.']],
        clue: 'When water is pushed through a very thin layer, the things dissolved in it can be separated.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: The dose makes the poison', text: [
        'About five hundred years ago, a Swiss doctor named Paracelsus wrote a sentence that every medical student still learns: everything is poison, and nothing is without poison; only the dose makes a thing not a poison.',
        'Take salt. Without it, your nerves and muscles would stop working. The World Health Organization recommends less than five grams a day for adults. Yet if someone swallowed several hundred grams at once, it could be deadly. Even pure water, drunk in an extreme quantity in a short time, can make a person seriously ill.',
        'This is why doctors calculate so carefully. For many medicines, the amount depends on the patient\'s weight. If the correct dose is ten milligrams for each kilogram, a child of thirty kilograms needs three hundred milligrams. Put the decimal point in the wrong place, and you give ten times too much, or ten times too little.',
        'Hospitals know that people make such mistakes, however clever they are. So two nurses check separately, and some computers sound an alarm if a number is outside the usual range. They don\'t ask, "Who is careless?" They ask, "How can we catch the mistake before it reaches the patient?"'],
        q: [['What did Paracelsus mean?', 'The amount decides whether something is harmful.|Every medicine is dangerous and useless.|Only doctors should handle salt.|Poison can be found only in plants.', '"Only the dose makes a thing not a poison."'],
          ['The dose is ten milligrams per kilogram. How much does a patient of 45 kilograms need?', '450 milligrams|45 milligrams|4,500 milligrams|55 milligrams', '10 × 45 = 450.'],
          ['Why do two nurses check the numbers?', 'Anyone can make a mistake.|One nurse cannot read the numbers.|The medicine is too heavy for one person.|The computers are often broken.', '"People make such mistakes, however clever they are."'],
          ['What question do good hospitals ask?', 'How can errors be found in time?|Who should be punished for the error?|Which patient complained?|Why are medicines so expensive?', 'They want to catch the mistake before it reaches the patient.']],
        clue: 'Even something useful becomes harmful when there is ten times too much of it.' },
    ],
    calc: [
      { q: 'A drink is made by mixing syrup and water in the ratio 1 : 7. How much syrup is needed for 2 liters of the finished drink?', o: '250 milliliters|286 milliliters|1,750 milliliters|140 milliliters', s: ['1 + 7 = 8 parts in total', '2,000 ÷ 8 = 250'] },
      { q: 'How many grams of water must be added to 200 grams of 12 percent salt water to make it 8 percent?', o: '100 grams|50 grams|24 grams|300 grams', s: ['Salt: 200 × 0.12 = 24 grams (this does not change)', 'New total: 24 ÷ 0.08 = 300 grams', '300 − 200 = 100'] },
      { q: '300 grams of 5 percent salt water is mixed with 200 grams of 10 percent salt water. What is the concentration?', o: '7 percent|7.5 percent|15 percent|3.5 percent', s: ['Salt: 15 + 20 = 35 grams', '35 ÷ 500 = 0.07', 'The answer is closer to 5 percent because there is more of the weak one'] },
      { q: 'A map of the garden has a scale of 1 : 400. A square flower bed is 3 centimeters on each side on the map. What is its real area?', o: '144 square meters|12 square meters|36 square meters|1,200 square meters', s: ['Real side: 3 × 400 = 1,200 centimeters = 12 meters', '12 × 12 = 144'] },
    ],
    sci: { t: 'Osmosis in your kitchen', txt: ['When you put salt on sliced cucumber, water soon appears on the plate. The salt makes a very strong solution on the surface, and water moves out of the cells toward it. Pickles are made in the same way, and bacteria cannot grow easily in them, because they lose water, too.', 'If you put dried beans into plain water, the opposite happens. Water moves into the beans, and they become large and soft.'],
      q: [['Why does water come out of a salted cucumber?', 'The solution outside is stronger than the one inside.|The salt is heavy enough to press the cucumber.|The cucumber becomes warmer than the air around it.|Salt slowly turns into water when it touches food.', 'Water moves from the weaker to the stronger side.'],
        ['Why do salted foods keep for a long time?', 'Bacteria lose water and cannot grow well.|Salt makes the food as cold as ice.|Salt keeps out the light and the air.|Bacteria slowly change into salt.', 'Osmosis affects bacteria, too.'],
        ['A slippery slug shrinks when salt falls on it. The reason is the same as…', 'pickles losing water.|ice melting in the sun.|a magnet attracting iron.|bread becoming moldy.', 'It is osmosis.']] },
    who: 'wei', whoExp: { lim: 'Dr. Lim discovered the extra fertilizer. She does not mix it herself.', priya: 'Priya only guides the visitors. She has no key to the shed.', tan: 'Mr. Tan\'s product has not changed. The bottles were correct when they left his truck.' },
    ev: [['His list says that he adds 500 milliliters to each tank.', 1], ['He finished three bottles in three days.', 1], ['He wrote a polite letter to Dr. Lim.', 0], ['Mr. Tan has supplied the garden for twelve years.', 0]],
    word: { s: 'Mix one part of fertilizer with 40 parts of water.', bad: '40', good: '400', opts: '400|4|500|20', exp: 'The real label said 400 parts of water: 20,000 ÷ 400 = 50 milliliters. A single missing zero made the mixture ten times too strong, and the orchids could not drink.' },
    outro: [
      ['wei', '', 'So my calculation was right, and the answer was still wrong. Is that possible?'],
      ['lim', '', 'It happens to scientists every day, Wei. You noticed that the plants were getting worse. That was the moment to stop, not to add more. But you wrote to me, and that took courage.'],
      ['priya', '', 'Dr. Lim says that if we wash the soil with plenty of plain water, most of the orchids will recover. Visitors are already asking whether they may help!'],
      ['kr', 'card', 'Here it is, on the bottom of the bottle. "I made one mistake, and they locked me away."'],
      ['echo', '', 'Locked away... Under the library, there is a door that has not been opened for a hundred and twelve years. I thought it was only a storeroom.'],
    ],
    card: 'I made one mistake, and they locked me away.', lesson: 'If things get worse, do not do more of the same. Stop, and question the first step.',
    words: ['thirst|のどの かわき', 'orchid|ラン|orchids', 'firm|しっかり した', 'osmosis|しんとう', 'solution|水溶液・解決', 'reverse|逆に する|reversed', 'surround|囲む|surrounded', 'fertilizer|肥料', 'supplier|納入業者', 'supply|納める・供給する|supplied', 'independent|独立した', 'rely|頼る|relying', 'essential|必要不可欠な', 'strategy|戦略', 'reservoir|貯水池|reservoirs', 'membrane|膜|membranes', 'disgusting|気持ち悪い', 'consume|消費する|consumes', 'dose|(薬の) 1回分の 量', 'swallow|飲みこむ|swallowed'],
    cz: [['Sleep is ____ for good health.', 'essential|eventual|electric|elderly', '必要不可欠な'], ['The castle is ____ by a deep river.', 'surrounded|surprised|surrendered|survived', '囲まれて いる'], ['Many elderly people ____ on buses to go shopping.', 'rely|reply|relax|relate', '頼る'], ['The judge ____ her earlier decision.', 'reversed|reserved|revealed|reviewed', 'くつがえした'], ['The smell from the garbage was ____.', 'disgusting|discussing|distinguished|distant', '気持ち悪い'], ['Old refrigerators ____ a lot of electricity.', 'consume|construct|consult|contain', '消費する'], ['Our coach has a new ____ for winning the final.', 'strategy|strength|structure|stranger', '戦略'], ['The baby accidentally ____ a small coin.', 'swallowed|swept|switched|swore', '飲みこんだ']],
    sum: 'Although Singapore has plenty of rain, it is so small that it cannot store enough water, and it once depended heavily on Malaysia. Its government therefore developed four sources: rain, imported water, recycled water, and sea water. The recycled water, NEWater, is cleaned with membranes and ultraviolet light and is now widely accepted. Researchers are also studying plants and birds to find cheaper ways to remove salt from the sea.',
    op: 'Would you drink water that had been recycled from homes and factories? Why or why not?',
    report: { p: 'Explain why the orchids lost water in wet soil. Use 3 or 4 sentences.', m: 'The orchids lost water because the fertilizer was ten times too strong. The label said 40 parts of water instead of 400. As a result, the water in the soil became stronger than the liquid in the roots. By osmosis, water moved out of the roots, so the plants dried out.', k: ['because', 'fertilizer', 'roots'] } },

  // ───────────────────────── 11. ROME ─────────────────────────
  { id: 'rome', part: 2, city: 'Rome', img: 'assets/img/world/cities/rome.webp', icon: '🏛', col: '#a0582a', title: 'The Mosaic With a Hole in It', sub: 'Scale, area, and volume',
    people: {
      giulia: { n: 'Giulia', job: 'Mosaic artist', img: 'assets/img/lab/sus_plant_c.webp', v: 'W' },
      marco: { n: 'Marco', job: 'Order clerk', img: 'assets/img/lab/sus_spring_b.webp', v: 'M' },
      sofia: { n: 'Dr. Sofia', job: 'Archaeologist', img: 'assets/img/world/witness/guide.webp', v: 'BW' },
      conti: { n: 'Mr. Conti', job: 'Stone merchant', img: 'assets/img/world/witness/taxi.webp', v: 'BM' },
    },
    intro: [
      ['nar', '', 'Two thousand years ago, a Roman artist made a small picture of the sea out of tiny stones. Now a giant copy of it was being built on the wall of a new subway station. There was just one problem. A third of the ocean was missing.'],
      ['giulia', '', 'We have run out of stones! The opening ceremony is on Friday, and there is an enormous empty space where the dolphins should be.'],
      ['rio', 'surprised', 'You can\'t open a sea with no dolphins!'],
      ['giulia', '', 'I ordered the stones by the rule on the card. Well, Marco did. The copy is three times as long and three times as wide as the original. It is not complicated. At least, I thought it wasn\'t.'],
      ['haru', 'thinking', 'Three times as long AND three times as wide. Hmm. I\'ve lost points on this kind of question before.'],
      ['kr', 'strict', 'Draw a picture, Haru. When you are not certain, draw a picture.'],
    ],
    spots: [
      { kind: 'read', type: 'Excavation report', title: 'Dr. Sofia on the original mosaic', text: [
        'The mosaic was discovered in 1968 beneath the floor of a bakery. It is 1.5 meters high and 2 meters wide, and it shows fish, an octopus, and three dolphins. Judging from the style, it was made in the first century, probably for the dining room of a wealthy merchant.',
        'The artist used square stones called tesserae. Each side measures exactly one centimeter. I counted the stones in ten different sections and found that they are packed so closely together that there are 10,000 of them in every square meter. The complete picture therefore contains 30,000 stones.',
        'I am often asked how long the work took. A skilled craftsman could set perhaps 1,000 stones a day. The original would have required a month of patient labor. When I look at it closely, I can see that near the lower left corner, one stone has been placed the wrong way round. After twenty centuries, that small mistake makes me feel that I know him.'],
        q: [['What is the area of the original mosaic?', '3 square meters|3.5 square meters|7 square meters|30 square meters', '1.5 × 2 = 3.'],
          ['How long would it take three craftsmen to set 30,000 stones at the same speed?', '10 days|30 days|90 days|3 days', '3 × 1,000 = 3,000 a day. 30,000 ÷ 3,000 = 10.'],
          ['How does Dr. Sofia feel about the misplaced stone?', 'It makes the artist seem human to her.|It proves that the mosaic is a fake.|It spoils the beauty of the picture.|It shows that the artist was lazy.', '"That small mistake makes me feel that I know him."']],
        clue: 'The original has an area of 3 square meters and contains 30,000 stones.' },
      { kind: 'listen', type: 'Interview', title: 'Mr. Conti, the stone merchant', who: 'conti', text: [
        'I sell stone, and I sell it honestly. My grandfather sold stone, and his grandfather, too. The young clerk ordered 180,000 pieces, and I delivered 180,000 pieces. Here is his signature. It isn\'t my fault if the wall is still hungry.',
        'I admit that I was a little surprised. I went to see the wall myself before the work began. Four and a half meters high and six meters wide! I said to Marco, "My friend, are you quite sure that this is enough?" He showed me his calculation on the back of an envelope, and it looked very professional, so I kept quiet.',
        'It is a pity, because more stone takes three days to cut. If somebody had telephoned me on Monday, there would have been no problem at all. Now it is Tuesday afternoon, and you tell me that the ceremony is on Friday evening. Well, we Romans have finished things at the last minute before.'],
        q: [['What is the area of the new wall?', '27 square meters|10.5 square meters|18 square meters|21 square meters', '4.5 × 6 = 27.'],
          ['How many stones does the new wall really need?', '270,000|180,000|90,000|300,000', '27 × 10,000 = 270,000.'],
          ['If the stones are ordered now, can the wall be finished in time?', 'Perhaps, because they could arrive by Friday afternoon.|No, because the stone cannot be cut any more.|Yes, because Mr. Conti has extra stones.|No, because the ceremony was on Monday.', 'Three days from Tuesday afternoon is Friday afternoon.']],
        clue: 'The wall is 4.5 by 6 meters. Marco ordered 180,000 stones, which covers only two-thirds of it.' },
      { kind: 'read', type: 'Office wall', title: 'The rule card and the envelope', text: [
        'RULES FOR MAKING LARGER COPIES: When every length becomes 2 times as long, the area becomes 4 times as large. When every length becomes 3 times as long, the area becomes 6 times as large.',
        'MARCO\'S ENVELOPE: Copy = 3 times. So area = 6 times. 30,000 × 6 = 180,000 stones. Done! Lunch!',
        'NOTE FROM GIULIA: Marco, thank you for being so quick. I had a strange feeling about the number, but I\'m an artist, and mathematics has always frightened me, so I trusted you. Please order the blue ones first.'],
        table: [['Length', 'Area (on the card)', 'Small squares you can draw'], ['× 1', '× 1', '1'], ['× 2', '× 4', '4'], ['× 3', '× 6', '?']],
        q: [['If you draw a square and make its sides three times as long, how many of the small squares fit inside?', '9|6|3|12', '3 rows of 3.'],
          ['Why does the first rule on the card make the second rule look believable?', 'Two times two and two plus two are both four.|The first rule is also wrong.|Both rules were written by an artist.|Six is larger than four.', '2 × 2 = 4 is a pattern of multiplying (2 × 2, 3 × 3), not of doubling the number (2 × 2, 3 × 2).'],
          ['What did Giulia fail to do?', 'She did not mention her doubt.|She did not thank Marco.|She did not order any blue stones.|She did not measure the wall.', 'She "had a strange feeling" but said nothing.']],
        clue: 'The card says that three times the length means six times the area.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'Why Giants Cannot Walk', text: [
        'Stories are full of giants. They are usually described as ordinary people, simply enlarged: ten times as tall, ten times as wide, and ten times as thick. In 1638, Galileo explained why such a creature could never exist.',
        'Consider what happens to a giant\'s body. His volume, and therefore his weight, depends on three dimensions, so it becomes 10 × 10 × 10, or 1,000 times as great. The strength of a bone, however, depends on the area of its cross section, the flat surface you would see if you cut through it. Area has only two dimensions, so the bones are merely 100 times as strong. In other words, every part of each bone would have to support ten times as much weight as in a normal person. At his first step, the giant\'s legs would snap.',
        'This explains why an elephant is not shaped like an enlarged deer. Its legs are thick, straight columns, out of proportion to its height. It also explains why the largest animal that has ever lived, the blue whale, lives in the ocean, where water supports its weight. On land, it would be crushed by its own body.',
        'The principle works in the opposite direction as well. A tiny animal has a large surface compared with its volume. A mouse loses heat through its skin so rapidly that it must eat a considerable part of its own weight in food every day. On the other hand, it has little to fear from falling. In a well-known essay of 1926, the biologist J. B. S. Haldane observed that a mouse dropped down a deep mine shaft gets up and walks away, for the air slows it down, whereas a horse would not be so lucky. Size, he concluded, is not a detail. For every type of animal, there is a most convenient size, and a change in size inevitably requires a change in form.'],
        q: [['A giant is ten times as tall, wide, and thick as a man of 70 kilograms. How heavy is the giant?', '70,000 kilograms|7,000 kilograms|700 kilograms|2,100 kilograms', '70 × 1,000 = 70,000.'],
          ['Why would the giant\'s legs break?', 'His weight increases more than the strength of his bones.|His bones become thinner and thinner as he grows taller.|He cannot find enough food to keep his body strong.|He moves far too quickly for a creature of his size.', 'Weight × 1,000, but strength only × 100.'],
          ['Why must a mouse eat so much?', 'It loses heat quickly because of its relatively large surface.|It has to carry a body that is heavy for its thin legs.|It needs a lot of energy to survive falls from high places.|It can find only food that contains very little energy.', 'A large surface compared with its volume.'],
          ['What is the main idea of the passage?', 'An animal\'s shape must suit its size.|Giants may have existed in ancient times.|Sea animals are stronger than land animals.|Small animals are more intelligent than large ones.', '"A change in size inevitably requires a change in form."']],
        clue: 'Length grows once, area grows twice, and volume grows three times.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: Concrete that repairs itself', text: [
        'If you visit Rome, you can stand under the great dome of the Pantheon. It was built around the year 125, it is made of concrete, and it is still the largest dome of its kind in the world. Modern concrete, by contrast, may begin to crumble after fifty or a hundred years. What did the Romans know that we don\'t?',
        'For a long time, scientists noticed small white lumps in Roman concrete. They assumed that these were simply a sign of careless mixing. After all, everybody makes mistakes. But in 2023, a team of researchers suggested something quite different. The white lumps are pieces of lime, and they may have been left there on purpose, by mixing the materials at a high temperature.',
        'Here is the clever part. When a tiny crack forms and rainwater enters, the water dissolves some of the lime. The solution then hardens into a new mineral and fills the crack. The building repairs itself! When the team made concrete in the Roman way and cracked it, water stopped leaking through within two weeks.',
        'So the thing that looked like a mistake turned out to be the secret of its strength. I think about that quite often.'],
        q: [['What did scientists originally think about the white lumps?', 'They were the result of poor work.|They were added to make the concrete lighter.|They were a kind of decoration.|They had been left by the rain.', 'A sign of careless mixing.'],
          ['What happens when water enters a small crack in Roman concrete?', 'Lime dissolves and fills the crack.|The crack becomes larger at once.|The concrete turns white and falls.|The water freezes inside it.', 'The solution hardens into a new mineral.'],
          ['How did the researchers test their idea?', 'They made concrete in the Roman way and cracked it.|They removed a piece of the Pantheon\'s dome.|They read letters written by Roman builders.|They poured sea water over a modern building.', 'Water stopped leaking within two weeks.'],
          ['About how old is the Pantheon?', '1,900 years|1,500 years|2,500 years|500 years', 'It was built around the year 125.']],
        clue: 'Something that looks like a mistake is sometimes worth a second look.' },
    ],
    calc: [
      { q: 'A photograph 10 centimeters wide and 15 centimeters high is enlarged so that it is 40 centimeters wide. What is its new area?', o: '2,400 square centimeters|600 square centimeters|1,200 square centimeters|9,600 square centimeters', s: ['Every length is multiplied by 4', '40 × 60 = 2,400 (or 150 × 16)'] },
      { q: 'A small statue is 20 centimeters tall and weighs 3 kilograms. A copy of the same material and shape is 60 centimeters tall. How heavy is it?', o: '81 kilograms|9 kilograms|27 kilograms|18 kilograms', s: ['Length × 3, so volume × 27', '3 × 27 = 81'] },
      { q: 'A round pizza 20 centimeters across costs 8 dollars. If the price depends only on the area, what should a pizza 30 centimeters across cost?', o: '18 dollars|12 dollars|27 dollars|16 dollars', s: ['Length × 1.5, so area × 2.25', '8 × 2.25 = 18'] },
      { q: 'A cube is painted red on all sides and cut into 27 equal small cubes. How many of the small cubes have no paint at all?', o: '1|3|6|8', s: ['3 × 3 × 3 = 27 small cubes', 'Only the one in the very center has no paint'] },
    ],
    sci: { t: 'Surface and volume in daily life', txt: ['Crushed ice cools a drink faster than one large block, although the amount of ice is the same. The pieces have a much larger surface, so they can absorb heat more quickly.', 'For the same reason, powder dissolves faster than a lump, thin noodles cook faster than thick ones, and your small intestine is covered with millions of tiny folds that help it absorb food.'],
      q: [['Why does crushed ice cool a drink more quickly?', 'It has a larger surface.|It is colder than a block of ice.|It contains more water.|It is lighter.', 'More surface touches the drink.'],
        ['A cube of 2 centimeters is cut into eight cubes of 1 centimeter. What happens to the total surface?', 'It doubles.|It stays the same.|It becomes eight times as large.|It is cut in half.', 'Before: 6 × 4 = 24. After: 8 × 6 = 48.'],
        ['Why does the small intestine have tiny folds?', 'To absorb food more efficiently|To keep the body warm|To make food move faster|To protect it from acid', 'The folds increase the surface.']] },
    who: 'marco', whoExp: { giulia: 'Giulia had a doubt about the number, but she did not do the calculation.', sofia: 'Dr. Sofia\'s measurements are correct. 3 × 10,000 = 30,000.', conti: 'Mr. Conti delivered exactly what was ordered.' },
    ev: [['His envelope says, "30,000 × 6 = 180,000."', 1], ['The number he ordered covers only two-thirds of the wall.', 1], ['He went to lunch after the calculation.', 0], ['The mosaic was found beneath a bakery.', 0]],
    word: { s: 'When every length becomes 3 times as long, the area becomes 6 times as large.', bad: '6', good: '9', opts: '9|3|12|27', exp: 'The real card said 9 times. 3 × 3 = 9, so 30,000 × 9 = 270,000 stones. Marco ordered 90,000 too few, exactly one-third of the sea.' },
    outro: [
      ['marco', '', 'I even drew the little square on the envelope. If I had just finished the drawing, I would have seen nine boxes. I wanted my lunch.'],
      ['giulia', '', 'And I wanted to say something, but I was embarrassed. From now on, I will ask, even if I sound foolish.'],
      ['conti', '', 'The stone will be here on Friday at noon. I have called my cousins. All fourteen of them!'],
      ['kr', 'card', 'The fifth plate was pressed into the wet cement. "Forgive the wrong answer, but find it."'],
      ['shiro', '', 'That doesn\'t sound angry. It sounds like somebody giving advice that nobody ever gave them.'],
    ],
    card: 'Forgive the wrong answer, but find it.', lesson: 'When you are not certain, draw a picture. And when you have a doubt, say it aloud.',
    words: ['mosaic|モザイク', 'octopus|タコ', 'wealthy|ゆうふくな', 'merchant|商人', 'craftsman|職人|craftsmen', 'labor|労働', 'patient|しんぼう強い', 'century|世紀|centuries', 'admit|認める', 'signature|署名', 'pity|残念な こと', 'frighten|こわがらせる|frightened', 'enlarge|大きく する|enlarged', 'dimension|次元・寸法|dimensions', 'proportion|割合・つり合い', 'inevitably|必ず・さけられず', 'crumble|くずれる', 'dome|丸屋根', 'on purpose|わざと', 'embarrassed|はずかしがって', 'advice|助言'],
    cz: [['He finally ____ that he had broken the window.', 'admitted|adopted|advanced|adapted', '認めた'], ['She did not do it by accident. She did it on ____.', 'purpose|purchase|promise|profit', 'on purpose わざと'], ['If you do not sleep, you will ____ become ill.', 'inevitably|innocently|instantly|individually', '必ず'], ['The old wall is beginning to ____.', 'crumble|crawl|create|credit', 'くずれる'], ['I was so ____ when I forgot his name.', 'embarrassed|embraced|employed|emerged', 'はずかしかった'], ['Please write your ____ at the bottom of the page.', 'signature|significance|situation|silence', '署名'], ['The head of the statue is out of ____ to its body.', 'proportion|property|protection|proposal', 'out of proportion つり合わない'], ['The photograph was ____ to the size of a door.', 'enlarged|enforced|endangered|enrolled', '拡大された']],
    sum: 'Galileo showed that a giant ten times the size of a human could not exist, because its weight would become 1,000 times as great while its bones would be only 100 times as strong. This is why elephants have thick legs and the largest animals live in water. Small animals have the opposite problem and lose heat quickly. When an animal\'s size changes, its shape must change, too.',
    op: 'Should old buildings be protected, even if it costs a great deal of money?',
    report: { p: 'Explain why a third of the mosaic was missing. Use 3 or 4 sentences, including numbers.', m: 'A third of the mosaic was missing because the rule card was wrong. The copy is three times as long and three times as wide, so its area is nine times as large. Marco believed the card and multiplied by six, so he ordered 180,000 stones instead of 270,000. He was 90,000 stones short.', k: ['because', 'area', 'times'] } },

  // ───────────────────────── 12. CAPE TOWN ─────────────────────────
  { id: 'capetown', part: 2, city: 'Cape Town', img: 'assets/img/world/cities/capetown.webp', icon: '🗼', col: '#2a5a9a', title: 'The Lighthouse With Two Names', sub: 'Multiples, light, and sound',
    people: {
      vos: { n: 'Captain Vos', job: 'Cargo ship captain', img: 'assets/img/lab/sus_pendulum_d.webp', v: 'BM' },
      thandi: { n: 'Thandi', job: 'Lighthouse keeper', img: 'assets/img/world/witness/airport.webp', v: 'W' },
      pieter: { n: 'Pieter', job: 'Painter', img: 'assets/img/lab/sus_dissolve_b.webp', v: 'BF' },
      naidoo: { n: 'Officer Naidoo', job: 'Coast guard', img: 'assets/img/world/witness/hotel.webp', v: 'M' },
    },
    intro: [
      ['nar', '', 'At two o\'clock in the morning, a cargo ship carrying four thousand tons of oranges turned left when it should have gone straight. It stopped just two hundred meters from the rocks.'],
      ['vos', '', 'I have sailed around the Cape forty times. I saw the light, I counted the flashes, and I turned exactly where I always turn. And then I heard the waves.'],
      ['naidoo', '', 'He mistook one lighthouse for another. A captain with his experience! That should be impossible, because each of them has its own rhythm.'],
      ['rio', 'thinking', 'Like a song? So each lighthouse is singing a different song with light?'],
      ['naidoo', '', 'That is a beautiful way to put it, and yes, precisely so. If the rhythm changes, the lighthouse has a different name.'],
      ['haru', 'serious', 'Then somebody changed the song. Let\'s count.'],
    ],
    spots: [
      { kind: 'read', type: 'Sea chart', title: 'The lights of the southern coast', text: [
        'NOTICE TO SAILORS: At night, identify every light by its rhythm before you change direction. The time from one flash to the next is called the period. The table gives the official period of each light on this part of the coast. No two lights that can be seen from the same place have the same period.',
        'North Head marks the safe entrance to the harbor. Ships should turn left as soon as it has been identified. Seal Point, thirty kilometers farther south, warns of dangerous rocks. Ships must never turn there. Gull Rock stands on a small island opposite Seal Point, and both can be seen from the coast guard tower.'],
        table: [['Light', 'Period', 'Meaning'], ['North Head', '12 seconds', 'Safe: turn left'], ['Seal Point', '15 seconds', 'Danger: do not turn'], ['Gull Rock', '18 seconds', 'Small island']],
        q: [['How many times does Seal Point flash in one minute?', '4|5|15|3', '60 ÷ 15 = 4.'],
          ['What should a captain do after seeing a light with a period of 12 seconds?', 'Turn left into the harbor|Continue straight ahead|Sail around an island|Stop and wait for daylight', 'It is North Head, the safe entrance.'],
          ['Why must the period of a lighthouse never be changed without a warning?', 'Sailors use it to tell the lights apart.|It would use too much electricity.|It would disturb the sea birds.|The lamp would become too hot.', 'The rhythm is the name of the light.']],
        clue: 'Seal Point should flash every 15 seconds. A 12-second light means "Turn left."' },
      { kind: 'listen', type: 'Interview', title: 'Officer Naidoo at the coast guard tower', who: 'naidoo', text: [
        'From this tower, I can see both Seal Point and Gull Rock. The nights are long, so I play a little game to stay awake. I wait until the two lights flash at exactly the same moment, and then I count the seconds until it happens again.',
        'According to the chart, Seal Point has a period of fifteen seconds and Gull Rock one of eighteen. The smallest number that both fifteen and eighteen divide is ninety. So they should flash together every ninety seconds. I have counted it hundreds of times. Ninety, ninety, ninety. It is quite relaxing.',
        'But last night, they flashed together, and after only thirty-six seconds, they flashed together again! I thought I had fallen asleep for a moment. I rubbed my eyes and counted once more. Thirty-six. Gull Rock works automatically and was tested yesterday, so its period is certainly still eighteen. I should have reported it immediately. Instead, I made myself a cup of coffee, and twenty minutes later, the captain called for help.'],
        q: [['Why does Officer Naidoo count the seconds between shared flashes?', 'To keep himself from falling asleep|Because it is part of his official duty|To test the lamp at Gull Rock|Because the captain asked him to', '"I play a little game to stay awake."'],
          ['Two lights with periods of 12 and 18 seconds flash together. When will they next flash together?', 'After 36 seconds|After 216 seconds|After 6 seconds|After 30 seconds', 'The least common multiple of 12 and 18 is 36.'],
          ['What does the officer regret?', 'He did not report the strange rhythm at once.|He drank too much coffee.|He counted the flashes incorrectly.|He was not in the tower that night.', '"I should have reported it immediately."']],
        clue: 'Last night, Seal Point and Gull Rock flashed together every 36 seconds, not every 90.' },
      { kind: 'read', type: 'Lighthouse records', title: 'Seal Point, last night', text: [
        'NOTE BESIDE THE TIMER: Set the lamp to flash once every 12 seconds. Check it at sunset.',
        'THANDI\'S DUTY BOOK: 18:40. After the power failure this afternoon, the timer had gone back to zero, so I set it again. I followed the note and checked it with my watch. Twelve seconds. Perfect. 19:00. I have a feeling that the light looks a little faster than usual. I suppose I am just tired. 02:15. A ship\'s horn, very close!',
        'PIETER\'S INVOICE: For painting the lighthouse white and red, 3 days. I worked outside only. I would also like to complain that a sea bird stole my sandwich.',
        'CAPTAIN VOS\'S LOG: 01:58. Light in sight. Five flashes a minute. It must be North Head. We have made good time! Turning left.'],
        q: [['What period did Captain Vos observe?', '12 seconds|15 seconds|5 seconds|18 seconds', 'Five flashes a minute: 60 ÷ 5 = 12.'],
          ['Why did Thandi have to set the timer again?', 'The electricity had stopped in the afternoon.|The captain had complained about it.|The painter had touched it by mistake.|The lamp had been replaced.', 'The power failure had returned the timer to zero.'],
          ['What did three different people fail to do that night?', 'Act on the feeling that something was strange|Count the flashes of the lighthouse|Stay awake until the morning|Write a report of what they saw', 'Thandi, the officer, and the captain ("We have made good time!") all noticed something and explained it away.']],
        clue: 'After a power failure, Thandi reset the timer to 12 seconds, following a note.' },
      { kind: 'read', type: 'Expert article', deep: 1, title: 'The Man Who Bent Light', text: [
        'In the early nineteenth century, hundreds of ships were wrecked every year within sight of land. Lighthouses existed, but they were feeble. Oil lamps were placed in front of curved mirrors, and roughly half of the light was absorbed or scattered before it ever reached the sea. In fog, sailors often noticed the rocks before they noticed the lamp.',
        'The problem was given to Augustin Fresnel, a French engineer in poor health, who studied light in his spare time. Fresnel knew that a glass lens could bend light into a single powerful beam. A lens large enough for a lighthouse, however, would have been so thick and heavy that no tower could hold it, and the glass itself would have absorbed much of the light.',
        'His solution was brilliantly simple. Light bends only at the surface of glass, where it enters and where it leaves. The thick material in the middle does nothing useful. Why not remove it? Fresnel designed a lens made of separate rings of glass, arranged like the steps of a staircase. Each ring was thin, but its surface had exactly the angle required to send the light in the right direction.',
        'The first of these lenses was installed in 1823 at the Cordouan lighthouse, on the west coast of France. Its beam could be seen from more than thirty kilometers away. Within a few decades, similar lenses were shining on coasts all over the world, and countless lives were saved. Fresnel himself did not live to see it. He died in 1827, at the age of thirty-nine. You have probably used his invention today without realizing it: flat versions of his lens can be found in overhead projectors, car headlights, and the thin plastic magnifying cards that fit into a wallet.'],
        q: [['What was the main weakness of early lighthouses?', 'Much of their light was lost.|They were built too far from the sea.|They were used only in fog.|Their mirrors were too expensive.', 'Roughly half of the light was absorbed or scattered.'],
          ['Why could an ordinary lens not be used?', 'It would have been too thick and heavy.|It could not bend light at all.|Glass was unknown in France.|It would have melted in the heat.', 'No tower could hold it.'],
          ['What did Fresnel understand about lenses?', 'Only the surface of the glass bends the light.|Thicker glass always gives a stronger beam.|Mirrors are better than glass.|Light travels faster through rings.', 'The material in the middle does nothing useful.'],
          ['What do we learn about Fresnel\'s life?', 'He died before his invention spread around the world.|He became extremely rich because of his invention.|He worked as a sailor for many years in his youth.|He spent his last years in the Cordouan lighthouse.', 'He died in 1827, only four years after the first lens was installed.']],
        clue: 'Sailors trust a lighthouse with their lives. Its light can be seen from thirty kilometers away.' },
      { kind: 'listen', type: 'Expert lecture', deep: 1, who: null, title: 'Lecture: How far away is the storm?', text: [
        'Light travels about 300,000 kilometers in a single second, fast enough to go around the Earth seven and a half times. Sound, by comparison, is painfully slow. In air, it covers only about 340 meters a second.',
        'You can use this difference to protect yourself. When you see lightning, start counting. If the thunder arrives after ten seconds, the storm is roughly 3.4 kilometers away. Many experts advise going indoors if the gap is thirty seconds or less, since lightning can strike ten kilometers from the center of a storm.',
        'Sound also behaves differently in different materials. In water, it travels at about 1,500 meters a second, more than four times as fast as in air. Ships take advantage of this. They send a sound toward the bottom of the sea and measure how long the echo takes to come back. But remember, the sound has to go down and up again, so the time must be divided by two. Forget that, and you will think the sea is twice as deep as it is.',
        'And in space? In space there is no air at all, so there is nothing to carry sound. All those explosions that you hear in science fiction movies would, I regret to say, be completely silent.'],
        q: [['You hear thunder five seconds after a flash. About how far away is the storm?', '1.7 kilometers|3.4 kilometers|17 kilometers|340 meters', '340 × 5 = 1,700 meters.'],
          ['A ship hears the echo from the sea floor after four seconds. How deep is the water?', '3,000 meters|6,000 meters|1,500 meters|680 meters', '1,500 × 4 ÷ 2 = 3,000.'],
          ['Why would an explosion in space be silent?', 'There is no material to carry the sound.|Sound is too slow to reach the Earth.|The temperature is too low.|The explosion would be too small.', 'Sound needs air, water, or another material.'],
          ['When do experts advise you to go indoors?', 'When there are thirty seconds or less between flash and thunder|Only when heavy rain begins to fall near your home|When the thunder is louder than the traffic on the road|When there are more than thirty seconds between flash and thunder', 'A shorter gap means that the storm is closer.']],
        clue: 'Measuring time is a way of measuring distance.' },
    ],
    calc: [
      { q: 'Two lights have periods of 8 and 14 seconds. They have just flashed together. How many times will they flash together during the next seven minutes?', o: '7|8|3|56', s: ['The least common multiple of 8 and 14 is 56 seconds', '7 minutes = 420 seconds', '420 ÷ 56 = 7.5, so 7 times'] },
      { q: 'A lighthouse flashes at exactly 9:00:00 and every 15 seconds after that. How many flashes are there from 9:00:00 to 9:05:00, including both?', o: '21|20|19|5', s: ['5 minutes = 300 seconds. 300 ÷ 15 = 20 spaces', 'Count both ends: 20 + 1 = 21'] },
      { q: 'A ship 340 meters from a cliff sounds its horn. Sound travels at 340 meters a second. After how many seconds does the crew hear the echo?', o: '2 seconds|1 second|4 seconds|0.5 seconds', s: ['There and back: 680 meters', '680 ÷ 340 = 2'] },
      { q: 'A box of oranges can be divided equally among 6, 8, or 9 people with nothing left over. What is the smallest possible number of oranges?', o: '72|432|24|144', s: ['We need the least common multiple of 6, 8, and 9', '8 × 9 = 72, and 72 ÷ 6 = 12'] },
    ],
    sci: { t: 'Lenses and images', txt: ['A lens that is thicker in the middle is called a convex lens. It collects parallel rays of light at one point, the focus. If an object is far away, the lens can form an upside-down image on a screen. Your eye and a camera both work in this way.', 'If you hold the lens very close to an object, closer than the focus, you see a larger image that is the right way up. Then the lens is a magnifying glass.'],
      q: [['What does a convex lens do to parallel rays of light?', 'It brings them together at one point.|It stops them completely.|It turns them into sound.|It sends them back like a mirror.', 'They meet at the focus.'],
        ['The image on the screen of a simple camera is…', 'upside down.|always larger than the object.|invisible.|the right way up.', 'A real image is upside down.'],
        ['To use a lens as a magnifying glass, where should you put the object?', 'Closer than the focus|Exactly at the focus|Very far away|Behind a screen', 'Then you see a larger image, the right way up.']] },
    who: 'thandi', whoExp: { vos: 'The captain counted correctly. Five flashes a minute does mean North Head.', pieter: 'Pieter worked outside only, and his sandwich is the only thing that was stolen.', naidoo: 'Officer Naidoo watched from the tower. He never entered the lighthouse.' },
    ev: [['She set the timer again after the power failure.', 1], ['Her duty book says that she checked it: "Twelve seconds. Perfect."', 1], ['She heard a ship\'s horn at 2:15.', 0], ['The lighthouse had just been painted.', 0]],
    word: { s: 'Set the lamp to flash once every 12 seconds.', bad: '12', good: '15', opts: '15|18|90|36', exp: 'The real note said 15 seconds. For one night, Seal Point was singing the song of North Head. Officer Naidoo\'s game proves it: with 15 and 18, the lights meet every 90 seconds, but with 12 and 18, they meet every 36.' },
    outro: [
      ['thandi', '', 'I checked it with my watch. I was so careful! But I only checked that it matched the note. I never checked the note against the chart.'],
      ['naidoo', '', 'I saw it, and I drank coffee. The captain saw it, and he was glad to be early. We all had a piece of the truth, and none of us put it on the table.'],
      ['vos', '', 'Nobody is hurt, and the oranges are fine. Please, take a box. Take four boxes.'],
      ['kr', 'card', 'The last plate. "You never looked at my other million answers."'],
      ['rio', 'found', 'V, E, R, I, F, Y. Verify! It means "to check that something is true"!'],
      ['haru', 'serious', 'It isn\'t a threat. It\'s a request. Echo, please show us the door.'],
    ],
    card: 'You never looked at my other million answers.', lesson: 'Checking means comparing with a different source. If something feels strange, tell someone immediately.',
    words: ['cargo|貨物', 'rhythm|リズム', 'identify|見分ける・特定する|identified', 'period|周期・期間', 'opposite|向かい側の', 'automatically|自動的に', 'rub|こする|rubbed', 'immediately|すぐに', 'invoice|請求書', 'complain|不満を 言う', 'wreck|難破させる|wrecked', 'feeble|弱々しい', 'absorb|吸収する|absorbed', 'scatter|散らす|scattered', 'beam|光線', 'arrange|ならべる|arranged', 'install|取りつける|installed', 'countless|数えきれない', 'behave|ふるまう|behaves', 'explosion|ばく発|explosions', 'verify|たしかめる', 'threat|おどし'],
    cz: [['Can you ____ the man who stole your bag?', 'identify|imitate|ignore|imagine', '特定する'], ['The doors open ____ when you come near.', 'automatically|accidentally|academically|artificially', '自動的に'], ['The wind ____ the papers all over the street.', 'scattered|scratched|scolded|scheduled', '散らした'], ['After his long illness, his voice was still ____.', 'feeble|flexible|fearless|familiar', '弱々しい'], ['A new air conditioner was ____ in our classroom.', 'installed|insulted|invited|involved', '取りつけられた'], ['Customers often ____ about the slow service.', 'complain|compose|compete|command', '不満を 言う'], ['Please ____ your answer by using a different method.', 'verify|vary|vanish|violate', 'たしかめる'], ['The nurse took ____ photographs of the stars that summer.', 'countless|careless|cordless|countable', '数えきれない']],
    sum: 'Early lighthouses were weak because much of their light was lost, and many ships were wrecked. A French engineer, Augustin Fresnel, realized that light bends only at the surface of glass, so the thick middle of a lens was unnecessary. He designed a thin lens made of rings, first installed in 1823, whose beam reached over thirty kilometers. He died young, but his invention is still used today.',
    op: 'Computers now guide most ships and airplanes. Should people still learn to find their way without computers?',
    report: { p: 'Explain why the captain turned in the wrong place. Use 3 or 4 sentences, including numbers.', m: 'The captain turned in the wrong place because Seal Point was flashing with the wrong period. The keeper set the timer to 12 seconds, although it should have been 15. North Head flashes every 12 seconds, so the captain thought that he had reached the harbor. The officer also noticed that two lights flashed together every 36 seconds, but he did not report it.', k: ['because', 'seconds', 'lighthouse'] } },
);

;
/* == engine/season3.js == */
/* engine/season3.js — メインストーリー シーズン3「The Missing Word」(画面も 問題も すべて 英語)
 * Part 1「The Missing Word」(6事件・語が 1つ ちがう) → Part 2「The Wrong Number」(6事件・数字が 1つ ちがう、計算つき)。データ: season3.js / -deep.js / -part2.js / -part2b.js
 * 流れ: 1事件 = 会話 → 手がかり (読む 2・聞く 1、各3問) + Expert file (長文 1・講義 1、各4問) → 理科 コーナー → [Part 2] Number room (計算 4問) → 推理 (だれ・証拠・書きかえられた 語) → 解決 → 語いクイズ・レポート
 *       カード 6枚の 頭文字 LISTEN → 最終決戦「Catch the Lie」(エコーの 文から うその 1語を さがす)
 * むずかしい 語は 点線つき。タップすると 意味 (日本語) と 発音。語は SRS (1・3・7・14日) で 復習。
 * 画面: pageS3 (#s3Area)。保存: State.v2.s3 = { seen, cur: {事件: {sp: {i | 'sci' | 'calc': [正解, 問題数]}}}, cz: {'事件:番号': [箱, 期日, 正, 誤]}, hint: 語の 意味を 出すか, part, wl: 計算さがしの 最高, done: {事件: [正解, 問題数, 星]}, w: {語: [箱, 期日, 正, 誤]}, lie, fin, rate, auto, rep }
 * Dependencies: State, saveState, showPage, sfx, S3 (data/season3.js), VoicePack, CHAR_IMAGES, SCENE_IMAGES, MainStory, Hub
 */
const Season3 = (function () {
  const $ = id => document.getElementById(id), area = () => $('s3Area');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const snd = t => { try { sfx(t); } catch (e) {} }, save = () => { try { saveState(); } catch (e) {} };
  const D = () => { if (!State.v2) State.v2 = {}; const d = State.v2.s3 || (State.v2.s3 = {}); ['seen', 'cur', 'done', 'w', 'rep', 'cz', 'fin2'].forEach(k => { d[k] = d[k] || {}; }); d.fin = d.fin || {}; if (!d.rate) d.rate = 1; if (d.auto == null) d.auto = 1; if (d.hint == null) d.hint = 1; if (!d.part) d.part = 1; return d; };
  const C = id => S3.cases.find(c => c.id === id);
  const PT = p => S3.cases.filter(c => (c.part || 1) === p), partOf = c => c.part || 1;
  const doneN = p => PT(p || 1).filter(c => D().done[c.id]).length;
  const no = c => S3.cases.indexOf(c) + 1;
  const open_ = i => i === 0 || !!D().done[S3.cases[i].id] || (i === 6 ? !!D().fin.won : !!D().done[S3.cases[i - 1].id]);
  const keys = c => c.spots.map((s, i) => String(i)).concat(['sci'], c.calc ? ['calc'] : []);
  const top = () => { const p = $('pageS3'); if (p) p.scrollTop = 0; };

  // ───── 声 ─────
  const ROLE = { haru: 'H', rio: 'R', kd: 'D', kr: 'K', shiro: 'S', echo: 'E', tally: 'T', nar: 'N' };
  const NAME = { haru: 'Haru', rio: 'Rio', kd: 'Koradon', kr: 'Korarin', shiro: 'Shiro', echo: 'The Echo', tally: 'The Tally', nar: '' };
  let say_ = 0;
  function hush() { say_++; try { VoicePack.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
  function say(text, role, end) {
    hush(); const me = say_, fin = () => { if (me === say_ && end) end(); };
    const tts = () => { if (me !== say_) return; try { const u = new SpeechSynthesisUtterance(text); u.lang = /^B/.test(role) ? 'en-GB' : 'en-US'; u.rate = D().rate; const v = speechSynthesis.getVoices().find(x => x.lang === u.lang); if (v) u.voice = v; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); } };
    try { if (VoicePack.play(text, role, D().rate, fin, tts)) return; } catch (e) {} tts();
  }

  // ───── 速さ (どの 画面でも。読んで いる 途中でも すぐ 変わる) ─────
  const RMIN = 0.5, RMAX = 1.4, SPD = [[0.6, '🐢', 'Very slow'], [0.75, '🚶', 'Slow'], [0.9, '🙂', 'Easy'], [1, '🎧', 'Normal'], [1.2, '🐇', 'Fast']];
  const rTxt = v => '×' + (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '');
  function setRate(v) { v = Math.round(Math.max(RMIN, Math.min(RMAX, v)) * 20) / 20; const o = D().rate; if (v === o) return; try { VoicePack.rescale(v / o); } catch (e) {} D().rate = v; save(); document.querySelectorAll('#pageS3 .s3-spd').forEach(spdPaint); const f = $('s3Fab'); if (f) f.querySelector('b').textContent = rTxt(v); }
  const spdBar = () => '<div class="s3-spd" role="group" aria-label="Speaking speed"><div class="s3-spd1"><button data-st="-0.05" aria-label="Slower">−</button><input type="range" min="' + RMIN + '" max="' + RMAX + '" step="0.05" value="' + D().rate + '" aria-label="Speed"><button data-st="0.05" aria-label="Faster">＋</button><output></output></div><div class="s3-spd2">' + SPD.map(p => '<button data-r="' + p[0] + '"><span>' + p[1] + '</span>' + p[2] + '</button>').join('') + '</div></div>';
  function spdPaint(e) { const v = D().rate; e.querySelector('input').value = v; e.querySelector('output').textContent = rTxt(v); e.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === v)); }
  function bindSpd(r) { r.querySelectorAll('.s3-spd').forEach(e => { spdPaint(e); e.querySelector('input').oninput = x => setRate(+x.target.value); e.querySelectorAll('[data-st]').forEach(b => b.onclick = () => setRate(D().rate + +b.dataset.st)); e.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { snd('click'); setRate(+b.dataset.r); }); }); }
  function fab() {
    const pg = $('pageS3'); if (!pg || $('s3Fab')) return; const f = document.createElement('div'); f.id = 's3Fab'; f.className = 's3-fab'; f.innerHTML = '<div class="s3-fabp" hidden><p>Speaking speed</p>' + spdBar() + '<button class="ms-pri sub" data-try>🔊 Try it</button></div><button class="s3-fabb" aria-label="Speaking speed">🐢 <b>' + rTxt(D().rate) + '</b></button>'; pg.appendChild(f); bindSpd(f);
    const p = f.querySelector('.s3-fabp'); f.querySelector('.s3-fabb').onclick = () => { snd('click'); p.hidden = !p.hidden; }; f.querySelector('[data-try]').onclick = () => { const w = S3.cases[0]; say(w.spots[0].text[0], 'N'); }; pg.addEventListener('click', e => { if (!f.contains(e.target)) p.hidden = true; });
  }

  // ───── 語の 意味 (タップ) ─────
  function wordRe(words) { const f = []; words.forEach(w => { const [p, ja, x] = w.split('|'); [p].concat(x ? x.split(',') : []).forEach(z => f.push([z, p, ja])); }); f.sort((a, b) => b[0].length - a[0].length); return f; }
  function gloss(text, words) {
    if (!words || !D().hint) return esc(text);
    const F = wordRe(words), re = new RegExp('\\b(' + F.map(f => f[0].replace(/[-]/g, '\\-')).join('|') + ')(s|es|ed|d|ing|ly)?\\b', 'gi');
    return esc(text).replace(re, (m, a) => { const f = F.find(x => x[0].toLowerCase() === a.toLowerCase()); return f ? '<u class="s3-w" data-w="' + esc(f[1]) + '" data-ja="' + esc(f[2]) + '">' + m + '</u>' : m; });
  }
  let tipT = 0;
  function tip(w, ja) {
    let t = $('s3Tip'); if (!t) { t = document.createElement('div'); t.id = 's3Tip'; t.className = 's3-tip'; $('pageS3').appendChild(t); }
    t.innerHTML = '<b>' + esc(w) + '</b><span>' + esc(ja) + '</span><button aria-label="listen">🔊</button>'; t.classList.add('show');
    t.querySelector('button').onclick = e => { e.stopPropagation(); say(w, 'W'); };
    const r = D().w; if (!r[w]) { r[w] = [0, 0, 0, 0]; save(); }
    clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('show'), 5000);
  }
  function bindWords(r) { r.querySelectorAll('.s3-w').forEach(u => u.onclick = e => { e.stopPropagation(); tip(u.dataset.w, u.dataset.ja); }); }
  function show(h, bind) { const r = area(), tp = $('s3Tip'); if (tp) tp.classList.remove('show'); r.innerHTML = h; fab(); bindSpd(r); bindWords(r); r.querySelectorAll('[data-home]').forEach(b => b.onclick = () => { snd('click'); home(); }); r.querySelectorAll('[data-case]').forEach(b => b.onclick = () => { snd('click'); caseHub(b.dataset.case); }); if (bind) bind(r); }
  const head = (t, back) => '<div class="ms-head"><button class="ms-back" ' + (back ? 'data-case="' + back + '">← Case' : 'data-home="1">← Map') + '</button><div class="ms-title">' + t + '</div></div>';

  // ───── 立ち絵・会話 ─────
  const SP = 'assets/img/chars/spirits/', EX = 'assets/img/chars/expr/';
  const ECHO = '<svg viewBox="0 0 120 130" class="s3-echo"><defs><radialGradient id="s3g"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#bfe0ff"/><stop offset="1" stop-color="#7aa0e8" stop-opacity=".2"/></radialGradient></defs>' + [54, 44, 34].map((r, i) => '<circle cx="60" cy="62" r="' + r + '" fill="none" stroke="#9ac0ff" stroke-width="2" opacity="' + (0.35 + i * 0.2) + '" class="s3-ring" style="animation-delay:' + i * 0.35 + 's"/>').join('') + '<circle cx="60" cy="62" r="27" fill="url(#s3g)"/><ellipse cx="51" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><ellipse cx="69" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><path d="M52,72 Q60,77 68,72" fill="none" stroke="#2a3a6a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const TALLY = '<svg viewBox="0 0 120 130" class="s3-echo"><rect x="22" y="112" width="76" height="8" rx="3" fill="#6a4a1a"/><rect x="16" y="26" width="88" height="88" rx="14" fill="#c8963a" stroke="#8a6020" stroke-width="3"/><rect x="26" y="36" width="68" height="22" rx="5" fill="#2a2018"/>' + ['0', '1', '1', '2'].map((n, i) => '<text x="' + (36 + i * 16) + '" y="53" font-size="16" font-weight="700" text-anchor="middle" fill="#ffd070" font-family="monospace">' + n + '</text>').join('') + '<circle cx="44" cy="78" r="9" fill="#fff4d8"/><circle cx="76" cy="78" r="9" fill="#fff4d8"/><circle cx="45" cy="79" r="4" fill="#3a2a10"/><circle cx="77" cy="79" r="4" fill="#3a2a10"/><path d="M50,98 Q60,103 70,98" fill="none" stroke="#5a3a10" stroke-width="3" stroke-linecap="round"/><g class="s3-gear"><circle cx="106" cy="66" r="9" fill="#a87828"/><rect x="104" y="44" width="4" height="22" rx="2" fill="#8a6020"/><circle cx="106" cy="44" r="5" fill="#d0503a"/></g><circle cx="26" cy="104" r="3" fill="#8a6020"/><circle cx="94" cy="104" r="3" fill="#8a6020"/></svg>';
  function face(who, pose, c) {
    if (who === 'haru') return '<img src="' + EX + 'haru_' + (pose || 'happy') + '.webp" alt="">';
    if (who === 'rio') return '<img src="' + EX + 'rio_' + (pose || 'calm') + '.webp" alt="">';
    if (who === 'kd') return '<img src="' + SP + 'koradon_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'kr') return '<img src="' + SP + 'korarin_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'shiro') return '<img src="' + SP + 'blank_friend.webp" alt="">';
    if (who === 'echo') return ECHO; if (who === 'tally') return TALLY;
    if (c && c.people[who]) return '<img class="card" src="' + c.people[who].img + '" alt="">';
    return '';
  }
  function talk(lines, title, bg, c, done, words) {
    let i = 0; top();
    const next = () => { snd('click'); i++; if (i >= lines.length) { hush(); done(); } else draw(); };
    const draw = () => {
      const [who, pose, text] = lines[i], role = ROLE[who] || c.people[who].v, nm = NAME[who] != null ? NAME[who] : c.people[who].n;
      let h = '<div class="ms-head"><button class="ms-back" data-home="1">← Map</button><div class="ms-title">' + esc(title) + '</div><button class="ms-skip" id="s3Skip">Skip ▶▶</button></div>';
      h += '<div class="s3-stage' + (who === 'echo' && title !== 'Prologue 2' || who === 'tally' ? ' night' : '') + '"><div class="s3-bg" style="background-image:url(\'' + bg + '\')"></div><div class="s3-face ' + (['haru', 'rio'].indexOf(who) >= 0 ? 'left' : who === 'nar' ? 'none' : 'right') + '">' + face(who, pose, c) + '</div></div>';
      h += '<div class="s3-box' + (who === 'nar' ? ' nar' : '') + '" id="s3Next">' + (nm ? '<b>' + esc(nm) + (c && c.people[who] ? '<i>' + esc(c.people[who].job) + '</i>' : '') + '</b>' : '') + '<p>' + gloss(text, words) + '</p><small>' + (i + 1) + ' / ' + lines.length + '</small></div>';
      h += '<div class="s3-ctl"><button id="s3Say">🔊 Listen again</button><button id="s3Auto" class="' + (D().auto ? 'on' : '') + '">Voice ' + (D().auto ? 'ON' : 'OFF') + '</button><button class="go" id="s3Go">Next ▶</button></div>';
      show(h, () => {
        $('s3Next').onclick = next; $('s3Go').onclick = next;
        $('s3Skip').onclick = () => { snd('click'); hush(); done(); };
        $('s3Say').onclick = () => say(text, role);
        $('s3Auto').onclick = () => { D().auto = D().auto ? 0 : 1; save(); if (!D().auto) hush(); $('s3Auto').textContent = 'Voice ' + (D().auto ? 'ON' : 'OFF'); $('s3Auto').classList.toggle('on', !!D().auto); };
      });
      if (D().auto) say(text, role); else hush();
    };
    draw();
  }

  // ───── 地図 (ホーム) ─────
  const stars = n => '<span class="s3-stars">' + [1, 2, 3].map(k => k <= n ? '★' : '☆').join('') + '</span>';
  const LIB = () => SCENE_IMAGES.library;
  function tabs() { return '<div class="ms-seasons s3"><button class="ms-season" data-season="1">Season 1</button><button class="ms-season" data-season="2">Season 2</button><button class="ms-season on">🌍 Season 3</button></div>'; }
  function home(flash) {
    hush(); const d = D(), due = dueWords().length, p = d.part, L = PT(p), n = doneN(p), fin = p === 2 ? d.fin2 : d.fin;
    if (!d.seen.pro) { d.seen.pro = 1; save(); return talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); }
    if (p === 2 && d.fin.won && !d.seen.pro2) { d.seen.pro2 = 1; save(); return talk(S3.p2.prologue, 'Prologue 2', LIB(), null, () => home(), PRO2_W); }
    const ex = exPool(), exDue = ex.filter(k => { const r = d.cz[k]; return r && r[1] <= Date.now(); }).length;
    let h = tabs() + '<div class="s3-hero' + (p === 2 ? ' p2' : '') + '"><div><div class="ms-kicker">Main Story · Season 3 · Part ' + p + '</div><h1>' + (p === 2 ? S3.p2.title : S3.title) + '</h1><div class="ms-bar"><div style="width:' + n / 6 * 100 + '%"></div></div><small>Cases solved ' + n + ' / 6</small></div>' + (p === 2 ? TALLY : d.fin.won ? ECHO : '<img src="' + SP + 'blank_friend.webp" alt="">') + '</div>';
    h += '<div class="s3-parts"><button data-part="1" class="' + (p === 1 ? 'on' : '') + '">Part 1 <small>One changed word</small></button><button data-part="2" class="' + (p === 2 ? 'on' : '') + '">' + (d.fin.won ? '' : '🔒 ') + 'Part 2 <small>One changed number</small></button></div>';
    if (flash) h += '<div class="ms-flash">' + flash + '</div>';
    h += '<div class="s3-map">';
    L.forEach(c => {
      const i = no(c) - 1, ok = open_(i), dn = d.done[c.id], cu = d.cur[c.id], all = keys(c), got = cu ? all.filter(k => cu.sp && cu.sp[k]).length : 0;
      h += '<button class="s3-city' + (ok ? '' : ' lock') + (dn ? ' done' : '') + '" data-i="' + i + '" style="--c:' + c.col + '"><span class="s3-ci" style="background-image:url(\'' + c.img + '\')"></span><span class="s3-ct"><small>Case ' + (i + 1) + ' · ' + c.city + '</small><b>' + c.icon + ' ' + esc(c.title) + '</b><em>' + (dn ? stars(dn[2]) + (got < all.length ? ' <i class="s3-new">Expert file ' + got + '/' + all.length + '</i>' : '') : !ok ? '🔒 ' + (i === 6 ? 'Finish Part 1 first' : 'Solve Case ' + i + ' first') : cu ? '▶ Continue (' + got + ' / ' + all.length + ')' : '▶ ' + esc(c.sub)) + '</em></span></button>';
    });
    h += '</div><button class="ms-boss s3' + (n === 6 ? '' : ' off') + '" id="s3Fin">' + (p === 2 ? TALLY : ECHO) + '<span><b>' + (fin.won ? (p === 2 ? '🏆 The Tally has six friends' : '🏆 The Echo is your friend') : p === 2 ? 'Final Case: The Brass Door' : 'Final Case: The World Library') + '</b><small>' + (n === 6 ? (fin.won ? 'Play the final again' : 'Six cards. One secret word. Are you ready?') : 'Solve all six cases to open this door. (' + n + ' / 6)') + '</small></span></button>';
    h += '<h3 class="s3-h">🏋️ Training</h3><div class="s3-row"><button id="s3Ex"><span>📝</span><b>Expert Vocabulary</b><small>' + (exDue ? exDue + ' to review today' : 'Fill in the blank · Pre-1 level · ' + ex.length + ' questions') + '</small></button><button id="s3Words"><span>🔤</span><b>Word Room</b><small>' + (due ? due + ' to review today' : Object.keys(d.w).length + ' words collected') + '</small></button><button id="s3Lie"><span>🕵️</span><b>Catch the Lie</b><small>' + (d.lie ? 'Best ' + d.lie + ' / 10' : 'Find the one false word') + '</small></button><button id="s3Wl"><span>🧮</span><b>Find the Wrong Line</b><small>' + (d.wl ? 'Best ' + d.wl + ' / 10' : 'Math mistakes, in English') + '</small></button><button id="s3Cards"><span>🃏</span><b>Cards</b><small>' + (doneN(1) + doneN(2)) + ' / 12</small></button><button id="s3Pro"><span>📜</span><b>Prologue</b><small>Watch it again</small></button></div>';
    h += '<button class="s3-hint" id="s3Hint">💡 Word hints (Japanese): <b>' + (d.hint ? 'ON' : 'OFF — hard mode') + '</b></button>';
    show(h, r => {
      r.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { snd('click'); hush(); MainStory.open(+b.dataset.season); });
      r.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { snd('click'); d.part = +b.dataset.part; save(); home(d.part === 2 && !d.fin.won ? '🔒 Part 2 opens when you meet the Echo at the end of Part 1.' : ''); });
      r.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!open_(i)) { snd('wrong'); return home(i === 6 ? '🔒 Finish the final case of Part 1 first. The story continues from there.' : '🔒 Solve Case ' + i + ' first. Every case gives you a card that you will need later.'); } snd('click'); startCase(S3.cases[i].id); });
      $('s3Fin').onclick = () => { if (doneN(p) < 6) { snd('wrong'); return home('🔒 The door is locked. You have ' + doneN(p) + ' of the 6 cards.'); } snd('click'); password(p); };
      $('s3Words').onclick = () => { snd('click'); wordRoom(); }; $('s3Lie').onclick = () => { snd('click'); lies(false); }; $('s3Wl').onclick = () => { snd('click'); wrongLine(false); };
      $('s3Ex').onclick = () => { snd('click'); cloze(null); }; $('s3Hint').onclick = () => { snd('click'); d.hint = d.hint ? 0 : 1; save(); $('s3Hint').querySelector('b').textContent = d.hint ? 'ON' : 'OFF — hard mode'; };
      $('s3Cards').onclick = () => { snd('click'); cards(); }; $('s3Pro').onclick = () => { snd('click'); p === 2 && d.fin.won ? talk(S3.p2.prologue, 'Prologue 2', LIB(), null, () => home(), PRO2_W) : talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); };
    });
  }
  const PRO2_W = ['weigh|重さが ある|weighed', 'volume|体積', 'confuse|こんらんさせる', 'honest|正直な', 'calculate|計算する', 'suspect|容疑者|suspects', 'sharpen|とがらせる'];
  const FIN2_W = ['narrow|せまい', 'brass|しんちゅう', 'dial|文字ばん|dials', 'probability|確率', 'calculation|計算|calculations', 'punish|ばっする', 'careless|不注意な', 'method|方法', 'recognize|見覚えが ある', 'weakness|弱さ', 'correct|直す'];
  const PRO_W = ['envelope|ふうとう', 'detective|探偵|detectives', 'steal|ぬすむ|stealing', 'erase|消す|erasing', 'replace|置きかえる|replacing', 'letter|手紙', 'whole|まるごとの'];
  const FIN_W = ['password|合言葉', 'aloud|声に 出して', 'pleasant|気持ちの よい', 'notice|気づく|noticed', 'difference|ちがい', 'prove|証明する', 'false|うその', 'trick|だます', 'repeat|くり返す', 'blank|白紙の', 'quietly|しずかに', 'smooth|なめらかな', 'chance|チャンス・機会'];
  function cards() {
    let h = head('🃏 Your Cards') + '<p class="s3-lead">Read the cards in order. Look carefully at the first letters.</p>';
    [1, 2].forEach(p => { h += '<h3 class="s3-h">' + (p === 1 ? 'Silver cards' : 'Brass plates') + '</h3>'; PT(p).forEach((c, i) => { const g = D().done[c.id]; h += '<div class="s3-card' + (g ? '' : ' lock') + (p === 2 ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p>' + (g ? '<b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) : '? ? ?') + '</p><small>' + c.city + '</small></div>'; }); });
    show(h); top();
  }

  // ───── 事件 ─────
  function startCase(id) {
    const c = C(id), d = D(); d.cur[id] = d.cur[id] || { sp: {} };
    if (!d.seen[id]) { d.seen[id] = 1; save(); return talk(c.intro, 'Case ' + no(c) + ': ' + c.title, c.img, c, () => caseHub(id), c.words); }
    caseHub(id);
  }
  const STEP = c => c.spots.map((s, i) => ({ k: i, deep: s.deep, icon: s.kind === 'listen' ? '🎧' : s.table ? '📊' : '📖', t: s.title.replace('Lecture: ', ''), s: s.type + ' · ' + s.q.length + ' questions' })).concat([{ k: 'sci', icon: '🔬', t: c.sci.t, s: 'Science corner · ' + c.sci.q.length + ' questions' }], c.calc ? [{ k: 'calc', icon: '🧮', t: 'Number room', s: 'Math in English · ' + c.calc.length + ' problems' }] : []);
  function caseHub(id) {
    hush(); const c = C(id), d = D(), cu = d.cur[id] || (d.cur[id] = { sp: {} }), K = keys(c), got = K.filter(k => cu.sp[k]).length, all = got === K.length || !!d.done[id];
    let h = head('Case ' + no(c) + ' · ' + c.city) + '<div class="s3-banner" style="background-image:url(\'' + c.img + '\')"><b>' + c.icon + ' ' + esc(c.title) + '</b></div>';
    const row = s => { const r = cu.sp[s.k]; return '<button data-s="' + s.k + '" class="' + (r ? 'ok' : '') + (s.deep ? ' deep' : '') + '"><span>' + s.icon + '</span><span><b>' + esc(s.t) + '</b><small>' + (r ? '✅ ' + r[0] + ' / ' + r[1] + ' correct' : s.s) + '</small></span><i>›</i></button>'; }, S = STEP(c);
    h += '<h3 class="s3-h">1. Collect the clues</h3><div class="s3-steps">' + S.filter(s => !s.deep && typeof s.k === 'number').map(row).join('') + '</div>';
    h += '<h3 class="s3-h">2. Open the Expert file <small>Pre-1 level</small></h3><div class="s3-steps">' + S.filter(s => s.deep || typeof s.k !== 'number').map(row).join('') + '</div>';
    const cl = c.spots.map((s, i) => cu.sp[i] ? '<li>' + gloss(s.clue, c.words) + '</li>' : '').join('');
    if (cl) h += '<div class="s3-notebook"><b>🗒 Detective\'s notebook</b><ul>' + cl + '</ul></div>';
    h += '<h3 class="s3-h">3. Solve the case</h3><button class="ms-pri' + (all ? '' : ' s3-off') + '" id="s3Ded">🕵️ ' + (all ? 'I know the answer!' : 'Collect all the clues first (' + got + ' / ' + K.length + ')') + '</button>';
    const cz = (c.cz || []).filter((x, i) => (d.cz[id + ':' + i] || [0])[0] > 0).length;
    h += '<h3 class="s3-h">4. Train like an expert</h3><div class="s3-row"><button id="s3Cz"><span>📝</span><b>Fill in the blank</b><small>' + cz + ' / ' + (c.cz || []).length + ' learned</small></button><button id="s3CW"><span>🔤</span><b>Case words</b><small>' + c.words.length + ' words</small></button><button id="s3Sum"><span>🗜</span><b>Write a summary</b><small>60 to 70 words' + (d.rep[id + ':sum'] ? ' · ✏️' : '') + '</small></button><button id="s3Op"><span>💬</span><b>Give your opinion</b><small>120 to 150 words' + (d.rep[id + ':op'] ? ' · ✏️' : '') + '</small></button></div>';
    h += '<h3 class="s3-h">People</h3><div class="s3-ppl">' + Object.keys(c.people).map(k => '<div><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></div>').join('') + '</div><button class="ms-sec s3-wide" id="s3Intro">▶ Watch the opening again</button>';
    show(h, r => {
      r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { snd('click'); const k = b.dataset.s; k === 'calc' ? calcRoom(id) : spot(id, k === 'sci' ? 'sci' : +k); });
      $('s3Ded').onclick = () => { if (!all) return snd('wrong'); snd('click'); deduce(id); };
      $('s3Intro').onclick = () => { snd('click'); talk(c.intro, c.title, c.img, c, () => caseHub(id), c.words); };
      $('s3CW').onclick = () => { snd('click'); wordList(c); }; $('s3Cz').onclick = () => { snd('click'); cloze(id); };
      $('s3Sum').onclick = () => { snd('click'); write(id, 'sum'); }; $('s3Op').onclick = () => { snd('click'); write(id, 'op'); };
    }); top();
  }

  // Number room: 英語の 文章題 (とき方つき)
  function calcRoom(id) {
    const c = C(id), L = c.calc; let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) {
        const cu = D().cur[id], old = cu.sp.calc; cu.sp.calc = old && old[0] > ok ? old : [ok, L.length]; save();
        return show(head('🧮 Number room', id) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🧮') + '</div><b>' + ok + ' / ' + L.length + '</b><p>' + (ok === L.length ? 'Perfect work.' : 'Read the steps again, then try once more.') + '</p></div><button class="ms-pri" id="s3Ok">Back to the case ▶</button>' + (ng.length ? '<button class="ms-pri sub" id="s3Ag">Try again</button>' : ''), () => { $('s3Ok').onclick = () => { snd('click'); caseHub(id); }; if (ng.length) $('s3Ag').onclick = () => { snd('click'); calcRoom(id); }; });
      }
      const q = L[i], a = q.o.split('|')[0], O = shuffle(q.o.split('|'));
      show(head('🧮 Number room ' + (i + 1) + ' / ' + L.length, id) + '<div class="s3-doc"><p class="s3-calc">' + gloss(q.q, c.words) + '</p></div><p class="s3-lead">Use paper. Write the units next to every number.</p><div class="s3-opt4 col">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const good = O[+b.dataset.o] === a; snd(good ? 'correct' : 'wrong'); if (good) ok++; else ng.push(q);
        r.querySelectorAll('[data-o]').forEach((x, k) => { x.disabled = true; if (O[k] === a) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + (good ? '⭕ Correct!' : '❌ Not quite.') + '</b><ol>' + q.s.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  // Expert Vocabulary: 準1級 大問1 形式 (SRS)。id = null なら 開いた 事件 全部から 10問
  const exPool = () => S3.cases.filter(c => D().seen[c.id]).reduce((a, c) => a.concat((c.cz || []).map((x, i) => c.id + ':' + i)), []);
  function cloze(id) {
    const d = D(), now = Date.now(), pool = id ? C(id).cz.map((x, i) => id + ':' + i) : exPool();
    if (!pool.length) return home('Open your first case, and its vocabulary questions will appear here.');
    const due = k => d.cz[k] && d.cz[k][1] <= now, L = id ? shuffle(pool) : Fresh.mix('s3:cz', [[pool.filter(k => !d.cz[k]), .5], [pool.filter(k => due(k) && d.cz[k][3]), .3], [pool.filter(k => due(k) && !d.cz[k][3]), .2]], 10); let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) { save(); return show(head('📝 Expert Vocabulary', id) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : ok >= L.length * 0.7 ? '🎉' : '💪') + '</div><b>' + ok + ' / ' + L.length + '</b><p>Questions come back after 1, 3, 7, and 14 days.</p></div>' + (ng.length ? '<div class="ms-boxw"><b>Review these</b><ul class="s3-chk">' + ng.map(x => '<li><b>' + esc(x[1].split('|')[0]) + '</b> — ' + esc(x[2]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Again</button><button class="ms-pri sub" id="s3Bk">Back</button>', () => { $('s3Ag').onclick = () => { snd('click'); cloze(id); }; $('s3Bk').onclick = () => { snd('click'); id ? caseHub(id) : home(); }; }); }
      const [cid, n] = L[i].split(':'), x = C(cid).cz[+n], W = x[1].split('|'), O = shuffle(W);
      show(head('📝 Expert Vocabulary ' + (i + 1) + ' / ' + L.length, id) + '<div class="s3-doc"><p class="s3-calc">' + esc(x[0]).replace('____', '<span class="s3-gap">(　　　)</span>') + '</p></div><div class="s3-opt4">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const good = O[+b.dataset.o] === W[0], R = d.cz[L[i]] || (d.cz[L[i]] = [0, 0, 0, 0]); snd(good ? 'correct' : 'wrong');
        if (good) { ok++; if (R[1] <= Date.now()) R[0] = Math.min(4, R[0] + 1); R[1] = Math.max(R[1], dueIn(BOX[R[0]])); R[2]++; } else { ng.push(x); R[0] = 0; R[1] = Date.now(); R[3]++; } save();
        r.querySelectorAll('[data-o]').forEach((y, k) => { y.disabled = true; if (O[k] === W[0]) y.classList.add('ok'); else if (y === b) y.classList.add('ng'); });
        const full = x[0].replace('____', W[0]); r.querySelector('.s3-gap').innerHTML = '<b>' + esc(W[0]) + '</b>';
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + esc(W[0]) + '</b> — ' + esc(x[2]) + '</div><button class="ms-pri sub" id="s3Au">🔊 Listen to the sentence</button><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3Au').onclick = () => say(full, 'N'); $('s3N').onclick = () => { snd('click'); hush(); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  // 読む・聞く・理科 (本文 + 問題を 1ページに)
  const lecRole = c => no(c) % 2 ? 'BM' : 'W';   // 講義の 声 (tools の 文リストと 同じ 決まり)
  function spot(id, k) {
    hush(); const c = C(id), s = k === 'sci' ? { kind: 'sci', type: 'Science corner', title: c.sci.t, text: c.sci.txt, q: c.sci.q } : c.spots[k], L = s.kind === 'listen', role = s.deep && L ? lecRole(c) : L ? c.people[s.who].v : 'N';
    const qs = s.q.map(q => { const o = q[1].split('|'); return { q: q[0], o: shuffle(o), a: o[0], e: q[2] }; });
    let h = head((L ? '🎧 ' : k === 'sci' ? '🔬 ' : '📖 ') + esc(s.type), id);
    const body = s.text.map((p, i) => '<p data-p="' + i + '">' + gloss(p, c.words) + '</p>').join('');
    const table = s.table ? '<table class="s3-tbl">' + s.table.map((r, i) => '<tr>' + r.map(x => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</table>' : '';
    const seek = '<div class="s3-seek"><button id="s3Bw">⏪ 5s</button><span class="s3-pb"><i id="s3Bar"></i></span><button id="s3Fw">5s ⏩</button></div>';
    if (L) h += '<div class="s3-listen">' + (s.who ? '<img src="' + c.people[s.who].img + '" alt="">' : '<div class="s3-mic">🎙</div>') + '<div><b>' + esc(s.title) + '</b><small id="s3Pg">Listen first. The script appears after you answer.</small><div class="s3-pl"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Play</button><button id="s3Re">🔁</button></div></div></div><div class="s3-spx">' + seek + spdBar() + '</div><div class="s3-doc" id="s3Doc" hidden><b>Script</b>' + body + '</div>';
    else h += '<div class="s3-doc ' + (k === 'sci' ? 'sci' : '') + '"><b>' + esc(s.title) + '</b>' + body + table + '</div><div class="s3-pl2"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Read aloud</button><button id="s3Re">🔁</button></div><div class="s3-spx">' + seek + spdBar() + '</div>';
    h += '<div class="s3-qs">' + qs.map((q, i) => '<div class="s3-q" data-q="' + i + '"><b>Q' + (i + 1) + '. ' + esc(q.q) + '</b>' + q.o.map((o, j) => '<button data-o="' + j + '">' + 'ABCD'[j] + '. ' + esc(o) + '</button>').join('') + '<div class="s3-fb"></div></div>').join('') + '</div><div id="s3End"></div>';
    show(h, r => {
      // プレーヤー: 段落ごと
      let pi = 0, on = false; const lab = L ? '▶ Play' : '▶ Read aloud';
      const mark = () => { r.querySelectorAll('[data-p]').forEach(p => p.classList.toggle('now', on && +p.dataset.p === pi)); $('s3Play').textContent = on ? '⏸ Pause' : pi > 0 ? '▶ Resume' : lab; if (L && $('s3Pg')) $('s3Pg').textContent = on || pi ? 'Part ' + (pi + 1) + ' of ' + s.text.length : 'Listen first. The script appears after you answer.'; };
      const go = () => { on = true; mark(); say(s.text[pi], role, () => { if (!$('s3Play')) return; if (pi < s.text.length - 1) { pi++; go(); } else { on = false; pi = 0; mark(); $('s3Play').textContent = '▶ Play again'; } }); };
      const T = setInterval(() => { const b = $('s3Bar'); if (!b || !document.body.contains(r) || !r.contains(b)) return clearInterval(T); let q = null; try { q = VoicePack.pos(); } catch (e) {} b.style.width = q && q.d ? Math.min(100, q.t / q.d * 100) + '%' : on ? b.style.width : '0'; }, 200);
      let held = 0;   // 途中で 止めた → 同じ 場所から
      $('s3Play').onclick = () => { if (on) { on = false; held = 0; try { if (VoicePack.pause()) held = say_; } catch (e) {} if (!held) hush(); mark(); $('s3Play').textContent = '▶ Resume'; } else { let ok = false; try { ok = held && held === say_ && VoicePack.resume(D().rate); } catch (e) {} held = 0; if (ok) { on = true; mark(); } else go(); } };
      $('s3Re').onclick = () => { pi = 0; go(); }; $('s3Prev').onclick = () => { pi = Math.max(0, pi - 1); go(); };
      $('s3Bw').onclick = () => { let q = null; try { q = VoicePack.pos(); } catch (e) {} if (q && q.t < 1.2 && pi > 0) { pi--; return go(); } if (q) VoicePack.seek(-5); else go(); };
      $('s3Fw').onclick = () => { let q = null; try { q = VoicePack.pos(); } catch (e) {} if (!q) return; if (q.d && q.t + 5 >= q.d && pi < s.text.length - 1) { pi++; return go(); } VoicePack.seek(5); };
      let ok = 0, n = 0;
      r.querySelectorAll('.s3-q').forEach(box => {
        const q = qs[+box.dataset.q];
        box.querySelectorAll('button').forEach(b => b.onclick = () => {
          if (box.classList.contains('fin')) return; box.classList.add('fin'); n++;
          const good = q.o[+b.dataset.o] === q.a; if (good) ok++; snd(good ? 'correct' : 'wrong');
          box.querySelectorAll('button').forEach(x => { x.disabled = true; if (q.o[+x.dataset.o] === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
          box.querySelector('.s3-fb').innerHTML = '<p class="' + (good ? 'ok' : 'ng') + '"><b>' + (good ? '⭕ Correct!' : '❌ Not quite.') + '</b> ' + esc(q.e) + '</p>';
          if (n === qs.length) end();
        });
      });
      const end = () => {
        const cu = D().cur[id], old = cu.sp[k]; cu.sp[k] = old && old[0] > ok ? old : [ok, qs.length]; save();
        if (L) { $('s3Doc').hidden = false; }
        $('s3End').innerHTML = (k === 'sci' ? '' : '<div class="s3-clue"><b>🔎 New clue!</b><p>' + esc(s.clue) + '</p></div>') + (L ? '<p class="s3-lead">Now read the script above while you listen once more.</p>' : '') + '<button class="ms-pri" id="s3Ok">Back to the case ▶</button>';
        $('s3Ok').onclick = () => { snd('click'); caseHub(id); }; $('s3End').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    }); top();
  }

  // ───── 推理: だれ → 証拠 → 書きかえられた 語 ─────
  const tok = s => s.split(' ');
  const bare = w => w.replace(/[^A-Za-z0-9' -]/g, '').toLowerCase();
  function deduce(id) {
    const c = C(id); let miss = 0; top();
    const bar = n => '<div class="s3-3"><span class="' + (n > 0 ? 'on' : '') + '">Who?</span><span class="' + (n > 1 ? 'on' : '') + '">Proof</span><span class="' + (n > 2 ? 'on' : '') + '">The word</span></div>';
    const note = '<details class="s3-notebook"><summary>🗒 Detective\'s notebook</summary><ul>' + c.spots.map(s => '<li>' + gloss(s.clue, c.words) + '</li>').join('') + '</ul></details>';
    const who = () => show(head('🕵️ Solve the case', id) + bar(1) + '<p class="s3-lead"><b>Who made the mistake?</b> Remember, this person may not be a bad person.</p><div class="s3-sus">' + Object.keys(c.people).map(k => '<button data-k="' + k + '"><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></button>').join('') + '</div><div id="s3Fb"></div>' + note, r => r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.dataset.k === c.who) { snd('correct'); proof(); } else { miss++; snd('wrong'); b.classList.add('ng'); b.disabled = true; $('s3Fb').innerHTML = '<div class="s3-fb2"><b>Hmm, think again.</b> ' + esc(c.whoExp[b.dataset.k]) + '</div>'; }
    }));
    const proof = () => { top(); const E = shuffle(c.ev), P = c.people[c.who]; show(head('🕵️ Solve the case', id) + bar(2) + '<div class="s3-who"><img src="' + P.img + '" alt=""><p><b>' + esc(P.n) + '</b><br>Choose <b>two</b> facts that prove it.</p></div><div class="s3-ev">' + E.map((e, i) => '<button data-e="' + i + '">' + esc(e[0]) + '</button>').join('') + '</div><div id="s3Fb"></div><button class="ms-pri" id="s3Chk">Check</button>' + note, r => {
      const sel = new Set(); r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { snd('click'); const i = +b.dataset.e; if (sel.has(i)) sel.delete(i); else { if (sel.size === 2) return; sel.add(i); } b.classList.toggle('on', sel.has(i)); });
      $('s3Chk').onclick = () => { if (sel.size < 2) { $('s3Fb').innerHTML = '<div class="s3-fb2">Choose two facts.</div>'; return; } const bad = [...sel].filter(i => !E[i][1]); if (!bad.length) { snd('correct'); word(); } else { miss++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2"><b>Not enough.</b> "' + esc(E[bad[0]][0]) + '" may be interesting, but it does not prove anything.</div>'; } };
    }); };
    const word = () => { top(); const W = c.word, T = []; const bw = bare(W.bad); { const a = tok(W.s); for (let i = 0; i < a.length; i++) { if (bw.indexOf(' ') > 0 && i < a.length - 1 && bare(a[i] + ' ' + a[i + 1]) === bw) { T.push(a[i] + ' ' + a[i + 1]); i++; } else T.push(a[i]); } }
      show(head('🕵️ Solve the case', id) + bar(3) + '<p class="s3-lead"><b>The Echo changed one word here.</b> Tap the word that is wrong.</p><div class="s3-sent">' + T.map((t, i) => '<button data-t="' + i + '">' + esc(t) + '</button>').join(' ') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        if (bare(T[+b.dataset.t]) !== bw) { miss++; snd('wrong'); b.classList.add('ng'); b.disabled = true; $('s3Fb').innerHTML = '<div class="s3-fb2">That word is fine. Which word caused the trouble?</div>'; return; }
        snd('click'); r.querySelectorAll('[data-t]').forEach(x => { x.disabled = true; }); b.classList.add('hit');
        $('s3Fb').innerHTML = '<p class="s3-lead"><b>Yes! What was the real word?</b></p><div class="s3-opt4">' + shuffle(W.opts.split('|')).map(o => '<button data-g="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb2"></div>';
        r.querySelectorAll('[data-g]').forEach(g => g.onclick = () => { if (g.dataset.g !== W.good) { miss++; snd('wrong'); g.classList.add('ng'); g.disabled = true; return; } snd('unlock'); r.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; }); g.classList.add('ok'); b.textContent = W.good + (/[.,:]$/.test(b.textContent) ? b.textContent.slice(-1) : ''); b.classList.add('fix');
          $('s3Fb2').innerHTML = '<div class="s3-clue"><b>✨ Case solved!</b><p>' + esc(W.exp) + '</p></div><button class="ms-pri" id="s3Ok">Watch the ending ▶</button>'; $('s3Ok').onclick = () => { snd('click'); talk(c.outro, c.title, c.img, c, () => finish(id, miss), c.words); }; $('s3Fb2').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      })); };
    who();
  }
  function finish(id, miss) {
    const c = C(id), d = D(), sp = d.cur[id].sp; let ok = 0, n = 0; Object.keys(sp).forEach(k => { ok += sp[k][0]; n += sp[k][1]; });
    ok += Math.max(0, 3 - miss); n += 3; const p = ok / n, st = p >= 0.9 ? 3 : p >= 0.7 ? 2 : 1, old = d.done[id], first = !old;
    if (!old || p > old[0] / old[1]) d.done[id] = [ok, n, st];
    c.words.forEach(w => { const k = w.split('|')[0]; if (!d.w[k]) d.w[k] = [0, 0, 0, 0]; }); save();
    Power.clear('s3', 'com');
    if (first) { try { Coin.add(50); } catch (e) {} try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} }
    const L = PT(partOf(c)), i = L.indexOf(c), nx = L[i + 1];
    let h = head('Case closed') + '<div class="s3-res"><div class="s3-big">' + stars(st) + '</div><b>' + ok + ' / ' + n + ' points</b><p>' + esc(c.title) + '</p></div>';
    h += '<div class="s3-card' + (c.part ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p><b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) + '</p><small>' + (c.part ? 'Brass plate' : 'Silver card') + '</small></div><div class="ms-boxw"><div class="ms-lesson">💡 Detective\'s lesson<br><b>' + esc(c.lesson) + '</b></div></div>';
    h += '<button class="ms-pri" id="s3WQ">🔤 Word quiz: learn the ' + c.words.length + ' words of this case</button><button class="ms-pri sub" id="s3Rep">✍️ Write the case report</button>' + (nx ? '<button class="ms-pri sub" id="s3Nx">▶ Next case: ' + nx.city + '</button>' : '<button class="ms-pri sub" data-home="1">▶ Go to the final case</button>');
    show(h, () => { $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, id); }; $('s3Rep').onclick = () => { snd('click'); report(id); }; if (nx) $('s3Nx').onclick = () => { snd('click'); startCase(nx.id); }; }); top();
  }

  // ───── 作文: 事件の レポート ─────
  function report(id) { write(id, 'rep'); }
  function write(id, kind) {
    const c = C(id), d = D(), key = kind === 'rep' ? id : id + ':' + kind, art = c.spots.find(s => s.deep && s.kind === 'read');
    const K = { rep: { t: '✍️ Case report', p: c.report.p, k: c.report.k, m: c.report.m, lo: no(c) > 6 ? 40 : 20, chk: ['Does it say <b>who</b> did <b>what</b>?', 'Does it explain <b>why</b> (because / so / therefore)?', 'Are the verbs in the past tense?', 'Does every sentence start with a capital letter and end with a period?'] },
      sum: { t: '🗜 Summary', p: 'Summarize the article "' + art.title + '" in your own words. Write between 60 and 70 words.', k: [], m: c.sum, lo: 60, hi: 70, chk: ['Is there one sentence for each paragraph?', 'Did you use <b>your own words</b> instead of copying?', 'Did you leave out small details and numbers?', 'Is there anything that is <b>not</b> in the article? Take it out.'] },
      op: { t: '💬 Your opinion', p: c.op, k: ['agree|think|believe', 'first', 'second', 'because|since', 'example', 'therefore|conclusion|reasons'], lo: 120, hi: 150, chk: ['Introduction: Is your opinion clear in the first sentence?', 'Body: Do you give <b>two different reasons</b>?', 'Does each reason have an example or an explanation?', 'Conclusion: Do you say your opinion again in different words?', 'Check every verb: he go<b>es</b>, they go. a / the / plural <b>s</b>.'] } }[kind];
    show(head(K.t, id) + '<div class="ms-boxw"><b>' + esc(K.p) + '</b>' + (K.k.length ? '<p class="s3-lead">Try to use: ' + K.k.map(k => '<code data-k="' + k + '">' + k.replace(/\|/g, ' / ') + '</code>').join(' ') + '</p>' : '') + '<textarea id="s3Tx" rows="' + (kind === 'rep' ? 6 : 10) + '" placeholder="Write in English..." autocapitalize="sentences" spellcheck="true">' + esc(d.rep[key] || '') + '</textarea><small id="s3Cnt"></small></div>' + (kind === 'sum' ? '<button class="ms-pri sub" id="s3Art">📖 Read the article again</button>' : '') + '<button class="ms-pri" id="s3Done">' + (K.m ? 'Compare with a model answer' : 'Check my writing') + '</button><div id="s3Mod"></div>', r => {
      const t = $('s3Tx'), up = () => { const v = t.value.trim(), n = v ? v.split(/\s+/).length : 0; $('s3Cnt').textContent = n + ' words' + (n && n < K.lo ? ' — ' + (K.lo - n) + ' more to go' : K.hi && n > K.hi ? ' — ' + (n - K.hi) + ' too many' : n ? ' ✅' : ''); r.querySelectorAll('code').forEach(x => x.classList.toggle('on', new RegExp('\\b(' + x.dataset.k + ')', 'i').test(v))); };
      t.oninput = () => { up(); d.rep[key] = t.value.slice(0, 2000); }; t.onblur = save; up();
      if ($('s3Art')) $('s3Art').onclick = () => { snd('click'); save(); spot(id, c.spots.indexOf(art)); };
      $('s3Done').onclick = () => { snd('click'); save(); const v = t.value.trim(); if (!v) { $('s3Mod').innerHTML = '<div class="s3-fb2">Write your own version first. The model answer is much more useful after you have tried!</div>'; return; }
        $('s3Mod').innerHTML = (K.m ? '<div class="s3-clue"><b>Model answer</b> <small>(' + K.m.split(/\s+/).length + ' words)</small><p>' + esc(K.m) + '</p></div>' : '') + '<div class="ms-boxw"><b>Check your own work</b><ul class="s3-chk">' + K.chk.map(x => '<li>' + x + '</li>').join('') + '</ul></div>'; };
    }); top();
  }

  // ───── 語い (SRS) ─────
  const BOX = [0, 1, 3, 7, 14];
  const allWords = () => { const m = {}; S3.cases.filter(c => D().seen[c.id]).reduce((a, c) => a.concat(c.words), []).concat(PRO_W).forEach(w => { const k = w.split('|')[0]; if (!m[k]) m[k] = w; }); return Object.values(m); };
  const dueIn = n => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + n); return t.getTime(); };
  function dueWords() { const w = D().w, now = Date.now(); return allWords().filter(x => { const r = w[x.split('|')[0]]; return r && r[1] <= now && (r[2] || r[3]); }); }
  function wordList(c) { show(head('🔤 Case words', c.id) + '<div class="s3-wl">' + c.words.map(w => { const [e, j] = w.split('|'), r = D().w[e]; return '<button data-e="' + esc(e) + '"><b>' + esc(e) + '</b><span>' + esc(j) + '</span><i>' + (r ? '●'.repeat(Math.min(4, r[0])) + '○'.repeat(4 - Math.min(4, r[0])) : '○○○○') + '</i></button>'; }).join('') + '</div><button class="ms-pri" id="s3WQ">Start the word quiz</button>', r => { r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => say(b.dataset.e, 'W')); $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, c.id); }; }); top(); }
  function wordRoom() {
    const all = allWords(), w = D().w, m = all.filter(x => (w[x.split('|')[0]] || [0])[0] >= 3).length, due = dueWords();
    show(head('🔤 Word Room') + '<div class="s3-res"><b>' + m + ' / ' + all.length + ' words learned</b><p>' + (due.length ? due.length + ' words are waiting for review.' : 'Words come back after 1, 3, 7, and 14 days.') + '</p></div><button class="ms-pri" id="s3Rv">' + (due.length ? '🔁 Review today\'s words' : '🎲 Practice 10 words') + '</button>' + S3.cases.filter(c => D().seen[c.id]).map(c => '<button class="ms-pri sub" data-c="' + c.id + '">' + c.icon + ' ' + c.city + ' (' + c.words.length + ')</button>').join(''), r => {
      $('s3Rv').onclick = () => { snd('click'); const en = x => x.split('|')[0], bx = x => (w[en(x)] || [0])[0]; wordQuiz(Fresh.mix('s3:w', [[due, .6], [all.filter(x => !w[en(x)]), .3], [all.filter(x => w[en(x)] && bx(x) < 3), .1]], 10, en)); };
      r.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { snd('click'); wordList(C(b.dataset.c)); });
    }); top();
  }
  function wordQuiz(list, back) {
    const pool = allWords().map(x => x.split('|')), L = shuffle(list).map(x => x.split('|')); let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) { save(); return show(head('🔤 Word quiz', back) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : ok >= L.length * 0.7 ? '🎉' : '💪') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Review these</b><ul class="s3-chk">' + ng.map(w => '<li><b>' + esc(w[0]) + '</b> — ' + esc(w[1]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button><button class="ms-pri sub" id="s3Bk">Back</button>', () => { $('s3Ag').onclick = () => { snd('click'); wordQuiz(list, back); }; $('s3Bk').onclick = () => { snd('click'); back ? caseHub(back) : wordRoom(); }; }); }
      const w = L[i], t = Math.random(), mode = t < 0.45 ? 'ej' : t < 0.75 ? 'je' : 'au', other = shuffle(pool.filter(x => x[0] !== w[0] && x[1] !== w[1])).slice(0, 3), O = shuffle([w].concat(other)), je = mode === 'je';
      show(head('🔤 Word quiz ' + (i + 1) + ' / ' + L.length, back) + '<div class="s3-wq"><b>' + (mode === 'au' ? '🎧 Listen and choose the meaning' : je ? esc(w[1]) : esc(w[0])) + '</b>' + (je ? '' : '<button id="s3Au">🔊</button>') + '</div><div class="s3-opt4 col">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(je ? o[0] : o[1]) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => {
        if (!je) { $('s3Au').onclick = () => say(w[0], 'W'); say(w[0], 'W'); }
        r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
          const good = O[+b.dataset.o] === w, rec = D().w[w[0]] || (D().w[w[0]] = [0, 0, 0, 0]); snd(good ? 'correct' : 'wrong');
          if (good) { ok++; if (rec[1] <= Date.now()) rec[0] = Math.min(4, rec[0] + 1); rec[1] = Math.max(rec[1], dueIn(BOX[rec[0]])); rec[2]++; } else { ng.push(w); rec[0] = Math.max(0, rec[0] - 1); rec[1] = Date.now(); rec[3]++; } save();
          r.querySelectorAll('[data-o]').forEach((x, k) => { x.disabled = true; if (O[k] === w) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
          if (je) say(w[0], 'W');
          $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + esc(w[0]) + '</b> — ' + esc(w[1]) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); };
        });
      }); top();
    };
    step();
  }

  // ───── Catch the Lie ─────
  function lies(final) {
    hush(); const seen = D().seen, names = { london: 3, paris: 3, nairobi: 4, cairo: 4, amsterdam: 4, reykjavik: 5 };   // 出す 順は データの 並び (事件ごと)
    let pool = S3.lies; if (!final) { let n = 0; PT(1).forEach(c => { if (seen[c.id]) n += names[c.id]; }); if (n < 6) n = 6; pool = doneN(1) === 6 ? S3.lies : S3.lies.slice(0, n).concat(S3.lies.slice(23, 25)); }
    const L = Fresh.take('s3:lie', pool, 10, x => x[0]); let i = 0, ok = 0, life = 3; const ng = [];
    const step = () => {
      if (final && life <= 0) return talk(S3.finalLose, 'The Echo', LIB(), null, () => home('Read the case files again and come back. You can do it!'), FIN_W);
      if (i >= L.length) return final ? win() : result();
      const [s, bad, good, why] = L[i], T = tok(s);
      show(head(final ? '🌀 The Echo — ' + (i + 1) + ' / ' + L.length : '🕵️ Catch the Lie ' + (i + 1) + ' / ' + L.length) + '<div class="s3-lie">' + ECHO + (final ? '<div class="s3-life">' + '❤️'.repeat(life) + '🤍'.repeat(3 - life) + '</div>' : '') + '<button id="s3Au">🔊 Listen</button></div><p class="s3-lead"><b>One word is false. Tap it!</b></p><div class="s3-sent">' + T.map((t, k) => '<button data-t="' + k + '">' + esc(t) + '</button>').join(' ') + '</div><div id="s3Fb"></div>', r => {
        $('s3Au').onclick = () => say(s, 'E'); if (D().auto) say(s, 'E');
        r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
          const hit = bare(T[+b.dataset.t]) === bare(bad); snd(hit ? 'correct' : 'wrong'); if (hit) ok++; else { life--; ng.push(L[i]); }
          r.querySelectorAll('[data-t]').forEach((x, k) => { x.disabled = true; if (bare(T[k]) === bare(bad)) x.classList.add('hit'); else if (x === b) x.classList.add('ng'); });
          $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (hit ? 'ok' : '') + '"><b>' + (hit ? '⭕ You caught it!' : '❌ The Echo tricked you.') + '</b><br><s>' + esc(bad) + '</s> → <b>' + esc(good) + '</b><br>' + esc(why) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }); top();
    };
    const result = () => { if (ok > (D().lie || 0)) D().lie = ok; save(); show(head('🕵️ Catch the Lie') + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🔎') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Remember</b><ul class="s3-chk">' + ng.map(x => '<li><s>' + esc(x[1]) + '</s> → <b>' + esc(x[2]) + '</b> — ' + esc(x[3]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button>', () => { $('s3Ag').onclick = () => { snd('click'); lies(false); }; }); top(); };
    const win = () => { const f = D().fin; f.won = 1; f.best = Math.max(f.best || 0, ok); save(); try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} snd('unlock'); talk(S3.finalWin, 'The Last Page', LIB(), null, () => home('🏆 You solved Season 3 — all in English! The Echo is reading aloud again.'), FIN_W); };
    step();
  }
  function password(p) {
    const two = p === 2, KEY = two ? 'VERIFY' : 'LISTEN', sk = two ? 'pw2' : 'pw', F = two ? S3.p2 : S3;
    const go = () => talk(F.finalIntro, two ? 'The Brass Door' : 'The World Library', LIB(), null, () => { const f = two ? D().fin2 : D().fin; f.tries = (f.tries || 0) + 1; save(); two ? wrongLine(true) : lies(true); }, two ? FIN2_W : FIN_W);
    if (D().seen[sk]) return go();
    show(head(two ? '🚪 The Brass Door' : '🚪 The Locked Door') + '<p class="s3-lead">The door has six empty ' + (two ? 'dials' : 'spaces') + '. Look at your six ' + (two ? 'plates' : 'cards') + '. What is the secret word?</p>' + PT(p).map((c, i) => '<div class="s3-card' + (two ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p>' + esc(c.card) + '</p></div>').join('') + '<div class="s3-pw"><input id="s3Pw" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _ _"><button class="ms-pri" id="s3PwGo">Open</button></div><div id="s3Fb"></div>', () => {
      let n = 0; const t = () => { if ($('s3Pw').value.trim().toUpperCase() === KEY) { D().seen[sk] = 1; save(); snd('unlock'); go(); } else { n++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2">' + (n < 2 ? 'The door does not move. Look at the beginning of each card.' : 'Hint: Put the first letters together: ' + KEY.slice(0, 3).split('').join(', ') + '...') + '</div>'; } };
      $('s3PwGo').onclick = t; $('s3Pw').onkeydown = e => { if (e.key === 'Enter') t(); };
    }); top();
  }
  // Find the Wrong Line: 英語の 計算の 中から 最初に まちがえた 行を さがす (Part 2 の 最終決戦 と 練習)
  function wrongLine(final) {
    hush(); const L = Fresh.take('s3:wrong', S3.p2.wrong, 10, x => JSON.stringify(x)); let i = 0, ok = 0, life = 3; const ng = [];
    const step = () => {
      if (final && life <= 0) return talk(S3.p2.finalLose, 'The Tally', LIB(), null, () => home('Check slowly: the question, the units, and the last line. Then try again!'), FIN2_W);
      if (i >= L.length) {
        if (final) { const f = D().fin2; f.won = 1; f.best = Math.max(f.best || 0, ok); save(); try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} snd('unlock'); return talk(S3.p2.finalWin, 'Six Friends', LIB(), null, () => home('🏆 You solved all twelve cases in English! Please check our work.'), FIN2_W); }
        if (ok > (D().wl || 0)) D().wl = ok; save();
        show(head('🧮 Find the Wrong Line') + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🔎') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Remember</b><ul class="s3-chk">' + ng.map(x => '<li>' + esc(x.why) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button>', () => { $('s3Ag').onclick = () => { snd('click'); wrongLine(false); }; }); return top();
      }
      const x = L[i];
      show(head((final ? '⚙️ The Tally — ' : '🧮 Find the Wrong Line ') + (i + 1) + ' / ' + L.length) + (final ? '<div class="s3-lie brass">' + TALLY + '<div class="s3-life">' + '❤️'.repeat(life) + '🤍'.repeat(3 - life) + '</div></div>' : '') + '<div class="s3-doc"><p class="s3-calc">' + esc(x.t) + '</p></div><p class="s3-lead"><b>Tap the first wrong line.</b></p><div class="s3-ev">' + x.L.map((t, k) => '<button data-l="' + k + '"><b>' + (k + 1) + '.</b> ' + esc(t) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
        const hit = +b.dataset.l === x.i; snd(hit ? 'correct' : 'wrong'); if (hit) ok++; else { life--; ng.push(x); }
        r.querySelectorAll('[data-l]').forEach((y, k) => { y.disabled = true; if (k === x.i) y.classList.add('hit'); else if (y === b) y.classList.add('ng'); });
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (hit ? 'ok' : '') + '"><b>' + (hit ? '⭕ You found it!' : '❌ It was line ' + (x.i + 1) + '.') + '</b><br>✏️ ' + esc(x.fix) + '<br>💡 ' + esc(x.why) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  function open(id) { showPage('pageS3'); top(); if (id && C(id)) startCase(id); else home(); }
  function stop() { hush(); const t = $('s3Tip'); if (t) t.classList.remove('show'); }
  try { const pg = $('pageS3'); if (pg) new MutationObserver(() => { if (!pg.classList.contains('active')) stop(); }).observe(pg, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  return { open: open, stop: stop, _home: home, _spot: spot, _hub: caseHub, _ded: deduce, _lies: lies, _lec: lecRole };
})();

;
