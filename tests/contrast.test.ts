/**
 * WCAG 2.2 AA Relative Luminance & Active Component Source Verification Suite (Dark Mode)
 * 1. Computes sRGB relative luminance & contrast ratios across Dark Glass (#14141a),
 *    Body (#000000), and Active Row (rgba(37, 99, 235, 0.28)) surfaces.
 * 2. Directly scans active src/ files (reachable from src/App.tsx) to forbid
 *    <4.5:1 dark-on-dark tokens and opacity-10..40 dimming on text/metrics.
 * 3. Guards layout/sizing regressions in SortingVisualizer, CodePanel, and TimelineControl.
 */

import fs from 'node:fs';
import path from 'node:path';

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const cs = c / 255;
    return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function hexToRgb(hex: string): [number, number, number] {
  let cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((char) => char + char).join('');
  }
  const intVal = parseInt(cleaned, 16);
  return [(intVal >> 16) & 255, (intVal >> 8) & 255, intVal & 255];
}

function blendHex(fgHex: string, bgHex: string, alpha: number): string {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const [br, bg, bb] = hexToRgb(bgHex);
  const mix = (f: number, b: number) => Math.round(f * alpha + b * (1 - alpha));
  return '#' + [mix(fr, br), mix(fg, bg), mix(fb, bb)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
}

function contrastRatio(hexForeground: string, hexBackground: string): number {
  const [r1, g1, b1] = hexToRgb(hexForeground);
  const [r2, g2, b2] = hexToRgb(hexBackground);
  const l1 = getLuminance(r1, g1, b1);
  const l2 = getLuminance(r2, g2, b2);
  const brighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (brighter + 0.05) / (darker + 0.05);
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Contrast Assertion Failed: ${message}`);
  }
}

function collectActiveComponentFiles(entryFile: string): string[] {
  const visited = new Set<string>();
  const queue = [path.resolve(entryFile)];
  const importRe = /from\s+['"](\.[^'"]+)['"]/g;
  const exts = ['.tsx', '.ts', '.jsx', '.js'];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current) || !fs.existsSync(current)) continue;
    visited.add(current);

    const content = fs.readFileSync(current, 'utf8');
    let match: RegExpExecArray | null;
    while ((match = importRe.exec(content)) !== null) {
      const rawTarget = path.resolve(path.dirname(current), match[1]);
      const candidates = [rawTarget, ...exts.map((ext) => rawTarget + ext)];
      const resolved = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
      if (resolved && !visited.has(resolved)) {
        queue.push(resolved);
      }
    }
  }

  return Array.from(visited).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'));
}

console.log('=== Running Dark-Mode WCAG 2.2 AA Contrast & Layout Verification Suite ===\n');

const BACKGROUNDS = {
  glassPanel: '#14141a',
  bodyBg: '#000000',
  selectedRowGlass: blendHex('#2563eb', '#14141a', 0.28),
  selectedRowBody: blendHex('#2563eb', '#000000', 0.28),
  activeCodeGlass: blendHex('#f59e0b', '#14141a', 0.20)
};

const CORE_TOKENS = {
  primaryText: { hex: '#ffffff', name: 'white (Headings & Active Text)', minExpected: 4.5 },
  headingText: { hex: '#f1f5f9', name: 'slate-100 (Section Headings)', minExpected: 4.5 },
  bodyText: { hex: '#e2e8f0', name: 'slate-200 (Standard Body Text)', minExpected: 4.5 },
  secondaryText: { hex: '#cbd5e1', name: 'slate-300 (Headers, Labels & Line Numbers)', minExpected: 4.5 },
  winnerRankGold: { hex: '#fcd34d', name: 'amber-300 (Winner Rank & Active Code)', minExpected: 4.5 },
  guaranteeBadge: { hex: '#6ee7b7', name: 'emerald-300 (Optimal Path Guaranteed)', minExpected: 4.5 },
  blueInfo: { hex: '#7dd3fc', name: 'sky-300 (BFS / Linear Bound Badge)', minExpected: 4.5 },
  suboptimalBadge: { hex: '#fda4af', name: 'rose-300 (Suboptimal Path Alert)', minExpected: 4.5 }
};

console.log('[Test 1] Testing dark-mode typography tokens against Dark Glass (#14141a) and Body (#000000)...');
for (const [key, token] of Object.entries(CORE_TOKENS)) {
  for (const bg of [BACKGROUNDS.glassPanel, BACKGROUNDS.bodyBg]) {
    const cr = contrastRatio(token.hex, bg);
    assert(
      cr >= token.minExpected,
      `${key} (${token.hex}) against ${bg} failed WCAG AA: ${cr.toFixed(2)}:1 < ${token.minExpected}:1`
    );
  }
  const crGlass = contrastRatio(token.hex, BACKGROUNDS.glassPanel);
  const crBody = contrastRatio(token.hex, BACKGROUNDS.bodyBg);
  console.log(`  • ${token.name.padEnd(46)}: ${crGlass.toFixed(2)}:1 (glass), ${crBody.toFixed(2)}:1 (body)`);
}
console.log('  ✓ PASSED\n');

console.log('[Test 2] Testing active-surface tokens against Selected Row, Active Code, Tinted Pills, and Filled Buttons...');
const SELECTED_ROW_TOKENS = {
  primaryText: CORE_TOKENS.primaryText,
  secondaryText: CORE_TOKENS.secondaryText,
  winnerRankGold: CORE_TOKENS.winnerRankGold
};
for (const [key, token] of Object.entries(SELECTED_ROW_TOKENS)) {
  for (const [bgName, bgHex] of Object.entries(BACKGROUNDS)) {
    const cr = contrastRatio(token.hex, bgHex);
    assert(
      cr >= 4.5,
      `${key} (${token.hex}) against ${bgName} (${bgHex}) failed WCAG AA: ${cr.toFixed(2)}:1 < 4.5:1`
    );
  }
}
const tintedAmberOnAmberPill = contrastRatio('#fcd34d', blendHex('#f59e0b', BACKGROUNDS.glassPanel, 0.15));
const tintedEmeraldOnEmeraldPill = contrastRatio('#6ee7b7', blendHex('#10b981', BACKGROUNDS.glassPanel, 0.15));
const tintedRoseOnRosePill = contrastRatio('#fda4af', blendHex('#f43f5e', BACKGROUNDS.glassPanel, 0.15));
const filledButtonContrast = contrastRatio('#ffffff', '#2563eb');
assert(tintedAmberOnAmberPill >= 4.5, `amber-300 on bg-amber-500/15 failed: ${tintedAmberOnAmberPill.toFixed(2)}:1`);
assert(tintedEmeraldOnEmeraldPill >= 4.5, `emerald-300 on bg-emerald-500/15 failed: ${tintedEmeraldOnEmeraldPill.toFixed(2)}:1`);
assert(tintedRoseOnRosePill >= 4.5, `rose-300 on bg-rose-500/15 failed: ${tintedRoseOnRosePill.toFixed(2)}:1`);
assert(filledButtonContrast >= 4.5, `white on #2563eb filled button failed: ${filledButtonContrast.toFixed(2)}:1`);
console.log('  ✓ PASSED\n');

console.log('[Test 3] Confirming deprecated dark-on-dark tokens fail WCAG AA (<4.5:1)...');
assert(contrastRatio('#475569', BACKGROUNDS.glassPanel) < 4.5, 'slate-600 on dark glass must fail');
assert(contrastRatio('#334155', BACKGROUNDS.glassPanel) < 4.5, 'slate-700 on dark glass must fail');
assert(contrastRatio('#1e293b', BACKGROUNDS.glassPanel) < 4.5, 'slate-800 on dark glass must fail');
assert(contrastRatio('#92400e', BACKGROUNDS.glassPanel) < 4.5, 'amber-800 on dark glass must fail');
assert(contrastRatio('#065f46', BACKGROUNDS.glassPanel) < 4.5, 'emerald-800 on dark glass must fail');
console.log('  ✓ PASSED\n');

console.log('[Test 4] Scanning active src/ components for prohibited low-contrast dark-on-dark tokens & opacity dimming...');
const projectRoot = fs.existsSync(path.resolve(process.cwd(), 'src/App.tsx'))
  ? process.cwd()
  : path.resolve(__dirname, '..');
const activeFiles = collectActiveComponentFiles(path.join(projectRoot, 'src/App.tsx'));
const requiredComponents = [
  'ScoreBoard.tsx',
  'SortingLeaderboard.tsx',
  'GraphLeaderboard.tsx',
  'Navbar.tsx',
  'CodePanel.tsx',
  'TimelineControl.tsx',
  'SortingVisualizer.tsx',
  'GraphVisualizer.tsx',
  'GraphCustomizer.tsx',
  'CustomDropdown.tsx',
  'InfoModal.tsx',
  'BottomRightLegend.tsx'
];

for (const req of requiredComponents) {
  assert(
    activeFiles.some((f) => path.basename(f) === req),
    `Required active component ${req} was not traversed from src/App.tsx`
  );
}

const prohibitedTokenPatterns: Array<{ name: string; regex: RegExp }> = [
  { name: 'low-contrast dark-on-dark neutral text (slate-600..950)', regex: /\btext-(?:slate|gray|zinc|neutral|stone)-(?:600|700|800|900|950)\b/g },
  { name: 'low-contrast dark-on-dark amber text (amber-700..950)', regex: /\btext-amber-(?:700|800|900|950)\b/g },
  { name: 'low-contrast dark-on-dark emerald text (emerald-700..950)', regex: /\btext-emerald-(?:700|800|900|950)\b/g },
  { name: 'prohibited opacity dimming (opacity-10..40)', regex: /\bopacity-(?:10|20|25|30|40)\b/g },
  { name: 'low-contrast filled button tint (#f59e0b)', regex: /tint=["']#f59e0b["']/g }
];

const violations: string[] = [];
for (const filePath of activeFiles) {
  const relPath = path.relative(projectRoot, filePath).replace(/\\/g, '/');
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const rule of prohibitedTokenPatterns) {
      const matches = line.match(rule.regex);
      if (matches) {
        violations.push(`${relPath}:${idx + 1} [${rule.name}] -> ${matches.join(', ')}`);
      }
    }
  });
}

assert(
  violations.length === 0,
  `Found ${violations.length} contrast violation(s) in active src/ files:\n  - ${violations.join('\n  - ')}`
);
console.log(`  ✓ PASSED: Scanned ${activeFiles.length} active source files with 0 violations\n`);

console.log('[Test 5] Verifying layout, dark-mode & sizing regression guards...');
const sortingSrc = fs.readFileSync(path.join(projectRoot, 'src/components/sorting/SortingVisualizer.tsx'), 'utf8');
assert(/displayArray\.length\s*>=\s*28/.test(sortingSrc), 'SortingVisualizer.tsx must hide bar labels when displayArray.length >= 28');
assert(/hideLabel/.test(sortingSrc), 'SortingBar must accept hideLabel prop');
assert(/'--lg-tab-width':\s*'68px'/.test(sortingSrc), 'SortingVisualizer.tsx 4-item SegmentedControl must set --lg-tab-width: 68px');

const appSrc = fs.readFileSync(path.join(projectRoot, 'src/App.tsx'), 'utf8');
assert(/'--lg-tab-width':\s*'68px'/.test(appSrc), 'App.tsx 4-item SegmentedControl must set --lg-tab-width: 68px');

const graphSrc = fs.readFileSync(path.join(projectRoot, 'src/components/graphs/GraphVisualizer.tsx'), 'utf8');
assert(/'--lg-tab-width':\s*'138px'/.test(graphSrc), 'GraphVisualizer.tsx 2-item SegmentedControl must set --lg-tab-width: 138px');

const navbarSrc = fs.readFileSync(path.join(projectRoot, 'src/components/Navbar.tsx'), 'utf8');
assert(/\b(?:min-h-16|h-16|min-h-\[68px\])\b/.test(navbarSrc), 'Navbar.tsx must use >= 64px height to avoid clipping TabBar');
assert(/'--lg-tab-width':\s*'(?:96|116)px'/.test(navbarSrc) && /'--lg-tab-height':\s*'(?:46|48)px'/.test(navbarSrc), 'Navbar.tsx TabBar must configure --lg-tab-width and --lg-tab-height');

const indexHtml = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
assert(/data-theme=["']dark["']/.test(indexHtml), 'index.html must set data-theme="dark" on <html>');

const codePanelSrc = fs.readFileSync(path.join(projectRoot, 'src/components/CodePanel.tsx'), 'utf8');
assert(!/whitespace-pre\s+truncate/.test(codePanelSrc), 'CodePanel.tsx must not truncate pseudocode lines');
assert(/overflow-x-auto/.test(codePanelSrc) && /min-w-max/.test(codePanelSrc), 'CodePanel.tsx must use overflow-x-auto and min-w-max');

const timelineSrc = fs.readFileSync(path.join(projectRoot, 'src/components/TimelineControl.tsx'), 'utf8');
assert(!/\bw-28\b[^"]*Step\b/.test(timelineSrc) && /\b(?:min-w-36|w-36)\b/.test(timelineSrc), 'TimelineControl.tsx step badge must be >= w-36 / min-w-36');
assert(!/\bw-8\s+h-8\b/.test(timelineSrc), 'TimelineControl.tsx playback buttons must be >= w-9 h-9 (36px)');
assert(/flex-1\s+min-w-0\s+flex\s+items-center/.test(timelineSrc), 'TimelineControl.tsx scrubber wrapper must include min-w-0');
console.log('  ✓ PASSED: All layout, dark-mode & sizing guards verified\n');

console.log('=== All Dark-Mode WCAG 2.2 AA Contrast & Layout Tests Passed Successfully ===');
