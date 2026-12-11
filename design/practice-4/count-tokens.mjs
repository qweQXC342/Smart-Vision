import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..');
const files = ['site/styles.css','design/practice-4/tokens.css','design/practice-4/components.css'];
const css = files.map(f => fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const colors = new Set((css.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).map(x=>x.toLowerCase()));
const spacing = new Set();
for (const m of css.matchAll(/(?:margin|padding|gap|row-gap|column-gap)\s*:[^;{}]+|--sv-space-[\w-]+\s*:\s*\d+(?:\.\d+)?px/gi)) {
  for (const n of m[0].matchAll(/(\d+(?:\.\d+)?)px/g)) if (Number(n[1])!==0) spacing.add(Number(n[1]));
}
console.log(`CSS files analysed: ${files.length}`);
console.log(`Unique HEX color literals: ${colors.size}`);
console.log(`Unique non-zero spacing values detected (px): ${[...spacing].sort((a,b)=>a-b).join(', ')}`);
console.log('Note: this lightweight count is a literal scan, not a full CSS parser.');
