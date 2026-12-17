// Practice words. level: 1 = short/simple, 2 = medium, 3 = longer or trickier.
const EN = {
  1: `cat dog sun tree book hand fish milk star moon wind rain fire stone road ship bird king map
  red blue cup hat pen box fox map bed run sit top net leg hill bell ball tall wall sand wet
  frog lamp gift jump plan clock black stamp drum mist song ring sing long cold gold old bold
  bat web pot dot hut bag big six ten yes yet zip web wax lid kid mud`,
  2: `apple water river green forest bridge garden castle silver candle dragon window letter
  winter summer spring autumn mountain shadow stars night light bright sword shield crown
  feather mother father brother sister friend dream green queen sheep cheese chair cherry
  thunder lightning rabbit kitten basket bottle ladder hammer anchor finger singer jungle
  island harbor valley meadow pillow yellow purple orange purple flower honey money happy
  quiet quick queen whale wheat white wheel phone photo graph ghost night knight laugh
  little middle candle simple people table circle stone home rope tale fate hope smile
  thing think thank north south young voice noise rain paint coin point boil soil`,
  3: `adventure treasure journey wizard kingdom fortress whisper thunderstorm butterfly
  elephant mystery history library chocolate breakfast language beautiful wonderful
  strength knowledge question remember together different alphabet calligraphy
  handwriting practice pencil scribble mountainside waterfall starlight moonlight
  shepherd lantern compass voyage harvest orchard vineyard blacksmith carpenter
  spectacle cinnamon dandelion hummingbird wilderness yesterday tomorrow afternoon`,
};

const LOTR = {
  1: `ring orc ent elf hobbit shire bree`,
  2: `frodo bilbo sam gandalf aragorn legolas gimli gollum sauron mordor gondor rohan
  moria arwen elrond pippin merry boromir faramir smaug mithril`,
  3: `rivendell isengard saruman galadriel treebeard shadowfax baggins hobbiton
  lothlorien gamgee strider samwise precious nazgul theoden eowyn`,
};

function build(src, tag) {
  const out = [];
  for (const [lvl, s] of Object.entries(src)) {
    for (const w of s.split(/\s+/).filter(Boolean)) out.push({ word: w, level: Number(lvl), tag });
  }
  return out;
}

const seen = new Set();
export const WORDS = [...build(EN, 'english'), ...build(LOTR, 'lotr')].filter((w) => {
  if (seen.has(w.word)) return false;
  seen.add(w.word);
  return true;
});

// Proper names are shown capitalised.
export function display(w) {
  return w.tag === 'lotr' && !['ring', 'orc', 'ent', 'elf', 'hobbit', 'precious', 'mithril'].includes(w.word)
    ? w.word[0].toUpperCase() + w.word.slice(1)
    : w.word;
}
