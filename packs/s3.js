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
            ['What did Ms. Grant notice when he came down?', 'A sound was coming from his pocket.|He had hurt his hand.|He was carrying a camera.|He looked angry.', 'Something in his pocket was making a noise, like metal hitting metal.'],
            ['What does Ms. Grant say about the sign?', 'Something about it had changed.|It was stolen on Sunday.|She had never read it before.|It was written by Mr. Hale.', 'She says it looked different, but she couldn\'t say how.']],
          clue: 'On Sunday, a young man left the clock room with something metal in his pocket.' },
        { kind: 'read', type: 'Message board', title: 'Notes on the café wall',
          text: ['CAFÉ RULE: No old coins, please! On Monday, a cheerful traveler tried to pay for his tea with five large brown pennies from 1937. They are beautiful, but I cannot accept them. British people stopped using that kind of penny in 1971. — Mr. Khan',
            'TO THE CAFÉ OWNER: Sorry about the coins! I thought they were free souvenirs. I found them in the tower next to a sign that said "Please take a penny." What a generous city! I am staying at the Riverside Hostel until Friday. — L.',
            'LOST: One gray umbrella, left on the 3 p.m. tower tour on Sunday. Please call Ms. Grant.'],
          q: [['Why did Mr. Khan refuse the coins?', 'They are no longer used as money.|They were not real.|They were too heavy.|They belonged to Ms. Grant.', 'That kind of penny stopped being used in 1971.'],
            ['Why did L. take the coins?', 'He believed they were gifts for visitors.|He wanted to stop the clock.|He needed money for a hotel.|He was asked to clean them.', 'He "thought they were free souvenirs" because of the sign.'],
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
            ['What problem does Nadia have?', 'Something from the kitchen is missing.|Her cakes were eaten.|She broke a spray bottle.|She bought too many lemons.', 'The box of baking soda is gone.'],
            ['Which two texts do not agree with each other?', 'The guidebook and the notice|The notice and the shopping list|The guidebook and Nadia\'s note|The shopping list and Nadia\'s note', 'The guidebook says "dry cloth only," but the notice says "always use soda water."']],
          clue: 'The notice tells cleaners to use soda water on picture glass. The guidebook says the opposite.' },
      ],
      sci: { t: 'Colors that show acids and alkalis', txt: ['Red cabbage juice is a natural indicator. In an acid, such as lemon juice or vinegar, it turns red or pink. In a neutral liquid, such as pure water, it stays violet. In an alkali, such as baking soda water, it turns blue or green.', 'If you add just enough acid to an alkali, the two cancel each other. This is called neutralization.'],
        q: [['Cabbage juice turned pink. The liquid was probably…', 'vinegar.|pure water.|baking soda water.|salt water.', 'Vinegar is an acid.'],
          ['What could bring the green rose back to violet?', 'A very small amount of a weak acid|More baking soda|Strong sunlight|Hot soap water', 'A weak acid would cancel the alkali. Experts can do this very carefully.']] },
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
          q: [['What was special about the north hole?', 'It had a square mark at the bottom.|It was full of water.|It was the smallest hole.|It was dug by Samir.', 'There was a square shape, as if something heavy had been there.'],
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
        q: [['Why do farmers in Kochi use greenhouses in winter?', 'To sell vegetables when prices are high|To keep vegetables cold|To make vegetables smaller|To save carbon dioxide', 'There are few vegetables on the market, so prices are high.'],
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
            ['What is one advantage of geothermal energy?', 'It produces very little carbon dioxide.|It works only in summer.|It can be carried in trucks.|It needs a lot of coal.', '"It hardly produces any carbon dioxide."'],
            ['Why does Japan use only a small part of its underground heat?', 'Many good places are in protected or tourist areas.|Japan has no volcanoes.|It is too cold in Japan.|Japanese homes do not need heating.', 'National parks and hot spring towns.']],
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
            ['Why was Eva alone that night?', 'Jon had to go to another place.|Jon was ill.|She asked to be alone.|The pool was closed.', 'Jon had to visit the power station.']],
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
/* == engine/season3.js == */
/* engine/season3.js — メインストーリー シーズン3「The Missing Word」(画面も 問題も すべて 英語)
 * 流れ: 6都市の 事件 = 会話 → 3つの 手がかり (読む 2・聞く 1、各3問) → 理科・社会 コーナー (2問) → 推理 (だれ・証拠・書きかえられた 語) → 解決 → 語いクイズ・レポート
 *       カード 6枚の 頭文字 LISTEN → 最終決戦「Catch the Lie」(エコーの 文から うその 1語を さがす)
 * むずかしい 語は 点線つき。タップすると 意味 (日本語) と 発音。語は SRS (1・3・7・14日) で 復習。
 * 画面: pageS3 (#s3Area)。保存: State.v2.s3 = { seen, cur: {事件: {sp: {i: [正解, 問題数]}}}, done: {事件: [正解, 問題数, 星]}, w: {語: [箱, 期日, 正, 誤]}, lie, fin, rate, auto, rep }
 * Dependencies: State, saveState, showPage, sfx, S3 (data/season3.js), VoicePack, CHAR_IMAGES, SCENE_IMAGES, MainStory, Hub
 */
const Season3 = (function () {
  const $ = id => document.getElementById(id), area = () => $('s3Area');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const snd = t => { try { sfx(t); } catch (e) {} }, save = () => { try { saveState(); } catch (e) {} };
  const D = () => { if (!State.v2) State.v2 = {}; const d = State.v2.s3 || (State.v2.s3 = {}); ['seen', 'cur', 'done', 'w', 'rep'].forEach(k => { d[k] = d[k] || {}; }); d.fin = d.fin || {}; if (!d.rate) d.rate = 1; if (d.auto == null) d.auto = 1; return d; };
  const C = id => S3.cases.find(c => c.id === id);
  const doneN = () => S3.cases.filter(c => D().done[c.id]).length;
  const open_ = i => i === 0 || !!D().done[S3.cases[i - 1].id] || !!D().done[S3.cases[i].id];
  const top = () => { const p = $('pageS3'); if (p) p.scrollTop = 0; };

  // ───── 声 ─────
  const ROLE = { haru: 'H', rio: 'R', kd: 'D', kr: 'K', shiro: 'S', echo: 'E', nar: 'N' };
  const NAME = { haru: 'Haru', rio: 'Rio', kd: 'Koradon', kr: 'Korarin', shiro: 'Shiro', echo: 'The Echo', nar: '' };
  let say_ = 0;
  function hush() { say_++; try { VoicePack.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
  function say(text, role, end) {
    hush(); const me = say_, fin = () => { if (me === say_ && end) end(); };
    const tts = () => { if (me !== say_) return; try { const u = new SpeechSynthesisUtterance(text); u.lang = /^B/.test(role) ? 'en-GB' : 'en-US'; u.rate = D().rate; const v = speechSynthesis.getVoices().find(x => x.lang === u.lang); if (v) u.voice = v; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); } };
    try { if (VoicePack.play(text, role, D().rate, fin, tts)) return; } catch (e) {} tts();
  }

  // ───── 語の 意味 (タップ) ─────
  function wordRe(words) { const f = []; words.forEach(w => { const [p, ja, x] = w.split('|'); [p].concat(x ? x.split(',') : []).forEach(z => f.push([z, p, ja])); }); f.sort((a, b) => b[0].length - a[0].length); return f; }
  function gloss(text, words) {
    if (!words) return esc(text);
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
  function show(h, bind) { const r = area(), tp = $('s3Tip'); if (tp) tp.classList.remove('show'); r.innerHTML = h; bindWords(r); r.querySelectorAll('[data-home]').forEach(b => b.onclick = () => { snd('click'); home(); }); r.querySelectorAll('[data-case]').forEach(b => b.onclick = () => { snd('click'); caseHub(b.dataset.case); }); if (bind) bind(r); }
  const head = (t, back) => '<div class="ms-head"><button class="ms-back" ' + (back ? 'data-case="' + back + '">← Case' : 'data-home="1">← Map') + '</button><div class="ms-title">' + t + '</div></div>';

  // ───── 立ち絵・会話 ─────
  const SP = 'assets/img/chars/spirits/', EX = 'assets/img/chars/expr/';
  const ECHO = '<svg viewBox="0 0 120 130" class="s3-echo"><defs><radialGradient id="s3g"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#bfe0ff"/><stop offset="1" stop-color="#7aa0e8" stop-opacity=".2"/></radialGradient></defs>' + [54, 44, 34].map((r, i) => '<circle cx="60" cy="62" r="' + r + '" fill="none" stroke="#9ac0ff" stroke-width="2" opacity="' + (0.35 + i * 0.2) + '" class="s3-ring" style="animation-delay:' + i * 0.35 + 's"/>').join('') + '<circle cx="60" cy="62" r="27" fill="url(#s3g)"/><ellipse cx="51" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><ellipse cx="69" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><path d="M52,72 Q60,77 68,72" fill="none" stroke="#2a3a6a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function face(who, pose, c) {
    if (who === 'haru') return '<img src="' + EX + 'haru_' + (pose || 'happy') + '.webp" alt="">';
    if (who === 'rio') return '<img src="' + EX + 'rio_' + (pose || 'calm') + '.webp" alt="">';
    if (who === 'kd') return '<img src="' + SP + 'koradon_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'kr') return '<img src="' + SP + 'korarin_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'shiro') return '<img src="' + SP + 'blank_friend.webp" alt="">';
    if (who === 'echo') return ECHO;
    if (c && c.people[who]) return '<img class="card" src="' + c.people[who].img + '" alt="">';
    return '';
  }
  function talk(lines, title, bg, c, done, words) {
    let i = 0; top();
    const next = () => { snd('click'); i++; if (i >= lines.length) { hush(); done(); } else draw(); };
    const draw = () => {
      const [who, pose, text] = lines[i], role = ROLE[who] || c.people[who].v, nm = NAME[who] != null ? NAME[who] : c.people[who].n;
      let h = '<div class="ms-head"><button class="ms-back" data-home="1">← Map</button><div class="ms-title">' + esc(title) + '</div><button class="ms-skip" id="s3Skip">Skip ▶▶</button></div>';
      h += '<div class="s3-stage' + (who === 'echo' ? ' night' : '') + '"><div class="s3-bg" style="background-image:url(\'' + bg + '\')"></div><div class="s3-face ' + (['haru', 'rio'].indexOf(who) >= 0 ? 'left' : who === 'nar' ? 'none' : 'right') + '">' + face(who, pose, c) + '</div></div>';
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
    hush(); const d = D(), n = doneN(), due = dueWords().length;
    if (!d.seen.pro) { d.seen.pro = 1; save(); return talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); }
    let h = tabs() + '<div class="s3-hero"><div><div class="ms-kicker">Main Story · Season 3 · All in English</div><h1>The Missing Word</h1><div class="ms-bar"><div style="width:' + n / 6 * 100 + '%"></div></div><small>Cases solved ' + n + ' / 6</small></div>' + (d.fin.won ? ECHO : '<img src="' + SP + 'blank_friend.webp" alt="">') + '</div>';
    if (flash) h += '<div class="ms-flash">' + flash + '</div>';
    h += '<div class="s3-map">';
    S3.cases.forEach((c, i) => {
      const ok = open_(i), dn = d.done[c.id], cu = d.cur[c.id];
      h += '<button class="s3-city' + (ok ? '' : ' lock') + (dn ? ' done' : '') + '" data-i="' + i + '" style="--c:' + c.col + '"><span class="s3-ci" style="background-image:url(\'' + c.img + '\')"></span><span class="s3-ct"><small>Case ' + (i + 1) + ' · ' + c.city + '</small><b>' + c.icon + ' ' + esc(c.title) + '</b><em>' + (dn ? stars(dn[2]) : !ok ? '🔒 Solve Case ' + i + ' first' : cu ? '▶ Continue (' + Object.keys(cu.sp || {}).length + ' / 4)' : '▶ ' + esc(c.sub)) + '</em></span></button>';
    });
    h += '</div><button class="ms-boss s3' + (n === 6 ? '' : ' off') + '" id="s3Fin">' + ECHO + '<span><b>' + (d.fin.won ? '🏆 The Echo is your friend' : 'Final Case: The World Library') + '</b><small>' + (n === 6 ? (d.fin.won ? 'Play the final again' : 'Six cards. One secret word. Are you ready?') : 'Solve all six cases to open this door. (' + n + ' / 6)') + '</small></span></button>';
    h += '<div class="s3-row"><button id="s3Words"><span>🔤</span><b>Word Room</b><small>' + (due ? due + ' to review today' : Object.keys(d.w).length + ' words collected') + '</small></button><button id="s3Lie"><span>🕵️</span><b>Catch the Lie</b><small>' + (d.lie ? 'Best ' + d.lie + ' / 10' : 'Find the one false word') + '</small></button><button id="s3Cards"><span>🃏</span><b>Silver Cards</b><small>' + n + ' / 6</small></button><button id="s3Pro"><span>📜</span><b>Prologue</b><small>Watch it again</small></button></div>';
    show(h, r => {
      r.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { snd('click'); hush(); MainStory.open(+b.dataset.season); });
      r.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!open_(i)) { snd('wrong'); return home('🔒 Solve Case ' + i + ' first. Every case gives you a card that you will need later.'); } snd('click'); startCase(S3.cases[i].id); });
      $('s3Fin').onclick = () => { if (doneN() < 6) { snd('wrong'); return home('🔒 The door is locked. You have ' + doneN() + ' of the 6 silver cards.'); } snd('click'); password(); };
      $('s3Words').onclick = () => { snd('click'); wordRoom(); }; $('s3Lie').onclick = () => { snd('click'); lies(false); };
      $('s3Cards').onclick = () => { snd('click'); cards(); }; $('s3Pro').onclick = () => { snd('click'); talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); };
    });
  }
  const PRO_W = ['envelope|ふうとう', 'detective|探偵|detectives', 'steal|ぬすむ|stealing', 'erase|消す|erasing', 'replace|置きかえる|replacing', 'letter|手紙', 'whole|まるごとの'];
  const FIN_W = ['password|合言葉', 'aloud|声に 出して', 'pleasant|気持ちの よい', 'notice|気づく|noticed', 'difference|ちがい', 'prove|証明する', 'false|うその', 'trick|だます', 'repeat|くり返す', 'blank|白紙の', 'quietly|しずかに', 'smooth|なめらかな', 'chance|チャンス・機会'];
  function cards() {
    let h = head('🃏 Silver Cards') + '<p class="s3-lead">Put the cards in order. Look carefully at the first letters.</p>';
    S3.cases.forEach((c, i) => { const g = D().done[c.id]; h += '<div class="s3-card' + (g ? '' : ' lock') + '"><span>' + (i + 1) + '</span><p>' + (g ? '<b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) : '? ? ?') + '</p><small>' + c.city + '</small></div>'; });
    show(h); top();
  }

  // ───── 事件 ─────
  function startCase(id) {
    const c = C(id), d = D(); d.cur[id] = d.cur[id] || { sp: {} };
    if (!d.seen[id]) { d.seen[id] = 1; save(); return talk(c.intro, 'Case ' + (S3.cases.indexOf(c) + 1) + ': ' + c.title, c.img, c, () => caseHub(id), c.words); }
    caseHub(id);
  }
  const STEP = c => c.spots.map((s, i) => ({ k: i, icon: s.kind === 'listen' ? '🎧' : s.table ? '📊' : '📖', t: s.title, s: s.type + ' · 3 questions' })).concat([{ k: 'sci', icon: '🔬', t: c.sci.t, s: 'Science corner · 2 questions' }]);
  function caseHub(id) {
    hush(); const c = C(id), d = D(), cu = d.cur[id] || (d.cur[id] = { sp: {} }), all = [0, 1, 2, 'sci'].every(k => cu.sp[k]);
    let h = head('Case ' + (S3.cases.indexOf(c) + 1) + ' · ' + c.city) + '<div class="s3-banner" style="background-image:url(\'' + c.img + '\')"><b>' + c.icon + ' ' + esc(c.title) + '</b></div>';
    h += '<h3 class="s3-h">1. Collect the clues</h3><div class="s3-steps">';
    STEP(c).forEach(s => { const r = cu.sp[s.k]; h += '<button data-s="' + s.k + '" class="' + (r ? 'ok' : '') + '"><span>' + s.icon + '</span><span><b>' + esc(s.t) + '</b><small>' + (r ? '✅ ' + r[0] + ' / ' + r[1] + ' correct' : s.s) + '</small></span><i>›</i></button>'; });
    h += '</div>';
    const cl = c.spots.map((s, i) => cu.sp[i] ? '<li>' + gloss(s.clue, c.words) + '</li>' : '').join('');
    if (cl) h += '<div class="s3-notebook"><b>🗒 Detective\'s notebook</b><ul>' + cl + '</ul></div>';
    h += '<h3 class="s3-h">2. Solve the case</h3><button class="ms-pri' + (all ? '' : ' s3-off') + '" id="s3Ded">🕵️ ' + (all ? 'I know the answer!' : 'Collect all the clues first (' + Object.keys(cu.sp).length + ' / 4)') + '</button>';
    h += '<h3 class="s3-h">People</h3><div class="s3-ppl">' + Object.keys(c.people).map(k => '<div><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></div>').join('') + '</div><div class="ms-row"><button class="ms-sec" id="s3Intro">▶ Watch the opening</button><button class="ms-sec" id="s3CW">🔤 Case words (' + c.words.length + ')</button></div>';
    show(h, r => {
      r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { snd('click'); spot(id, b.dataset.s === 'sci' ? 'sci' : +b.dataset.s); });
      $('s3Ded').onclick = () => { if (!all) return snd('wrong'); snd('click'); deduce(id); };
      $('s3Intro').onclick = () => { snd('click'); talk(c.intro, c.title, c.img, c, () => caseHub(id), c.words); };
      $('s3CW').onclick = () => { snd('click'); wordList(c); };
    }); top();
  }

  // 読む・聞く・理科 (本文 + 問題を 1ページに)
  function spot(id, k) {
    hush(); const c = C(id), s = k === 'sci' ? { kind: 'sci', type: 'Science corner', title: c.sci.t, text: c.sci.txt, q: c.sci.q } : c.spots[k], L = s.kind === 'listen', role = L ? c.people[s.who].v : 'N';
    const qs = s.q.map(q => { const o = q[1].split('|'); return { q: q[0], o: shuffle(o), a: o[0], e: q[2] }; });
    let h = head((L ? '🎧 ' : k === 'sci' ? '🔬 ' : '📖 ') + esc(s.type), id);
    const body = s.text.map((p, i) => '<p data-p="' + i + '">' + gloss(p, c.words) + '</p>').join('');
    const table = s.table ? '<table class="s3-tbl">' + s.table.map((r, i) => '<tr>' + r.map(x => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</table>' : '';
    const rates = '<span class="s3-rate">' + [0.8, 1, 1.2].map(v => '<button data-r="' + v + '" class="' + (D().rate === v ? 'on' : '') + '">×' + v + '</button>').join('') + '</span>';
    if (L) h += '<div class="s3-listen"><img src="' + c.people[s.who].img + '" alt=""><div><b>' + esc(s.title) + '</b><small id="s3Pg">Listen first. The script appears after you answer.</small><div class="s3-pl"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Play</button><button id="s3Re">🔁</button></div>' + rates + '</div></div><div class="s3-doc" id="s3Doc" hidden><b>Script</b>' + body + '</div>';
    else h += '<div class="s3-doc ' + (k === 'sci' ? 'sci' : '') + '"><b>' + esc(s.title) + '</b>' + body + table + '</div><div class="s3-pl2"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Read aloud</button><button id="s3Re">🔁</button>' + rates + '</div>';
    h += '<div class="s3-qs">' + qs.map((q, i) => '<div class="s3-q" data-q="' + i + '"><b>Q' + (i + 1) + '. ' + esc(q.q) + '</b>' + q.o.map((o, j) => '<button data-o="' + j + '">' + 'ABCD'[j] + '. ' + esc(o) + '</button>').join('') + '<div class="s3-fb"></div></div>').join('') + '</div><div id="s3End"></div>';
    show(h, r => {
      // プレーヤー: 段落ごと
      let pi = 0, on = false; const lab = L ? '▶ Play' : '▶ Read aloud';
      const mark = () => { r.querySelectorAll('[data-p]').forEach(p => p.classList.toggle('now', on && +p.dataset.p === pi)); $('s3Play').textContent = on ? '⏸ Pause' : pi > 0 ? '▶ Resume' : lab; if (L && $('s3Pg')) $('s3Pg').textContent = on || pi ? 'Part ' + (pi + 1) + ' of ' + s.text.length : 'Listen first. The script appears after you answer.'; };
      const go = () => { on = true; mark(); say(s.text[pi], role, () => { if (!$('s3Play')) return; if (pi < s.text.length - 1) { pi++; go(); } else { on = false; pi = 0; mark(); $('s3Play').textContent = '▶ Play again'; } }); };
      $('s3Play').onclick = () => { if (on) { on = false; hush(); mark(); } else go(); };
      $('s3Re').onclick = () => { pi = 0; go(); }; $('s3Prev').onclick = () => { pi = Math.max(0, pi - 1); go(); };
      r.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const v = +b.dataset.r; try { VoicePack.rescale(v / D().rate); } catch (e) {} D().rate = v; save(); r.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); });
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
    if (first) { try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} }
    const i = S3.cases.indexOf(c), nx = S3.cases[i + 1];
    let h = head('Case closed') + '<div class="s3-res"><div class="s3-big">' + stars(st) + '</div><b>' + ok + ' / ' + n + ' points</b><p>' + esc(c.title) + '</p></div>';
    h += '<div class="s3-card"><span>' + (i + 1) + '</span><p><b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) + '</p><small>Silver card</small></div><div class="ms-boxw"><div class="ms-lesson">💡 Detective\'s lesson<br><b>' + esc(c.lesson) + '</b></div></div>';
    h += '<button class="ms-pri" id="s3WQ">🔤 Word quiz: learn the ' + c.words.length + ' words of this case</button><button class="ms-pri sub" id="s3Rep">✍️ Write the case report</button>' + (nx ? '<button class="ms-pri sub" id="s3Nx">▶ Next case: ' + nx.city + '</button>' : '<button class="ms-pri sub" data-home="1">▶ Go to the final case</button>');
    show(h, () => { $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, id); }; $('s3Rep').onclick = () => { snd('click'); report(id); }; if (nx) $('s3Nx').onclick = () => { snd('click'); startCase(nx.id); }; }); top();
  }

  // ───── 作文: 事件の レポート ─────
  function report(id) {
    const c = C(id), R = c.report, d = D();
    show(head('✍️ Case report', id) + '<div class="ms-boxw"><b>' + esc(R.p) + '</b><p class="s3-lead">Try to use these words: ' + R.k.map(k => '<code data-k="' + k + '">' + k + '</code>').join(' ') + '</p><textarea id="s3Tx" rows="6" placeholder="Write in English..." autocapitalize="sentences" spellcheck="true">' + esc(d.rep[id] || '') + '</textarea><small id="s3Cnt"></small></div><button class="ms-pri" id="s3Done">Compare with a model answer</button><div id="s3Mod"></div>', r => {
      const t = $('s3Tx'), up = () => { const v = t.value.trim(), n = v ? v.split(/\s+/).length : 0; $('s3Cnt').textContent = n + ' words' + (n && n < 20 ? ' — try to write 20 or more' : ''); r.querySelectorAll('code').forEach(x => x.classList.toggle('on', new RegExp('\\b' + x.dataset.k, 'i').test(v))); };
      t.oninput = () => { up(); d.rep[id] = t.value.slice(0, 1500); }; t.onblur = save; up();
      $('s3Done').onclick = () => { snd('click'); save(); const v = t.value.trim(); $('s3Mod').innerHTML = '<div class="s3-clue"><b>Model answer</b><p>' + esc(R.m) + '</p></div><div class="ms-boxw"><b>Check your report</b><ul class="s3-chk"><li>Does it say <b>who</b> did <b>what</b>?</li><li>Does it explain <b>why</b> (because / so / therefore)?</li><li>Are the verbs in the past tense?</li><li>Does every sentence start with a capital letter and end with a period?</li></ul>' + (v ? '' : '<p>Write your own version first, then compare!</p>') + '</div>'; };
    }); top();
  }

  // ───── 語い (SRS) ─────
  const BOX = [0, 1, 3, 7, 14];
  const allWords = () => S3.cases.filter((c, i) => D().seen[c.id]).reduce((a, c) => a.concat(c.words), []).concat(PRO_W);
  const dueIn = n => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + n); return t.getTime(); };
  function dueWords() { const w = D().w, now = Date.now(); return allWords().filter(x => { const r = w[x.split('|')[0]]; return r && r[1] <= now && (r[2] || r[3]); }); }
  function wordList(c) { show(head('🔤 Case words', c.id) + '<div class="s3-wl">' + c.words.map(w => { const [e, j] = w.split('|'), r = D().w[e]; return '<button data-e="' + esc(e) + '"><b>' + esc(e) + '</b><span>' + esc(j) + '</span><i>' + (r ? '●'.repeat(Math.min(4, r[0])) + '○'.repeat(4 - Math.min(4, r[0])) : '○○○○') + '</i></button>'; }).join('') + '</div><button class="ms-pri" id="s3WQ">Start the word quiz</button>', r => { r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => say(b.dataset.e, 'W')); $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, c.id); }; }); top(); }
  function wordRoom() {
    const all = allWords(), w = D().w, m = all.filter(x => (w[x.split('|')[0]] || [0])[0] >= 3).length, due = dueWords();
    show(head('🔤 Word Room') + '<div class="s3-res"><b>' + m + ' / ' + all.length + ' words learned</b><p>' + (due.length ? due.length + ' words are waiting for review.' : 'Words come back after 1, 3, 7, and 14 days.') + '</p></div><button class="ms-pri" id="s3Rv">' + (due.length ? '🔁 Review today\'s words' : '🎲 Practice 10 words') + '</button>' + S3.cases.filter(c => D().seen[c.id]).map(c => '<button class="ms-pri sub" data-c="' + c.id + '">' + c.icon + ' ' + c.city + ' (' + c.words.length + ')</button>').join(''), r => {
      $('s3Rv').onclick = () => { snd('click'); const rank = shuffle(all).sort((a, b) => (w[a.split('|')[0]] || [0])[0] - (w[b.split('|')[0]] || [0])[0]); wordQuiz((due.length ? shuffle(due) : rank).slice(0, 10)); };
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
    let pool = S3.lies; if (!final) { let n = 0; S3.cases.forEach(c => { if (seen[c.id]) n += names[c.id]; }); if (n < 6) n = 6; pool = doneN() === 6 ? S3.lies : S3.lies.slice(0, n).concat(S3.lies.slice(23, 25)); }
    const L = shuffle(pool).slice(0, Math.min(10, pool.length)); let i = 0, ok = 0, life = 3; const ng = [];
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
  function password() {
    const go = () => talk(S3.finalIntro, 'The World Library', LIB(), null, () => { D().fin.tries = (D().fin.tries || 0) + 1; save(); lies(true); }, FIN_W);
    if (D().seen.pw) return go();
    show(head('🚪 The Locked Door') + '<p class="s3-lead">The door has six empty spaces. Look at your six cards. What is the secret word?</p>' + S3.cases.map((c, i) => '<div class="s3-card"><span>' + (i + 1) + '</span><p>' + esc(c.card) + '</p></div>').join('') + '<div class="s3-pw"><input id="s3Pw" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _ _"><button class="ms-pri" id="s3PwGo">Open</button></div><div id="s3Fb"></div>', () => {
      let n = 0; const t = () => { if ($('s3Pw').value.trim().toUpperCase() === 'LISTEN') { D().seen.pw = 1; save(); snd('unlock'); go(); } else { n++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2">' + (n < 2 ? 'The door does not move. Look at the beginning of each card.' : 'Hint: Put the first letters together: L, I, S...') + '</div>'; } };
      $('s3PwGo').onclick = t; $('s3Pw').onkeydown = e => { if (e.key === 'Enter') t(); };
    }); top();
  }

  function open(id) { showPage('pageS3'); top(); if (id && C(id)) startCase(id); else home(); }
  function stop() { hush(); const t = $('s3Tip'); if (t) t.classList.remove('show'); }
  try { const pg = $('pageS3'); if (pg) new MutationObserver(() => { if (!pg.classList.contains('active')) stop(); }).observe(pg, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  return { open: open, stop: stop, _home: home, _spot: spot, _hub: caseHub, _ded: deduce, _lies: lies };
})();

;
