import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('src/ui/desk.js','utf8');
const functions=source.slice(source.indexOf(' function normalizedIndex('),source.indexOf(' let highlightTimer'));
const {matchAnchor}=vm.runInNewContext('(function(){'+functions+';return {matchAnchor};})()');
test('source matching uses original context and position for repeated text',()=>{
 const text='第一处：相同句子。不同上下文。第二处：相同句子。最后一段。';
 const start=text.lastIndexOf('相同句子。');
 const match=matchAnchor(text,{text:'相同句子。',start,prefix:text.slice(start-4,start),suffix:text.slice(start+5)});
 assert.equal(match.start,start);assert.equal(match.ambiguous,false);
 const shifted=matchAnchor('新增文字'+text,{text:'相同句子。',start,prefix:text.slice(start-4,start),suffix:text.slice(start+5)});
 assert.equal(shifted.start,start+4);
});
test('source matching normalizes whitespace and reports missing or ambiguous legacy text',()=>{
 const match=matchAnchor('前文\n  原文\t摘录  后文',{text:'原文 摘录'});
 assert.equal(match.start,5);assert.equal(match.end,10);
 assert.equal(matchAnchor('已经改成不同文字',{text:'原来的摘录'}),null);
 assert.equal(matchAnchor('重复 重复',{text:'重复'}).ambiguous,true);
 assert.equal(matchAnchor('原文',{text:''}),null);
});


