import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {loadTypescript} from './helpers/load-typescript.mjs';
const {productSelections}=await loadTypescript('src/lib/data/products.ts');
const {apparelVisuals}=await loadTypescript('src/lib/data/visuals.ts');
const digest=photo=>createHash('sha256').update(fs.readFileSync('static'+photo.src)).digest('hex');
test('different catalogue products have different primary image content',()=>{
 assert.equal(new Set(productSelections.map(p=>digest(p.photo))).size,productSelections.length);
 const kits=productSelections.filter(p=>p.kind==='package');assert.equal(kits.length,2);assert.notEqual(digest(kits[0].photo),digest(kits[1].photo));
});
test('apparel categories use seven distinct and relevant image references',()=>{
 const images=Object.values(apparelVisuals);assert.equal(images.length,7);assert.equal(new Set(images.map(digest)).size,7);
 assert.match(apparelVisuals['corporate-shirts'].alt,/formal shirt/i);assert.match(apparelVisuals['customized-hoodies'].alt,/hoodie/i);assert.match(apparelVisuals['corporate-uniforms'].alt,/uniform/i);
});
