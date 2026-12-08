(() => {
'use strict';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentSource=SHIGUANG_SOURCE,items=SHIGUANG_ITEMS,topicSnapshot=SHIGUANG_TOPICS;
let firstSource=true;
let assignmentDraft=new Set(),assignmentBase=[];
let state={view:'library',tab:currentSource.page==='bookmarks'?'selected':'all',category:'全部',sort:'title'};
let topicRequest=0,topicPending=null,assignmentItem=null,deleteTopic=null,activeKey=null,requestNumber=0,toastTimer,busy=false;
const originals=new Map(),readRequests=new Map();
const topicKey=item=>item.topicKey;
const topicIds=item=>topicSnapshot.data.assignments[topicKey(item)]||[];
const topicNames=item=>topicIds(item).map(id=>topicSnapshot.data.categories.find(tag=>tag.id===id)?.name||'历史标签 · '+id);
const post=(type,data={})=>parent.postMessage({type,token:SHIGUANG_TOKEN,...data},'*');
const real=()=>true;
  const paths = {
    home:'m3 10 9-7 9 7v10H3z M9 20v-7h6v7',
    book:'M3 4h7l2 2 2-2h7v16h-7l-2 1-2-1H3z M12 6v15 M6 8h3 M15 8h3',
    house:'m3 11 9-8 9 8 M5 10v11h14V10 M10 21v-7h4v7',
    folder:'M3 6h7l2 2h9v13H3z M3 6V4h7l2 2',
    sparkles:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z M20 2v4 M18 4h4',
    trash:'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    refresh:'M20 8a8 8 0 0 0-14-3L3 8 M3 3v5h5 M4 16a8 8 0 0 0 14 3l3-3 M21 21v-5h-5',
    document:'M5 3h12l3 3v15H5z M8 7h6 M8 11h9 M8 15h9 M8 18h6',
    tag:'M3 3h9l9 9-9 9-9-9z M7 7h.01',
    info:'M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    bulb:'M8 15c-6-5-2-12 4-12s10 7 4 12l-1 3H9z M9 21h6 M10 18v3 M14 18v3',
    link:'m9 15 6-6 M8 17l-2 2a4 4 0 0 1-5-5l5-5a4 4 0 0 1 5 0 M16 7l2-2a4 4 0 0 1 5 5l-5 5a4 4 0 0 1-5 0',
    route:'M6 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6 M18 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6 M6 9v6a4 4 0 0 0 4 4h5 M18 15V9a4 4 0 0 0-4-4h-5'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.sparkles}"></path></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

const selected=()=>items.filter(x=>x.selected);
const image=(item,extra='')=>`<div class="thumb real-thumb ${extra}">${item.coverUrl?.startsWith('data:image/')?`<img class="real-cover" src="${esc(item.coverUrl)}" alt="" draggable="false" loading="lazy">`:'<span class="cover-fallback">暂无本地封面</span>'}</div>`;
const tags=(item,count=2)=>{const names=topicNames(item);return `<div class="tag-row topic-labels">${(names.length?names:['未分类']).slice(0,count).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${names.length>count?`<span class="tag">+${names.length-count}</span>`:''}</div>`;};
const source=item=>`<p class="source">${esc(item.source||item.author||'')}</p>`;
function toast(message,action){for(const id of ['room-toast','preview-feedback']){const el=$(id);el.textContent=message;if(action){const button=document.createElement('button');button.type='button';button.textContent=action.label;button.onpointerdown=e=>e.preventDefault();button.onclick=action.run;el.append(' ',button);}el.hidden=id==='preview-feedback'&&!$('desk-view').open;}clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('room-toast').hidden=true;$('preview-feedback').hidden=true;},6000);}
function toggle(id){const item=items.find(x=>x.id===id);if(item)item.selected=!item.selected;render();}
function remove(id){const item=items.find(x=>x.id===id);if(item)item.selected=false;render();}
  function card(item) {
    return `<article class="collection-entry"><button class="collection-card" ${currentSource.page==='albums'?'data-preview':'data-select'}="${esc(item.id)}" aria-pressed="${item.selected}" aria-label="${currentSource.page==='albums'?'阅读':item.selected?'取消选择':'选择'}：${esc(item.title)}">${image(item)}<span class="selection-tick" aria-hidden="true">✓</span><div class="card-copy"><h3>${esc(item.title)}</h3>${source(item)}<p class="card-summary">${esc(item.summary)}</p>${tags(item)}</div></button><div class="topic-card-actions"><button data-topic-item="${esc(item.id)}" aria-label="为${esc(item.title)}添加个人标签">+ 标签</button>${currentSource.page==='albums'?`<button data-select="${esc(item.id)}" aria-pressed="${item.selected}">${item.selected?'取消选择':'选择'}</button>`:`<button data-preview="${esc(item.id)}">森林书桌</button>`}${item.knowledgePath?`<button data-open-knowledge="${esc(item.id)}">已入库 ↗</button>`:''}<button data-topic-metadata="${esc(item.id)}">来源信息</button></div></article>`;
  }

function currentAlbum(){return currentSource.albums?.albums?.find(album=>album.id===currentSource.albumId);}
function albumCount(album){return `本地已收录 ${album.localCount} 篇 / 已识别 ${album.identifiedCount} 篇${Number.isSafeInteger(album.remoteTotal)?` · 远端 ${album.remoteTotal} 篇`:''}`;}
function renderAlbumShelf(){
 const index=currentSource.albums,albums=index?.albums||[];
 $('album-heading').textContent='我的专辑';$('album-summary').textContent=index?.status==='invalid'?(index.error||'专辑索引暂时无法读取，仍可浏览待整理和已保留。'):'来自小红书的收藏专辑，个人标签在所有专辑中共用。';
 $('album-shelf').innerHTML=albums.length?albums.map(album=>`<button class="album-book" data-album-id="${esc(album.id)}"><span class="album-book-cover">${album.coverUrl?.startsWith('data:image/')?`<img src="${esc(album.coverUrl)}" alt="" loading="lazy">`:`<span class="album-letter" aria-hidden="true">${esc(Array.from(album.name)[0]||'集')}</span>`}<span class="album-book-name">${esc(album.name)}</span></span><span class="album-book-source">小红书收藏专辑</span><span class="album-book-count">${esc(albumCount(album))}</span></button>`).join(''):`<div class="album-empty"><p>${esc(index?.status==='invalid'?'专辑书架暂时无法读取':'这里还没有保存的专辑')}</p><span>同步专辑列表后，来自小红书的专辑会出现在这里。</span><button class="outline-button" data-sync-albums>同步专辑列表</button></div>`;
 $('album-shelf').querySelectorAll('[data-album-id]').forEach(button=>button.onclick=()=>switchPage('albums',button.dataset.albumId));
 $('album-shelf').querySelectorAll('[data-sync-albums]').forEach(button=>button.onclick=()=>post('fox-shiguang-sync-albums'));
}
function renderLibrary(){
 const albumsPage=currentSource.page==='albums',shelf=albumsPage&&!currentSource.albumId,album=currentAlbum();
 $('library-view').classList.toggle('album-shelf-view',shelf);$('album-navigation').hidden=!albumsPage;$('album-back').hidden=shelf;$('album-shelf').hidden=!shelf;$('collection-grid').hidden=shelf;$('browse-tools').hidden=shelf;$('selection-panel').hidden=shelf;
 $('sync-collection').innerHTML=icon('refresh')+(albumsPage?(shelf?'同步专辑列表':'同步此专辑'):'同步收藏');
 if(shelf)renderAlbumShelf();else if(albumsPage){$('album-heading').textContent=album?.name||'专辑';$('album-summary').textContent=album?albumCount(album)+(album.membershipComplete?'':' · 成员尚未全部识别'):'';}

  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===state.tab)));
  document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===currentSource.page));
  $('all-count').textContent=currentSource.counts.inbox;$('tab-count').textContent=currentSource.counts.bookmarks;
  const cats=[{id:'全部',name:'全部'},...topicSnapshot.data.categories,{id:'未分类',name:'未分类'}];
  if(!cats.some(t=>t.id===state.category))state.category='全部';
  $('filters').innerHTML=cats.map(c=>`<button data-category="${esc(c.id)}" aria-pressed="${state.category===c.id}">${esc(c.name)}</button>`).join('');
  $('filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.category=b.dataset.category;renderLibrary();});
  let list=items.filter(x=>state.category==='全部'||(state.category==='未分类'?topicIds(x).length===0:topicIds(x).includes(state.category)));
  const query=$('topic-search').value.trim().toLocaleLowerCase();
  if(query)list=list.filter(x=>[x.title,x.source,x.author,...x.tags].join(' ').toLocaleLowerCase().includes(query));
  if(state.sort==='title')list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
  if(state.sort==='title-desc')list.sort((a,b)=>b.title.localeCompare(a.title,'zh-CN'));
  $('collection-grid').innerHTML=list.length?list.map(card).join(''):`<div class="empty-state">${esc(currentSource.error||(query||state.category!=='全部'?'没有符合条件的收藏':'此目录暂无收藏'))}</div>`;
  for(const [attribute,fn] of [['select',toggle],['preview',showDesk],['topic-item',openAssignment],['topic-metadata',openMetadata]])$('collection-grid').querySelectorAll('[data-'+attribute+']').forEach(b=>b.onclick=()=>fn(b.getAttribute('data-'+attribute)));
  $('collection-grid').querySelectorAll('[data-open-knowledge]').forEach(b=>b.onclick=()=>post('fox-shiguang-open-knowledge',{key:b.dataset.openKnowledge}));
  $('browse-status').textContent=(currentSource.warnings||[]).join('；');
  $('topic-store-status').textContent=topicSnapshot.error||'';$('topic-store-status').hidden=!topicSnapshot.error;
  const chosen=selected();$('selection-count').textContent=chosen.length;
  for(const id of ['clear-selection','enter-desk','trash-selection'])$(id).disabled=busy||!chosen.length;
  $('retain-selection').hidden=currentSource.page==='bookmarks';$('retain-selection').disabled=busy||!chosen.some(item=>currentSource.page!=='albums'||item.collectionPage==='inbox');
  $('selected-list').innerHTML=chosen.length?chosen.map(x=>`<div class="selected-item">${image(x)}<div class="item-copy"><p class="item-title">${esc(x.title)}</p>${tags(x)}</div><button class="remove-button" data-remove="${esc(x.id)}" aria-label="取消选择${esc(x.title)}">×</button></div>`).join(''):'<p class="empty-state">尚未选择</p>';
  $('selected-list').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>remove(b.dataset.remove));
  $('ai-panel').hidden=!currentSource.ai;document.querySelector('[data-tab="ai"]').hidden=!currentSource.ai;
}
function releaseOriginals(){for(const original of originals.values())for(const media of original.media||[])if(media.url)URL.revokeObjectURL(media.url);originals.clear();}
addEventListener('pagehide',releaseOriginals);
function renderReading(){
  const item=items.find(x=>topicKey(x)===activeKey);if(!item)return;
  $('desk-note-title').textContent=item.title;$('preview-source').textContent=item.source||'';
  const original=originals.get(activeKey);
  $('original-content').innerHTML=original?.html||`<p class="subtle">${esc(original?.error||'正在读取原文…')}</p>`;
  $('original-metadata').innerHTML=`<p>${esc(original?.author||item.author||'')}</p><div class="raw-tags">${(original?.tags||item.tags).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  $('open-original-source').hidden=!original?.url;
  for(const media of original?.media||[]){
    if(!media.url&&media.bytes){media.url=URL.createObjectURL(new Blob([media.bytes],{type:media.mime}));delete media.bytes;}
    for(const el of [...$('original-content').querySelectorAll('[data-local-media]')].filter(e=>e.dataset.localMedia===media.id)){
      if(media.url)el.src=media.url;else{el.hidden=true;const failure=el.closest('figure')?.querySelector('.media-failure');if(failure){failure.hidden=false;failure.textContent=media.error||'本地媒体读取失败';}}
    }
  }
  $('original-content').querySelectorAll('img,video,audio').forEach(el=>el.addEventListener('error',()=>{el.hidden=true;const error=el.closest('figure')?.querySelector('.media-failure');if(error)error.hidden=false;}));
  $('original-content').querySelectorAll('[data-reader-url]').forEach(a=>a.onclick=e=>{e.preventDefault();post('fox-shiguang-open-reader-link',{key:activeKey,url:a.dataset.readerUrl});});
}
function renderDesk(){
  const item=items.find(x=>topicKey(x)===activeKey),list=selected(),choices=item&&!list.includes(item)?[item,...list]:list;
  $('desk-count').textContent=list.length;
  $('preview-note').innerHTML=choices.map(x=>`<option value="${esc(topicKey(x))}">${esc(x.title)}</option>`).join('');$('preview-note').value=activeKey||'';
  if(state.view==='desk')renderReading();
}
function render(){renderLibrary();renderDesk();}
async function showLibrary(){if(!await desk.flush())return false;desk.hideCapture();state.view='library';if($('desk-view').open){await desk.animateClose();$('desk-view').close();}document.documentElement.classList.remove('preview-open');releaseOriginals();readRequests.clear();desk.animateReturn();return true;}
async function showDesk(id){if(!await desk.flush())return;const item=items.find(x=>x.id===id)||selected()[0];if(!item)return;
 activeKey=topicKey(item);state.view='desk';desk.ensure(item);if(!originals.has(activeKey)){originals.set(activeKey,{loading:true});const request=++requestNumber;readRequests.set(activeKey,request);post('fox-shiguang-read-original',{key:activeKey,request,revision:topicSnapshot.data.revision});}renderDesk();
 if(!$('desk-view').open){$('desk-view').showModal();desk.animateOpen(item);document.documentElement.classList.add('preview-open');}
}
async function switchPage(page,albumId=null){if(page===currentSource.page&&(page!=='albums'||albumId===currentSource.albumId))return;if(!await showLibrary())return;post('fox-shiguang-switch-page',{page,...(page==='albums'?{albumId,accountKey:currentSource.albums?.accountKey}:{} )});}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='ai'){toast('尚未连接 AI 服务');return;}switchPage(b.dataset.tab==='albums'?'albums':b.dataset.tab==='selected'?'bookmarks':'inbox');});
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>switchPage(b.dataset.page));
document.querySelectorAll('[data-library]').forEach(b=>b.onclick=showLibrary);
$('sort').insertAdjacentHTML('beforeend','<option value="title-desc">标题倒序</option>');$('sort').value='title';$('sort').onchange=()=>{state.sort=$('sort').value;renderLibrary();};
$('clear-selection').onclick=()=>{items.forEach(x=>x.selected=false);render();};$('enter-desk').onclick=()=>showDesk();$('close-preview').onclick=showLibrary;
$('desk-view').addEventListener('cancel',e=>{e.preventDefault();showLibrary();});$('preview-note').onchange=()=>showDesk(items.find(x=>topicKey(x)===$('preview-note').value)?.id);
$('open-original-source').onclick=()=>{const original=originals.get(activeKey);if(original?.url)post('fox-shiguang-open-reader-link',{key:activeKey,url:original.url});};
function collectionAction(action){const targets=selected().filter(item=>action!=='retain'||currentSource.page!=='albums'||item.collectionPage==='inbox');if(busy||!targets.length)return;if(action==='trash'&&!confirm('将所选 Markdown 移到回收站？媒体文件会保留。'))return;busy=true;post('fox-shiguang-collection-action',{action,keys:targets.map(topicKey),revision:topicSnapshot.data.revision});render();}
$('retain-selection').onclick=()=>collectionAction('retain');$('trash-selection').onclick=()=>collectionAction('trash');
$('album-back').onclick=()=>switchPage('albums');
$('sync-collection').onclick=()=>currentSource.page==='albums'?currentSource.albumId?post('fox-shiguang-sync-album',{albumId:currentSource.albumId,accountKey:currentSource.albums?.accountKey}):post('fox-shiguang-sync-albums'):post('fox-shiguang-sync-collection');
addEventListener('message',async event=>{
 const m=event.data;if(event.source!==parent||m?.token!==SHIGUANG_TOKEN)return;
 if(m.type==='fox-shiguang-sync-result'&&m.error)toast(m.error);
 if(m.type==='fox-shiguang-collection-result'){busy=false;render();toast(m.error||`已处理 ${m.completed?.length||0} 篇${m.failed?.length?'；'+m.failed.map(x=>x.error).join('；'):''}`);if(m.undoRetain){const undo=document.createElement('button');undo.textContent='撤销保留';undo.onclick=()=>post('fox-shiguang-undo-retain');$('room-toast').append(' · ',undo);}}
 if(m.type==='fox-shiguang-retain-undone')toast('已撤销保留');
 if(m.type==='fox-shiguang-original-result'&&readRequests.get(m.key)===m.request){originals.set(m.key,m.error?{error:m.error}:m.result);if(activeKey===m.key&&state.view==='desk')renderReading();}
 if(m.type==='fox-shiguang-topics-result'&&m.snapshot?.data){topicSnapshot=m.snapshot;if(topicPending&&m.request===topicPending.request){const pending=topicPending;topicPending=null;$(pending.target).textContent=m.error||'已保存';if(m.error)toast(m.error);else{if(pending.createTag&&m.createdId){assignmentDraft.add(m.createdId);$('assignment-new-tag').value='';}if(pending.close)$('topic-assignment-dialog').close();if(pending.clear)$('new-topic-name').value='';deleteTopic=null;$('topic-delete-confirm').hidden=true;}}render();renderTopicManager();renderAssignmentOptions();updateTopicBusy();}
 if(m.type==='fox-shiguang-source'){
  if(m.topics?.data?.revision<topicSnapshot.data.revision)return;
  const before=items.find(x=>topicKey(x)===activeKey)?.fingerprint;
  const accountChanged=currentSource.albums?.accountKey!==m.info.albums?.accountKey,chosen=new Set(accountChanged?[]:items.filter(x=>x.selected).map(x=>x.id)),same=currentSource.page===m.info.page&&currentSource.albumId===m.info.albumId&&!accountChanged;
  if(accountChanged){if(!await showLibrary()||m.topics?.data?.revision<topicSnapshot.data.revision)return;$('topic-assignment-dialog').close();assignmentItem=null;assignmentDraft.clear();releaseOriginals();readRequests.clear();}
  const sortChanged=currentSource.sort!==m.info.sort;currentSource=m.info;if(firstSource||sortChanged){state.sort=m.info.sort==='name-desc'?'title-desc':'title';$('sort').value=state.sort;firstSource=false;}items=m.items.map(x=>({...x,selected:chosen.has(x.id)}));topicSnapshot=m.topics;
  state.tab=currentSource.page==='albums'?'albums':currentSource.page==='bookmarks'?'selected':'all';
  if(!same){$('topic-search').value='';state.category='全部';showLibrary();}
  else if(state.view==='desk'){const active=items.find(x=>topicKey(x)===activeKey);if(!active)showLibrary();else if(before!==active.fingerprint||readRequests.has(activeKey)&&originals.get(activeKey)?.loading){releaseOriginals();readRequests.clear();showDesk(active.id);}}
  render();renderAssignmentOptions();
 }
});
  function updateTopicBusy(){
    const disabled=!!topicPending||!!topicSnapshot.error;
    document.querySelectorAll('#topics-dialog button:not([data-close-topic-dialog]), #topics-dialog input, #topic-assignment-dialog button:not([data-close-topic-dialog]), #topic-assignment-options input').forEach(el=>{
      const i=topicSnapshot.data.categories.findIndex(t=>t.id===el.dataset.topicMove);
      el.disabled=disabled||(i>=0&&(el.dataset.direction==='up'?i===0:i===topicSnapshot.data.categories.length-1));
    });
  }
  function sendTopic(action,target,options={}){
    if(topicPending||topicSnapshot.error)return;
    const request=++topicRequest;topicPending={request,target,...options};$(target).textContent='正在保存…';updateTopicBusy();
    parent.postMessage({type:'fox-shiguang-topics',token:SHIGUANG_TOKEN,request,revision:topicSnapshot.data.revision,action},'*');
  }
  function renderTopicManager(){
    if(!$('topics-dialog').open)return;
    const focus=document.activeElement?.dataset.topicRename,selection=document.activeElement?.selectionStart;
    const drafts=new Map([...$('topic-manager-list').querySelectorAll('[data-topic-rename]')].map(el=>[el.dataset.topicRename,el.value]));
    $('topic-manager-list').innerHTML=topicSnapshot.data.categories.map((t,i)=>`<div class="topic-manager-row"><input data-topic-rename="${esc(t.id)}" aria-label="重命名${esc(t.name)}" maxlength="32" value="${esc(drafts.get(t.id)??t.name)}"><button data-topic-rename-save="${esc(t.id)}">改名</button><button data-topic-move="${esc(t.id)}" data-direction="up" aria-label="上移${esc(t.name)}" ${i===0?'disabled':''}>↑</button><button data-topic-move="${esc(t.id)}" data-direction="down" aria-label="下移${esc(t.name)}" ${i===topicSnapshot.data.categories.length-1?'disabled':''}>↓</button><button data-topic-delete="${esc(t.id)}" aria-label="删除${esc(t.name)}">删除</button></div>`).join('')||'<p class="subtle">暂时没有主题。可以从一个你喜欢的名字开始。</p>';
    $('topic-manager-list').querySelectorAll('[data-topic-rename-save]').forEach(b=>b.onclick=()=>{const id=b.dataset.topicRenameSave;sendTopic({type:'rename',id,name:[...$('topic-manager-list').querySelectorAll('[data-topic-rename]')].find(el=>el.dataset.topicRename===id).value},'topic-manager-error');});
    $('topic-manager-list').querySelectorAll('[data-topic-move]').forEach(b=>b.onclick=()=>sendTopic({type:'move',id:b.dataset.topicMove,direction:b.dataset.direction},'topic-manager-error'));
    $('topic-manager-list').querySelectorAll('[data-topic-delete]').forEach(b=>b.onclick=()=>{deleteTopic=b.dataset.topicDelete;const t=topicSnapshot.data.categories.find(t=>t.id===deleteTopic);$('topic-delete-message').textContent=`删除「${t.name}」的分类定义？原笔记属性、收藏和图片都会保留。`;$('topic-delete-confirm').hidden=false;});
    if(focus){const input=[...$('topic-manager-list').querySelectorAll('[data-topic-rename]')].find(el=>el.dataset.topicRename===focus);input?.focus();if(input&&selection!==null)input.setSelectionRange(selection,selection);}
    updateTopicBusy();
  }
  function renderAssignmentOptions(){
    if(!$('topic-assignment-dialog').open||!assignmentItem)return;
    const query=$('assignment-search').value.trim().toLocaleLowerCase(),options=topicSnapshot.data.categories.filter(tag=>tag.name.toLocaleLowerCase().includes(query));
    $('topic-assignment-options').innerHTML=options.map(tag=>`<label class="topic-checkbox"><input type="checkbox" value="${esc(tag.id)}" ${assignmentDraft.has(tag.id)?'checked':''}><span>${esc(tag.name)}</span></label>`).join('')||'<p class="subtle">没有找到标签，可以在下方创建；也可以暂不添加。</p>';
    $('topic-assignment-options').querySelectorAll('input').forEach(input=>input.onchange=()=>{input.checked?assignmentDraft.add(input.value):assignmentDraft.delete(input.value);});updateTopicBusy();
  }
  function openAssignment(id){
    assignmentItem=items.find(x=>x.id===id);if(!assignmentItem)return;
    if(assignmentItem.invalid){toast('文章主题格式有误或原帖 ID 重复，请先在笔记中处理。');return;}if(!topicKey(assignmentItem)){toast('来源标识待处理，不会猜测关联。');return;}
    assignmentBase=[...topicIds(assignmentItem)];assignmentDraft=new Set(assignmentBase);$('assignment-search').value='';$('assignment-new-tag').value='';
    $('topic-assignment-name').textContent=assignmentItem.title;$('topic-assignment-error').textContent=topicSnapshot.error||'';
    $('topic-assignment-dialog').showModal();renderAssignmentOptions();$('assignment-search').focus();
  }
  function openMetadata(id){
    const item=items.find(x=>x.id===id);if(!item)return;
    $('topic-metadata-content').innerHTML=`<h3>${esc(item.title)}</h3><p>${esc(item.source)}</p><p>原帖 ID：${esc(item.noteId||'')}</p><p class="metadata-link">${esc(item.sourceUrl||'无来源链接')}</p><h3>原始标签</h3><div class="raw-tags">${item.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')||'无原始标签'}</div>`;
    $('topic-metadata-dialog').showModal();
  }
  $('manage-topics').onclick=()=>{$('topic-manager-error').textContent=topicSnapshot.error||'';$('topic-delete-confirm').hidden=true;$('topics-dialog').showModal();renderTopicManager();};
  $('topic-create-form').querySelector('button').onclick=()=>sendTopic({type:'create',name:$('new-topic-name').value},'topic-manager-error',{clear:true});
  $('new-topic-name').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('topic-create-form').querySelector('button').click();}};
  $('topic-delete-cancel').onclick=()=>{deleteTopic=null;$('topic-delete-confirm').hidden=true;};
  $('topic-delete-accept').onclick=()=>{if(deleteTopic)sendTopic({type:'delete',id:deleteTopic},'topic-manager-error');};
  $('assignment-search').oninput=renderAssignmentOptions;
  $('assignment-create').onclick=()=>{const name=$('assignment-new-tag').value.trim();if(!name)return;const existing=topicSnapshot.data.categories.find(tag=>tag.name.toLocaleLowerCase()===name.toLocaleLowerCase());if(existing){assignmentDraft.add(existing.id);$('assignment-new-tag').value='';$('assignment-search').value='';renderAssignmentOptions();return;}sendTopic({type:'create',name},'topic-assignment-error',{createTag:true});};
  $('assignment-new-tag').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('assignment-create').click();}};
  $('topic-assignment-save').onclick=()=>{if(!assignmentItem)return;const current=items.find(item=>topicKey(item)===topicKey(assignmentItem));if(!current||JSON.stringify([...topicIds(current)].sort())!==JSON.stringify([...assignmentBase].sort())){$('topic-assignment-error').textContent='这篇收藏的标签已在别处更新，请关闭后重新选择。';return;}sendTopic({type:'assign',key:topicKey(assignmentItem),ids:[...assignmentDraft]},'topic-assignment-error',{close:true});};
  document.querySelectorAll('[data-close-topic-dialog]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  $('topic-search').oninput=()=>renderLibrary();

/*DESK_CODE*/
render();
})();
