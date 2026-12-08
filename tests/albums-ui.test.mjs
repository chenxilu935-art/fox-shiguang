import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),domino=require('@mixmark-io/domino');
const key='xhs:'+'a'.repeat(24),account='account-one';
function harness(){
 const window=domino.createWindow(fs.readFileSync('src/ui/shell.html','utf8')),document=window.document,messages=[],listeners={},stats={flush:0};
 if(!('dataset' in window.HTMLElement.prototype))Object.defineProperty(window.HTMLElement.prototype,'dataset',{get(){return new Proxy({},{get:(_,name)=>this.getAttribute('data-'+String(name).replace(/[A-Z]/g,c=>'-'+c.toLowerCase()))??undefined});}});
 for(const proto of [Object.getPrototypeOf(document.querySelectorAll('div')),Object.getPrototypeOf(document.body.children)]){proto[Symbol.iterator]=Array.prototype[Symbol.iterator];proto.forEach=Array.prototype.forEach;}
 for(const dialog of document.querySelectorAll('dialog')){Object.defineProperty(dialog,'showModal',{value:function(){this.open=true;}});Object.defineProperty(dialog,'close',{value:function(){this.open=false;}});}
 const desk={flush:async()=>{stats.flush++;return true;},hideCapture(){},animateClose:async()=>{},animateReturn(){},ensure(){},animateOpen(){}};
 const context=vm.createContext({document,window,parent:{postMessage:m=>messages.push(m)},SHIGUANG_TOKEN:'token',SHIGUANG_SOURCE:{page:'inbox',counts:{inbox:1,bookmarks:0}},SHIGUANG_ITEMS:[],SHIGUANG_TOPICS:{data:{revision:0,categories:[],assignments:{}}},addEventListener:(name,fn)=>listeners[name]=fn,setTimeout:()=>1,clearTimeout(){},URL,Blob,console});
 vm.runInContext(fs.readFileSync('src/ui/ui.js','utf8').replace('/*DESK_CODE*/','const desk=globalThis.desk;'),Object.assign(context,{desk}));
 return {document,messages,stats,async source(info,items=[],categories=[{id:'photo',name:'摄影'},{id:'trip',name:'旅行'}],ids=['photo'],revision=1){await listeners.message({source:context.parent,data:{type:'fox-shiguang-source',token:'token',info:{counts:{inbox:1,bookmarks:0},...info},items,topics:{data:{revision,categories,assignments:{[key]:ids}}}}});},async result(data){await listeners.message({source:context.parent,data:{type:'fox-shiguang-topics-result',token:'token',...data}});}};
}
const item={id:key,topicKey:key,title:'本地笔记',author:'作者',source:'作者',tags:[],collectionPage:'inbox'};
const index={status:'ready',accountKey:account,albums:[{id:'travel',name:'旅行<script>bad</script>',localCount:1,identifiedCount:9,remoteTotal:null,membershipComplete:false}]};
test('album shelf handles missing index and real counts without inventing unreadable cards',async()=>{
 const h=harness(),d=h.document;
 await h.source({page:'albums',albumId:null,albums:{status:'missing',albums:[]}});
 assert.equal(d.getElementById('album-shelf').hidden,false);assert.equal(d.getElementById('selection-panel').hidden,true);assert.match(d.getElementById('album-shelf').textContent,/同步专辑列表/);
 await h.source({page:'albums',albumId:null,albums:index});
 assert.match(d.getElementById('album-shelf').textContent,/本地已收录 1 篇 \/ 已识别 9 篇/);assert.ok(!d.getElementById('album-shelf').querySelector('script'));assert.equal(d.querySelectorAll('.collection-entry').length,0);
 await h.source({page:'albums',albumId:'travel',albums:index},[item]);
 assert.equal(d.querySelectorAll('.collection-entry').length,1);assert.equal(d.querySelector('.collection-card').getAttribute('data-preview'),key);assert.match(d.getElementById('album-summary').textContent,/成员尚未全部识别/);
 d.getElementById('sync-collection').onclick();assert.equal(h.messages.at(-1).type,'fox-shiguang-sync-album');assert.equal(h.messages.at(-1).accountKey,account);
});
test('tag search preserves hidden choices and newly created global tag joins existing selections',async()=>{
 const h=harness(),d=h.document;await h.source({page:'albums',albumId:'travel',albums:index},[item]);d.querySelector('[data-topic-item]').onclick();
 d.getElementById('assignment-search').value='旅行';d.getElementById('assignment-search').oninput();const check=d.getElementById('topic-assignment-options').querySelector('input');check.checked=true;check.onchange();
 d.getElementById('assignment-new-tag').value='未来计划';d.getElementById('assignment-create').onclick();const request=h.messages.at(-1).request;
 await h.result({request,createdId:'future',snapshot:{data:{revision:2,categories:[{id:'photo',name:'摄影'},{id:'trip',name:'旅行'},{id:'future',name:'未来计划'}],assignments:{[key]:['photo']}}}});
 d.getElementById('topic-assignment-save').onclick();assert.deepEqual(Array.from(h.messages.at(-1).action.ids).sort(),['future','photo','trip']);
});
test('stale tag assignment cannot overwrite an external edit and unknown tags remain visible',async()=>{
 const h=harness(),d=h.document;await h.source({page:'inbox'},[item],undefined,['old-unknown']);assert.match(d.querySelector('.topic-labels').textContent,/历史标签/);d.querySelector('[data-topic-item]').onclick();
 await h.source({page:'inbox'},[item],undefined,['photo'],2);const count=h.messages.length;d.getElementById('topic-assignment-save').onclick();assert.equal(h.messages.length,count);assert.match(d.getElementById('topic-assignment-error').textContent,/已在别处更新/);
});
test('account replacement flushes the existing desk and clears prior tag dialog and selection',async()=>{
 const h=harness(),d=h.document;await h.source({page:'albums',albumId:'travel',albums:index},[item]);d.querySelector('[data-topic-item]').onclick();assert.equal(d.getElementById('topic-assignment-dialog').open,true);const before=h.stats.flush;
 await h.source({page:'albums',albumId:null,albums:{status:'ready',accountKey:'other-account',albums:[]}},[],undefined,[],2);
 assert.ok(h.stats.flush>before);assert.equal(d.getElementById('topic-assignment-dialog').open,false);assert.equal(d.querySelectorAll('.collection-entry').length,0);assert.equal(d.getElementById('selection-count').textContent,'0');
});
