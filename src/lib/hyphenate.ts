const SHY = "\u00AD";

const VOWELS = new Set(
  "aáâãeéêiíoóôõuúüAÁÂÃEÉÊIÍOÓÔÕUÚÜ".split(""),
);

const INSEPARABLE = new Set([
  "ch",
  "lh",
  "nh",
  "bl",
  "br",
  "cl",
  "cr",
  "dl",
  "dr",
  "fl",
  "fr",
  "gl",
  "gr",
  "pl",
  "pr",
  "tl",
  "tr",
  "vl",
  "vr",
  "gu",
  "qu",
]);

const DIPHTHONGS = new Set([
  "ai",
  "ei",
  "oi",
  "ui",
  "au",
  "eu",
  "iu",
  "ou",
  "ãe",
  "ão",
  "õe",
  "ái",
  "éi",
  "ói",
  "áu",
  "éu",
  "iu",
]);

function isVowel(char: string) {
  return VOWELS.has(char);
}

function isVowelAt(chars: string[], index: number) {
  const char = chars[index];
  if (!char || !isVowel(char)) return false;

  const prev = chars[index - 1]?.toLowerCase();
  const next = chars[index + 1]?.toLowerCase();
  if (
    (prev === "q" || prev === "g") &&
    char.toLowerCase() === "u" &&
    next &&
    "eéiíê".includes(next)
  ) {
    return false;
  }

  return true;
}

function pair(chars: string[], index: number) {
  return `${chars[index]?.toLowerCase() ?? ""}${chars[index + 1]?.toLowerCase() ?? ""}`;
}

function hyphenateWord(word: string) {
  if (word.length < 7) return word;

  const chars = [...word];
  const breaks = new Set<number>();

  for (let i = 0; i < chars.length - 1; i += 1) {
    if (!isVowelAt(chars, i)) continue;

    let j = i + 1;
    while (j < chars.length && isVowelAt(chars, j)) {
      const duo = pair(chars, j - 1);
      if (!DIPHTHONGS.has(duo) && j - 1 >= 2 && chars.length - j >= 3) {
        breaks.add(j);
      }
      j += 1;
    }

    const consonantStart = j;
    while (j < chars.length && !isVowelAt(chars, j)) j += 1;
    if (j >= chars.length) break;

    const consonants = j - consonantStart;
    let splitAt = consonantStart;

    if (consonants === 1) {
      splitAt = consonantStart;
    } else if (consonants === 2) {
      splitAt = INSEPARABLE.has(pair(chars, consonantStart))
        ? consonantStart
        : consonantStart + 1;
    } else if (consonants >= 3) {
      splitAt = INSEPARABLE.has(pair(chars, consonantStart + 1))
        ? consonantStart + 1
        : consonantStart + 2;
    }

    if (splitAt >= 2 && chars.length - splitAt >= 3) {
      breaks.add(splitAt);
    }

    i = j - 1;
  }

  if (!breaks.size) return word;

  let result = "";
  chars.forEach((char, index) => {
    if (breaks.has(index)) result += SHY;
    result += char;
  });
  return result;
}

export function withSoftHyphens(text: string) {
  return text
    .split(/(\s+)/)
    .map((part) => {
      if (!part || /^\s+$/.test(part) || part.includes("@") || part.includes("/")) {
        return part;
      }

      const match = part.match(/^([^\p{L}]*)([\p{L}]+)([^\p{L}]*)$/u);
      if (!match) return part;
      return `${match[1]}${hyphenateWord(match[2])}${match[3]}`;
    })
    .join("");
}
