/** Symbol followed by its search words. Grouped by theme so that one theme word finds the whole group. */
const groups: Record<string, string> = {
  "face smile emoji": "😀 grin happy|😂 tears laugh funny joy|🤣 rolling laugh|😊 blush happy|😇 angel halo|🙂 slight|😉 wink|😍 love eyes|🥰 love hearts|😘 kiss|😋 yum tasty|😜 tongue silly|🤪 crazy|🤔 thinking hmm|🤨 suspicious|😐 neutral|😏 smirk|🙄 eyeroll|😬 grimace awkward|😴 sleep tired|🤤 drool|😷 mask sick|🤒 fever sick|🤢 nausea sick|🤯 mindblown shocked|🥳 party celebrate|😎 cool sunglasses|🤓 nerd study|😕 confused|😟 worried|😮 surprised|🥺 pleading please|😢 cry sad|😭 sob sad|😱 scream scared|😤 huff|😡 angry mad|🤬 swear angry|💀 skull dead|💩 poop|🤡 clown|👻 ghost halloween|👽 alien|🤖 robot|🫠 melting|🫡 salute|🤗 hug|🤫 shush quiet|🤝 handshake deal",
  "hand gesture": "👍 thumbs up yes good like|👎 thumbs down no bad|👌 ok perfect|✌️ peace victory|🤞 fingers crossed luck|👏 clap applause|🙌 raise praise|🙏 pray thanks namaste please|👋 wave hello bye|💪 strong muscle|👉 point right|👈 point left|👆 point up|👇 point down|✍️ write|🤘 rock|🫶 heart love|✊ fist",
  "heart love": "❤️ red|🧡 orange|💛 yellow|💚 green|💙 blue|💜 purple|🖤 black|🤍 white|🤎 brown|💔 broken|💕 two|💖 sparkle|💘 arrow cupid|💯 hundred perfect",
  "animal nature": "🐶 dog puppy|🐱 cat kitten|🐭 mouse|🐰 rabbit|🦊 fox|🐻 bear|🐼 panda|🐯 tiger|🦁 lion|🐮 cow|🐷 pig|🐵 monkey|🐔 chicken|🐧 penguin|🐦 bird|🦄 unicorn|🐝 bee|🦋 butterfly|🐢 turtle|🐍 snake|🐘 elephant|🐟 fish|🐬 dolphin|🌸 flower blossom|🌹 rose flower|🌻 sunflower flower|🌲 tree|🌴 palm tree|🌱 plant seedling|🍀 clover luck|🍁 leaf autumn",
  "food drink": "🍎 apple fruit|🍌 banana fruit|🍇 grapes fruit|🍓 strawberry fruit|🥭 mango fruit|🍉 watermelon fruit|🥑 avocado|🌶️ chilli spicy|🍞 bread|🧀 cheese|🍕 pizza|🍔 burger|🍟 fries|🌮 taco|🍜 noodles|🍚 rice|🍛 curry|🍣 sushi|🍪 cookie|🎂 cake birthday|🍫 chocolate|🍿 popcorn movie|🍦 icecream|☕ coffee tea|🍵 tea|🍺 beer|🍷 wine|🥤 soda|💧 water drop",
  "activity sport party": "⚽ football soccer|🏀 basketball|🏏 cricket|🎾 tennis|🏸 badminton|🏆 trophy win|🥇 gold medal first|🎮 game|🎯 target goal|🎲 dice|🎨 art paint|🎵 music note|🎸 guitar|🎬 film movie|🎉 celebrate tada|🎁 gift present|🎈 balloon|🪔 diya diwali lamp|🎄 christmas tree|🎆 fireworks",
  "travel place weather": "🚗 car|🚌 bus|🚆 train|✈️ plane flight|🚲 bike cycle|🛵 scooter|🚀 rocket launch|⛵ boat|🏠 home house|🏢 office building|🏫 school|🏥 hospital|🏖️ beach|⛰️ mountain|🌍 world earth globe|📍 pin location map|☀️ sun sunny|🌙 moon night|⭐ star|✨ sparkles new|☁️ cloud|🌧️ rain|⛈️ storm|❄️ snow cold|🔥 fire hot lit|🌈 rainbow|⚡ lightning",
  "object work": "📱 phone mobile|💻 laptop computer|⌨️ keyboard|🖨️ printer|📷 camera photo|🎥 video|💡 idea bulb|🔋 battery|🔌 plug|📚 books study|📖 book read|✏️ pencil|🖊️ pen|📝 memo note|📅 calendar date|📎 paperclip|📌 pushpin|📊 chart|📈 growth up|📉 decline down|📁 folder|✉️ email mail|📦 package box|🔒 lock secure|🔑 key|🔨 hammer tool|⚙️ gear settings|💰 money bag|💳 card payment|🛒 cart shopping|⏰ alarm clock time|⏳ hourglass wait|💊 pill medicine|🎓 graduate|👓 glasses|💍 ring wedding",
  "symbol sign": "✅ check done tick yes|❌ cross no wrong|⚠️ warning|❓ question|❗ exclamation important|🚫 forbidden no|♻️ recycle|➕ plus add|➖ minus|✔ tick check|✖ multiply times|★ star solid|☆ star outline|• bullet dot|© copyright|® registered|™ trademark|° degree|± plusminus|× times multiply|÷ divide|≠ notequal|≈ approx|≤ less|≥ greater|∞ infinity|√ root|π pi|Ω ohm omega|µ micro|½ half fraction|¼ quarter fraction|¾ threequarters fraction|² squared|³ cubed|§ section|¶ paragraph|… ellipsis|— dash em|– dash en",
  "arrow symbol": "→ right|← left|↑ up|↓ down|↔ both|↗ upright|↘ downright|⇒ implies|↻ refresh|➜ heavy|▶ play|⏸ pause|⏹ stop",
  "currency money symbol": "₹ rupee india|$ dollar|€ euro|£ pound|¥ yen yuan|₩ won|₿ bitcoin|¢ cent|₽ ruble|₺ lira|৳ taka",
  flag: "🇮🇳 india|🇺🇸 usa america|🇬🇧 uk britain|🇨🇦 canada|🇦🇺 australia|🇩🇪 germany|🇫🇷 france|🇮🇹 italy|🇪🇸 spain|🇯🇵 japan|🇰🇷 korea|🇨🇳 china|🇧🇷 brazil|🇳🇵 nepal|🇧🇩 bangladesh|🇱🇰 lanka|🇦🇪 uae dubai|🇸🇬 singapore|🏁 finish race|🚩 red",
};

export const emoji = Object.entries(groups).flatMap(([theme, list]) =>
  list.split("|").map((entry) => {
    const [symbol, ...words] = entry.split(" ");
    return { symbol, words: [...words, ...theme.split(" ")] };
  }),
);
