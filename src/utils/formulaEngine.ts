export const COLUMN_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function colIndexToLetter(index: number): string {
  return COLUMN_LETTERS[index] || String.fromCharCode(65 + index);
}

export function letterToColIndex(letter: string): number {
  return letter.toUpperCase().charCodeAt(0) - 65;
}

export function cellKey(colIndex: number, rowIndex: number): string {
  return `${colIndexToLetter(colIndex)}${rowIndex + 1}`;
}

function parseCellRef(ref: string): { col: number; row: number } | null {
  const match = /^([A-Z]+)(\d+)$/i.exec(ref.trim());
  if (!match) return null;
  const col = letterToColIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;
  if (col < 0 || row < 0) return null;
  return { col, row };
}

function expandRange(startRef: string, endRef: string): string[] {
  const start = parseCellRef(startRef);
  const end = parseCellRef(endRef);
  if (!start || !end) return [];
  const minCol = Math.min(start.col, end.col);
  const maxCol = Math.max(start.col, end.col);
  const minRow = Math.min(start.row, end.row);
  const maxRow = Math.max(start.row, end.row);
  const keys: string[] = [];
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      keys.push(cellKey(c, r));
    }
  }
  return keys;
}

/**
 * Safe arithmetic expression evaluator (no eval/Function with untrusted strings).
 * Supports +, -, *, /, parentheses, and decimal/negative numbers.
 */
function evaluateArithmetic(expr: string): number {
  const tokens: string[] = [];
  let i = 0;
  const cleaned = expr.replace(/\s+/g, '');
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ('+-*/()'.includes(ch)) {
      tokens.push(ch);
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        num += cleaned[i];
        i++;
      }
      tokens.push(num);
    } else {
      throw new Error('Invalid character');
    }
  }

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
      const op = tokens[pos++];
      const right = parseFactor();
      if (op === '*') {
        left *= right;
      } else {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (tokens[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (tokens[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (tokens[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (tokens[pos] !== ')') throw new Error('Mismatched parentheses');
      pos++;
      return val;
    }
    const token = tokens[pos++];
    if (token === undefined) throw new Error('Unexpected end');
    const num = Number(token);
    if (Number.isNaN(num)) throw new Error('Invalid number');
    return num;
  }

  const result = parseExpression();
  if (pos !== tokens.length) throw new Error('Trailing tokens');
  return result;
}

export function evaluateCell(
  key: string,
  cells: Record<string, string>,
  visited: Set<string> = new Set()
): string {
  const raw = cells[key];
  if (raw === undefined || raw === '') return '';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('=')) return raw;

  if (visited.has(key)) return '#CYCLE';
  const nextVisited = new Set(visited);
  nextVisited.add(key);

  const getNumericVal = (refKey: string): number => {
    const val = evaluateCell(refKey, cells, nextVisited);
    if (val === '' || val === '#ERR' || val === '#CYCLE') return 0;
    const n = Number(val);
    return Number.isNaN(n) ? 0 : n;
  };

  try {
    let expr = trimmed.slice(1).trim().toUpperCase();

    // Resolve aggregate functions: SUM, AVG, AVERAGE, MIN, MAX, COUNT
    const funcRegex = /(SUM|AVG|AVERAGE|MIN|MAX|COUNT)\(([^()]+)\)/g;
    let guard = 0;
    while (funcRegex.test(expr) && guard < 15) {
      guard++;
      expr = expr.replace(funcRegex, (_, fnName: string, argsStr: string) => {
        const parts = argsStr.split(',').map((s) => s.trim()).filter(Boolean);
        const values: number[] = [];

        for (const part of parts) {
          if (part.includes(':')) {
            const [startRef, endRef] = part.split(':');
            const rangeKeys = expandRange(startRef, endRef);
            for (const rk of rangeKeys) {
              const rawCell = cells[rk];
              if (rawCell !== undefined && rawCell.trim() !== '') {
                const evaluated = evaluateCell(rk, cells, nextVisited);
                const n = Number(evaluated);
                if (!Number.isNaN(n)) values.push(n);
              }
            }
          } else if (/^[A-Z]+\d+$/.test(part)) {
            const rawCell = cells[part];
            if (rawCell !== undefined && rawCell.trim() !== '') {
              const evaluated = evaluateCell(part, cells, nextVisited);
              const n = Number(evaluated);
              if (!Number.isNaN(n)) values.push(n);
            }
          } else {
            const n = Number(part);
            if (!Number.isNaN(n)) values.push(n);
          }
        }

        if (fnName === 'COUNT') return String(values.length);
        if (values.length === 0) return '0';
        if (fnName === 'SUM') return String(values.reduce((a, b) => a + b, 0));
        if (fnName === 'AVG' || fnName === 'AVERAGE') {
          return String(values.reduce((a, b) => a + b, 0) / values.length);
        }
        if (fnName === 'MIN') return String(Math.min(...values));
        if (fnName === 'MAX') return String(Math.max(...values));
        return '0';
      });
    }

    // Replace individual cell references like A1, B2
    expr = expr.replace(/\b([A-Z]+\d+)\b/g, (match) => {
      return String(getNumericVal(match));
    });

    const result = evaluateArithmetic(expr);
    if (!Number.isFinite(result)) return '#ERR';
    return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(2)));
  } catch {
    return '#ERR';
  }
}

export function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part = '';
  for (let i = 0; i < 6; i++) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NW-${part.slice(0, 3)}-${part.slice(3)}`;
}

export function downloadCsv(filename: string, rows: string[][]): void {
  const escapeCell = (val: string) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(filename: string, data: unknown): void {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
