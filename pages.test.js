'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const build=require('../build-pages.cjs');
test('De startpagina in de hoofdmap is actueel en bevat alle spelbestanden',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/\r\n/g,'\n');
  assert.equal(html===build(),true,'Voer node build-pages.cjs uit na een wijziging in docs');
  assert.ok(html.includes('<svg class="mug"'));
  assert.ok(html.includes('data:font/woff2;base64,'));
  assert.ok(html.includes('data:image/svg+xml;base64,'));
  assert.ok(!/<(?:img|script)\s+[^>]*src=|<link rel="stylesheet"|url\(["']?assets\//i.test(html));
  assert.ok(html.lastIndexOf('<script>')>html.indexOf('id="app"'));
});
