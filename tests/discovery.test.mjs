import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTypescript} from './helpers/load-typescript.mjs';

const {searchProducts,matchesOccasion,normalizeComparison,planningBudget,recommendProducts}=await loadTypescript('src/lib/discovery.ts');
const {productSelections,matchesBudget}=await loadTypescript('src/lib/data/products.ts');
const {kitQueryPrefill}=await loadTypescript('src/lib/kit-brief.ts');

test('buyer terms and punctuation find genuine catalogue selections',()=>{
 for(const term of ['tshirts','T-shirt','t shirt','polo shirt'])assert.equal(searchProducts(productSelections,term)[0]?.id,'t-shirts');
 assert.equal(searchProducts(productSelections,'diary')[0]?.id,'notebooks');
 assert.equal(searchProducts(productSelections,'executive joinee')[0]?.id,'welcome-kit-2');
 assert.deepEqual(searchProducts(productSelections,'custom computer monitor'),[]);
});
test('occasion and verified price filters can be combined',()=>{
 const eligible=productSelections.filter(p=>matchesOccasion(p.id,'onboarding')&&matchesBudget(p,'500-1000'));
 assert.deepEqual(eligible.map(product=>product.id),['welcome-kit-1']);
 assert.ok(!matchesOccasion('welcome-kit-1','events'));
});
test('comparison storage keeps at most three distinct valid IDs',()=>{
 assert.deepEqual(normalizeComparison(['t-shirts','t-shirts','notebooks',{},'trophies','backpacks'],productSelections.map(p=>p.id)),['t-shirts','notebooks','trophies']);
 assert.deepEqual(normalizeComparison({id:'t-shirts'},['t-shirts']),[]);
});
test('gifting plans validate the calculation and exclude packages above the allowance',()=>{
 assert.equal(planningBudget(100,599),59900);
 for(const args of [[0,599],[2.5,599],[10,Infinity],[10,-599]])assert.equal(planningBudget(...args),null);
 const options=recommendProducts(productSelections,'onboarding',1000);
 assert.equal(options[0].price,599);
 assert.ok(options.slice(1).every(product=>product.price===null));
 assert.ok(recommendProducts(productSelections,'onboarding',550).every(product=>!product.priceVerified));
});
test('gifting plan passes quantity and budget to the existing enquiry parser',()=>{
 const brief='Corporate gifting plan\nOccasion: Employee onboarding\nRecipients: 40\nBudget per recipient: INR 700';
 const value=kitQueryPrefill(new URLSearchParams({interest:'gifting-plan',kitBrief:brief}));
 assert.equal(value.quantity,'40');assert.equal(value.budget,'700');assert.equal(value.requirement,brief);
 assert.equal(kitQueryPrefill(new URLSearchParams({interest:'gifting-plan',kitBrief:brief,kitQuantity:'1.5'})).quantity,'');
});
