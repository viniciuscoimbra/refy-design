// Built-in emoji set for EmojiPicker, pure and dependency-free: about 450 common Unicode emoji in eight
// categories, with the English name (also the accessible name) and search keywords. Skin tones apply
// to the people marked with "+". The Mobile package keeps a byte-for-byte copy (packages/native/src/pure/emojiData.ts).

export interface EmojiDataItem {
  emoji: string;
  name: string;
  keywords?: string[];
  skinTones?: boolean;
}

export interface EmojiDataCategory {
  id: string;
  label?: string;
  emojis: EmojiDataItem[];
}

/** 0 is the default yellow; 1 to 5 are light to dark (Fitzpatrick modifiers U+1F3FB to U+1F3FF). */
export type EmojiSkinTone = 0 | 1 | 2 | 3 | 4 | 5;

export const builtInCategoryIds = ["smileys", "people", "animals", "food", "activities", "travel", "objects", "symbols"] as const;

// One emoji per line: "<emoji>[+] <name>|<keywords>". "+" marks emoji that take a skin tone.
const raw: Record<(typeof builtInCategoryIds)[number], string> = {
  smileys: `😀 grinning face|happy smile
😃 grinning face with big eyes|happy smile joy
😄 grinning face with smiling eyes|happy smile laugh
😁 beaming face with smiling eyes|grin happy
😆 grinning squinting face|laugh happy
😅 grinning face with sweat|relief nervous
🤣 rolling on the floor laughing|lol laugh
😂 face with tears of joy|lol laugh cry
🙂 slightly smiling face|smile
🙃 upside-down face|silly sarcasm
😉 winking face|wink flirt
😊 smiling face with smiling eyes|blush happy
😇 smiling face with halo|angel innocent
🥰 smiling face with hearts|love adore
😍 smiling face with heart-eyes|love crush
🤩 star-struck|wow amazing
😘 face blowing a kiss|kiss love
😋 face savoring food|yum delicious
😛 face with tongue|tongue playful
😜 winking face with tongue|joke silly
🤪 zany face|crazy silly
🤗 smiling face with open hands|hug thanks
🤭 face with hand over mouth|oops giggle
🤫 shushing face|quiet secret
🤔 thinking face|think hmm wonder
🤐 zipper-mouth face|secret quiet
🤨 face with raised eyebrow|doubt skeptical
😐 neutral face|meh blank
😑 expressionless face|meh
😶 face without mouth|silent
😏 smirking face|smirk smug
😒 unamused face|meh annoyed
🙄 face with rolling eyes|eyeroll whatever
😬 grimacing face|awkward eek
😌 relieved face|calm relief
😔 pensive face|sad thoughtful
😪 sleepy face|tired
😴 sleeping face|sleep zzz tired
😷 face with medical mask|sick mask
🤒 face with thermometer|sick ill
🤢 nauseated face|sick gross
🤧 sneezing face|sick cold
🥵 hot face|heat sweat
🥶 cold face|freezing ice
🥴 woozy face|dizzy drunk
😵 face with crossed-out eyes|dizzy dead
🤯 exploding head|mind blown shocked
🥳 partying face|party celebrate birthday
😎 smiling face with sunglasses|cool
🤓 nerd face|geek glasses
🧐 face with monocle|inspect curious
😕 confused face|confused unsure
😟 worried face|worry concern
🙁 slightly frowning face|sad
😮 face with open mouth|wow surprise
😯 hushed face|surprise
😲 astonished face|shock amazed
😳 flushed face|embarrassed blush
🥺 pleading face|please puppy eyes
😢 crying face|sad tear
😭 loudly crying face|sob sad cry
😱 face screaming in fear|scream scared
😤 face with steam from nose|frustrated proud
😡 enraged face|angry mad
😠 angry face|mad
🤬 face with symbols on mouth|swear angry
😈 smiling face with horns|devil evil
💀 skull|dead skeleton
💩 pile of poo|poop
🤡 clown face|clown
👻 ghost|halloween spooky
👽 alien|ufo space
🤖 robot|bot machine
😺 grinning cat|cat happy
😻 smiling cat with heart-eyes|cat love`,
  people: `👋+ waving hand|wave hello hi bye
🤚+ raised back of hand|stop
✋+ raised hand|high five stop
🖖+ vulcan salute|spock
👌+ ok hand|okay perfect
🤌+ pinched fingers|italian
✌️+ victory hand|peace
🤞+ crossed fingers|luck hope
🤟+ love-you gesture|love
🤘+ sign of the horns|rock metal
🤙+ call me hand|call shaka
👈+ backhand index pointing left|left point
👉+ backhand index pointing right|right point
👆+ backhand index pointing up|up point
👇+ backhand index pointing down|down point
☝️+ index pointing up|up first
👍+ thumbs up|like yes approve agree +1
👎+ thumbs down|dislike no disagree -1
✊+ raised fist|fist power
👊+ oncoming fist|punch bump
👏+ clapping hands|clap applause bravo
🙌+ raising hands|hooray celebrate praise
👐+ open hands|open
🤲+ palms up together|prayer
🤝 handshake|deal agreement meeting
🙏+ folded hands|please thanks pray hope
✍️+ writing hand|write
💪+ flexed biceps|strong muscle
🧠 brain|smart think
👀 eyes|look watching see
👁️ eye|look
👄 mouth|lips
👶+ baby|child newborn
🧒+ child|kid
👦+ boy|kid
👧+ girl|kid
🧑+ person|adult
👨+ man|adult
👩+ woman|adult
🧓+ older person|elderly
👮+ police officer|police cop
🧑‍💻 technologist|developer coder laptop
🧑‍🎨 artist|painter designer
🧑‍🍳 cook|chef kitchen
🧑‍🏫 teacher|school professor
🤷+ person shrugging|shrug dunno whatever
🙋+ person raising hand|question volunteer
🤦+ person facepalming|facepalm
🙇+ person bowing|sorry respect
💁+ person tipping hand|information
🏃+ person running|run exercise
🚶+ person walking|walk
💃+ woman dancing|dance party
🕺+ man dancing|dance party
👯 people with bunny ears|party dance
🧘+ person in lotus position|yoga meditate
👪 family|family parents
🗣️ speaking head|talk speak`,
  animals: `🐶 dog face|dog puppy pet
🐱 cat face|cat kitten pet
🐭 mouse face|mouse
🐹 hamster|pet
🐰 rabbit face|bunny
🦊 fox|fox
🐻 bear|bear
🐼 panda|panda
🐨 koala|koala
🐯 tiger face|tiger
🦁 lion|lion king
🐮 cow face|cow
🐷 pig face|pig
🐸 frog|frog
🐵 monkey face|monkey
🙈 see-no-evil monkey|monkey shy oops
🙉 hear-no-evil monkey|monkey
🙊 speak-no-evil monkey|monkey secret
🐔 chicken|chicken bird
🐧 penguin|penguin bird
🐦 bird|bird
🦆 duck|duck bird
🦉 owl|owl bird wise
🐺 wolf|wolf
🐴 horse face|horse
🦄 unicorn|unicorn magic
🐝 honeybee|bee
🦋 butterfly|butterfly
🐌 snail|snail slow
🐞 lady beetle|ladybug
🐢 turtle|turtle slow
🐍 snake|snake
🐙 octopus|octopus
🐬 dolphin|dolphin
🐳 spouting whale|whale
🦈 shark|shark
🌵 cactus|desert plant
🌲 evergreen tree|tree pine
🌳 deciduous tree|tree
🌴 palm tree|tree beach
🌱 seedling|plant grow
🍀 four leaf clover|luck clover
🍁 maple leaf|leaf autumn fall
🌸 cherry blossom|flower spring
🌹 rose|flower love
🌻 sunflower|flower
🌷 tulip|flower
💐 bouquet|flowers`,
  food: `🍏 green apple|apple fruit
🍎 red apple|apple fruit
🍐 pear|fruit
🍊 tangerine|orange fruit
🍋 lemon|fruit sour
🍌 banana|fruit
🍉 watermelon|fruit summer
🍇 grapes|fruit
🍓 strawberry|fruit
🍒 cherries|fruit
🍑 peach|fruit
🥭 mango|fruit
🍍 pineapple|fruit
🥥 coconut|fruit
🥝 kiwi fruit|fruit
🍅 tomato|vegetable
🥑 avocado|fruit
🥦 broccoli|vegetable
🥕 carrot|vegetable
🌽 ear of corn|corn
🌶️ hot pepper|spicy chili
🥐 croissant|bread breakfast
🍞 bread|bread toast
🧀 cheese wedge|cheese
🥚 egg|egg breakfast
🍳 cooking|egg breakfast pan
🥞 pancakes|breakfast
🥓 bacon|breakfast
🍔 hamburger|burger
🍟 french fries|fries
🍕 pizza|pizza slice
🌭 hot dog|hotdog
🌮 taco|mexican
🌯 burrito|mexican
🥗 green salad|salad healthy
🍝 spaghetti|pasta
🍜 steaming bowl|noodles ramen soup
🍣 sushi|sushi japanese
🍦 soft ice cream|ice cream dessert
🍩 doughnut|donut dessert
🍪 cookie|cookie dessert
🎂 birthday cake|cake birthday party
🍰 shortcake|cake dessert
🍫 chocolate bar|chocolate
🍿 popcorn|movie snack
☕ hot beverage|coffee tea
🍵 teacup without handle|tea
🧃 beverage box|juice
🥤 cup with straw|soda drink
🍺 beer mug|beer drink
🍷 wine glass|wine drink
🥂 clinking glasses|cheers toast celebrate
🍾 bottle with popping cork|champagne celebrate`,
  activities: `⚽ soccer ball|football sport
🏀 basketball|sport
🏈 american football|sport
⚾ baseball|sport
🎾 tennis|sport
🏐 volleyball|sport
🏓 ping pong|table tennis sport
🏸 badminton|sport
🥊 boxing glove|boxing sport
🛹 skateboard|skate
⛳ flag in hole|golf
🎣 fishing pole|fishing
🎿 skis|ski snow
🏆 trophy|win award champion
🥇 1st place medal|gold first win
🥈 2nd place medal|silver second
🥉 3rd place medal|bronze third
🏅 sports medal|medal award
🎖️ military medal|medal
🎫 ticket|ticket event
🎟️ admission tickets|ticket event
🎪 circus tent|circus
🎭 performing arts|theater drama
🎨 artist palette|art paint design
🎬 clapper board|movie film
🎤 microphone|sing karaoke
🎧 headphone|music listen
🎼 musical score|music
🎹 musical keyboard|piano music
🥁 drum|music
🎸 guitar|music rock
🎻 violin|music
🎲 game die|dice game
♟️ chess pawn|chess game
🎯 bullseye|target goal
🎳 bowling|game
🎮 video game|game controller
🧩 puzzle piece|puzzle
🎉 party popper|party celebrate tada congrats
🎊 confetti ball|party celebrate
🎈 balloon|party birthday
🎁 wrapped gift|present gift birthday
🎄 christmas tree|christmas holiday
🎃 jack-o-lantern|halloween pumpkin
✨ sparkles|shiny new magic
🎆 fireworks|celebrate new year`,
  travel: `🚗 automobile|car
🚕 taxi|car cab
🚌 bus|bus
🚑 ambulance|emergency
🚒 fire engine|fire truck
🚓 police car|police
🚚 delivery truck|truck shipping
🚲 bicycle|bike
🛵 motor scooter|scooter
🚂 locomotive|train
🚆 train|train
🚇 metro|subway
✈️ airplane|plane flight travel
🛫 airplane departure|flight takeoff
🛬 airplane arrival|flight landing
🚀 rocket|launch ship space
🛸 flying saucer|ufo
🚁 helicopter|helicopter
⛵ sailboat|boat
🚢 ship|boat cruise
⚓ anchor|ship
🗺️ world map|map travel
🧭 compass|direction
🏔️ snow-capped mountain|mountain
🌋 volcano|mountain
🏕️ camping|camp tent
🏖️ beach with umbrella|beach vacation
🏝️ desert island|island vacation
🏠 house|home
🏡 house with garden|home
🏢 office building|office work
🏥 hospital|health
🏫 school|school
🏰 castle|castle
🗽 statue of liberty|landmark
🌍 globe showing europe-africa|world earth globe
🌎 globe showing americas|world earth globe
🌙 crescent moon|moon night
⭐ star|star favorite
🌟 glowing star|star shine
☀️ sun|sunny weather
⛅ sun behind cloud|cloudy weather
🌧️ cloud with rain|rain weather
⛈️ cloud with lightning and rain|storm weather
❄️ snowflake|snow cold winter
🌈 rainbow|rainbow pride
☂️ umbrella|rain
⚡ high voltage|lightning electric fast
🔥 fire|hot lit flame
💧 droplet|water
🌊 water wave|wave ocean sea`,
  objects: `⌚ watch|time
📱 mobile phone|phone cell smartphone
💻 laptop|computer
⌨️ keyboard|computer type
🖥️ desktop computer|computer monitor
🖨️ printer|print
🖱️ computer mouse|mouse
💾 floppy disk|save
📷 camera|photo
🎥 movie camera|video film
📺 television|tv
📻 radio|radio
⏰ alarm clock|time alarm
⌛ hourglass done|time wait
🔋 battery|power
🔌 electric plug|power plug
💡 light bulb|idea tip
🔦 flashlight|light
🕯️ candle|light
💵 dollar banknote|money cash
💰 money bag|money rich
💳 credit card|card payment
💎 gem stone|diamond jewel
🔧 wrench|tool fix
🔨 hammer|tool build
🛠️ hammer and wrench|tools build fix
⚙️ gear|settings cog
🧰 toolbox|tools
🧲 magnet|attract
🔬 microscope|science lab
🔭 telescope|space science
💊 pill|medicine health
🩺 stethoscope|doctor health
🧹 broom|clean
🛒 shopping cart|cart shop buy
🎒 backpack|school bag
👓 glasses|eyeglasses
👕 t-shirt|shirt clothes
👟 running shoe|sneaker shoe
👑 crown|king queen royal
💼 briefcase|work business
📦 package|box shipping delivery
📫 closed mailbox with raised flag|mail inbox
✉️ envelope|mail letter email
📝 memo|note write
✏️ pencil|write edit
📌 pushpin|pin
📎 paperclip|attachment
📁 file folder|folder
📅 calendar|date schedule
📊 bar chart|chart stats data
📈 chart increasing|growth up trend
📉 chart decreasing|down trend
📋 clipboard|list
📚 books|library study read
🔑 key|key lock password
🔒 locked|lock secure private
🔓 unlocked|unlock open
🔔 bell|notification alert
📣 megaphone|announcement
🔍 magnifying glass tilted left|search find zoom`,
  symbols: `❤️ red heart|love like
🧡 orange heart|love
💛 yellow heart|love
💚 green heart|love
💙 blue heart|love
💜 purple heart|love
🖤 black heart|love
🤍 white heart|love
💔 broken heart|sad heartbreak
💕 two hearts|love
💖 sparkling heart|love
💯 hundred points|100 perfect score
💢 anger symbol|angry
💥 collision|boom explosion
💫 dizzy|star
💬 speech balloon|comment chat message
💭 thought balloon|think
💤 zzz|sleep
✅ check mark button|done yes ok complete
☑️ check box with check|done checkbox
✔️ check mark|done yes
❌ cross mark|no wrong delete
❎ cross mark button|no
➕ plus|add
➖ minus|remove
❓ red question mark|question help
❗ red exclamation mark|exclamation important
‼️ double exclamation mark|exclamation
⚠️ warning|alert caution
🚫 prohibited|forbidden no
⛔ no entry|forbidden stop
🔴 red circle|red dot
🟠 orange circle|orange dot
🟡 yellow circle|yellow dot
🟢 green circle|green dot online
🔵 blue circle|blue dot
🟣 purple circle|purple dot
⚫ black circle|black dot
⚪ white circle|white dot
🔶 large orange diamond|diamond
🔷 large blue diamond|diamond
➡️ right arrow|arrow next
⬅️ left arrow|arrow back
⬆️ up arrow|arrow up
⬇️ down arrow|arrow down
🔄 counterclockwise arrows button|refresh sync repeat
🔁 repeat button|repeat loop
🆕 new button|new
🆗 ok button|ok
🆘 sos button|help emergency
ℹ️ information|info
♻️ recycling symbol|recycle
🏁 chequered flag|finish race
🚩 triangular flag|flag
🏳️ white flag|flag surrender
🏴 black flag|flag`,
};

const parse = (block: string): EmojiDataItem[] =>
  block.split("\n").map((line) => {
    const space = line.indexOf(" ");
    const head = line.slice(0, space);
    const [name, words = ""] = line.slice(space + 1).split("|");
    const skinTones = head.endsWith("+");
    const item: EmojiDataItem = { emoji: skinTones ? head.slice(0, -1) : head, name, keywords: words.split(" ").filter(Boolean) };
    if (skinTones) item.skinTones = true;
    return item;
  });

/** The built-in categories, without labels: the picker takes them from the locale. */
export const builtInEmojiCategories: EmojiDataCategory[] = builtInCategoryIds.map((id) => ({ id, emojis: parse(raw[id]) }));

const TONES = ["", "\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"];

/** The emoji with the skin tone modifier after its first character (the variation selector drops out). */
export function withSkinTone(emoji: string, tone: EmojiSkinTone) {
  if (!tone) return emoji;
  const [first, ...rest] = Array.from(emoji);
  return first + TONES[tone] + rest.filter((char) => char !== "\uFE0F").join("");
}

/** Lowercase and without accents, so "cafe" finds "café". */
export const normalizeEmojiText = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * Emoji whose name or keywords match every word of the query, as a word start ("hap" finds "happy").
 * Names that start with the query come first, then other name matches, then keyword matches.
 */
export function searchEmoji(categories: EmojiDataCategory[], query: string, limit = 80): EmojiDataItem[] {
  const terms = normalizeEmojiText(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const whole = terms.join(" ");
  const seen = new Set<string>();
  const scored: { item: EmojiDataItem; score: number; order: number }[] = [];
  let order = 0;
  for (const category of categories)
    for (const item of category.emojis) {
      order++;
      if (seen.has(item.emoji)) continue;
      const name = normalizeEmojiText(item.name);
      const nameWords = name.split(/[\s-]+/);
      const keywordWords = (item.keywords ?? []).map(normalizeEmojiText);
      const words = [...nameWords, ...keywordWords];
      if (!terms.every((term) => words.some((word) => word.startsWith(term)) || item.emoji === term)) continue;
      seen.add(item.emoji);
      const score = name.startsWith(whole) ? 0 : terms.every((term) => nameWords.some((word) => word.startsWith(term))) ? 1 : 2;
      scored.push({ item, score, order });
    }
  return scored.sort((a, b) => a.score - b.score || a.order - b.order).slice(0, limit).map((entry) => entry.item);
}

/** Adds an emoji to the front of a recent list, without repeats, keeping at most `max`. */
export const pushRecent = (list: string[], emoji: string, max = 24) => [emoji, ...list.filter((item) => item !== emoji)].slice(0, max);
