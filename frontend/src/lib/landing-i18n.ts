export const LANDING_LANGS = ['en', 'yo', 'ha', 'ig'] as const;
export type LandingLang = (typeof LANDING_LANGS)[number];

/** [en, yo, ha, ig] — from ogun-nice-landing i18n.js */
export const LANDING_TEXT: Record<string, readonly [string, string, string, string]> = {
  navHow: ['How it works', 'Bí ó ṣe ń ṣiṣẹ́', 'Yadda yake aiki', 'Otu o si arụ ọrụ'],
  navCat: ['Categories', 'Àwọn ẹ̀ka', 'Rukunoni', 'Ụdị dị iche iche'],
  signIn: ['Sign in', 'Wọlé', 'Shiga', 'Banye'],
  register: ['Register', 'Forúkọsílẹ̀', 'Yi rajista', 'Debanye aha'],
  language: ['Language', 'Èdè', 'Harshe', 'Asụsụ'],
  menu: ['Menu', 'Àkójọ', 'Menu', 'Menu'],
  state: ['Ogun State', 'Ìpínlẹ̀ Ògùn', 'Jihar Ogun', 'Steeti Ogun'],
  heroLabel: [
    'Rent equipment and source materials in Ogun State',
    'Yá ẹ̀rọ kí o sì ra ohun èlò ní Ìpínlẹ̀ Ògùn',
    'Yi hayar injina ka samo kaya a Jihar Ogun',
    'Gbazite ngwa ma nweta akụrụngwa na Steeti Ogun',
  ],
  w1: ['Source materials in', 'Ra ohun èlò ní', 'Samo kayan aiki a', 'Nweta akụrụngwa na'],
  w2: ['Rent machines in', 'Yá ẹ̀rọ ní', 'Yi hayar injina a', 'Gbazite igwe na'],
  w3: ['Find suppliers in', 'Wá olùpèsè ní', 'Nemo masu kaya a', 'Chọta ndị na-ebubata na'],
  searchPh: ['Search materials or machines', 'Wá ohun èlò tàbí ẳrọ', 'Nemi kaya ko injina', 'Chọọ akụrụngwa ma ọ bụ igwe'],
  searchBtn: ['Search', 'Wá', 'Nema', 'Chọọ'],
  popular: ['Popular searches:', 'Ohun tí wọ́n ń wá jù:', 'An fi nema:', 'Ndị a na-achọkarị:'],
  noMatch: ['No matching category yet.', 'Kò sí ẹ̀ka tó bá a mu.', 'Babu rukunin da ya dace.', 'Ọ dịghị ụdị dabara na ya.'],
  places: ['Places in Abeokuta', 'Àwọn ibi ní Abẹ́òkúta', 'Wurare a Abeokuta', 'Ebe ndị dị na Abeokuta'],
  carouselHead: [
    'Verified industry in Ogun State',
    'Ile iṣẹ́ tí a ṣe àyẹ̀wò ní Ìpínlẹ̀ Ògùn',
    'Masana\'antu da aka tabbatar a Jihar Ogun',
    'Ụlọ ọrụ a kwadoro na Steeti Ogun',
  ],
  cfMatYard: ['Building materials yard', 'Ibùdó ohun èlò ikọ́', 'Wurin kayan ginshiƙai', 'Ebe akụrụngwa ụlọ'],
  cfForklift: ['Forklift & warehouse', 'Forklift àti àpótí', 'Forklift da rumbun kaya', 'Forklift na oba'],
  cfCassava: ['Cassava processing', 'Ìṣiṣẹ́ ẹ̀gẹ́', 'Aikin rogo', 'Nhazi akpu'],
  cfWelding: ['Welding & fabrication', 'Ìṣiṣẹ́ welding', 'Ɗaura da sassaƙa', 'Welding na nhazi'],
  cfTextile: ['Textile production', 'Ìṣẹ́ àṣọ', 'Sarrafa yadi', 'Ọrụ ákwà'],
  cfFoodTeam: ['Food processing team', 'Ẹgbẹ́ ìṣiṣẹ́ oúnjẹ', 'Ƙungiyar sarrafa abinci', 'Ndị nhazi nri'],
  prev: ['Previous photo', 'Àwòrán ṣáájú', 'Hoton baya', 'Foto gara aga'],
  next: ['Next photo', 'Àwòrán tó kàn', 'Hoto na gaba', 'Foto na-esonụ'],
  transport: ['Transport', 'Ìrìnnà', 'Sufuri', 'Njem'],
  place: ['Place', 'Ibi', 'Wuri', 'Ebe'],
  market: ['Market', 'Ọjà', 'Kasuwa', 'Ahịa'],
  recreation: ['Recreation', 'Ìgbafẹ́', 'Shaƙatawa', 'Ntụrụndụ'],
  shopping: ['Shopping', 'Ìrajà', 'Siyayya', 'Ịzụ ahịa'],
  cityView: ['City view', 'Ìwò ìlú', 'Ganin birni', 'Ọdịdị obodo'],
  how: ['How it works', 'Bí ó ṣe ń ṣiṣẹ́', 'Yadda yake aiki', 'Otu o si arụ ọrụ'],
  s1t: ['Create account', 'Ṣí àkáǹtì', 'Buɗe asusu', 'Mepee akaụntụ'],
  s1d: [
    'Register once and choose whether you buy, rent, supply or own equipment.',
    'Forúkọsílẹ̀ lẹ́ẹ̀kan, kí o yan bóyá o fẹ́ rà, yá, pèsè tàbí pé o ní ẳrọ.',
    'Yi rajista sau ɗaya, ka zaɓi ko kana saye, haya, samar da kaya ko mallakar injina.',
    'Debanye aha otu ugboro, họrọ ma ị na-azụ, na-agbazite, na-ebubata ma ọ bụ nwee ngwa.',
  ],
  s2t: ['Get approved', 'Gba ìfọwọ́sí', 'Samu amincewa', 'Nweta nkwado'],
  s2d: [
    'Vendors apply with CAC and safety details. An admin reviews each one.',
    'Àwọn olùtajà fi ìwé CAC àti ààbò ránṣẹ́. Alábòójútó yóò yẹ ọ̀kọ̀ọ̀kan wò.',
    'Masu sayarwa suna tura bayanan CAC da na tsaro. Jami\'i yana duba kowanne.',
    'Ndị na-ere ahịa na-ezite nkọwa CAC na nke nchekwa. Onye nchịkwa na-enyocha nke ọ bụla.',
  ],
  s3t: ['List or search', 'Fi sí orí pẹpẹ tàbí wá', 'Saka ko nema', 'Depụta ma ọ bụ chọọ'],
  s3d: [
    'Publish your materials and machines, or look for what you need.',
    'Gbé ohun èlò àti ẳrọ rẹ jáde, tàbí wá ohun tí o nílò.',
    'Wallafa kayanka da injinanka, ko ka nemi abin da kake buƙata.',
    'Bipụta akụrụngwa na igwe gị, ma ọ bụ chọọ ihe ịchọrọ.',
  ],
  s4t: ['Send a request', 'Fi ìbéèrè ránṣẹ́', 'Aika buƙata', 'Zipu arịrịọ'],
  s4d: [
    'Ask for a booking or a quotation with your quantity and dates.',
    'Béèrè fún ìfipamọ́ tàbí iye owó, pẹ̀lú ìwọ̀n àti ọjọ́ tí o fẹ́.',
    'Nemi ajiyar lokaci ko farashi, tare da yawan da kake so da kwanaki.',
    'Rịọ ka e debere gị ma ọ bụ nye gị ọnụahịa, ya na ọnụọgụ na ụbọchị.',
  ],
  s5t: ['Track it', 'Tọpinpin rẹ̀', 'Bi diddigi', 'Soro ya'],
  s5d: [
    'Follow the status of your request until it is completed.',
    'Máa wo ipò ìbéèrè rẹ títí yóò fi parí.',
    'Bi halin buƙatarka har sai an kammala.',
    'Soro ọnọdụ arịrịọ gị ruo mgbe emechara ya.',
  ],
  catHead: ['What you can find', 'Ohun tí o lè rí', 'Abin da za ka samu', 'Ihe ị ga-ahụ'],
  tabEq: ['Equipment', 'Ẹ̀rọ', 'Injina', 'Ngwa ọrụ'],
  tabMat: ['Raw materials', 'Ohun èlò aise', 'Kayan sarrafawa', 'Akụrụngwa'],
  e1: ['Industrial generators', 'Jẹnẹrétọ̀ ilé iṣẹ́', 'Janareto na masana\'antu', 'Jenerato ụlọ ọrụ'],
  e2: ['Forklifts and handling', 'Ọkọ̀ agbẹ́rù forklift', 'Motocin ɗaga kaya', 'Ụgbọ na-ebuli ibu'],
  e3: ['Mixers and processors', 'Ẹ̀rọ ìpòpọ̀ àti ìṣiṣẹ́', 'Injinan haɗawa da sarrafawa', 'Igwe ngwakọta na nhazi'],
  e4: ['Packaging machines', 'Ẹ̀rọ ìdìpọ̀', 'Injinan ɗaure kaya', 'Igwe nkwakọ ngwaahịa'],
  e5: ['Compressors and boilers', 'Ẹ̀rọ afẹ́fẹ́ àti ìgbómigbóná', 'Kwampresa da tukunyar tururi', 'Kọmpresọ na boịla'],
  e6: ['Machine tools', 'Irinṣẹ́ ẳrọ', 'Kayan aikin ƙera', 'Ngwa igwe ọrụ'],
  m1: ['Cassava and grains', 'Ẹ̀gẹ́ àti ọkà', 'Rogo da hatsi', 'Akpụ na ọka'],
  m2: ['Steel and metals', 'Irin', 'Ƙarfe da karafa', 'Ígwè na ọla'],
  m3: ['Polymers and plastics', 'Ike àti ṣiṣu', 'Roba da filastik', 'Rọba na plastik'],
  m4: ['Industrial chemicals', 'Kẹ́míkà ilé iṣẹ́', 'Sinadaran masana\'antu', 'Kemịkalụ ụlọ ọrụ'],
  m5: ['Cement, limestone and sand', 'Sìmẹ́ǹtì, òkúta ẹfun àti iyanrìn', 'Siminti, dutsen farar ƙasa da yashi', 'Siminti, nkume nzu na ájá'],
  m6: ['Timber and wood', 'Pákó àti igi', 'Katako', 'Osisi na plank'],
  made: ['Made in', 'A ṣe é ní', 'An yi a', 'Emere na'],
  madeBig: ['Made in Ogun', 'A ṣe é ní Ògùn', 'An yi a Ogun', 'Emere na Ogun'],
  apText: [
    'Own equipment or supply raw materials? Put your business on OGUN NICE.',
    'Ṣé o ní ẳrọ tàbí o ń pèsè ohun èlò? Gbé iṣẹ́ rẹ sí OGUN NICE.',
    'Kana da injina ko kana samar da kaya? Saka kasuwancinka a OGUN NICE.',
    'Ị nwere ngwa ma ọ bụ na-ebubata akụrụngwa? Tinye azụmahịa gị na OGUN NICE.',
  ],
  apBtn: ['Apply to list your business →', 'Béèrè láti fi iṣẹ́ rẹ sí i →', 'Nemi saka kasuwancinka →', 'Tinye akwụkwọ maka azụmahịa gị →'],
  scroll: ['↓ Scroll to open', '↓ Yí lọ sísàlẹ̀ láti ṣí i', '↓ Gungura don buɗewa', '↓ Pịgharịa ka o meghee'],
  contact: ['Contact', 'Kàn sí wa', 'Tuntuɓe mu', 'Kpọtụrụ anyị'],
  legal: [
    'Escrow bookings on OGUN NICE use Paystack; verify vendors before you pay.',
    'Ìforúkọsílẹ̀ escrow lórí OGUN NICE ń lo Paystack; ṣe àyẹ̀wò olùtajà kí o tó sanwó.',
    'Ana amfani da Paystack don ajiya a OGUN NICE; tabbatar da mai sayarwa kafin biya.',
    'OGUN NICE na-eji Paystack maka escrow; nyochaa onye na-ere tupu ị kwụọ ụgwọ.',
  ],
  aiHead: ['Ask NICE Guide', 'Béèrè NICE Guide', 'Tambayi NICE Guide', 'Jụọ NICE Guide'],
};

export const CHIP_KEYS = {
  eq: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'] as const,
  mat: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] as const,
};

export function landingT(key: string, lang: LandingLang): string {
  const row = LANDING_TEXT[key];
  if (!row) return key;
  const i = LANDING_LANGS.indexOf(lang);
  return row[i] ?? row[0];
}