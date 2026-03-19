// src/utils/dateParser.js
import { parse } from 'date-fns';

export function parseAmbiguousDateString(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return null;
  }

  // Supporta formati come "GG/MM/AAAA HH:mm:ss" o "MM/GG/AAAA"
  const datePart = dateString.split(' ')[0];
  const parts = datePart.split('/');

  if (parts.length !== 3) {
    // Se non è nel formato G/M/A, prova a interpretarlo direttamente
    const directParse = new Date(dateString);
    if (!isNaN(directParse.getTime())) {
      return directParse;
    }
    return null;
  }

  const part1 = parseInt(parts[0], 10);
  const part2 = parseInt(parts[1], 10);
  let year = parseInt(parts[2], 10);

  if (isNaN(part1) || isNaN(part2) || isNaN(year)) {
    return null;
  }

  year = year < 100 ? 2000 + year : year;

  // Se il primo numero > 12, è GG/MM/AAAA
  if (part1 > 12) {
    return parse(`${part1}/${part2}/${year}`, 'd/M/yyyy', new Date());
  }
  // Se il secondo numero > 12, è MM/GG/AAAA (e noi lo convertiamo in GG/MM)
  if (part2 > 12) {
    return parse(`${part2}/${part1}/${year}`, 'd/M/yyyy', new Date());
  }
  
  // Caso ambiguo: diamo priorità a GG/MM/AAAA
  return parse(`${part1}/${part2}/${year}`, 'd/M/yyyy', new Date());
}