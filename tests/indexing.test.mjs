import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTypescript} from './helpers/load-typescript.mjs';
const {isIndexable}=await loadTypescript('src/lib/server/indexing.ts');
test('only the production hostname is indexable, with a staging override',()=>{
 assert.equal(isIndexable('www.ofneeds.com',false,'production'),true);
 for(const host of ['localhost','127.0.0.1','preview.ofneeds.com','test.amplifyapp.com','ofneeds.com']) assert.equal(isIndexable(host,false,'production'),false,host);
 assert.equal(isIndexable('www.ofneeds.com',false,'preview'),false);
 assert.equal(isIndexable('www.ofneeds.com',true,'production'),false);
});
