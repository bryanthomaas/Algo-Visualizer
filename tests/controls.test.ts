import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createJiti } from 'jiti';
import {
  normalizeDropdownOptions,
  findNextEnabledIndex,
  findFirstEnabledIndex,
  findLastEnabledIndex,
} from '../src/utils/dropdownHelpers';
import { upsertUndirectedEdge } from '../src/core/graphs/edgeUtils';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function main() {
  // 1. SSR safety & polymorphic option rendering
  const jitiJsx = createJiti(process.cwd(), { jsx: true });
  const dropdownMod = await jitiJsx.import<{ CustomDropdown: React.FC<Record<string, unknown>> }>(
    './src/components/CustomDropdown.tsx'
  );
  const CustomDropdown = dropdownMod.CustomDropdown;

  const ssrHtml = renderToString(
    React.createElement(CustomDropdown, {
      options: [
        'Plain',
        { value: 'A', label: 'From: A' },
        { value: 'B', label: 'From: B', disabled: true },
      ],
      value: 'A',
      onChange: () => {},
      'aria-label': 'Edge source node',
    })
  );
  assert(ssrHtml.includes('role="combobox"'), 'Combobox role must render in SSR');
  assert(ssrHtml.includes('aria-expanded="false"'), 'aria-expanded must render in SSR');
  assert(ssrHtml.includes('aria-haspopup="listbox"'), 'aria-haspopup="listbox" must render in SSR');
  assert(ssrHtml.includes('aria-controls='), 'aria-controls must render in SSR');
  assert(ssrHtml.includes('From: A'), 'Object option label must render cleanly in SSR without crashing');
  assert(!ssrHtml.includes('[object Object]'), 'Must never stringify object options');

  // 2. Normalization & disabled-skipping keyboard navigation helpers
  const normalized = normalizeDropdownOptions([
    'One',
    { value: 'two', label: 'Two', disabled: true },
    { value: 'three', label: 'Three' },
  ]);
  assert(normalized[0].label === 'One' && normalized[0].disabled === false, 'String option normalized');
  assert(normalized[1].disabled === true, 'Disabled flag preserved');
  assert(findFirstEnabledIndex(normalized) === 0, 'First enabled index');
  assert(findLastEnabledIndex(normalized) === 2, 'Last enabled index');
  assert(findNextEnabledIndex(normalized, 0, 1) === 2, 'ArrowDown skips disabled index 1');
  assert(findNextEnabledIndex(normalized, 2, -1) === 0, 'ArrowUp skips disabled index 1');

  // 3. GraphCustomizer edge preservation & undirected upsert
  const initialEdges = [
    { id: 'A-B', source: 'A', target: 'B', weight: 4 },
    { id: 'A-D', source: 'A', target: 'D', weight: 3 },
  ];
  const added = upsertUndirectedEdge(initialEdges, 'B', 'C', 7);
  assert(added.length === 3, 'Adding new edge must preserve existing edges');
  assert(added[0].weight === 4 && added[1].weight === 3, 'Existing edges intact');

  const updatedReverse = upsertUndirectedEdge(added, 'B', 'A', 9);
  assert(updatedReverse.length === 3, 'Updating reverse undirected edge must not duplicate');
  assert(updatedReverse[0].weight === 9, 'Existing edge weight updated immutably');
  assert(added[0].weight === 4, 'Original array remains unmutated');

  // 4. Static source audit: zero raw <select> or <button> in src/
  function walkTsFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walkTsFiles(full));
      else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) out.push(full);
    }
    return out;
  }

  const rawViolations: string[] = [];
  for (const file of walkTsFiles(path.resolve('src'))) {
    const text = fs.readFileSync(file, 'utf8');
    if (/<(select|button)\b/.test(text)) {
      rawViolations.push(file);
    }
  }
  assert(
    rawViolations.length === 0,
    `No raw <select> or <button> tags allowed in src/, found in: ${rawViolations.join(', ')}`
  );

  console.log('ALL CONTROLS, SSR, EDGE-PRESERVATION & RAW-TAG AUDIT TESTS PASSED');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
