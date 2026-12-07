import assert from 'node:assert/strict';
import {LIMITS,countWords,byteLength,validateText} from '../../assets/quote-wall-rules.mjs';
for(const [kind,n] of Object.entries(LIMITS)){const text=Array(n).fill('a').join(' ');assert.equal(validateText(kind,text).ok,true);assert.equal(validateText(kind,text+' a').ok,false);}
assert.equal(countWords('  one\n two\tthree  '),3);
assert.equal(validateText('quote',' ').ok,false);
assert.equal(validateText('bio','').ok,true);
assert.equal(validateText('__proto__','x').ok,false);
assert.equal(validateText('quote','x'.repeat(12289)).ok,false);
assert.equal(validateText('critique','x'.repeat(1801)).ok,true);
assert.equal(LIMITS.critique,100);assert.equal(LIMITS.reply,100);assert.equal(LIMITS.quote,300);assert.equal(LIMITS.poem,350);
assert.equal(byteLength('aéअ😀'),10);
console.log('Quote Wall validation tests passed (100-word comments/replies)');
