/*
 * The three published demo lessons, written by hand from notes.mjs.
 * Every Pidgin and Yoruba field still needs a native speaker's check: the seed
 * marks each one, and DEMO.md lists them.
 */

/** King James Version, exactly as the notes quote it. scripts/build-seed.mjs checks that. */
export const kjv = {
  'John 15:1': 'I am the true vine, and my Father is the husbandman.',
  'John 15:2':
    'Every branch in me that beareth not fruit he taketh away: and every branch that beareth fruit, he purgeth it, that it may bring forth more fruit.',
  'John 15:4':
    'Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me.',
  'John 15:5':
    'I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.',
  'John 15:7': 'If ye abide in me, and my words abide in you, ye shall ask what ye will, and it shall be done unto you.',
  'John 15:8': 'Herein is my Father glorified, that ye bear much fruit; so shall ye be my disciples.',
  'Ephesians 2:8': 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:',
  'Ephesians 2:9': 'Not of works, lest any man should boast.',
  'Ephesians 2:10':
    'For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them.',
  'Titus 2:11': 'For the grace of God that bringeth salvation hath appeared to all men,',
  'Titus 2:12':
    'Teaching us that, denying ungodliness and worldly lusts, we should live soberly, righteously, and godly, in this present world;',
  'Matthew 6:5':
    'And when thou prayest, thou shalt not be as the hypocrites are: for they love to pray standing in the synagogues and in the corners of the streets, that they may be seen of men. Verily I say unto you, They have their reward.',
  'Matthew 6:6':
    'But thou, when thou prayest, enter into thy closet, and when thou hast shut thy door, pray to thy Father which is in secret; and thy Father which seeth in secret shall reward thee openly.',
  'Matthew 6:7':
    'But when ye pray, use not vain repetitions, as the heathen do: for they think that they shall be heard for their much speaking.',
  'Matthew 6:8': 'Be not ye therefore like unto them: for your Father knoweth what things ye have need of, before ye ask him.',
  'Matthew 6:9': 'After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name.',
  'Matthew 6:10': 'Thy kingdom come. Thy will be done in earth, as it is in heaven.',
  'Matthew 6:11': 'Give us this day our daily bread.',
  'Matthew 6:12': 'And forgive us our debts, as we forgive our debtors.',
  'Matthew 6:13':
    'And lead us not into temptation, but deliver us from evil: For thine is the kingdom, and the power, and the glory, for ever. Amen.',
  'Philippians 4:6':
    'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.',
  'Philippians 4:7': 'And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.',
}

const verse = (ref, front = ref) => ({ kind: 'verse', front, back: front === ref ? kjv[ref] : `${kjv[ref]} ${ref}` })
const idea = (front, back) => ({ kind: 'idea', front, back })
const ask = (prompt, options, correct_index, explanation) => ({ prompt, options, correct_index, explanation })

export const lessons = [
  {
    key: 'vine',
    title: 'Remaining in the vine',
    summary:
      'Jesus does not ask you to struggle for fruit, He asks you to stay close to Him. When you remain in Him through the week, His life in you brings the fruit.',
    layers: {
      plain: `Jesus says, stay in me, and I will stay in you. He calls Himself the vine, and He calls us the branches.

John 15:4 says, "Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me."

To abide means to stay. It is not a Sunday visit. It is living with Jesus from Monday to Saturday too.

A branch does not struggle to make fruit. It stays on the vine, and the fruit comes. In the same way, patience and kindness do not come from trying harder alone. They grow when you stay close to Him.

Sometimes God prunes us. He cuts back what is growing the wrong way. That is care, not punishment.

Busyness, hidden sin and comparison can slowly loosen us. But you can always come back. Start with one verse, one honest sentence, and His people around you.`,
      example: `Think of Iya Bose's provisions shop and the big freezer by the door. At two in the afternoon, NEPA takes the light.

Nothing looks different at first. The ice blocks are still hard. A boy buys a cold drink and says the freezer is working well. But it is not working. It is living on yesterday's light.

By six o'clock the ice is soft. By nine there is water on the floor, and the fish has started to smell.

The freezer did not become bad. It only lost its connection. And it does not need to try harder to be cold. It needs light.

We are like that. You can stop praying and still sing well on Sunday for some weeks. But the cold was never your own. Do not wait for water on the floor. Come back to the light today.`,
      picture_prompt: 'A strong green vine with one branch resting on it, carrying a small bunch of ripe fruit in soft morning light.',
      picture_keywords: ['vine', 'branch', 'fruit', 'morning light'],
      try_it: 'Which one loosens you most from Jesus in a normal week: busyness, something you are hiding, or comparing yourself with others?',
      try_prompt: 'Think of one real day last week, and write what happened just before you felt far from Him.',
      live_it: 'Tomorrow morning, while you are still sitting on your bed, read John 15:4 before you open any other app. Then tell Jesus one honest sentence about your day.',
      live_reflection: 'What felt different about the day when you began it with Him?',
      remember: 'The branch does not struggle to make fruit. The branch stays on the vine.',
    },
    verses: ['John 15:1', 'John 15:2', 'John 15:4', 'John 15:5', 'John 15:7', 'John 15:8'],
    quiz: [
      ask(
        'In John 15, what does the word abide mean?',
        ['To visit often', 'To stay', 'To work hard', 'To travel far'],
        1,
        'To abide means to stay. The lesson says it is not a Sunday visit, it is living with Jesus every day.',
      ),
      ask(
        'How does a branch bear fruit?',
        ['By trying harder', 'By growing alone', 'By staying on the vine', 'By watching the other branches'],
        2,
        'A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.',
      ),
      ask(
        'Why does God prune a branch that is already bearing fruit?',
        ['Because He is tired of it', 'So that it can bear more fruit', 'To punish it', 'To make room for another tree'],
        1,
        'John 15:2 says He does it so the branch may bring forth more fruit. It is care, not punishment.',
      ),
      ask(
        'In the freezer story, why were the drinks still cold after the light went?',
        ['The freezer was making its own cold', 'The shop was cool', 'It was living on the light it had before', 'The drinks were new'],
        2,
        'It was living on yesterday’s light. We can do that too for a while, so come back early.',
      ),
      ask(
        'You have been too busy to pray for two weeks. What does this lesson invite you to do?',
        [
          'Stay away until you feel ready',
          'Come back with one verse and one honest sentence',
          'Promise to pray for three hours',
          'Work harder so God will be pleased',
        ],
        1,
        'You can always come back. Start with one verse, one honest sentence, and His people around you.',
      ),
    ],
    flashcards: [
      verse('John 15:4'),
      verse('John 15:5', 'I am the vine, ye are the branches…'),
      verse('John 15:2'),
      verse('John 15:8', 'Herein is my Father glorified…'),
      idea('What does it mean to abide in Jesus?', 'To stay with Him every day, not only to visit on Sunday.'),
      idea('Where does the fruit come from?', 'From staying on the vine. Fruit is the result, not the effort.'),
      idea('What is pruning?', 'God cutting back what grows the wrong way, so that more good fruit can grow. It is care, not punishment.'),
      idea('Name three things that loosen us from the vine.', 'Busyness, hidden sin and comparison.'),
    ],
    pidgin: {
      plain: `Jesus talk say, make una dey with me, and I go dey with una. E call Himself the vine, and we be the branches.

To abide mean say make you stay. No be Sunday visit. Na to dey with Jesus from Monday reach Saturday join.

Branch no dey struggle to bring fruit. E just stay for the vine, and fruit go come. Na so e be for us too. Patience and kindness no dey come because you dey try hard alone. Dem dey grow when you stay close to Am.

Sometimes God dey prune us. E dey cut wetin dey grow go wrong side. Na care be that, no be punishment.

Too much busy busy, sin wey we hide, and comparing ourself with other people fit loose us small small. But you fit always come back. Start with one verse, one honest sentence, and God people wey dey around you.`,
      example: `Think am: Iya Bose get provisions shop, and one big freezer dey near the door. For two o'clock afternoon, NEPA take light.

For the beginning, nothing change. The ice block still strong. One boy buy cold drink, e say the freezer dey work well. But e no dey work. E just dey live on yesterday light.

By six o'clock, the ice don soft. By nine, water don full ground, and the fish don dey smell.

The freezer no spoil. Na connection e lose. E no need to try harder to cold. Na light e need.

Na so we be. You fit stop to pray, and you go still sing well for church for some weeks. But that cold no be your own. No wait till water full ground. Come back to the light today.`,
      try_it: 'Which one dey loose you pass from Jesus for normal week: busy busy, something wey you dey hide, or comparing yourself with other people?',
      live_it: 'Tomorrow morning, as you still sit down for your bed, read John 15:4 before you open any other app. Then tell Jesus one honest sentence about your day.',
    },
    yoruba: {
      plain: `Jésù sọ pé, ẹ máa gbé inú mi, èmi yóò sì máa gbé inú yín. Ó pe ara Rẹ̀ ní àjàrà, ó sì pe àwa ní ẹ̀ka.

Láti máa gbé inú Rẹ̀ túmọ̀ sí pé kí a dúró. Kì í ṣe àbẹ̀wò ọjọ́ Àìkú nìkan. Ó jẹ́ láti máa bá Jésù gbé láti ọjọ́ Ajé títí dé ọjọ́ Àbámẹ́ta pẹ̀lú.

Ẹ̀ka kì í jà kí ó tó so èso. Ó dúró lórí àjàrà, èso sì wá. Bákan náà ni sùúrù àti inú rere kì í wá nítorí pé à ń sapá fúnra wa. Wọ́n máa ń dàgbà nígbà tí a bá dúró sún mọ́ Ọn.

Nígbà mìíràn, Ọlọ́run máa ń gé ohun tí ó ń dàgbà sí ọ̀nà tí kò tọ́ kúrò. Ìtọ́jú ni, kì í ṣe ìjìyà.

Iṣẹ́ àṣejù, ẹ̀ṣẹ̀ tí a fi pamọ́ àti fífi ara wa wé ẹlòmíràn lè tú wa kúrò díẹ̀díẹ̀. Ṣùgbọ́n o lè padà wá nígbàkúgbà. Bẹ̀rẹ̀ pẹ̀lú ẹsẹ Bíbélì kan, gbólóhùn òtítọ́ kan, àti àwọn ènìyàn Rẹ̀ ní àyíká rẹ.`,
      example: `Ronú nípa ṣọ́ọ̀bù Ìyá Bọ́sẹ̀, pẹ̀lú ẹ̀rọ amóhuntutù ńlá tó wà lẹ́bàá ẹnu ọ̀nà. Ní aago méjì ọ̀sán, NEPA mú iná lọ.

Ní àkọ́kọ́, kò sí ohun tó yàtọ̀. Yìnyín ṣì le. Ọmọkùnrin kan ra ohun mímu tútù, ó ní ẹ̀rọ náà ń ṣiṣẹ́ dáadáa. Ṣùgbọ́n kò ṣiṣẹ́. Iná àná ló ń gbé e ró.

Nígbà tó di aago mẹ́fà, yìnyín ti ń rọ̀. Nígbà tó di aago mẹ́sàn án, omi ti wà nílẹ̀, ẹja sì ti bẹ̀rẹ̀ sí í rùn.

Ẹ̀rọ náà kò bàjẹ́. Ohun tó so ó mọ́ iná ló já. Kò nílò láti sapá sí i kí ó tó tutù. Iná ló nílò.

Bí àwa náà ṣe rí nìyẹn. O lè dákẹ́ àdúrà, kí o sì tún máa kọrin dáadáa ní ọjọ́ Àìkú fún ọ̀sẹ̀ díẹ̀. Ṣùgbọ́n òtútù náà kì í ṣe tìrẹ. Má ṣe dúró títí omi yóò fi wà nílẹ̀. Padà wá síbi iná lónìí.`,
      try_it: 'Èwo ló máa ń tú ọ kúrò lọ́dọ̀ Jésù jù lọ nínú ọ̀sẹ̀: iṣẹ́ àṣejù, ohun tí o ń fi pamọ́, àbí fífi ara rẹ wé ẹlòmíràn?',
      live_it: 'Ní àárọ̀ ọ̀la, nígbà tí o ṣì jókòó lórí ibùsùn rẹ, ka John 15:4 kí o tó ṣí áàpù mìíràn. Lẹ́yìn náà, sọ gbólóhùn òtítọ́ kan fún Jésù nípa ọjọ́ rẹ.',
    },
  },
  {
    key: 'grace',
    title: 'Grace',
    summary: 'Grace is a gift from God that you could never earn. The same grace that saves you also teaches you a better way to live.',
    layers: {
      plain: `Grace is God giving you what you did not earn.

Ephesians 2:8 says, "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:"

A wage is what you worked for. A gift is what love gives you. God does not pay us for good behaviour. He saved us because He loves us.

Does it matter how we live? Yes. We are not saved by good works, but we are saved for good works. They are how we say thank You, not how we pay.

Grace is also a teacher. It trains us to say no to what harms us, and to live with self control, honestly, and with God in view.

Licence says, God will forgive me, so let me continue. Grace says, God has forgiven me, so let me learn another way.

So when somebody corrects you in love, you can breathe. You are not losing your place in the family. You are learning how the family lives.`,
      example: `Think of jollof rice at a party in Surulere. Nobody asks you to pay at the gate. You sit down, and somebody puts a full plate in front of you, with chicken on top. You did not buy one tomato. You did not blow one fire. It is a gift.

Now you look up and see Aunty Kemi, who has been cooking since four in the morning. She is carrying a heavy cooler by herself. What do you do? If that food has entered your heart and not only your stomach, you stand up and help her.

You are not paying for the rice. It has already been given. You are helping because you are grateful.

That is grace and good works. First the plate, then the helping hand. If you turn it around, you will serve God with a tired heart.`,
      picture_prompt: 'Two open hands receiving a small wrapped gift, with a young plant growing beside them in warm light.',
      picture_keywords: ['open hands', 'gift', 'young plant', 'warm light'],
      try_it: 'Where in your life are you still trying to earn what God has already given you?',
      try_prompt: 'Finish this sentence honestly: I feel God is pleased with me only when I…',
      live_it: 'Tonight, at your bedside before you sleep, write down three things God has given you that you did not earn. Read them aloud and thank Him.',
      live_reflection: 'Which of the three surprised you, and who can you show the same kindness this week?',
      remember: 'Grace is a gift that saves us, and grace is a teacher that trains us.',
    },
    verses: ['Ephesians 2:8', 'Ephesians 2:9', 'Ephesians 2:10', 'Titus 2:11', 'Titus 2:12'],
    quiz: [
      ask(
        'What does Ephesians 2:8 call our salvation?',
        ['A wage', 'A loan', 'The gift of God', 'A prize for the best'],
        2,
        'It says, "it is the gift of God". A gift is what love gives you, not what you worked for.',
      ),
      ask(
        'In the party story, why do you stand up to help Aunty Kemi?',
        ['To pay for the rice', 'Because you are grateful', 'So people will see you', 'Because she asked for money'],
        1,
        'The food was already given. You help because you are grateful. First the plate, then the helping hand.',
      ),
      ask(
        'What does Titus 2 say the grace of God does after it brings salvation?',
        ['It teaches us how to live', 'It leaves us alone', 'It asks us to pay back', 'It makes us better than others'],
        0,
        'Grace is also a teacher. It trains us to say no to what harms us and to live with God in view.',
      ),
      ask(
        'Someone says, "God will forgive me, so let me continue." What does the lesson call that?',
        ['Grace', 'Faith', 'Thanksgiving', 'Licence'],
        3,
        'That is licence. Grace says, God has forgiven me, so let me learn another way.',
      ),
      ask(
        'A friend in class corrects you kindly. What can grace help you to remember?',
        [
          'You have lost your place in the family',
          'You must defend yourself quickly',
          'You are safe, and you are learning how the family lives',
          'You should stop coming to class',
        ],
        2,
        'You are not losing your place in the family. You are learning how the family lives.',
      ),
    ],
    flashcards: [
      verse('Ephesians 2:8'),
      verse('Ephesians 2:9', 'Not of works…'),
      verse('Ephesians 2:10'),
      verse('Titus 2:11', 'For the grace of God that bringeth salvation…'),
      idea('What is the difference between a wage and a gift?', 'A wage is what you worked for. A gift is what love gives you.'),
      idea('Are we saved by good works?', 'No. We are saved for good works. They are how we say thank You, not how we pay.'),
      idea('What is the difference between grace and licence?', 'Licence uses the gift as an excuse. Grace lets the gift change the person who received it.'),
      idea('How can a child of God receive correction?', 'Without fear. You are not losing your place in the family, you are learning how the family lives.'),
    ],
    pidgin: {
      plain: `Grace mean say God give you wetin you no work for.

Salary na wetin you work for. Gift na wetin love give you. God no dey pay us because we behave well. E save us because E love us.

So e no matter how we dey live? E matter. No be good works save us, but God save us make we do good works. Na so we dey tell Am thank You. No be payment.

Grace na teacher too. E dey train us make we say no to wetin go spoil us, make we get self control, make we dey honest, and make we put God for front.

Licence dey talk say, God go forgive me, so make I continue. Grace dey talk say, God don forgive me, so make I learn another way.

So if person correct you with love, calm down. You never lose your place for the family. You just dey learn how the family dey live.`,
      example: `Think about jollof rice for party for Surulere. Nobody ask you for money for gate. You sit down, dem drop full plate for your front, chicken dey on top. You no buy one tomato. You no blow any fire. Na gift.

Now you raise your head, you see Aunty Kemi wey don dey cook since four o'clock for morning. She dey carry heavy cooler alone. Wetin you go do? If that food enter your heart, no be only your belle, you go stand up go help am.

You no dey pay for the rice. Dem don give you already. You dey help because you dey grateful.

Na so grace and good works be. First the plate, then the hand wey dey help. If you turn am upside down, you go dey serve God with tired heart.`,
      try_it: 'Which side for your life you still dey try work for wetin God don already give you?',
      live_it: 'Tonight, near your bed before you sleep, write three things wey God give you wey you no work for. Read am out, then thank Am.',
    },
    yoruba: {
      plain: `Oore ọ̀fẹ́ ni pé Ọlọ́run fún ọ ní ohun tí o kò ṣiṣẹ́ fún.

Owó oṣù ni ohun tí o ṣiṣẹ́ fún. Ẹ̀bùn ni ohun tí ìfẹ́ fún ọ. Ọlọ́run kì í san owó fún wa nítorí ìwà rere wa. Ó gbà wá là nítorí pé Ó fẹ́ràn wa.

Ṣé bí a ṣe ń gbé ayé kò wá já mọ́ nǹkan kan? Ó já mọ́ nǹkan. Kì í ṣe iṣẹ́ rere ló gbà wá là, ṣùgbọ́n a gbà wá là kí a lè máa ṣe iṣẹ́ rere. Bí a ṣe ń dúpẹ́ nìyẹn, kì í ṣe bí a ṣe ń sanwó.

Olùkọ́ tún ni oore ọ̀fẹ́. Ó ń kọ́ wa láti kọ ohun tí yóò pa wá lára, láti kó ara wa níjàánu, láti jẹ́ olóòótọ́, kí a sì fi Ọlọ́run ṣáájú.

Àṣejù sọ pé, Ọlọ́run yóò dárí jì mí, jẹ́ kí n máa bá a lọ. Oore ọ̀fẹ́ sọ pé, Ọlọ́run ti dárí jì mí, jẹ́ kí n kọ́ ọ̀nà mìíràn.

Nítorí náà, bí ẹnì kan bá fi ìfẹ́ tọ́ ọ sọ́nà, fọkàn balẹ̀. O kò pàdánù àyè rẹ nínú ẹbí. Ò ń kọ́ bí ẹbí náà ṣe ń gbé ni.`,
      example: `Ronú nípa ìrẹsì jọ̀lọ́ọ̀fù ní òde àríyá kan ní Sùúrùlérè. Kò sí ẹni tó ní kí o sanwó lẹ́nu ọ̀nà. O jókòó, wọ́n gbé àwo oúnjẹ tó kún síwájú rẹ, ẹran adìyẹ sì wà lórí rẹ̀. O kò ra tòmátì kankan. O kò dá iná kankan. Ẹ̀bùn ni.

O wá gbé ojú sókè, o rí Àǹtí Kẹ́mi tó ti ń dáná láti aago mẹ́rin ìdájí. Ó ń dá gbé kúlà tó wúwo. Kí ni wàá ṣe? Bí oúnjẹ yẹn bá wọ ọkàn rẹ, tí kì í ṣe ikùn rẹ nìkan, wàá dìde láti ràn án lọ́wọ́.

Kì í ṣe pé ò ń sanwó ìrẹsì. Wọ́n ti fún ọ tẹ́lẹ̀. Ò ń ṣèrànwọ́ nítorí pé o mọ oore.

Bí oore ọ̀fẹ́ àti iṣẹ́ rere ṣe rí nìyẹn. Àwo oúnjẹ ló kọ́kọ́ wá, lẹ́yìn náà ni ọwọ́ ìrànwọ́. Bí o bá yí i padà, wàá máa fi ọkàn tó ti rẹ̀ sin Ọlọ́run.`,
      try_it: 'Níbo nínú ayé rẹ ni o ṣì ti ń gbìyànjú láti ṣiṣẹ́ fún ohun tí Ọlọ́run ti fún ọ tẹ́lẹ̀?',
      live_it: 'Ní alẹ́ òní, lẹ́bàá ibùsùn rẹ kí o tó sùn, kọ ohun mẹ́ta tí Ọlọ́run fún ọ tí o kò ṣiṣẹ́ fún. Kà wọ́n sókè, kí o sì dúpẹ́ lọ́wọ́ Rẹ̀.',
    },
  },
  {
    key: 'prayer',
    title: 'Prayer',
    summary:
      'Prayer is a child talking with a Father, not a performance for people. Jesus gives us a simple pattern to follow when we do not know what to say.',
    layers: {
      plain: `Prayer is talking with your Father. It is not a performance, and God is not marking your grammar.

Jesus says in Matthew 6:8, "for your Father knoweth what things ye have need of, before ye ask him." So you do not need many words. Just come.

Find a secret place. It does not have to be a big room. It can be a bathroom at five in the morning or the back of a bus. It only means closing the door on the audience.

When you do not know what to say, follow the pattern Jesus gave. Start with who God is. Want what He wants. Ask for what you need today. Receive forgiveness, forgive others, and ask for help.

Say thank You before you ask. Then God's peace will stand like a guard over your heart.

When prayer feels dry, do not pretend. Say, Father, I feel nothing today, but I am here. That is a real prayer.`,
      example: `Think of Mama Nkechi, who sells pepper in the market, and her regular customer, Sister Joy.

Sister Joy does not arrive and begin to shout prices. She greets first. Mama, how is your leg? That pepper you gave me last week was very good, thank you. They laugh. Only then does she say, please, I need tomatoes, and my money is not complete today.

She is not flattering anybody. There is history between them, so she can speak freely. And because Mama Nkechi knows her, she often starts packing the bag before Sister Joy finishes talking.

Prayer is like that. You are not a stranger in a hurry, trying to get a good price from God. You come often. You say thank You. You tell the truth about what you need. And your Father already knows you.`,
      picture_prompt: 'A small quiet room before sunrise, with one chair by an open window and a gentle lamp glowing.',
      picture_keywords: ['quiet room', 'chair', 'window', 'lamp'],
      try_it: 'When you pray, what makes it hard for you to be honest with God?',
      try_prompt: 'Write the one sentence you would say to Him if you were not trying to sound good.',
      live_it: 'Choose one quiet place at home and one time, like six in the morning. Meet your Father there for five minutes every day this week. Begin with three thanks, then one request.',
      live_reflection: 'On which day was it hardest to come, and what helped you to come anyway?',
      remember: 'Prayer is not a performance. Prayer is a child talking with a Father.',
    },
    verses: [
      'Matthew 6:5',
      'Matthew 6:6',
      'Matthew 6:7',
      'Matthew 6:8',
      'Matthew 6:9',
      'Matthew 6:10',
      'Matthew 6:11',
      'Matthew 6:12',
      'Matthew 6:13',
      'Philippians 4:6',
      'Philippians 4:7',
    ],
    quiz: [
      ask(
        'What does this lesson say prayer is?',
        ['A performance for people', 'A child talking with a Father', 'A test of good English', 'A way to give God new information'],
        1,
        'Prayer is talking with your Father. It is not a performance, and He is not marking your grammar.',
      ),
      ask(
        'What does the secret place mean?',
        ['A big private room', 'Only the church building', 'Closing the door on the audience', 'A place nobody can ever find'],
        2,
        'It does not have to be a big room. It only means closing the door on the audience.',
      ),
      ask(
        'In the pattern Jesus gave, what comes first?',
        ['Asking for daily bread', 'Who God is: our Father', 'Asking for forgiveness', 'Asking to be kept from evil'],
        1,
        'We start with who God is. Matthew 6:9 begins, "Our Father which art in heaven, Hallowed be thy name."',
      ),
      ask(
        'Why does Sister Joy greet and give thanks before she asks?',
        ['To get a better price', 'Because there is history between them', 'Because others are watching', 'Because she is afraid'],
        1,
        'She is not flattering anybody. There is history between them. Thanks helps us remember our history with God.',
      ),
      ask(
        'Prayer has felt dry for a week. What does the lesson suggest?',
        [
          'Stop until the feeling returns',
          'Use longer words',
          'Pretend that all is well',
          'Come honestly, even if it is short',
        ],
        3,
        'Say, Father, I feel nothing today, but I am here. The lesson calls that a real prayer.',
      ),
    ],
    flashcards: [
      verse('Matthew 6:6'),
      verse('Matthew 6:9', 'After this manner therefore pray ye…'),
      verse('Philippians 4:6'),
      verse('Philippians 4:7', 'And the peace of God, which passeth all understanding…'),
      idea('What is prayer?', 'A child talking with a Father. It is not a performance.'),
      idea('What is the secret place?', 'Any place where you close the door on the audience and talk with your Father.'),
      idea(
        'What are the four stops in the pattern Jesus gave?',
        'Start with who God is. Want what He wants. Ask for what you need today. Receive forgiveness, forgive others, and ask for help.',
      ),
      idea('What can you pray when prayer feels dry?', 'Father, I feel nothing today, but I am here. That is a real prayer.'),
    ],
    pidgin: {
      plain: `Prayer na to talk with your Papa God. No be performance, and God no dey mark your grammar.

Your Papa don already know wetin you need before you ask Am. So you no need plenty words. Just come.

Find your secret place. E no need to be big room. E fit be bathroom for five o'clock for morning, or back seat for bus. E just mean say make you close door make e remain only you and God.

When you no know wetin to talk, follow the pattern wey Jesus give us. Start with who God be. Want wetin E want. Ask for wetin you need today. Collect forgiveness, forgive other people, and ask for help.

Talk thank You before you ask. Then God peace go stand like gateman for your heart.

When prayer dry, no pretend. Talk say, Papa, I no feel anything today, but I dey here. That one na real prayer.`,
      example: `Think about Mama Nkechi wey dey sell pepper for market, and her regular customer, Sister Joy.

Sister Joy no go just land begin shout price. She go greet first. Mama, how your leg? That pepper wey you give me last week sweet well well, thank you. Dem go laugh. Na after that she go talk say, abeg, I need tomatoes, and my money never complete today.

She no dey flatter anybody. Dem don know each other tey, so she fit talk free. And because Mama Nkechi sabi am, she don dey pack the bag before Sister Joy finish to talk.

Na so prayer be. You no be stranger wey dey rush to price market with God. You dey come often. You dey talk thank You. You dey talk true about wetin you need. And your Papa don already know you.`,
      try_it: 'When you dey pray, wetin dey make am hard for you to talk true to God?',
      live_it: 'Choose one quiet place for house and one time, like six o’clock for morning. Meet your Papa God there for five minutes every day this week. Start with three thank You, then one request.',
    },
    yoruba: {
      plain: `Àdúrà ni bíbá Bàbá rẹ sọ̀rọ̀. Kì í ṣe eré ṣíṣe fún ènìyàn, Ọlọ́run kò sì máa wo àṣìṣe ọ̀rọ̀ rẹ.

Bàbá rẹ ti mọ ohun tí o nílò kí o tó béèrè. Nítorí náà, o kò nílò ọ̀rọ̀ púpọ̀. Ṣáà wá.

Wá ibi ìkọ̀kọ̀ kan. Kò pọn dandan kí ó jẹ́ yàrá ńlá. Ó lè jẹ́ ilé ìwẹ̀ ní aago márùn ún ìdájí, tàbí ẹ̀yìn ọkọ̀ èrò. Ohun tó túmọ̀ sí ni pé kí o ti ilẹ̀kùn, kí ó ku ìwọ àti Ọlọ́run nìkan.

Nígbà tí o kò bá mọ ohun tí o máa sọ, tẹ̀lé ọ̀nà tí Jésù fi hàn wá. Bẹ̀rẹ̀ pẹ̀lú ẹni tí Ọlọ́run jẹ́. Fẹ́ ohun tí Ó fẹ́. Béèrè ohun tí o nílò lónìí. Gba ìdáríjì, dárí ji àwọn ẹlòmíràn, kí o sì béèrè ìrànlọ́wọ́.

Dúpẹ́ kí o tó béèrè. Àlàáfíà Ọlọ́run yóò sì dúró bí ẹ̀ṣọ́ lórí ọkàn rẹ.

Nígbà tí àdúrà bá dà bí ohun tó gbẹ, má ṣe díbọ́n. Sọ pé, Bàbá, mi ò mọ nǹkan kan lára lónìí, ṣùgbọ́n mo wà níbí. Àdúrà gidi nìyẹn.`,
      example: `Ronú nípa Màmá Nkechi tó ń ta ata ní ọjà, àti oníbàárà rẹ̀, Sístà Joy.

Sístà Joy kì í kàn dé kí ó bẹ̀rẹ̀ sí í pariwo iye owó. Ó máa ń kọ́kọ́ kí i. Màmá, ẹsẹ̀ yín ńkọ́? Ata tí ẹ fún mi lọ́sẹ̀ tó kọjá dára gan an, ẹ ṣé. Wọ́n á rẹ́rìn ín. Lẹ́yìn náà ni yóò sọ pé, ẹ jọ̀ọ́, mo fẹ́ ra tòmátì, owó mi kò sì pé lónìí.

Kì í ṣe pé ó ń pọ́n ẹnikẹ́ni. Wọ́n ti mọ ara wọn tipẹ́, nítorí náà ó lè sọ̀rọ̀ fàlàlà. Nítorí pé Màmá Nkechi mọ̀ ọ́n, ó ti máa ń di ẹrù rẹ̀ kí Sístà Joy tó parí ọ̀rọ̀.

Bí àdúrà ṣe rí nìyẹn. O kì í ṣe àjèjì tó ń kánjú láti ná ọjà pẹ̀lú Ọlọ́run. Ò ń wá déédéé. Ò ń dúpẹ́. Ò ń sọ òtítọ́ nípa ohun tí o nílò. Bàbá rẹ sì ti mọ̀ ọ́ tẹ́lẹ̀.`,
      try_it: 'Nígbà tí o bá ń gbàdúrà, kí ló máa ń mú kí ó ṣòro fún ọ láti sọ òtítọ́ fún Ọlọ́run?',
      live_it: 'Yan ibi ìdákẹ́jẹ́ kan nílé àti àkókò kan, bí aago mẹ́fà àárọ̀. Pàdé Bàbá rẹ níbẹ̀ fún ìṣẹ́jú márùn ún lójoojúmọ́ ní ọ̀sẹ̀ yìí. Bẹ̀rẹ̀ pẹ̀lú ọpẹ́ mẹ́ta, lẹ́yìn náà ìbéèrè kan.',
    },
  },
]
