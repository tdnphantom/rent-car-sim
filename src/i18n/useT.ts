import idDict from './id.json';
import { translateDynamic } from './dynamic';
import { useGameStore } from '../store/useGameStore';

const dictionary: Record<string, string> = idDict;
const lookup = (key: string): string => dictionary[key] ?? key;

export function useT() {
  const lang = useGameStore((s) => s.language); // 'en' | 'id'
  return (englishText: string): string => {
    if (lang === 'en') return englishText;
    return dictionary[englishText] ?? translateDynamic(englishText, lookup) ?? englishText;
  };
}
