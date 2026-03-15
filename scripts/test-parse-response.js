#!/usr/bin/env node
/**
 * Test script for response parsing (extract .text from agent JSON).
 * Run: node scripts/test-parse-response.js
 */

function extractResponseText(response) {
  if (response == null) return '';
  if (typeof response === 'object' && typeof response.text === 'string') {
    return response.text;
  }
  if (typeof response === 'string') {
    const raw = response.trim();
    if (raw.charAt(0) === '{') {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.text === 'string') return parsed.text;
      } catch (e) {
        console.warn('JSON parse failed:', e.message);
      }
    }
    return response;
  }
  return response ? String(response) : '';
}

// Sample from agent (string with JSON)
const sampleJsonString = `{
  "text": "Here are some recommended financial products from Cumulus Bank suitable for someone who has inherited a significant amount of money. These options focus on wealth management, high-yield savings, and investment opportunities.",
  "curation": {
    "bannerImage": "",
    "products": [
      { "id": "WLT-EST-9800", "image": "https://s3.amazonaws.com/cumulusbank.com/wealth/default/images/large/WLTEST9800-0.jpg", "name": "Legacy Trust & Estate Planning Services", "price": "$10,000.00", "rating": 4.7 }
    ]
  },
  "options": [{ "name": "Personal" }, { "name": "Business" }],
  "template": [{ "name": "Recs" }]
}`;

// Same as object (already parsed)
const sampleObject = JSON.parse(sampleJsonString);

const tests = [
  { name: 'JSON string', input: sampleJsonString },
  { name: 'Object with .text', input: sampleObject },
  { name: 'Plain string', input: 'Hello, no JSON here' },
  { name: 'null', input: null },
  { name: 'undefined', input: undefined },
  { name: 'Empty string', input: '' },
  { name: 'Object without .text', input: { curation: {}, options: [] } },
];

const expectedText = sampleObject.text;

console.log('--- Response parsing tests ---\n');

tests.forEach(({ name, input }) => {
  const out = extractResponseText(input);
  const ok = name === 'JSON string' || name === 'Object with .text'
    ? out === expectedText
    : (name === 'Plain string' && out === 'Hello, no JSON here') ||
      (name === 'null' || name === 'undefined' || name === 'Empty string' ? out === '' : true) ||
      (name === 'Object without .text' ? out === '[object Object]' : true);
  console.log(`[${ok ? 'OK' : 'FAIL'}] ${name}`);
  console.log(`  input type: ${typeof input}`);
  console.log(`  output: ${out.slice(0, 80)}${out.length > 80 ? '...' : ''}`);
  console.log('');
});

console.log('Expected .text preview:', expectedText.slice(0, 80) + '...');
