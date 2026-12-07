const V = [
  { en: "plastic", pos: "adj.", zh: "塑膠（製）的", cue: "塑膠袋＝plastic bag", root: "希臘文 plastikos「可塑形的」", img: "一個會說話的塑膠袋在自我介紹" },
  { en: "convenience", pos: "n.", zh: "便利", cue: "convenience store 便利商店", root: "con-（一起）＋ven（來）＋-ience", img: "大家一起「來」的地方就是便利商店" },
  { en: "eagerly", pos: "adv.", zh: "渴望地", cue: "eager＋ly，渴望「地」", root: "eager ＋ -ly（副詞字尾）", img: "塑膠袋在貨架上踮腳、睜大眼睛等人來買" },
  { en: "surround", pos: "vt.", zh: "圍繞", cue: "看到 round（圓）→ 圍成一圈", root: "記憶聯想 sur＋round（實際字源：古法文 suronder「漫溢」）", img: "瓶子、吸管在海裡把袋子圍成一圈" },
  { en: "drift", pos: "vi.", zh: "漂流", cue: "甩尾「drift」：車子滑來滑去", root: "與 drive（驅動）同源", img: "袋子像賽車甩尾一樣在浪上滑來滑去" },
  { en: "envy", pos: "vt.", zh: "羨慕", cue: "眼睛一直「看」別人的", root: "拉丁文 in-（向）＋videre（看）", img: "袋子抬頭盯著自由的海鷗看" },
  { en: "crowded", pos: "adj.", zh: "擠滿的；擁擠的", cue: "crowd＋ed＝被人群擠滿", root: "crowd ＋ -ed", img: "海灘上人擠人，沒地方放毛巾" },
  { en: "obviously", pos: "adv.", zh: "顯然", cue: "東西擋在路上，一眼就看到", root: "ob-（擋在前）＋via（路）＋-ous＋-ly", img: "魚吐出袋子：「這顯然不能吃！」" },
  { en: "product", pos: "n.", zh: "產品", cue: "生產出來的東西", root: "pro-（向前）＋duct（引導）", img: "工廠輸送帶把產品往前送出" },
  { en: "consume", pos: "vt.", zh: "吃喝；消耗", cue: "全部拿走吃光", root: "con-（完全）＋sume（拿取）", img: "大魚一口把塑膠吃掉" },
  { en: "poisonous", pos: "adj.", zh: "有毒的", cue: "poison＋ous＝充滿毒的", root: "poison ＋ -ous（充滿…的）", img: "塑膠冒出綠色毒煙" },
  { en: "substance", pos: "n.", zh: "物質", cue: "站在底下的東西＝本質、物質", root: "sub-（下）＋sta（站）＋-ance", img: "顯微鏡下看到的小毒顆粒" },
  { en: "recycling", pos: "n.", zh: "回收", cue: "re 再＋cycle 循環", root: "re-（再）＋cycle（循環）＋-ing", img: "回收標誌的三個箭頭轉圈圈" },
  { en: "harm", pos: "n.", zh: "傷害", cue: "諧音「害呣」→ 傷害", root: "古英文 hearm（傷害）", img: "海龜被塑膠纏住" },
  { en: "environment", pos: "n.", zh: "自然環境；環境", cue: "environ 圍繞＋ment → 圍繞我們的東西", root: "environ（圍繞）＋-ment（名詞字尾）", img: "地球被一圈森林與海洋包住" },
  { en: "properly", pos: "adv.", zh: "適當地", cue: "proper＋ly", root: "proper ＋ -ly", img: "袋子被摺好、重複使用" },
  { en: "plastic", pos: "n.", zh: "塑膠", cue: "同一字當名詞＝塑膠這種材料", root: "希臘文 plastikos「可塑形的」", img: "工廠裡一大桶融化的塑膠" },
  { en: "eager", pos: "adj.", zh: "渴望的", cue: "諧音「衣個」：急著要新衣服", root: "（基本字）", img: "袋子迫不及待想看世界" },
  { en: "surroundings", pos: "n. pl.", zh: "環境", cue: "圍繞你的一切（複數）", root: "surround ＋ -ing ＋ -s", img: "黑暗髒亂的海底四周" },
  { en: "envy", pos: "n.", zh: "羨慕", cue: "同字當名詞：full of envy", root: "拉丁文 invidia", img: "袋子心中冒出綠色的羨慕泡泡" },
  { en: "crowd", pos: "n.", zh: "人群", cue: "crowd → crowded", root: "（基本字）", img: "一群小孩衝進便利商店" },
  { en: "obvious", pos: "adj.", zh: "明顯的", cue: "ob（擋在前）＋via（路）", root: "ob- ＋ via ＋ -ous", img: "大石頭擋在路中間，很明顯" },
  { en: "produce", pos: "vt.", zh: "製造；生產", cue: "pro 向前＋duce 引導", root: "pro-（向前）＋duce（引導）", img: "機器一直吐出新袋子" },
  { en: "production", pos: "n.", zh: "製造", cue: "produce＋tion（名詞）", root: "pro- ＋ duct ＋ -ion", img: "工廠生產線" },
  { en: "consumer", pos: "n.", zh: "消費者", cue: "consume＋r＝吃/買的人", root: "consume ＋ -er（人）", img: "超市裡推購物車的人" },
  { en: "poison", pos: "vt.", zh: "毒害", cue: "poison 當動詞＝下毒", root: "拉丁文 potio（飲料）", img: "塑膠毒素慢慢毒害小魚" },
  { en: "poison", pos: "n.", zh: "毒藥；毒素", cue: "瓶子上畫骷髏頭", root: "拉丁文 potio（飲料）", img: "海水變成一瓶毒藥" },
  { en: "recycle", pos: "vt.", zh: "回收", cue: "re 再＋cycle 循環", root: "re- ＋ cycle", img: "工人把袋子丟進回收機" },
  { en: "harm", pos: "vt.", zh: "傷害", cue: "同字當動詞", root: "古英文 hearm", img: "毒素回到人的餐桌" },
  { en: "harmful", pos: "adj.", zh: "有害的", cue: "harm＋ful＝充滿傷害", root: "harm ＋ -ful（充滿）", img: "塑膠上貼著「有害」警告貼紙" },
  { en: "environmental", pos: "adj.", zh: "自然環境的", cue: "environment＋al（形容詞）", root: "environment ＋ -al", img: "新聞標題：環境問題" },
  { en: "proper", pos: "adj.", zh: "適當的", cue: "proper → properly", root: "拉丁文 proprius（自己的、合適的）", img: "塑膠不是魚適當的一餐" },
  { en: "come along", pos: "片語", zh: "到達；出現", cue: "come 來＋along 沿路 → 出現", root: "—", img: "一群小孩蹦蹦跳跳出現" },
  { en: "pack...up", pos: "片語", zh: "收拾；打包", cue: "pack 打包＋up 完", root: "—", img: "小孩把東西全塞進背包" },
  { en: "on one's own", pos: "片語", zh: "獨自；靠自己", cue: "own 自己的", root: "—", img: "夕陽下只剩袋子孤單一個" },
  { en: "for a while", pos: "片語", zh: "一陣子", cue: "while＝一段時間", root: "—", img: "袋子在浪上漂了好一陣子" },
  { en: "end up", pos: "片語", zh: "最後結果是", cue: "end 結束 → 最後落到", root: "—", img: "最後袋子到了回收場" },
];


const STORY = [
  { en: ["I am a ", ["plastic", 0], " bag. I was made of cheap ", ["plastic", 16], " in a noisy factory that ", ["produces", 22], " millions of bags every day. After ", ["production", 23], ", I was sent to a ", ["convenience", 1], " store, where I waited ", ["eagerly", 2], " on a shelf. I was ", ["eager", 17], " to see the world."], zh: "我是一個塑膠袋。我在一間吵雜的工廠裡用便宜的塑膠做成，那間工廠每天生產數百萬個袋子。製造完成後，我被送到一家便利商店，在貨架上渴望地等待。我好渴望去看看這個世界。" },
  { en: ["One sunny morning, some kids ", ["came along", 32], " and bought snacks. A ", ["crowd", 20], " of happy children took me to a ", ["crowded", 6], " beach. When the sun went down, they ", ["packed", 33], " everything ", ["up", 33], " and left me there ", ["on my own", 34], "."], zh: "一個晴朗的早上，幾個孩子出現了，買了零食。一群快樂的孩子帶我去一個擁擠的海灘。太陽下山時，他們把東西都收拾好，留下我獨自在那裡。" },
  { en: ["The wind blew me into the sea. I ", ["drifted", 4], " ", ["for a while", 35], ", ", ["surrounded", 3], " by bottles and straws. My new ", ["surroundings", 18], " were dark and dirty. I ", ["envied", 5], " the seagulls flying high above; my heart was full of ", ["envy", 19], "."], zh: "風把我吹進海裡。我漂流了一陣子，被瓶子和吸管包圍。我的新環境又黑又髒。我羨慕在高空飛翔的海鷗，心中充滿了羨慕。" },
  { en: ["Then a hungry fish swallowed me. ", ["Obviously", 7], ", I was not a ", ["proper", 31], " meal. Sea animals often ", ["consume", 9], " plastic ", ["products", 8], ", and the ", ["poisonous", 10], " ", ["substances", 11], " inside them slowly ", ["poison", 25], " their bodies. It was ", ["obvious", 21], " that I had become ", ["poison", 26], " for the ocean."], zh: "接著一條飢餓的魚把我吞下去。顯然，我不是一頓適當的餐點。海洋動物常常吃下塑膠產品，而裡面有毒的物質會慢慢毒害牠們的身體。很明顯，我已經變成海洋的毒藥了。" },
  { en: ["Later, people catch and eat that fish. The ", ["consumer", 24], " who buys seafood never knows that plastic can ", ["harm", 28], " humans, too. Plastic waste is ", ["harmful", 29], " to every living thing and does great ", ["harm", 13], " to the ", ["environment", 14], ". It is a serious ", ["environmental", 30], " problem."], zh: "後來，人們抓了那條魚來吃。買海鮮的消費者從不知道塑膠也會傷害人類。塑膠垃圾對所有生物都有害，對自然環境造成很大的傷害。這是一個嚴重的環境問題。" },
  { en: ["Finally, students cleaned the beach, and I ", ["ended up", 36], " at a ", ["recycling", 12], " center. Workers will ", ["recycle", 27], " me into something new. I hope my next owner will use me ", ["properly", 15], "."], zh: "最後，學生們清理了海灘，我最後到了一間回收中心。工人會把我回收成新的東西。我希望我的下一個主人會適當地使用我。" },
];

const SCENES = [
  { name: "① 工廠出生", ids: [0, 16, 22, 23, 8] },
  { name: "② 便利商店等待", ids: [1, 2, 17] },
  { name: "③ 擁擠的海灘", ids: [32, 20, 6, 33, 34] },
  { name: "④ 海上漂流", ids: [4, 35, 3, 18, 5, 19] },
  { name: "⑤ 魚肚子裡的毒", ids: [7, 21, 31, 9, 10, 11, 25, 26] },
  { name: "⑥ 回到人類餐桌", ids: [24, 28, 29, 13, 14, 30] },
  { name: "⑦ 回收重生", ids: [36, 12, 27, 15] },
];


const R_PLAST = { parts: [["plast", "希臘文：塑形"], ["-ic", "形容詞字尾"]], fam: ["plastic", "plaster 石膏"] };
const R_VEN = { parts: [["con-", "一起"], ["ven", "來"], ["-ience", "名詞字尾"]], fam: ["convenience", "prevent 預防", "event 事件", "avenue 大道"] };
const R_VID = { parts: [["in-", "向、對著"], ["vid", "看（拉丁 videre）"]], fam: ["envy", "video 影片", "evident 明顯的"] };
const R_VIA = { parts: [["ob-", "擋在前"], ["vi(a)", "路"], ["-ous", "形容詞字尾"]], fam: ["obvious", "obviously", "previous 先前的", "trivial 瑣碎的"] };
const R_DUC = { parts: [["pro-", "向前"], ["duc/duct", "引導"]], fam: ["product", "produce", "production", "introduce 介紹", "reduce 減少", "conduct 進行"] };
const R_SUM = { parts: [["con-", "完全"], ["sume", "拿取"]], fam: ["consume", "consumer", "assume 假定", "resume 恢復"] };
const R_POT = { parts: [["poison", "源自拉丁 potio（飲料）"]], fam: ["poison", "poisonous", "potion 藥水"] };
const R_STA = { parts: [["sub-", "在下"], ["sta", "站"], ["-ance", "名詞字尾"]], fam: ["substance", "distance 距離", "instant 立即的", "stable 穩定的"] };
const R_CYC = { parts: [["re-", "再"], ["cycle", "圓、循環（希臘 kyklos）"]], fam: ["recycle", "recycling", "bicycle 腳踏車"] };
const R_ENV = { parts: [["environ", "圍繞（古法文 en＋viron 圓圈）"], ["-ment", "名詞字尾"], ["-al", "形容詞字尾"]], fam: ["environment", "environmental"], note: "同字尾例：government、movement" };
const R_PROP = { parts: [["proper", "源自拉丁 proprius（自己的、合適的）"]], fam: ["proper", "properly", "property 財產"] };
const R_HARM = { parts: [["harm", "傷害（基本字）"], ["-ful", "充滿…的"]], fam: ["harm", "harmful", "useful 有用的", "careful 小心的"], note: "harm 本身無字根，-ful 為字尾" };
const ROOT = { 0: R_PLAST, 16: R_PLAST, 1: R_VEN, 5: R_VID, 19: R_VID, 7: R_VIA, 21: R_VIA, 8: R_DUC, 22: R_DUC, 23: R_DUC, 9: R_SUM, 24: R_SUM, 10: R_POT, 25: R_POT, 26: R_POT, 11: R_STA, 12: R_CYC, 27: R_CYC, 14: R_ENV, 30: R_ENV, 15: R_PROP, 31: R_PROP, 13: R_HARM, 28: R_HARM, 29: R_HARM };
const SENT = [
  { en: ["The factory ", ["produces", 22], " ", ["plastic", 0], " bags from cheap ", ["plastic", 16], "; after ", ["production", 23], ", each ", ["product", 8], " is ready to sell."], zh: "工廠用便宜的塑膠製造塑膠袋；製造完成後，每個產品都準備好販售。" },
  { en: [["Eager", 17], " to see the world, the bag waited ", ["eagerly", 2], " in a ", ["convenience", 1], " store."], zh: "渴望看世界的袋子，在便利商店裡渴望地等待。" },
  { en: ["A ", ["crowd", 20], " of kids ", ["came along", 32], " to the ", ["crowded", 6], " beach, ", ["packed", 33], " everything ", ["up", 33], ", and left the bag ", ["on its own", 34], "."], zh: "一群孩子來到擁擠的海灘，把東西收拾好，留下袋子獨自一個。" },
  { en: ["The bag ", ["drifted", 4], " ", ["for a while", 35], ", ", ["surrounded", 3], " by trash in its dark ", ["surroundings", 18], ". Full of ", ["envy", 19], ", it ", ["envied", 5], " the free birds."], zh: "袋子漂流了一陣子，在黑暗的環境中被垃圾包圍。它滿心羨慕，羨慕那些自由的鳥。" },
  { en: [["Obviously", 7], ", plastic is not a ", ["proper", 31], " meal: when fish ", ["consume", 9], " it, ", ["poisonous", 10], " ", ["substances", 11], " ", ["poison", 25], " them. It is ", ["obvious", 21], " that plastic is ", ["poison", 26], " to the sea."], zh: "顯然，塑膠不是適當的餐點：魚吃下它時，有毒物質會毒害牠們。很明顯，塑膠是海洋的毒藥。" },
  { en: [["Harmful", 29], " plastic can ", ["harm", 28], " every ", ["consumer", 24], " and do great ", ["harm", 13], " to the ", ["environment", 14], "; it is a serious ", ["environmental", 30], " problem."], zh: "有害的塑膠會傷害每個消費者，並對自然環境造成很大傷害；這是嚴重的環境問題。" },
  { en: ["The bag ", ["ended up", 36], " at a ", ["recycling", 12], " center, where workers ", ["recycle", 27], " it so people can use it ", ["properly", 15], " again."], zh: "袋子最後到了回收中心，工人把它回收，讓人們能再次適當地使用它。" },
];
const LESSON = new Set(V.map((v) => v.en));
