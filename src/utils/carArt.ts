/**
 * The vector drawings in public/cars, used by the 3D style. A car may have its own file named after its id;
 * otherwise its bodyType picks one.
 */
const BODY_FILES: Record<string, string> = {
  'City Car': 'City-Car',
  'Compact SUV': 'Comp-SUV',
  Convertible: 'Convertible',
  Coupe: 'Coupe',
  'Coupe SUV': 'Coup-SUV',
  Hatchback: 'Hatchback',
  'Ladder-frame SUV': 'Ladrfrm-SUV',
  'Large SUV': 'Larg-SUV',
  LMPV: 'LMPV',
  LSUV: 'LSUV',
  'Mid-size SUV': 'Mid-SUV',
  'Minibus / Van': 'Minibus',
  MPV: 'MPV',
  'Off-roader': 'Offroader',
  Pickup: 'Pickup-DCab',
  'Pickup Single Cab': 'Pickup-SCab',
  'Premium MPV': 'Premi-MPV',
  Sedan: 'Sedan',
  'Fastback / Sportback': 'Sportback',
  Blindvan: 'blindvan',
  'Small Box': 'small-box',
  Reefer: 'reefer',
  'Open Bed': 'open-bed',
  'Small Open Bed': 'small-open-bed',
  'Big Box': 'big-box',
};

/** Colours in a drawing that stand for "the paint": only plain white and black. Any other colour (an amber arrow) is kept */
const PAINTABLE = ['#fff', '#ffffff', 'white', '#000', '#000000', 'currentcolor'];

/** Makes a drawing safe to inline and lets CSS `color` paint it */
const prepare = (text: string): string | null => {
  const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  if (svg.nodeName !== 'svg') return null;
  svg.querySelectorAll('script, foreignObject').forEach((el) => el.remove());
  [svg, ...svg.querySelectorAll('*')].forEach((el) => {
    [...el.attributes].filter((a) => a.name.startsWith('on')).forEach((a) => el.removeAttribute(a.name));
    for (const attr of ['stroke', 'fill']) {
      if (PAINTABLE.includes(el.getAttribute(attr)?.trim().toLowerCase() ?? '')) el.setAttribute(attr, 'currentColor');
    }
  });
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  // The viewBox keeps the proportions; sitting every drawing on the bottom edge gives them one road
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  svg.setAttribute('class', 'h-full w-full');
  svg.setAttribute('aria-hidden', 'true');
  return new XMLSerializer().serializeToString(svg);
};

/** Each file is asked for once. A missing one is remembered as null */
const requests = new Map<string, Promise<string | null>>();
const loaded = new Map<string, string | null>();

const load = (url: string): Promise<string | null> => {
  let request = requests.get(url);
  if (!request) {
    request = fetch(url)
      .then(async (res) => {
        // The dev server answers a missing file with the app's own page, so the type is checked too
        const isSvg = res.ok && (res.headers.get('content-type') ?? '').includes('svg');
        const art = isSvg ? prepare(await res.text()) : null;
        loaded.set(url, art);
        return art;
      })
      .catch(() => {
        // Offline or interrupted: forget it, so a later card tries again
        requests.delete(url);
        return null;
      });
    requests.set(url, request);
  }
  return request;
};

/** Any other line drawing served the same way (see GarageArt); undefined until it has been fetched */
export const peekVectorArt = (url: string): string | null | undefined => loaded.get(url);
export const loadVectorArt = load;

/** The first of several places a drawing may live that has it: null when none do, undefined while one is still unknown */
export const peekFirstVectorArt = (urls: string[]): string | null | undefined => {
  for (const url of urls) {
    const art = loaded.get(url);
    if (art !== null) return art;
  }
  return null;
};
export const loadFirstVectorArt = async (urls: string[]): Promise<string | null> => {
  for (const url of urls) {
    const art = await load(url);
    if (art) return art;
  }
  return null;
};

/** `art` is the car's own drawing in public/cars (without .svg) when it is not named after its id */
const urlsFor = (id: string, bodyType: string | undefined, art?: string): string[] => {
  const file = bodyType ? BODY_FILES[bodyType] : undefined;
  const own = [...(art ? [art] : []), id];
  return [...own.map((name) => `/cars/${encodeURIComponent(name)}.svg`), ...(file ? [`/cars/${encodeURIComponent(file)}.svg`] : [])];
};

/** The drawing if it is already known: null when there is none, undefined when it still has to be fetched */
export const peekCarArt = (id: string, bodyType: string | undefined, art?: string): string | null | undefined => {
  for (const url of urlsFor(id, bodyType, art)) {
    const art = loaded.get(url);
    if (art !== null) return art;
  }
  return null;
};

export const loadCarArt = async (id: string, bodyType: string | undefined, art?: string): Promise<string | null> => {
  for (const url of urlsFor(id, bodyType, art)) {
    const art = await load(url);
    if (art) return art;
  }
  return null;
};
