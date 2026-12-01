
"use strict";
const $=i=>document.getElementById(i);
/* 共通ステッパー（項目41・43・44・49）：[−][入力欄][+]。ボタンは入力欄の
   min/max でクランプし、input＋change イベントを送って既存の処理を走らせる。
   動的に描き直される欄にも効くよう、document に1回だけ委譲する */
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-step]'); if(!b) return;
  const wrap=b.closest('.stepper'); const inp=wrap&&wrap.querySelector('input'); if(!inp) return;
  const min=inp.min===''||inp.min==null?null:+inp.min, max=inp.max===''||inp.max==null?null:+inp.max;
  let v=Math.floor(+inp.value||0)+(+b.dataset.step);
  if(min!=null) v=Math.max(min,v); if(max!=null) v=Math.min(max,v);
  inp.value=String(v);
  inp.dispatchEvent(new Event('input',{bubbles:true}));
  inp.dispatchEvent(new Event('change',{bubbles:true}));
});
/* 218枚対応：honsen core に無い3枚を data.js から追加する。
   core の初期化（DATA.cards.forEach）は既に終わっているので、3枚分を同じ形で初期化する */
CARD3.forEach(c=>{
  if(DATA.cards.some(x=>x.id===c.id)) return;
  DATA.cards.push(c);
  c.pi=EXTRA3.pi3.includes(c.id)?1:0;
  c.sp=EXTRA3.sp3[c.id]||0;
  c.eff={};
  c.e.forEach((e,i)=>{(c.eff[e[0]]=c.eff[e[0]]||[]).push([e[1],e[2],e[3],i])});
  const pe=EXTRA3.pie3[c.id];
  if(pe)(c.eff[pe[0]]=c.eff[pe[0]]||[]).push([pe[1],pe[2],pe[3],c.e.length]);
  const lb=EXTRA3.lb3[c.id];
  c.evLb=lb[0];
  c.effLb=[0,1,2,3,4].map(L=>{
    const f={};
    c.e.forEach((e,i)=>{(f[e[0]]=f[e[0]]||[]).push([e[1],lb[1+i][L],e[3],i])});
    if(pe)(f[pe[0]]=f[pe[0]]||[]).push([pe[1],pe[2],pe[3],c.e.length]);
    return f;
  });
});
Object.assign(IMG, IMG3);
let detectedPlan=null;
/* 花ロボ／花もじゃ（1行目左端）は1枚目の「ドリンク」を含むカスタムアイテム。
   fam は照合結果の最良スコア（robo / mojya）。デモの 0.85 は添付スクショでの値。 */
const DEMO={sel:[1091,2336,2205],pb:[23.0,60.8,49.1],plan:1,
  slots:[{id:'s_card-3-0069',lb:4},{id:'s_card-3-0030',lb:4},{id:'s_card-3-0064',lb:4},{id:'s_card-3-0099',lb:4},{id:'s_card-2-0007',lb:4},{id:'s_card-3-0070',lb:4}],
  pitems:[{id:'568',score:0.90,custom:true,fam:{robo:{id:'568',score:0.90},mojya:{id:'572',score:0.85}}},{id:'347',score:0.89},{id:'447',score:0.94},{id:'124',score:0.88},{id:'64',score:0.93},{id:'295',score:0.89},{id:'487',score:0.83},{id:'321',score:0.76,remain:3}]};
/* 状態の既定値
   slot.used  : {capListのkey: 選抜での発動回数}。上限と同じ値（既定）は持たない（項目15）
   pitem.acq/left : 獲得の有無／本戦での残り回数（項目3）
   pitem.remain   : H.I.Fワッペンの残発動数。null＝未入力（項目16）
   pitem.custom   : 1行目の左端（花ロボ／花もじゃ）（項目16） */
const mkSlot=s=>({...s,cands:[],score:null,used:{},open:false});
const mkPItem=p=>({acq:true,left:0,remain:null,custom:false,fam:null,bi:null,...p,cands:p.cands||[],img:null});
let pitemsState=DEMO.pitems.map(mkPItem);
/* 項目18：候補の修正UI（「他のカードを選ぶ」「Pアイテムの他候補選択」）を一旦隠す。
   false にすると復元される。候補サムネイルは残す。 */
const HIDE_CANDIDATE_UI=true;
/* Pアイテムからの自動加算（項目16）。pitemAuto は「いま finCnt に足してある自動加算分」。
   pitemAutoOn=false の間（デモ直後）は加算しない。 */
let pitemAuto={drOther:0,get:0}, pitemAutoOn=false;   /* 初期表示＝デモ値なので加算しない */
const FINCNT_DEF={get:0,exch:0,gfSsr:0,gfMen:0,gfAct:0,gfRev:0,gfAgr:0,gfBlk:0,gfPre:0,gfPow:0,gfStr:0,gfGood:0,gfConc:0,up:0,upMen:0,upAct:0,de:0,deMen:0,deAct:0,ch:2,bdC:4,drOther:2};
const FINCNT_LABEL={get:'カード取得',exch:'カード交換（相談）',gfSsr:'うち SSR取得',gfMen:'うち メンタル取得',gfAct:'うち アクティブ取得',gfRev:'うち 好印象カード取得',gfAgr:'うち やる気カード取得',gfBlk:'うち 元気カード取得',gfPre:'うち 温存カード取得',gfPow:'うち 全力カード取得',gfStr:'うち 強気カード取得',gfGood:'うち 好調カード取得',gfConc:'うち 集中カード取得',up:'スキルカード強化',upMen:'うち メンタル強化',upAct:'うち アクティブ強化',de:'スキルカード削除',deMen:'うち メンタル削除',deAct:'うち アクティブ削除',ch:'チェンジ',bdC:'Pドリンク交換（相談）',drOther:'Pドリンク取得（その他）'};
/* 項目49：プラン別に表示する8項目（プラン番号 1=センス/2=ロジック/3=アノマリー） */
const FINCNT_PLAN={gfRev:2,gfAgr:2,gfBlk:2,gfPre:3,gfPow:3,gfStr:3,gfGood:1,gfConc:1};
let shot1=null, shot2=null;
let slotsState=DEMO.slots.map(mkSlot);

/* ---------- プラン選択 ---------- */
$('planSel').value=String(DEMO.plan);
$('planSel').addEventListener('change',()=>{ detectedPlan=null; $('planDetect').textContent=''; $('planDetect').classList.remove('warn'); mark($('planSel'),true); renderSlots(); updateFinCntPlan(); });
/* ---------- 回数入力 ---------- */
function renderFinCnt(){
  let h='';
  Object.keys(FINCNT_DEF).forEach(k=>{
    const info=k==='drOther'?` <button type="button" class="fci" data-fcinfo="drOther" aria-label="注釈を表示／非表示">i</button>`:'';
    h+=`<div class="fcrow" data-fcrow="${k}"${FINCNT_PLAN[k]?` data-plan="${FINCNT_PLAN[k]}"`:''}><span class="fcl">${FINCNT_LABEL[k]||k}${info}</span><span class="stepper"><button type="button" data-step="-1">−</button><input type="number" data-fc="${k}" value="${FINCNT_DEF[k]}" min="0"><button type="button" data-step="1">+</button></span></div>`;
    if(k==='drOther') h+=`<div class="fcnote" data-fcnote="drOther">インターバル、カスタムPアイテム分を記入。スケジュールや他のPアイテム分は自動で計算されます。</div>`;
    if(k==='gfConc'||k==='ch') h+='<div class="fcsep"></div>';
  });
  $('finCnt').innerHTML=h;
  document.querySelector('[data-fcinfo="drOther"]').addEventListener('click',()=>{
    document.querySelector('[data-fcnote="drOther"]').classList.toggle('hide');
  });
  updateFinCntPlan();
}
function updateFinCntPlan(){
  const plan=+$('planSel').value;
  document.querySelectorAll('[data-fcrow]').forEach(el=>{
    const p=el.dataset.plan; el.style.display=(!p||+p===plan)?'':'none';
  });
}
renderFinCnt();
/* 項目49※2：Pドリンク交換（相談）は相談リフレッシュ残りから自動入力。
   リフレッシュ 1→8、0・未読→4 */
function syncBdC(){
  const r=$('refresh').value;
  const v=(r===''||r==null)?4:(+r===1?8:4);
  const el=document.querySelector('[data-fc="bdC"]'); if(el) el.value=String(v);
}
$('refresh').addEventListener('input',()=>{
  const el=$('refresh');
  if(el.value!=='') el.value=String(Math.max(0,Math.min(1,Math.floor(+el.value)||0)));
  syncBdC();
});
$('refresh').addEventListener('change',()=>{
  const el=$('refresh');
  if(el.value!=='') el.value=String(Math.max(0,Math.min(1,Math.floor(+el.value)||0)));
  syncBdC();
});
syncBdC();
function readFinCnt(){ const o={}; document.querySelectorAll('[data-fc]').forEach(el=>{ o[el.dataset.fc]=Math.max(0,+el.value||0); }); return o; }

/* ---------- スロットUI ---------- */
function slotOptionsHTML(slot){
  const plan=detectedPlan||+$('planSel').value;
  const valid=Object.keys(CARDINFO).filter(id=>CARDINFO[id].p===0||CARDINFO[id].p===plan);
  const top=(slot.cands||[]).slice(0,3);
  const inTop=new Set(top.map(c=>c.id));
  let h='';
  if(slot.id&&!valid.includes(slot.id)&&!inTop.has(slot.id)){
    const c=CARDINFO[slot.id];
    if(c) h+=`<option value="${slot.id}">${c.n}（${c.r}・${AT[c.t]}・プラン外）</option>`;
  }
  h+=top.map(c=>`<option value="${c.id}">${CARDINFO[c.id].n}（${CARDINFO[c.id].r}・${AT[CARDINFO[c.id].t]}・${['フリー','センス','ロジック','アノマリー'][CARDINFO[c.id].p]}・確信度 ${c.score.toFixed(2)}）</option>`).join('');
  h+=`<optgroup label="その他（プランに合うカード）">`+valid.filter(id=>!inTop.has(id)).map(id=>`<option value="${id}">${CARDINFO[id].n}（${CARDINFO[id].r}・${AT[CARDINFO[id].t]}）</option>`).join('')+`</optgroup>`;
  return h;
}
/* --- アビリティの発動回数（項目15） ---
   core の trigLabel(tr)（選抜ツールの trigLabel と同じ内容）をそのまま使う。
   Pアイテム由来の効果（pi_*）は Pアイテム欄（項目3）で指定するので、ここには出さない。 */
function cardById(id){ return DATA.cards.find(c=>c.id===id); }
function effLabel(e){ return trigLabel(e.tr)+'：'+AT[e.a]+'+'+e.v+'（上限'+e.cap+'回）'; }
function slotCaps(s){
  const c=s.id?cardById(s.id):null; if(!c) return [];
  return capList({owned:{[c.id]:s.lb}},c).filter(e=>!/^pi_/.test(e.tr)).map(e=>({key:e.key,tr:e.tr,cap:e.cap,label:effLabel(e)}));
}
function slotHasPiCap(s){
  const c=s.id?cardById(s.id):null; if(!c) return false;
  return capList({owned:{[c.id]:s.lb}},c).some(e=>/^pi_/.test(e.tr));
}
/* 項目62：試験は3回しかないため、試験終了後（tr='E'）アビリティの既定の発動済み数は3まで（cap が4以上でも3） */
function usedDef(e){ return e.tr==='E'?Math.min(e.cap,3):e.cap; }
function usedValue(s,e){ const v=s.used[e.key]; return v==null?usedDef(e):Math.max(0,Math.min(e.cap,v)); }
function setUsed(i,key,cap,def,raw){
  const s=slotsState[i]; let v=(raw===''||raw==null)?def:Math.floor(+raw);
  if(!isFinite(v)) v=def;
  v=Math.max(0,Math.min(cap,v));
  if(v===def) delete s.used[key]; else s.used[key]=v;
  return v;
}
function clampUsed(i){
  /* 凸が変わると cap が変わる：なくなった効果は捨て、cap 以上の値は既定（＝cap）に戻す */
  const s=slotsState[i]; const m={}; slotCaps(s).forEach(e=>{ m[e.key]=e.cap; });
  for(const k of Object.keys(s.used)){
    if(!(k in m)) delete s.used[k];
    else if(s.used[k]>=m[k]) delete s.used[k];
  }
}
function usedBodyHTML(i){
  const s=slotsState[i];
  if(!s.id||!cardById(s.id)) return '<span class="meta">カード未選択</span>';
  const caps=slotCaps(s);
  let h='';
  if(!caps.length) h+='<div class="meta" style="margin:0">このカードには、本戦で上限つきの発動効果がありません。</div>';
  else{
    h+='<div class="meta" style="margin:0 0 4px">選抜で発動済みの数を入力してください。</div>';
    h+=caps.map(e=>{
      const v=usedValue(s,e);
      return `<div class="ab"><span class="abl">${e.label}</span><span class="abi stepper"><button type="button" data-step="-1">−</button><input type="number" data-used="${i}:${e.key}" data-def="${usedDef(e)}" min="0" max="${e.cap}" value="${v}"><button type="button" data-step="1">+</button></span></div>`;
    }).join('');
  }
  if(slotHasPiCap(s)) h+='<div class="meta" style="margin:4px 0 0">このカードのPアイテム効果は、下のPアイテム欄で指定します。</div>';
  return h;
}
function wireUsed(root){
  root.querySelectorAll('input[data-used]').forEach(el=>{
    const sep=el.dataset.used.indexOf(':'); const idx=+el.dataset.used.slice(0,sep), key=el.dataset.used.slice(sep+1), cap=+el.max, def=+el.dataset.def||cap;
    el.addEventListener('input',()=>{
      setUsed(idx,key,cap,def,el.value);
    });
    el.addEventListener('change',()=>{ el.value=String(setUsed(idx,key,cap,def,el.value)); });
  });
}
function renderSlots(){
  $('slots').innerHTML=slotsState.map((s,i)=>{
    const c=CARDINFO[s.id];
    const img=(c&&IMG[s.id])?`<img class="big" src="${IMG[s.id]}" alt="">`:`<div class="big"></div>`;
    const cands=(s.cands||[]).slice(0,3);
    const candHtml=cands.map(cc=>{
      const ci=CARDINFO[cc.id];
      return `<img src="${IMG[cc.id]}" class="cand${cc.id===s.id?' sel':''}" data-cand="${i}:${cc.id}" title="${ci.n}（確信度 ${cc.score.toFixed(2)}）" alt="${ci.n}">`;
    }).join('')||'<span class="meta">候補なし</span>';
    return `<div class="slot"><div class="thumb">${img}
    <select class="lbbadge" data-lb="${i}" title="凸数">${[0,1,2,3,4].map(v=>`<option value="${v}"${s.lb===v?' selected':''}>${v}凸</option>`).join('')}</select></div>
    <div class="nm">${c?c.n:'未選択'}</div>
    <div class="cands">${candHtml}</div>
    <details data-ud="${i}"${s.open?' open':''}><summary>アビリティの発動回数</summary><div data-usedbody="${i}">${usedBodyHTML(i)}</div></details>
    ${HIDE_CANDIDATE_UI?'':`<details><summary>他のカードを選ぶ</summary><select data-slot="${i}">${slotOptionsHTML(s)}</select></details>`}</div>`;
  }).join('');
  document.querySelectorAll('[data-cand]').forEach(el=>el.addEventListener('click',()=>{
    const [i,id]=el.dataset.cand.split(':'); const idx=+i;
    const found=(slotsState[idx].cands||[]).find(cc=>cc.id===id);
    if(slotsState[idx].id!==id) slotsState[idx].used={};
    slotsState[idx].id=id; slotsState[idx].score=found?found.score:null; renderSlots();
  }));
  document.querySelectorAll('[data-slot]').forEach(el=>{
    el.value=slotsState[+el.dataset.slot].id;
    el.addEventListener('change',()=>{ const s=slotsState[+el.dataset.slot]; if(s.id!==el.value) s.used={}; s.id=el.value; s.score=null; renderSlots(); });
  });
  document.querySelectorAll('[data-lb]').forEach(el=>el.addEventListener('change',()=>{
    const idx=+el.dataset.lb; slotsState[idx].lb=+el.value; clampUsed(idx);
    const body=document.querySelector(`[data-usedbody="${idx}"]`);
    if(body){ body.innerHTML=usedBodyHTML(idx); wireUsed(body); }
  }));
  document.querySelectorAll('details[data-ud]').forEach(el=>el.addEventListener('toggle',()=>{ slotsState[+el.dataset.ud].open=el.open; }));
  wireUsed($('slots'));
  renderPItems();   /* 由来カードが編成にあるかの表示を更新する */
}

/* ---------- 画像ユーティリティ ---------- */
function loadImageFile(file){
  return new Promise((res,rej)=>{ const u=URL.createObjectURL(file); const im=new Image(); im.onload=()=>{URL.revokeObjectURL(u);res(im);}; im.onerror=rej; im.src=u; });
}
function drawToCanvas(im,w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(im,0,0,w,h); return c; }
function cropCanvas(src,x,y,w,h){
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  c.getContext('2d').drawImage(src,x,y,w,h,0,0,w,h); return c;
}
/* OCR用：グレースケール→3倍→二値化 */
function prepGray(src,box,inv){
  const W=src.width,H=src.height;
  const x=Math.round(box[0]*W),y=Math.round(box[1]*H),w=Math.round((box[2]-box[0])*W),hh=Math.round((box[3]-box[1])*H);
  const c1=cropCanvas(src,x,y,w,hh);
  const c=document.createElement('canvas'); c.width=w*3; c.height=hh*3;
  const ctx=c.getContext('2d'); ctx.imageSmoothingEnabled=true; ctx.drawImage(c1,0,0,w*3,hh*3);
  const d=ctx.getImageData(0,0,c.width,c.height), a=d.data;
  for(let i=0;i<a.length;i+=4){ const g=(a[i]*3+a[i+1]*6+a[i+2])/10; const v=((g<170)!==!!inv)?0:255; a[i]=a[i+1]=a[i+2]=v; }
  ctx.putImageData(d,0,0);
  const out=document.createElement('canvas'); out.width=c.width+20; out.height=c.height+20;
  const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height); o.drawImage(c,10,10);
  return out;
}
/* OCR用：prepGray の倍率違い版（ステータス数字用）。Tesseract は小さい数字の
   読みで拡大倍率に敏感で、3倍だけだと「2013」→「2015」、「1707」→「170」
   のように1桁誤読することがある（004・基準で確認）。2倍・3倍・4倍の
   多数決で誤読を抑えるため、倍率を引数で変えられるようにした。
   中身は prepGray と同じ（3倍のとき同じ画像になる）。 */
function prepGrayScale(src,box,inv,scale){
  const W=src.width,H=src.height;
  const x=Math.round(box[0]*W),y=Math.round(box[1]*H),w=Math.round((box[2]-box[0])*W),hh=Math.round((box[3]-box[1])*H);
  const c1=cropCanvas(src,x,y,w,hh);
  const c=document.createElement('canvas'); c.width=w*scale; c.height=hh*scale;
  const ctx=c.getContext('2d'); ctx.imageSmoothingEnabled=true; ctx.drawImage(c1,0,0,w*scale,hh*scale);
  const d=ctx.getImageData(0,0,c.width,c.height), a=d.data;
  for(let i=0;i<a.length;i+=4){ const g=(a[i]*3+a[i+1]*6+a[i+2])/10; const v=((g<170)!==!!inv)?0:255; a[i]=a[i+1]=a[i+2]=v; }
  ctx.putImageData(d,0,0);
  const out=document.createElement('canvas'); out.width=c.width+20; out.height=c.height+20;
  const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height); o.drawImage(c,10,10);
  return out;
}
/* OCR用：無彩色の暗い画素だけ残す（ピンクの矢印などを落とす） */
function prepColorMask(src,box){
  const W=src.width,H=src.height;
  const x=Math.round(box[0]*W),y=Math.round(box[1]*H),w=Math.round((box[2]-box[0])*W),hh=Math.round((box[3]-box[1])*H);
  const c1=cropCanvas(src,x,y,w,hh);
  const d0=c1.getContext('2d').getImageData(0,0,w,hh), a0=d0.data;
  const c=document.createElement('canvas'); c.width=w*3; c.height=hh*3;
  const ctx=c.getContext('2d'); ctx.imageSmoothingEnabled=true;
  const tmp=document.createElement('canvas'); tmp.width=w; tmp.height=hh;
  const tctx=tmp.getContext('2d'); const d=tctx.createImageData(w,hh); const a=d.data;
  for(let i=0;i<a0.length;i+=4){
    const mx=Math.max(a0[i],a0[i+1],a0[i+2]), mn=Math.min(a0[i],a0[i+1],a0[i+2]), m=(a0[i]+a0[i+1]+a0[i+2])/3;
    const v=(mx-mn<30&&m<185)?0:255; a[i]=a[i+1]=a[i+2]=v; a[i+3]=255;
  }
  tctx.putImageData(d,0,0); ctx.drawImage(tmp,0,0,w*3,hh*3);
  const out=document.createElement('canvas'); out.width=c.width+20; out.height=c.height+20;
  const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height); o.drawImage(c,10,10);
  return out;
}

/* ---------- Tesseract.js ---------- */
let workerP=null;
function loadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=()=>rej(new Error(src)); document.head.appendChild(s); }); }
async function getWorker(status){
  if(workerP) return workerP;
  workerP=(async()=>{
    const cdns=[
      'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
      'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'];
    let lastErr=null;
    for(const u of cdns){
      try{
        if(!window.Tesseract) await loadScript(u);
        status('OCRエンジンを読み込み中…');
        const w=await Tesseract.createWorker('eng',1,{});
        await w.setParameters({tessedit_char_whitelist:'0123456789.',tessedit_pageseg_mode:'7'});
        return w;
      }catch(e){
        try{
          status('OCRエンジンを別経路で読み込み中…');
          const w=await Tesseract.createWorker('eng',1,{langPath:'https://unpkg.com/@tesseract.js-data/eng@4.0.0_best_int/'});
          await w.setParameters({tessedit_char_whitelist:'0123456789.',tessedit_pageseg_mode:'7'});
          return w;
        }catch(e2){ lastErr=e2; }
      }
    }
    throw lastErr||new Error('OCRエンジンを読み込めませんでした');
  })();
  return workerP;
}
const OCR_BOX={
  vo:[0.3376,0.4344,0.4359,0.4601], da:[0.5299,0.4344,0.6282,0.4601], vi:[0.7248,0.4344,0.8205,0.4601],
  voPb:[0.3333,0.4522,0.4359,0.4680], daPb:[0.5299,0.4522,0.6325,0.4680], viPb:[0.7222,0.4522,0.8291,0.4680],
  refresh:[0.390,0.7109,0.418,0.7326]   /* 項目63：数字だけを囲むよう x を狭めた。
    数字は 4枚のサンプルすべてで x [0.397,0.411]。旧 x0 0.3872 は「残り」の
    「り」（右端 0.390）にかかり、Tesseract が「1」を「11」と読んでいた。
    ただし x0 を 0.393 まで狭めると「0」が読めなくなる（切り出しが狭すぎて
    Tesseract が行を見つけられない）。x0=0.390・x1=0.418 なら「0」「1」とも
    4枚すべてで正しく読めることを確認済み。 */
};
/* 項目63：ステータス数字行のアンカーは「数字そのもの」の帯の上端で取る。
   ラベル＋数字の帯の上端はラベルの高さでぶれるため、数字の上端
   （無彩色の暗い画素だけの帯）で合わせる。基準スクショの数字上端は
   0.4340 で、OCR_BOX の vo/da/vi の y0（0.4344）とほぼ同じ。
   findStatusRows が返す digTop とボックスの y0 の差がずれ量になる。 */
async function ocrField(w,src,key,prep,box){
  const cv=prep(src,box||OCR_BOX[key]);
  const {data}=await w.recognize(cv);
  return (data.text||'').replace(/\s/g,'');
}
/* 項目63：アンカー補正後の読みが空・数字なしのときだけ、dy ±0.03 を 0.005 刻みで
   走査して再読し、最初に妥当な読み（正規表現に合うもの）を採用する。
   読めたものはそのまま返すので、通常は1回の OCR で済む。 */
async function ocrNumField(w,src,key,prep,box,re){
  const dys=[0,-0.005,0.005,-0.01,0.01,-0.015,0.015,-0.02,0.02,-0.025,0.025,-0.03,0.03];
  for(const dy of dys){
    const b=dy===0?box:[box[0],box[1]+dy,box[2],box[3]+dy];
    const t=await ocrField(w,src,key,prep,b);
    const m=t.match(re);
    if(m) return +m[1];
  }
  return null;
}
function mark(el,ok){ el.classList.toggle('bad',!ok); }
/* ステータス数字（vo/da/vi）専用の読み。Tesseract は小さい数字を倍率によって
   1桁誤読することがある（基準の Da「1707」→3倍で「170」、004 の Vi「2013」→
   3倍で「2015」、001 の Da「2368」→2倍で「2568」）。1回の読みでは誤読に
   気づけないため、2倍・3倍で読んで一致すれば採用し、不一致のときだけ
   4倍と dy -0.005 の読みを加えて多数決する（範囲外の値は除外）。
   多数決でも決まらなければ、ocrNumField と同じ dy ±0.03 の走査で
   最初に妥当な読みを採用する。 */
async function ocrStatusField(w,src,key,box){
  const re=/(\d+)/;
  const read=async(prep,b)=>{ const t=await ocrField(w,src,key,prep,b); const m=t.match(re); return m?+m[1]:null; };
  const ok=v=>v!=null&&v>=0&&v<=3000;
  const prep2=(s,b)=>prepGrayScale(s,b,false,2);
  const prep4=(s,b)=>prepGrayScale(s,b,false,4);
  const a=await read(prep2,box);
  const b=await read(prepGray,box);
  if(ok(a)&&a===b) return a;
  const shift=[box[0],box[1]-0.005,box[2],box[3]-0.005];
  const c=await read(prep4,box);
  const d=await read(prep2,shift);
  const e=await read(prepGray,shift);
  const f=await read(prep4,shift);
  const votes=[a,b,c,d,e,f].filter(ok);
  if(votes.length){
    /* 最頻値。同数のときは先に読んだもの（2倍・アンカー位置）を優先する。 */
    let best=null,bestN=0;
    for(const v of votes){ const n=votes.filter(x=>x===v).length; if(n>bestN){ best=v; bestN=n; } }
    return best;
  }
  /* どれも妥当でなければ dy ±0.03 を走査する（ocrNumField と同じ範囲）。 */
  const dys=[-0.01,0.01,-0.015,0.015,-0.02,0.02,-0.025,0.025,-0.03,0.03];
  for(const dy of dys){
    const bb=[box[0],box[1]+dy,box[2],box[3]+dy];
    const v=await read(prep2,bb);
    if(ok(v)) return v;
  }
  return null;
}
/* H.I.Fワッペンの残発動数（右下の回数バッジ）。Pアイテムのセル（アイコン枠）に対する相対位置。
   添付の基本情報スクショで特定（2026-11-30）：バッジはセルの右下にあり、数字は「4」。
   2桁（10〜20）のとき左に広がることを見込んで左端は 0.57 にしてある。 */
const BADGE_REL=[0.57,0.64,1.04,1.10];
/* バッジの数字だけを切り出す（項目26の修正）。
   prepGray の二値化で白い数字は「囲まれた白い連結成分」になる（背景の白は枠に
   接している）。その成分だけを切り出して反転すれば、Tesseract が読みやすい
   黒字・白背景の数字だけの画像になる。バッジが無ければ null。
   従来の prepGray だと周りの模様（青い枠・グラデーション）と数字が同じ黒に
   なり、Tesseract が「22」「21」と余計な数字を読んだり読めなかったりした
   （素敵なお仕事の「2」が 22>上限3 で null になり 0/3 になった不具合）。
   4枚のスクショのバッジ10個で確認：従来法は5/10、こちらは9/9（発動済みを除く）。
   2桁（ワッペン 10〜20）のときは2つの成分をまとめて切り出す。 */
function prepBadgeDigit(srcC,box){
  const W=srcC.width,H=srcC.height;
  const x=Math.round(box[0]*W),y=Math.round(box[1]*H),w=Math.round((box[2]-box[0])*W),hh=Math.round((box[3]-box[1])*H);
  if(w<10||hh<10) return null;
  const c1=cropCanvas(srcC,x,y,w,hh);
  const d=c1.getContext('2d').getImageData(0,0,w,hh), a=d.data;
  const bw=new Uint8Array(w*hh);   /* 0=黒, 255=白 */
  for(let i=0,j=0;i<a.length;i+=4,j++){ const g=(a[i]*3+a[i+1]*6+a[i+2])/10; bw[j]=g<170?0:255; }
  const seen=new Uint8Array(w*hh), comps=[], q=[];
  const area=w*hh;
  for(let s=0;s<area;s++){
    if(bw[s]!==255||seen[s]) continue;
    let qi=0; q.length=0; q.push(s); seen[s]=1;
    let n=0, x0=w, x1=-1, y0=hh, y1=-1;
    while(qi<q.length){
      const p=q[qi++]; n++;
      const px=p%w, py=(p/w)|0;
      if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py;
      if(px>0&&bw[p-1]===255&&!seen[p-1]){seen[p-1]=1;q.push(p-1);}
      if(px<w-1&&bw[p+1]===255&&!seen[p+1]){seen[p+1]=1;q.push(p+1);}
      if(py>0&&bw[p-w]===255&&!seen[p-w]){seen[p-w]=1;q.push(p-w);}
      if(py<hh-1&&bw[p+w]===255&&!seen[p+w]){seen[p+w]=1;q.push(p+w);}
    }
    const touches=x0===0||x1===w-1||y0===0||y1===hh-1;
    const cw_=x1-x0+1, ch_=y1-y0+1, cx_=(x0+x1)/2, cy_=(y0+y1)/2;
    if(!touches&&n>=area*0.01&&n<=area*0.15&&cw_>=w*0.07&&cw_<=w*0.7&&ch_>=hh*0.15&&ch_<=hh*0.62&&cx_>=w*0.30&&cx_<=w*0.91&&cy_>=hh*0.15&&cy_<=hh*0.85){
      comps.push([x0,x1,y0,y1]);
    }
  }
  if(!comps.length) return null;
  const bx0=Math.max(0,Math.min(...comps.map(c=>c[0]))-4), bx1=Math.min(w-1,Math.max(...comps.map(c=>c[1]))+4);
  const by0=Math.max(0,Math.min(...comps.map(c=>c[2]))-4), by1=Math.min(hh-1,Math.max(...comps.map(c=>c[3]))+4);
  const cw=bx1-bx0+1, ch=by1-by0+1;
  const small=document.createElement('canvas'); small.width=cw; small.height=ch;
  const sctx=small.getContext('2d'), sd=sctx.createImageData(cw,ch), sa=sd.data;
  for(let yy=0;yy<ch;yy++) for(let xx=0;xx<cw;xx++){
    const v=bw[(by0+yy)*w+(bx0+xx)]===255?0:255;   /* 数字を黒に */
    const p=(yy*cw+xx)*4; sa[p]=sa[p+1]=sa[p+2]=v; sa[p+3]=255;
  }
  sctx.putImageData(sd,0,0);
  const out=document.createElement('canvas'); out.width=cw*3+20; out.height=ch*3+20;
  const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height);
  o.imageSmoothingEnabled=false; o.drawImage(small,10,10,cw*3,ch*3);
  return out;
}
async function readRemain(w,srcC,box,max){
  const mx=(max==null?WAPPEN_MAX:max);
  const bw=box[2]-box[0], bh=box[3]-box[1];
  const b=[box[0]+bw*BADGE_REL[0],box[1]+bh*BADGE_REL[1],Math.min(1,box[0]+bw*BADGE_REL[2]),Math.min(1,box[1]+bh*BADGE_REL[3])];
  /* まず数字だけを切り出して読む（項目26の修正）。ダメなら従来の方法。 */
  try{
    const dg=prepBadgeDigit(srcC,b);
    if(dg){
      const {data}=await w.recognize(dg);
      const m=(data.text||'').replace(/\s/g,'').match(/(\d+)/);
      if(m){ const n=+m[1]; if(n>=0&&n<=mx) return n; }
    }
  }catch(e){}
  for(const inv of [false,true]){   /* 数字の色が暗い／明るいのどちらでも読めるよう、反転でも試す */
    try{
      const {data}=await w.recognize(prepGray(srcC,b,inv));
      const m=(data.text||'').replace(/\s/g,'').match(/(\d+)/);
      if(m){ const n=+m[1]; if(n>=0&&n<=mx) return n; }
    }catch(e){}
  }
  return null;
}
/* 項目23：スキルカード欄の開始位置を画像から検出する。
   1行目アイコン帯の下（0.59H）から 0.75H までを行プロファイルで走査する。
   「薄く（高さ<0.025H）・左寄せ（内容の70%以上が左30%以内）・次の帯まで0.008H以上の隙間」
   の帯を「スキルカード」ラベルとみなす。その上端を境界とする。
   見つからなければ null（従来通り両行読む）。
   4枚のスクショで確認：2行の場合は境界 0.672、1行の場合は 0.600。 */
function findSkillLabelTop(srcC){
  const W=srcC.width,H=srcC.height;
  const d=srcC.getContext('2d').getImageData(0,0,W,H).data;
  const y0=Math.round(H*0.59), y1=Math.round(H*0.75);
  const x0=Math.round(W*0.03), x1=Math.round(W*0.97), xl=Math.round(W*0.30);
  const prof=new Float32Array(H);
  for(let y=y0;y<y1;y++){
    let s=0,n=0;
    for(let x=x0;x<x1;x+=2){
      const i=(y*W+x)*4, mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]);
      if(mx-mn>40||mn<235) s++; n++;
    }
    prof[y]=n?s/n:0;
  }
  const bands=[];
  for(let y=y0;y<y1;y++){
    if(prof[y]>0.05){ let y2=y; while(y2<y1&&prof[y2]>0.03) y2++; bands.push([y,y2]); y=y2; }
  }
  for(let b=0;b<bands.length;b++){
    const a=bands[b][0], bb=bands[b][1];
    if((bb-a)/H>=0.025) continue;
    let tot=0,left=0;
    for(let y=a;y<bb;y++) for(let x=x0;x<x1;x+=2){
      const i=(y*W+x)*4, mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]);
      if(mx-mn>40||mn<235){ tot++; if(x<xl) left++; }
    }
    if(!tot||left/tot<0.7) continue;
    const nextTop=b+1<bands.length?bands[b+1][0]:y1;
    if(b+1<bands.length&&(nextTop-bb)/H<0.008) continue;
    return a/H;
  }
  return null;
}

/* ---------- 項目63：アンカー検出＋動的補正 ----------
   スマホの画面サイズ（アスペクト比・ステータスバー／ナビバーの高さ）が違うと、
   内容の位置が端末ごとに y ±0.01〜0.03 ずれる。1170×2532 想定の固定ボックス
   （OCR_BOX / PITEM_BOXES）だけでは読めないため、各ブロックの実際の位置を
   画像から検出してボックスをずらしてから読む。ブロックごとに独立に補正する
   （003 の 9:16 は一様シフトではなく縦伸縮のため）。
   検出は findSkillLabelTop（項目23）と同じ行プロファイル走査で、新しい依存はない。
   見つからないときは null や空配列を返し、呼び出し側は固定ボックスのまま読む。 */

/* ステータス数字行とパラボ行の位置を検出する。
   x 0.30〜0.85（3列の数字の範囲）、y 0.36〜0.54 を暗画素の行プロファイルで走査する。
   数字行とパラボ行は「上の帯が高さ 0.024H 以上・下の帯が 0.013〜0.025H・隙間
   0.002〜0.010H」のペアで並ぶ。上の帯はラベル＋数字（数字は帯の下部）、下の帯は
   パラボの灰色ピル。上のほうにある名前・選抜試験情報の帯は高さが足りないか
   位置が上すぎる（上端 0.385H 未満）ので弾く。
   数字の上端は別に無彩色の暗い画素だけのプロファイルで取る。ラベル（色文字）や
   グレードアイコンは彩度があるためこのプロファイルには出ず、数字だけの帯になる。
   ラベル＋数字の帯の上端で合わせるとラベルの高さのぶれで 0.001H ほどずれ、
   「1753」→「1733」のような誤読が出るため、数字の上端で合わせる。
   8枚のサンプル＋基準（IMG_5987）で確認：基準の帯は [0.4198,0.4471] と
   [0.4514,0.4692]、数字上端 0.4340。004 は [0.4054,0.4317] と [0.4363,0.4529]、
   数字上端 0.4192。003 は [0.4437,0.4766] と [0.4828,0.5031]、数字上端 0.4609。 */
function findStatusRows(srcC){
  const W=srcC.width,H=srcC.height;
  const d=srcC.getContext('2d').getImageData(0,0,W,H).data;
  const y0=Math.round(H*0.36), y1=Math.round(H*0.54);
  const x0=Math.round(W*0.30), x1=Math.round(W*0.85);
  const prof=new Float32Array(H), profA=new Float32Array(H);
  for(let y=y0;y<y1;y++){
    let s=0,sa=0,n=0;
    for(let x=x0;x<x1;x+=2){
      const i=(y*W+x)*4, mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]), m=(d[i]+d[i+1]+d[i+2])/3;
      if(mx-mn>40||mn<235) s++;
      if(mx-mn<30&&m<185) sa++;   /* 無彩色の暗い画素＝数字（prepColorMask と同じ判定） */
      n++;
    }
    prof[y]=n?s/n:0; profA[y]=n?sa/n:0;
  }
  const bandsOf=p=>{
    const bs=[];
    for(let y=y0;y<y1;y++){
      if(p[y]>0.05){ let y2=y; while(y2<y1&&p[y2]>0.03) y2++; bs.push([y,y2]); y=y2; }
    }
    return bs;
  };
  const bands=bandsOf(prof), bandsA=bandsOf(profA);
  for(let b=0;b+1<bands.length;b++){
    const a=bands[b], c=bands[b+1];
    if(a[0]/H<0.385) continue;
    const gap=(c[0]-a[1])/H, ah=(a[1]-a[0])/H, ch=(c[1]-c[0])/H;
    if(gap<0.002||gap>0.010) continue;
    if(ah<0.024) continue;
    if(ch<0.013||ch>0.025) continue;
    /* 上の帯の中にある無彩色の帯のうち一番高いものが数字行。なければ帯の上端を使う。 */
    let digTop=a[0]/H, digH=0;
    for(const [ta,tb] of bandsA){
      if(ta<a[0]||ta>=a[1]) continue;
      const h=(tb-ta)/H;
      if(h>=0.008&&h>digH){ digH=h; digTop=ta/H; }
    }
    return {stTop:a[0]/H, digTop, pbTop:c[0]/H, pbBot:c[1]/H};
  }
  return null;
}

/* Pアイテムのアイコン行の位置を検出する。アイコン行の上端（割合）の配列を返す（最大2行）。
   x 0.03〜0.95、y 0.46〜スキルカードラベル（なければ 0.74H）までを彩度
   （mx-mn>40）の行プロファイルで走査する。アイコンの上には必ず区分ピル
   （カスタム／Pアイドル／サポート）があり、ピルとアイコンはほぼ接している。
   帯の種類は高さで見分ける。アイコン高さ iconH・ピル高さ pillH は画面幅に
   比例する（1170幅でアイコン 132px・ピル 35px）。
   ・ピルだけの帯（高さ ≦ pillH+0.006）：アイコン上端 ＝ 帯の下端＋0.001
   ・アイコンだけの帯（高さ ≦ iconH+0.006）：アイコン上端 ＝ 帯の上端
   ・ピル＋アイコンがくっついた帯（それより高い）：アイコン上端 ＝ 帯の上端＋pillH＋0.001
   上端が 0.48H 未満の帯はステータスブロックのものなので弾く。
   同じ行の候補（0.01H 以内）は1つにまとめ、アイコン由来を優先する。
   2行目は1行目から 0.10H 以内にあるものだけ採用する（スキルカードの行を拾わないため）。
   8枚のサンプル＋基準で確認：基準は [0.5280] の1行、001 は [0.5157,0.5919]、
   002 は [0.5268,0.6021]、003 は [0.5758] の1行。 */
function findPItemRows(srcC,labelTop){
  const W=srcC.width,H=srcC.height;
  const d=srcC.getContext('2d').getImageData(0,0,W,H).data;
  const y0=Math.round(H*0.46), y1=Math.round(H*Math.min(0.74,(labelTop||0.74)+0.01));
  const x0=Math.round(W*0.03), x1=Math.round(W*0.95);
  const prof=new Float32Array(H);
  for(let y=y0;y<y1;y++){
    let s=0,n=0;
    for(let x=x0;x<x1;x+=2){
      const i=(y*W+x)*4, mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]);
      if(mx-mn>40) s++; n++;
    }
    prof[y]=n?s/n:0;
  }
  const bands=[];
  for(let y=y0;y<y1;y++){
    if(prof[y]>0.05){ let y2=y; while(y2<y1&&prof[y2]>0.03) y2++; bands.push([y,y2]); y=y2; }
  }
  const iconH=132*W/1170/H, pillH=35*W/1170/H;
  const cands=[];
  for(const [a,b] of bands){
    if(a/H<0.48) continue;   /* ステータスブロックの帯 */
    const h=(b-a)/H;
    if(h<0.008) continue;
    if(h<=pillH+0.006) cands.push({top:b/H+0.001,kind:'pill'});
    else if(h<=iconH+0.006) cands.push({top:a/H,kind:'icon'});
    else cands.push({top:a/H+pillH+0.001,kind:'merged'});
  }
  cands.sort((x,y)=>x.top-y.top);
  const rows=[];
  const rank=k=>k==='icon'?0:k==='merged'?1:2;
  for(const c of cands){
    const g=rows.find(r=>Math.abs(c.top-r.top)<=0.01);
    if(g){ if(rank(c.kind)<rank(g.kind)){ g.top=c.top; g.kind=c.kind; } }
    else rows.push({...c});
  }
  const tops=rows.map(r=>r.top);
  if(tops.length>1&&tops[1]-tops[0]>0.10) return [tops[0]];
  return tops.slice(0,2);
}

/* 相談リフレッシュ行の位置を検出する。行の [上端, 下端]（割合）を返す。
   編成スクショの下部（y 0.60〜0.90）を暗画素の行プロファイルで走査する。
   「スキルカード再抽選可能回数」「スキルカード除去可能回数」
   「相談リフレッシュ回数」の3行が、高さ 0.008〜0.025H・隙間 0.004〜0.030H で
   連続して並ぶ。3行目が相談リフレッシュ行。タブバーの行も帯になるが、
   3行の並びのあとに来るので、最初に見つかった3行の並びを採用する。
   並びが見つからなければ null（固定ボックスのまま読む）。
   8枚のサンプルで確認：004 は [0.6933,0.7050]、001 は [0.7038,0.7154]、
   002 は [0.7143,0.7266]、003 は [0.8039,0.8172]。 */
function findRefreshRow(srcC){
  const W=srcC.width,H=srcC.height;
  const d=srcC.getContext('2d').getImageData(0,0,W,H).data;
  const y0=Math.round(H*0.60), y1=Math.round(H*0.90);
  const x0=Math.round(W*0.03), x1=Math.round(W*0.65);
  const prof=new Float32Array(H);
  for(let y=y0;y<y1;y++){
    let s=0,n=0;
    for(let x=x0;x<x1;x+=2){
      const i=(y*W+x)*4, mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]);
      if(mx-mn>40||mn<235) s++; n++;
    }
    prof[y]=n?s/n:0;
  }
  const bands=[];
  for(let y=y0;y<y1;y++){
    if(prof[y]>0.05){ let y2=y; while(y2<y1&&prof[y2]>0.03) y2++; bands.push([y,y2]); y=y2; }
  }
  const cands=bands.filter(([a,b])=>{ const h=(b-a)/H; return h>=0.008&&h<=0.025; });
  for(let i=0;i+2<cands.length;i++){
    const g1=(cands[i+1][0]-cands[i][1])/H, g2=(cands[i+2][0]-cands[i+1][1])/H;
    if(g1>=0.004&&g1<=0.030&&g2>=0.004&&g2<=0.030) return [cands[i+2][0]/H,cands[i+2][1]/H];
  }
  return null;
}

/* ---------- 編成スロット検出・照合 ---------- */
function detectSlots(im){
  const W=im.naturalWidth,H=im.naturalHeight;
  const c=drawToCanvas(im,Math.min(W,1170),Math.round(H*Math.min(1,1170/W)));
  const w=c.width,h=c.height, ctx=c.getContext('2d');
  const d=ctx.getImageData(0,0,w,h).data;
  const mask=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2]; mask[i]=(Math.min(r,g,b)<235)?1:0; }
  const x0=Math.round(w*0.05),x1=Math.round(w*0.65);
  const rowFrac=new Float32Array(h);
  for(let y=0;y<h;y++){ let s=0; for(let x=x0;x<x1;x++) s+=mask[y*w+x]; rowFrac[y]=s/(x1-x0); }
  const bands=[];
  for(let y=0;y<h;y++){
    if(rowFrac[y]>0.45){ let y2=y; while(y2<h&&rowFrac[y2]>0.30) y2++; bands.push([y,y2]); y=y2; }
  }
  const rows=bands.filter(b=>b[1]-b[0]>h*0.04).slice(0,3);
  if(rows.length<3) return null;
  const colFrac=new Float32Array(w);
  for(let x=0;x<w;x++){ let s=0,n=0; for(const [y0,y1] of rows){ for(let y=y0;y<y1;y++){ s+=mask[y*w+x]; n++; } } colFrac[x]=n?s/n:0; }
  const cbands=[];
  for(let x=x0;x<x1;x++){
    if(colFrac[x]>0.45){ let x2=x; while(x2<x1&&colFrac[x2]>0.30) x2++; cbands.push([x,x2]); x=x2; }
  }
  const cols=cbands.filter(b=>b[1]-b[0]>w*0.15).slice(0,2);
  if(cols.length<2) return null;
  const out=[];
  for(const [y0,y1] of rows) for(const [cx0,cx1] of cols) out.push([cx0/w,y0/h,cx1/w,y1/h]);
  return out.length===6?{boxes:out,canvas:c}:null;
}
function decodeFP(b64){
  const bin=atob(b64); const out=new Float32Array(16*9*3);
  for(let i=0;i<bin.length;i++){ const by=bin.charCodeAt(i); out[i*2]=(by>>4)/15; out[i*2+1]=(by&15)/15; }
  return out;
}
const FPDEC={};
function fpOf(id){ if(!FPDEC[id]) FPDEC[id]=decodeFP(FP[id]); return FPDEC[id]; }
function gridFromCanvas(c){
  /* 項目68・69・提案A：canvas の drawImage 縮小をやめ、ImageData から面積重みの
     ボックス平均で 16×9 を作る。ブラウザと Node の縮小カーネル差をなくし、
     スコアを端末間で再現可能にする。Pアイテムの pitemGridFromCanvas（v11・提案3）
     と同じ考え方・同じ精度。切り出し範囲は現行のまま。
     採用しないこと：整数ブロック版、2段階縮小、切り出し範囲の変更。 */
  const w=c.width, h=c.height;
  const d=c.getContext('2d').getImageData(0,0,w,h).data;
  const g=new Float32Array(16*9*3);
  const cw=w/16, ch=h/9;
  for(let sy=0;sy<h;sy++){
    const y0=sy/ch, y1=(sy+1)/ch;
    const oy0=Math.floor(y0), oy1=Math.min(8,Math.floor(y1));
    for(let oy=oy0;oy<=oy1;oy++){
      const wy=Math.min(y1,oy+1)-Math.max(y0,oy);
      if(wy<=0) continue;
      for(let sx=0;sx<w;sx++){
        const x0=sx/cw, x1=(sx+1)/cw;
        const ox0=Math.floor(x0), ox1=Math.min(15,Math.floor(x1));
        for(let ox=ox0;ox<=ox1;ox++){
          const wx=Math.min(x1,ox+1)-Math.max(x0,ox);
          if(wx<=0) continue;
          const wt=wx*wy;
          const si=(sy*w+sx)*4, di=(oy*16+ox)*3;
          g[di]+=d[si]*wt; g[di+1]+=d[si+1]*wt; g[di+2]+=d[si+2]*wt;
        }
      }
    }
  }
  for(let i=0;i<16*9;i++){ g[i*3]=Math.round(g[i*3]/255*15)/15; g[i*3+1]=Math.round(g[i*3+1]/255*15)/15; g[i*3+2]=Math.round(g[i*3+2]/255*15)/15; }
  return g;
}
function bilinearResize(g,sw,sh,tw,th){
  const out=new Float32Array(tw*th*3);
  for(let y=0;y<th;y++) for(let x=0;x<tw;x++){
    const sx=(x+0.5)*sw/tw-0.5, sy=(y+0.5)*sh/th-0.5;
    const x0=Math.max(0,Math.floor(sx)), x1=Math.min(sw-1,x0+1), y0=Math.max(0,Math.floor(sy)), y1=Math.min(sh-1,y0+1);
    const fx=Math.min(1,Math.max(0,sx-x0)), fy=Math.min(1,Math.max(0,sy-y0));
    for(let k=0;k<3;k++){
      const v00=g[(y0*sw+x0)*3+k], v10=g[(y0*sw+x1)*3+k], v01=g[(y1*sw+x0)*3+k], v11=g[(y1*sw+x1)*3+k];
      out[(y*tw+x)*3+k]=(v00*(1-fx)+v10*fx)*(1-fy)+(v01*(1-fx)+v11*fx)*fy;
    }
  }
  return out;
}
function zoomGrid(g,z){
  const sw=16,sh=9, cw=Math.max(4,Math.round(sw*z)), ch=Math.max(3,Math.round(sh*z));
  const x0=Math.round((sw-cw)/2), y0=Math.round((sh-ch)/2);
  const sub=new Float32Array(cw*ch*3);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++) for(let k=0;k<3;k++) sub[(y*cw+x)*3+k]=g[((y0+y)*sw+(x0+x))*3+k];
  return bilinearResize(sub,cw,ch,16,9);
}
function corrRows(a,b,rows,off){
  // a,b: 9x16x3 flat; compare a rows 0..rows-1 with b rows off..off+rows-1
  let sa=0,sb=0,sab=0,na=0,nb=0; const n=rows*16*3;
  for(let y=0;y<rows;y++) for(let x=0;x<16;x++) for(let k=0;k<3;k++){
    const va=a[(y*16+x)*3+k], vb=b[((y+off)*16+x)*3+k];
    sa+=va; sb+=vb;
  }
  const ma=sa/n, mb=sb/n;
  for(let y=0;y<rows;y++) for(let x=0;x<16;x++) for(let k=0;k<3;k++){
    const va=a[(y*16+x)*3+k]-ma, vb=b[((y+off)*16+x)*3+k]-mb;
    sab+=va*vb; na+=va*va; nb+=vb*vb;
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function corrRowsDx(a,b,rows,off,dx){
  /* corrRows に水平シフト dx（指紋グリッドの列数）を加えたもの。
     重なる範囲だけで相関を取り、はみ出す端の列は比較対象から外す。
     項目65：指紋とゲーム内サムネイルの切り取り位置が横に約1列ずれて
     いるスロットがあるため（002-b slot3）。 */
  const x0=Math.max(0,-dx), x1=Math.min(16,16-dx);
  const n=rows*(x1-x0)*3; let sa=0,sb=0;
  for(let y=0;y<rows;y++) for(let x=x0;x<x1;x++) for(let k=0;k<3;k++){
    sa+=a[(y*16+x)*3+k]; sb+=b[((y+off)*16+x+dx)*3+k];
  }
  const ma=sa/n, mb=sb/n;
  let sab=0,na=0,nb=0;
  for(let y=0;y<rows;y++) for(let x=x0;x<x1;x++) for(let k=0;k<3;k++){
    const va=a[(y*16+x)*3+k]-ma, vb=b[((y+off)*16+x+dx)*3+k]-mb;
    sab+=va*vb; na+=va*va; nb+=vb*vb;
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function matchSlotAll(slotCanvas){
  const g=gridFromCanvas(slotCanvas);
  const variants=[g,zoomGrid(g,0.8),zoomGrid(g,0.65)];
  const scored=[];
  for(const id of Object.keys(FP)){
    const f=fpOf(id);
    let best=-1;
    /* 項目65・提案5：水平シフト dx ∈ {-1,0,+1} を試し、最も良い相関を採用する。 */
    for(const v of variants) for(let off=0;off<=4;off+=2) for(const dx of [-1,0,1]) best=Math.max(best,corrRowsDx(v,f,5,off,dx));
    scored.push({id,score:best});
  }
  scored.sort((a,b)=>b.score-a.score);
  return scored;
}

/* ---------- Pアイテム検出・照合 ---------- */
/* 位置は 1170×2532 想定の割合。アイコンのみ（上の区分ピルを含まない）。
   2行×7列＝最大14枠。空き枠は pitemCellFilled で弾く。 */
const PITEM_BOXES=[];
for(let r=0;r<2;r++) for(let k=0;k<7;k++){
  const x0=(42+147*k)/1170, x1=x0+140/1170;
  const y0=r===0?1330/2532:1507/2532, y1=r===0?1472/2532:1654/2532;
  PITEM_BOXES.push([x0,y0,x1,y1]);
}
const PITEM_FPDEC={};
function decodePItemFP(b64){
  const bin=atob(b64); const out=new Float32Array(12*12*3);
  for(let i=0;i<bin.length;i++){ const by=bin.charCodeAt(i); out[i*2]=(by>>4)/15; out[i*2+1]=(by&15)/15; }
  return out;
}
function pitemFpOf(id){ if(!PITEM_FPDEC[id]) PITEM_FPDEC[id]=decodePItemFP(PITEM_FP[id]); return PITEM_FPDEC[id]; }
function pitemGridFromCanvas(c){
  /* 項目64・提案3：canvas の drawImage 縮小をやめ、ImageData から面積重みの
     ボックス平均で 12×12 を作る。ブラウザと Node の縮小カーネル差をなくし、
     スコアを端末間で再現可能にする。切り出しの inset（+6/-12）は現行のまま。
     採用しないこと：整数ブロック版、2段階縮小、切り出し範囲の変更。 */
  const w=c.width, h=c.height;
  const d=c.getContext('2d').getImageData(0,0,w,h).data;
  const g=new Float32Array(12*12*3);
  const cw=w/12, ch=h/12;
  for(let sy=0;sy<h;sy++){
    const y0=sy/ch, y1=(sy+1)/ch;
    const oy0=Math.floor(y0), oy1=Math.min(11,Math.floor(y1));
    for(let oy=oy0;oy<=oy1;oy++){
      const wy=Math.min(y1,oy+1)-Math.max(y0,oy);
      if(wy<=0) continue;
      for(let sx=0;sx<w;sx++){
        const x0=sx/cw, x1=(sx+1)/cw;
        const ox0=Math.floor(x0), ox1=Math.min(11,Math.floor(x1));
        for(let ox=ox0;ox<=ox1;ox++){
          const wx=Math.min(x1,ox+1)-Math.max(x0,ox);
          if(wx<=0) continue;
          const wt=wx*wy;
          const si=(sy*w+sx)*4, di=(oy*12+ox)*3;
          g[di]+=d[si]*wt; g[di+1]+=d[si+1]*wt; g[di+2]+=d[si+2]*wt;
        }
      }
    }
  }
  for(let i=0;i<12*12;i++){ g[i*3]=Math.round(g[i*3]/255*15)/15; g[i*3+1]=Math.round(g[i*3+1]/255*15)/15; g[i*3+2]=Math.round(g[i*3+2]/255*15)/15; }
  return g;
}
function corrTop4(a,b){
  /* 指紋の上4行（上3分の1）だけで相関を取る。「発動済み」の覆いや
     回数バッジは中・下部にあるため、上部だけ絵がそのまま残る。 */
  const n=4*12*3; let sa=0,sb=0;
  for(let y=0;y<4;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){ sa+=a[(y*12+x)*3+k]; sb+=b[(y*12+x)*3+k]; }
  const ma=sa/n, mb=sb/n;
  let sab=0,na=0,nb=0;
  for(let y=0;y<4;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){
    const va=a[(y*12+x)*3+k]-ma, vb=b[(y*12+x)*3+k]-mb;
    sab+=va*vb; na+=va*va; nb+=vb*vb;
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function corrTop6(a,b){
  /* 指紋の上6行で相関を取る。上4行だけだと似た上部を持つ別アイテムと
     区別できない場合（003-a bi3 の 64 ふわふわでもこもこと 230 勝利の1枚+）
     の tie-break に使う。茎・ガラス瓶のある中段まで含む。 */
  const n=6*12*3; let sa=0,sb=0;
  for(let y=0;y<6;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){ sa+=a[(y*12+x)*3+k]; sb+=b[(y*12+x)*3+k]; }
  const ma=sa/n, mb=sb/n;
  let sab=0,na=0,nb=0;
  for(let y=0;y<6;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){
    const va=a[(y*12+x)*3+k]-ma, vb=b[(y*12+x)*3+k]-mb;
    sab+=va*vb; na+=va*va; nb+=vb*vb;
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function corrMask(a,b){
  /* 全12行の相関から回数バッジ部（下4行・右5列）を除いたもの。
     バッジは通常セルでも全行相関を下げるため、「発動済み」の覆い検出には
     バッジ部を除いた差（corrMask - corrTop4）が適している。 */
  let sa=0,sb=0,n=0;
  for(let y=0;y<12;y++) for(let x=0;x<12;x++){
    if(y>=8&&x>=7) continue;
    for(let k=0;k<3;k++){ sa+=a[(y*12+x)*3+k]; sb+=b[(y*12+x)*3+k]; }
    n+=3;
  }
  const ma=sa/n, mb=sb/n;
  let sab=0,na=0,nb=0;
  for(let y=0;y<12;y++) for(let x=0;x<12;x++){
    if(y>=8&&x>=7) continue;
    for(let k=0;k<3;k++){
      const va=a[(y*12+x)*3+k]-ma, vb=b[(y*12+x)*3+k]-mb;
      sab+=va*vb; na+=va*va; nb+=vb*vb;
    }
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function matchPItem(crop){ return matchPItemGrid(pitemGridFromCanvas(crop)); }
function matchPItemGrid(g){
  const scored=[];
  for(const id of Object.keys(PITEM_FP)) scored.push({id,score:corrTop4(g,pitemFpOf(id))});
  scored.sort((a,b)=>b.score-a.score);
  return scored;
}
/* 項目64・提案2：上4行のトップ2の差が 0.05 未満のときだけ、上6行で
   上位8件を並べ替え、最も良いものをトップにする。返り値は上位3件で、
   並べ替えた場合はスコアも上6行のものになる。
   上6行の最良スコアが 0.60 未満のときは、中段が覆われている（発動済み）
   など中段が頼れないため、上4行の結果をそのまま使う。発動済みの判定は
   採用したIDで行う（呼び出し側で pitemUsedUp を呼ぶ）。 */
function matchPItemGridDy(g){
  const t4=matchPItemGrid(g);
  if(t4[0].score-t4[1].score<0.05){
    const re=t4.slice(0,8).map(c=>({id:c.id,score:corrTop6(g,pitemFpOf(c.id))}));
    re.sort((a,b)=>b.score-a.score);
    if(re[0].score>=0.60) return re.slice(0,3);
  }
  return t4.slice(0,3);
}
/* 項目26：全12行の相関（上4行との差で「発動済み」の覆いを検出する） */
function corrFull12(a,b){
  const n=12*12*3; let sa=0,sb=0;
  for(let y=0;y<12;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){ sa+=a[(y*12+x)*3+k]; sb+=b[(y*12+x)*3+k]; }
  const ma=sa/n, mb=sb/n;
  let sab=0,na=0,nb=0;
  for(let y=0;y<12;y++) for(let x=0;x<12;x++) for(let k=0;k<3;k++){
    const va=a[(y*12+x)*3+k]-ma, vb=b[(y*12+x)*3+k]-mb;
    sab+=va*vb; na+=va*va; nb+=vb*vb;
  }
  return (na>0&&nb>0)?sab/Math.sqrt(na*nb):0;
}
function pitemUsedUp(g,id){
  /* 項目64・提案2の測り直し：corrFull12 - corrTop6 では通常セルと発動済みセルが
     重なる（8枚＋基準で実測：通常 +0.01〜-0.31、発動済み -0.10・-0.20）ため
     閾値では分離できない。バッジ部を除いた corrMask との差なら分離できる。
     実測（採用IDで計算）：通常 +0.08〜-0.18、発動済み -0.26（002-a bi5）・
     -0.59（001-a bi4）。閾値 -0.22。 */
  return (corrMask(g,pitemFpOf(id))-corrTop4(g,pitemFpOf(id)))<-0.22;
}
/* 項目64・提案1：dy 走査の刻み。行アンカーで決まったボックスを y 方向に
   ±0.03 ずらして切り出し、最良スコアのものをそのセルの結果とする。 */
const PITEM_DYS=[0,-0.005,0.005,-0.01,0.01,-0.015,0.015,-0.02,0.02,-0.025,0.025,-0.03,0.03];
/* 項目64・提案1・2・4：1セルの照合。dy 走査＋上6行 tie-break＋採用条件を
   まとめたもの。採用されれば {dy,box,sc,g,cands}、されなければ null を返す。
   box は dy 走査で採用した（ずらした）ボックスで、バッジ読みも同じ
   ボックスで読むこと。行アンカーが失敗した行は従来どおり固定ボックスで読む。 */
function matchPItemCell(srcC,box){
  let best=null;
  for(const dy of PITEM_DYS){
    const b2=[box[0],box[1]+dy,box[2],box[3]+dy];
    const x=Math.round(b2[0]*srcC.width)+6, y=Math.round(b2[1]*srcC.height)+6;
    const w2=Math.round((b2[2]-b2[0])*srcC.width)-12, hh=Math.round((b2[3]-b2[1])*srcC.height)-12;
    if(x<0||y<0||x+w2>srcC.width||y+hh>srcC.height) continue;
    const sc=cropCanvas(srcC,x,y,w2,hh);
    const g=pitemGridFromCanvas(sc);
    const cands=matchPItemGridDy(g);
    if(!best||cands[0].score>best.cands[0].score) best={dy,box:b2,sc,g,cands};
  }
  if(!best) return null;
  /* 項目64・提案4：採用条件はベストスコア 0.60 以上かつトップ1と2位の差
     0.01 以上。仕様書の 0.05 では正しい読み取り（003-a bi1 差0.019、
     003-a bi3 差0.021、001-a bi1 差0.028）が脱落し、仕様書自身の検証基準
     （003-a 7/7・001-a 8/8）を満たせないため、0.01 にした。0.01 は
     ほぼ同点（差がほぼ0）の誤採用だけを防ぐ。 */
  const c=best.cands;
  if(c.length<2||c[0].score<0.60||c[0].score-c[1].score<0.01) return null;
  return best;
}
function pitemCellFilled(srcC,box){
  const x=Math.round(box[0]*srcC.width), y=Math.round(box[1]*srcC.height);
  const w=Math.round((box[2]-box[0])*srcC.width), hh=Math.round((box[3]-box[1])*srcC.height);
  const d=cropCanvas(srcC,x,y,w,hh).getContext('2d').getImageData(0,0,w,hh).data;
  let s=0;
  for(let i=0;i<d.length;i+=4){ const mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]); if(mx-mn>40||mn<235) s++; }
  return s/(w*hh)>0.08;
}

/* ---------- Pアイテム表示 ---------- */
const PLAN_JA={free:'フリー',sense:'センス',logic:'ロジック',anomaly:'アノマリー'};
const PITEM_SRCNAME={support:'サポート',pIdol:'Pアイドル',produce:'プロデュース'};
let PITEM_OPTIONS_ALL=null;
function pitemOptionsAll(){
  if(PITEM_OPTIONS_ALL) return PITEM_OPTIONS_ALL;
  const groups={support:[],pIdol:[],produce:[]};
  for(const id of Object.keys(PITEM_INFO)){
    const inf=PITEM_INFO[id];
    groups[inf[3]].push(`<option value="${id}">${inf[0]}（${inf[1]}・${PLAN_JA[inf[2]]}）</option>`);
  }
  PITEM_OPTIONS_ALL=Object.keys(groups).map(k=>`<optgroup label="${PITEM_SRCNAME[k]}">${groups[k].join('')}</optgroup>`).join('');
  return PITEM_OPTIONS_ALL;
}
function pitemOptionsHTML(it){
  let h='';
  (it.cands||[]).slice(0,3).forEach(c=>{
    const inf=PITEM_INFO[c.id];
    h+=`<option value="${c.id}">${inf[0]}（${inf[1]}・確信度 ${c.score.toFixed(2)}）</option>`;
  });
  return h+pitemOptionsAll();
}
/* --- 項目3：ステータスに寄与するPアイテム（付録の対象表 36件）---
   [由来カード, PIEの効果id, PIEの上限]。上限0（上限なし）は残り回数の入力を出さない。
   実際のキー（tr+idx）と上限は core の capList から取る（PIE の値と同じ）。 */
const PITEM_PI={
  '62':['s_card-2-0003','pi_R',0],'63':['s_card-2-0005','pi_R',0],'65':['s_card-2-0008','pi_R',0],'66':['s_card-2-0009','pi_l1',0],
  '67':['s_card-2-0010','pi_l0',0],'68':['s_card-2-0011','pi_l2',0],'91':['s_card-2-0016','pi_gf_good',0],'95':['s_card-2-0018','pi_gf_rev',0],
  '103':['s_card-2-0020','pi_gf_agr',0],'107':['s_card-2-0021','pi_gf_conc',0],'137':['s_card-3-0025','pi_K',0],'183':['s_card-2-0036','pi_gf_agr',0],
  '236':['s_card-3-0051','pi_O',0],'248':['s_card-2-0047','pi_gf_pow',0],'259':['s_card-3-0057','pi_K',2],'260':['s_card-2-0050','pi_gf_blk',0],
  '283':['s_card-2-0052','pi_gf_str',0],'326':['s_card-2-0059','pi_cu',2],'339':['s_card-3-0075','pi_cu',1],'392':['s_card-2-0069','pi_ls0',2],
  '414':['s_card-2-0073','pi_C',1],'453':['s_card-2-0075','pi_G',1],'456':['s_card-2-0076','pi_C',2],'462':['s_card-2-0077','pi_ls1',3],
  '468':['s_card-2-0079','pi_O',1],'471':['s_card-3-0106','pi_cu',1],'472':['s_card-2-0078','pi_E',2],'487':['s_card-3-0099','pi_ch',3],
  '490':['s_card-2-0080','pi_up_pre',3],'495':['s_card-2-0081','pi_up_good',3],'498':['s_card-3-0112','pi_up_agr',2],'499':['s_card-2-0082','pi_up_agr',3],
  '502':['s_card-3-0113','pi_G',4],'503':['s_card-2-0057','pi_G',2],'511':['s_card-3-0122','pi_G',2],'517':['s_card-2-0084','pi_K',1]
};
/* --- 第5版：Pアイテムの表示・自動加算の対象表（項目21・22・25・26）---
   PITEM_DRINK：ドリンク獲得アイテム。tr は発動のきっかけ（'da'/'vo'/'vi'＝対応SPレッスン、'gc'＝カード取得）。
   n は1回の発動でもらえるドリンク本数、cap は fireLimit（0＝上限なし）。
   da は同時に付く直接のダンス加算（びっくり仮装グッズ +20、そっくりワンワン +20、完全制覇でポン +30）。
   無我の境地（370）はドリンク獲得だがトリガー（ステップイベント終了時）が本戦に無いため、対象外とする。
   PITEM_UPGRADE：レッスン終了時の強化（上限なし）。61＝Vo SP、70＝Vi SP。
   PITEM_DIRECT：PIE にない直接のステータス寄与。525＝協力シューティング（相談時 Da+20）。 */
const PITEM_DRINK={
  '64':{tr:'da',n:2,cap:0},'221':{tr:'da',n:1,cap:2},'219':{tr:'vi',n:1,cap:2},'220':{tr:'vo',n:1,cap:2},
  '124':{tr:'gc',n:1,cap:4},'160':{tr:'gc',n:1,cap:4},'340':{tr:'gc',n:1,cap:2,da:20},
  '366':{tr:'gc',n:1,cap:2,da:30},'383':{tr:'gc',n:1,cap:2,da:20}
};
const PITEM_UPGRADE={'61':'vo','70':'vi'};
const PITEM_DIRECT={'525':{a:1,v:20}};
/* --- 第6版：カード取得時の直接ステータス加算（項目27）---
   pi_gfc / pi_acq / pi_ga：カード取得（get+exch）ごとにステータス＋v、上限 cap。
   a はパラメータ（0=Vo,1=Da,2=Vi）。条件のステータス閾値（-vocal-0400 等）は
   無視して無条件で発動するとみなす（ユーザー方針 2026-11-30）。
   340・366・383 はドリンク付きのため PITEM_DRINK に残し、ここには入れない
   （二重加算防止）。副次効果（スキルカードの削除／強化／複製、Pポイント、
   体力）は数えない。直接ステータス加算だけ。 */
const PITEM_GFC={
  '516':{a:0,v:20,cap:3},'332':{a:0,v:30,cap:1},'388':{a:2,v:15,cap:2},
  '322':{a:2,v:30,cap:1},'401':{a:0,v:20,cap:1},'367':{a:2,v:15,cap:1},
  '321':{a:1,v:20,cap:3},'336':{a:2,v:30,cap:1},'325':{a:0,v:30,cap:2},
  '477':{a:0,v:10,cap:2},'397':{a:1,v:35,cap:2},
  '510':{a:0,v:25,cap:2},'524':{a:0,v:5,cap:2}
};
function pitemShown(it){
  if(it.custom) return true;
  if(!it.id) return true;   /* 「それ以外」など未選択は表示する */
  if(it.id===WAPPEN_ID) return true;
  if(PITEM_PI[it.id]) return true;
  if(PITEM_DRINK[it.id]) return true;
  if(PITEM_UPGRADE[it.id]) return true;
  if(PITEM_DIRECT[it.id]) return true;
  if(PITEM_GFC[it.id]) return true;
  return false;
}
function piTarget(it){
  const m=it.id?PITEM_PI[it.id]:null; if(!m||!(m[2]>0)) return null;
  const c=cardById(m[0]); if(!c) return null;
  const e=capList({owned:{[c.id]:4}},c).find(x=>x.tr===m[1]);
  return e?{cid:c.id,cname:c.n,key:e.key,cap:e.cap,a:e.a,v:e.v,tr:e.tr}:null;
}
/* --- 項目16：自動加算 --- */
const WAPPEN_ID='447';   /* H.I.Fワッペン（pitem_00-3-265-0）。カード取得時・fireLimit 20 */
const WAPPEN_MAX=20;
const KIND_DRINK={robo:4,mojya:2};   /* Pドリンク獲得（その他）への加算量 */
const KIND_ID={robo:{1:'568',2:'628',3:'688'},mojya:{1:'572',2:'572',3:'692'}};   /* 色は（黄）。プラン違いは加算量に無関係 */
function kindOf(it){
  const n=(it.id&&PITEM_INFO[it.id])?PITEM_INFO[it.id][0]:'';
  return n.startsWith('花ロボ')?'robo':n.startsWith('花もじゃ')?'mojya':'other';
}
function firstWappen(){ return pitemsState.find(x=>x.id===WAPPEN_ID)||null; }
function pitemAutoTarget(){
  const t={drOther:0,get:0};
  pitemsState.forEach(it=>{ if(it.custom) t.drOther+=KIND_DRINK[kindOf(it)]||0; });
  const w=firstWappen(); if(w&&w.remain>0) t.get+=w.remain;
  return t;
}
/* 前回の加算分を引いてから今回の加算分を入れる（二重加算しない）。手入力分は残る */
function applyPItemAuto(){
  const t=pitemAutoOn?pitemAutoTarget():{drOther:0,get:0};
  for(const k of ['drOther','get']){
    const el=document.querySelector(`[data-fc="${k}"]`); if(!el) continue;
    const cur=Math.max(0,+el.value||0);
    el.value=String(Math.max(0,cur-pitemAuto[k]+t[k]));
    pitemAuto[k]=t[k];
  }
}
function piHTML(it,i,t,inForm){
  return `<div class="pi3">
    <div class="row"><input type="number" data-left="${i}" min="0" max="${t.cap}" value="${Math.max(0,Math.min(t.cap,it.left||0))}"></div>
    ${inForm?'':`<div class="warn">由来カード（${t.cname}）が編成にないため、計算には反映されません。</div>`}</div>`;
}
function renderPItems(){
  const inForm=new Set(slotsState.map(s=>s.id));
  let shown=0;
  const html=pitemsState.map((it,i)=>{
    const inf=it.id?PITEM_INFO[it.id]:null;
    if(!pitemShown(it)) return '';   /* 項目25：計算に寄与しないPアイテムは表示しない（Pアイドル固有もここで弾く） */
    shown++;
    const img=it.img?`<img src="${it.img}" alt="">`:`<div class="ph"></div>`;
    let name, sel='', extra='';
    if(it.custom){
      const k=kindOf(it);
      name=(inf&&k!=='other')?inf[0]:'それ以外';
      sel=`<select data-pcustom="${i}"><option value="mojya">花もじゃ(黄)</option><option value="robo">花ロボ(黄)</option><option value="other">それ以外</option></select>`;
    }else{
      name=inf?inf[0]:'未選択';
      if(!HIDE_CANDIDATE_UI) sel=`<select data-pitem="${i}">${pitemOptionsHTML(it)}</select>`;
    }
    const remainMax=it.id===WAPPEN_ID?WAPPEN_MAX
      :PITEM_DRINK[it.id]&&PITEM_DRINK[it.id].cap>0?PITEM_DRINK[it.id].cap
      :PITEM_GFC[it.id]?PITEM_GFC[it.id].cap
      :PITEM_DIRECT[it.id]?2:null;
    if(remainMax!=null) extra+=`<div class="rm"><input type="number" data-remain="${i}" min="0" max="${remainMax}" value="${it.remain==null?'':it.remain}"></div>`;
    const t=piTarget(it);
    if(t) extra+=piHTML(it,i,t,inForm.has(t.cid));
    return `<div class="pitem"><div class="hd">${img}</div>
    <div class="nm">${name}</div>
    ${sel?`<div class="row">${sel}</div>`:''}${extra}</div>`;
  }).join('');
  $('pitems').innerHTML=(shown?html:'')||'<span class="meta">Pアイテムは読み取れませんでした。</span>';
  document.querySelectorAll('[data-pitem]').forEach(el=>{
    el.value=pitemsState[+el.dataset.pitem].id||'';
    el.addEventListener('change',()=>{
      const it=pitemsState[+el.dataset.pitem]; it.id=el.value||null; it.score=null;
      it.acq=true; it.left=0; it.remain=null;
      pitemAutoOn=true; applyPItemAuto(); renderPItems();
    });
  });
  document.querySelectorAll('[data-pcustom]').forEach(el=>{
    const it0=pitemsState[+el.dataset.pcustom]; el.value=kindOf(it0);
    el.addEventListener('change',()=>{
      const it=pitemsState[+el.dataset.pcustom], k=el.value;
      if(k==='other'){ it.id=null; }
      else{ const f=it.fam&&it.fam[k]; it.id=f?f.id:KIND_ID[k][detectedPlan||+$('planSel').value]; it.score=f?f.score:null; }
      pitemAutoOn=true; applyPItemAuto(); renderPItems();
    });
  });
  document.querySelectorAll('[data-remain]').forEach(el=>{
    const i=+el.dataset.remain;
    el.addEventListener('input',()=>{
      const it=pitemsState[i];
      it.remain=el.value===''?null:Math.max(0,Math.min(+el.max||WAPPEN_MAX,Math.floor(+el.value)||0));
      pitemAutoOn=true; applyPItemAuto();
    });
    el.addEventListener('change',()=>{ const v=pitemsState[i].remain; el.value=v==null?'':String(v); });
  });
  document.querySelectorAll('[data-left]').forEach(el=>{
    const i=+el.dataset.left, max=+el.max;
    el.addEventListener('input',()=>{ pitemsState[i].left=Math.max(0,Math.min(max,Math.floor(+el.value)||0)); });
    el.addEventListener('change',()=>{ el.value=String(pitemsState[i].left); });
  });
}
/* 初期表示（renderSlots の中で renderPItems も呼ぶ） */
renderSlots();

/* ---------- 読み取り実行 ---------- */
$('btnRead').addEventListener('click',async()=>{
  const f1=$('f1').files[0], f2=$('f2').files[0];
  const st=$('ocrStatus');
  st.classList.remove('show','err');
  if(!f1||!f2){ st.textContent='2枚とも選んでください。'; st.classList.add('show','err'); return; }
  $('btnRead').disabled=true;
  try{
    st.textContent='画像を読み込んでいます…';
    shot1=await loadImageFile(f1); shot2=await loadImageFile(f2);
    $('shotPreview').innerHTML='';
    const c1=drawToCanvas(shot1,shot1.naturalWidth,shot1.naturalHeight);
    const w=await getWorker(t=>{st.textContent=t;});
    st.textContent='基本情報の数字を読み取っています…';
    const res={};
    /* 項目63：ステータス・パラボ行のアンカー検出。見つからなければ固定ボックスのまま。
       ステータス数字行は数字の上端（digTop）にボックスの上端を合わせる。
       パラボ行は帯全体を覆うようボックスの高さを広げる（003 のように帯が伸びて
       いるとき、固定の高さだと下端が切れて小数点が欠落するため）。
       ステータス数字は倍率による1桁誤読があるため ocrStatusField（多数決）で読む。 */
    const stRows=findStatusRows(c1);
    const stBox=k=>{ const b=OCR_BOX[k]; if(!stRows) return b; const dy=stRows.digTop-b[1]; return [b[0],b[1]+dy,b[2],b[3]+dy]; };
    const pbBox=k=>{ const b=OCR_BOX[k]; if(!stRows) return b; return [b[0],stRows.pbTop-0.001,b[2],stRows.pbBot+0.001]; };
    for(const key of ['vo','da','vi']) res[key]=await ocrStatusField(w,c1,key,stBox(key));
    for(const key of ['voPb','daPb','viPb']) res[key]=await ocrNumField(w,c1,key,prepColorMask,pbBox(key),/(\d+\.\d)/);
    const setNum=(id,v,min,max)=>{ const el=$(id); if(v==null||v<min||v>max){ el.value=''; mark(el,false); return false; } el.value=String(v); mark(el,true); return true; };
    let ok=true;
    ok=setNum('sel0',res.vo,0,3000)&&ok; ok=setNum('sel1',res.da,0,3000)&&ok; ok=setNum('sel2',res.vi,0,3000)&&ok;
    const setPb=(id,v)=>{ const el=$(id); if(v==null||v<0||v>999){ el.value=''; mark(el,false); return false; } el.value=v.toFixed(1); mark(el,true); return true; };
    ok=setPb('pb0',res.voPb)&&ok; ok=setPb('pb1',res.daPb)&&ok; ok=setPb('pb2',res.viPb)&&ok;
    st.textContent=ok?'基本情報の読み取りが終わりました。赤枠の欄があれば手入力してください。編成の照合をしています…':'一部読み取れませんでした。赤枠の欄を手入力してください。編成の照合をしています…';
    st.textContent+='（読み取り値：Vo '+res.vo+' / Da '+res.da+' / Vi '+res.vi+'、パラボ '+res.voPb+' / '+res.daPb+' / '+res.viPb+'）';
    /* Pアイテム（基本情報スクショから） */
    st.textContent+=' Pアイテムを照合しています…';
    pitemsState=[];
    const labelTop=findSkillLabelTop(c1);   /* 項目23：スキルカード欄より下は読まない */
    /* 項目63：Pアイテム行のアンカー検出。行が見つかれば実アイコン行のボックスで読む。
       ボックスの高さはアイコン高さに合わせる（003 のように縦に伸びているとき、
       固定の高さだとアイコンの下端と残数バッジが切れるため）。
       行が見つからなければ固定の PITEM_BOXES のまま。 */
    const piRows=findPItemRows(c1,labelTop);
    const piIconH=132*c1.width/1170/c1.height;
    const piBoxH=Math.max(0.0561,piIconH+0.004);
    const piBoxes=piRows.length?piRows.flatMap(t=>PITEM_BOXES.slice(0,7).map(b=>[b[0],t-0.0027,b[2],t-0.0027+piBoxH])):PITEM_BOXES;
    let bi=-1;
    for(const box of piBoxes){
      bi++;
      if(bi>=7&&labelTop!=null&&box[3]>=labelTop) continue;   /* 2行目枠がラベルより下にかかる場合 */
      if(!pitemCellFilled(c1,box)) continue;
      const m=matchPItemCell(c1,box);
      if(!m) continue;   /* 項目64：確信度が低いセルは「読めなかった」扱いにし、誤ったIDを出さない */
      const cands=m.cands, g=m.g, sc=m.sc, box2=m.box;
      const it=mkPItem({id:cands[0].id,score:cands[0].score,cands:cands.slice(0,3),bi});
      it.img=sc.toDataURL();
      if(bi===0){
        /* 1行目の左端＝カスタム（花ロボ／花もじゃ）。照合の上位3位以内にいる側のうち、スコアが高い方 */
        it.custom=true;
        const famBest=nm=>cands.find(c=>PITEM_INFO[c.id][0].startsWith(nm))||null;
        it.fam={robo:famBest('花ロボ'),mojya:famBest('花もじゃ')};
        const top3=new Set(cands.slice(0,3).map(c=>c.id));
        const pool=['robo','mojya'].map(k=>[k,it.fam[k]]).filter(([k,f])=>f&&top3.has(f.id)).sort((a,b)=>b[1].score-a[1].score);
        if(pool.length){ it.id=pool[0][1].id; it.score=pool[0][1].score; }
        else{ it.id=null; it.score=cands[0].score; }   /* 「それ以外」 */
      }
      /* 項目26：残発動数の読み取り（カスタム欄は対象外。v4通りの加算）。
         バッジがなければ読めず null になる（手入力）。ワッペンと同じく、読めた数字だけを使う。 */
      if(it.id&&!it.custom){
        const t=piTarget(it);
        if(pitemUsedUp(g,it.id)){ if(t) it.left=0; else it.remain=0; }   /* 「発動済み」＝残り0 */
        else if(it.id===WAPPEN_ID&&!firstWappen()) it.remain=await readRemain(w,c1,box2,WAPPEN_MAX);
        else if(t){ const n=await readRemain(w,c1,box2,t.cap); if(n!=null) it.left=n; }
        else if(PITEM_DRINK[it.id]&&PITEM_DRINK[it.id].cap>0){ const n=await readRemain(w,c1,box2,PITEM_DRINK[it.id].cap); if(n!=null) it.remain=n; }
        else if(PITEM_GFC[it.id]){ const n=await readRemain(w,c1,box2,PITEM_GFC[it.id].cap); if(n!=null) it.remain=n; }
        else if(PITEM_DIRECT[it.id]){ const n=await readRemain(w,c1,box2,2); if(n!=null) it.remain=n; }
      }
      pitemsState.push(it);
    }
    pitemAutoOn=true; applyPItemAuto();
    renderPItems();
    st.textContent+=' Pアイテム '+pitemsState.filter(it=>pitemShown(it)).length+' 枚を照合しました。';
    {const wp=firstWappen(); if(wp) st.textContent+=wp.remain==null?'（H.I.Fワッペンの残発動数は読み取れませんでした。手入力してください）':'（H.I.Fワッペン 残発動数 '+wp.remain+'）';}
    st.textContent+=' 編成の照合をしています…';
    let det=detectSlots(shot2);
    let boxes;
    if(det){ boxes=det.boxes; }
    else{
      const W=shot2.naturalWidth,H=shot2.naturalHeight;
      boxes=[[96,325,405,495],[428,325,738,495],[96,515,405,695],[428,515,738,695],[96,715,405,895],[428,715,738,895]].map(b=>[b[0]/1170,b[1]/2532,b[2]/1170,b[3]/2532]);
      st.textContent+='（カード位置を自動検出できなかったので、1170×2532想定の位置で照合します）';
    }
    const srcC=det?det.canvas:drawToCanvas(shot2,shot2.naturalWidth,shot2.naturalHeight);
    const scaleW=srcC.width/shot2.naturalWidth, scaleH=srcC.height/shot2.naturalHeight;
    const allScores=[];
    for(let i=0;i<6;i++){
      const b=boxes[i];
      const x=Math.round(b[0]*srcC.width)+4, y=Math.round(b[1]*srcC.height)+4;
      const w=Math.round((b[2]-b[0])*srcC.width)-8, hh=Math.round((b[3]-b[1])*srcC.height)-8;
      const sc=cropCanvas(srcC,x,y,w,hh);
      allScores.push(matchSlotAll(sc));
    }
    /* プラン自動判別：スコア投票（各スロットでプランと整合する候補の最良スコアを合計） */
    const votes={1:0,2:0,3:0};
    for(const sc of allScores){
      for(const P of [1,2,3]){
        for(const s of sc){ const p=CARDINFO[s.id].p; if(p===0||p===P){ votes[P]+=s.score; break; } }
      }
    }
    const order=[1,2,3].sort((a,b)=>votes[b]-votes[a]);
    const bestP=order[0], margin=votes[bestP]-votes[order[1]];
    const selPlan=+$('planSel').value;
    if(margin>=0.2){
      detectedPlan=bestP;
      $('planSel').value=String(bestP);   /* 票の差が十分なら、プラン選択を自動で切り替える */
      $('planDetect').textContent=''; $('planDetect').classList.remove('warn'); mark($('planSel'),true);
    }else{
      detectedPlan=null;   /* planSel は現在のまま */
      $('planDetect').textContent='プランの確信度が低いため異なるサポートカードが表示されている可能性があります。正しいプランを選択し「読み取り」を押すと確定できる場合があります。';
      $('planDetect').classList.add('warn'); mark($('planSel'),false);
    }
    const usePlan=detectedPlan||selPlan;
    for(let i=0;i<6;i++){
      /* 項目65・提案6：プラン判別の票の差が 0.2 以上（detectedPlan あり）のとき、
         プランと矛盾する候補をランキングから除外する。除外は「除外」を選ぶ
         （降格ではなく）。票の差が 0.2 未満のときは detectedPlan がなく、
         usePlan はユーザーの選択になる（従来どおり）。
         なお表示は v10 でも既にこの絞り込みをしていたため、表示値は
         提案6だけでは変わらない。v11では各スロットの候補ランキング自体を
         プラン整合なものに置き換え、生のトップ1もプラン整合になるようにした。 */
      const filtered=allScores[i].filter(s=>CARDINFO[s.id].p===0||CARDINFO[s.id].p===usePlan);
      allScores[i]=filtered;
      const cands=filtered.slice(0,3);
      slotsState[i].cands=cands;
      if(cands.length){ slotsState[i].id=cands[0].id; slotsState[i].score=cands[0].score; }
      slotsState[i].lb=4; slotsState[i].used={};
    }
    /* 相談リフレッシュ残り（編成スクショから）。項目63：行を検出してボックスを
       行の中央に合わせる。行が見つからなければ固定ボックスのまま読む。 */
    const rfRow=findRefreshRow(srcC);
    const rfH=OCR_BOX.refresh[3]-OCR_BOX.refresh[1];
    const rfBox=rfRow?[OCR_BOX.refresh[0],(rfRow[0]+rfRow[1]-rfH)/2,OCR_BOX.refresh[2],(rfRow[0]+rfRow[1]+rfH)/2]:OCR_BOX.refresh;
    const rt=await ocrField(w,srcC,'refresh',prepGray,rfBox);
    const rm=rt.match(/(\d+)/); const rv=rm?+rm[1]:null;
    const rel=$('refresh');
    if(rv==null||rv<0){ rel.value=''; mark(rel,false); }
    else { rel.value=String(Math.min(1,rv)); mark(rel,true); }
    syncBdC();
    renderSlots();
    updateFinCntPlan();
    st.textContent+=' 照合が終わりました。カード名と凸、Pアイテム、相談リフレッシュ残りを確認してください。';
  }catch(e){
    st.textContent='読み取りに失敗しました：'+(e&&e.message?e.message:e)+'。手入力でも使えます。';
    st.classList.add('show','err');
  }finally{ $('btnRead').disabled=false; }
});
$('btnDemo').addEventListener('click',()=>{
  $('sel0').value=DEMO.sel[0]; $('sel1').value=DEMO.sel[1]; $('sel2').value=DEMO.sel[2];
  $('pb0').value=DEMO.pb[0].toFixed(1); $('pb1').value=DEMO.pb[1].toFixed(1); $('pb2').value=DEMO.pb[2].toFixed(1);
  $('planSel').value=String(DEMO.plan);
  detectedPlan=null; $('planDetect').textContent=''; $('planDetect').classList.remove('warn'); mark($('planSel'),true);
  slotsState=DEMO.slots.map(mkSlot);
  pitemsState=DEMO.pitems.map(mkPItem);
  pitemAutoOn=true; applyPItemAuto();   /* デモでも花ロボの +4 を入れる（実読み取りと同じ最大値 34750 にするため） */
  syncBdC();
  renderSlots();
  updateFinCntPlan();
  $('ocrStatus').textContent='デモ値を入れました。添付スクショ2枚から確認した値（倉本千奈「空と約束」、Vo 1091 / Da 2336 / Vi 2205、パラボ 23.0 / 60.8 / 49.1、編成6枚すべて4凸、Pアイテムは計算に関係する6枚を表示）です。Pアイテムからの自動加算も入っています（花ロボのPドリンク取得 +4、ふわふわでもこもこのドリンクとピークタイムフラッグの Da+20 はスケジュールに応じて加算）。「評価値を計算」を押してください。';
  $('ocrStatus').classList.add('show'); $('ocrStatus').classList.remove('err');
});

/* ---------- 最大化 ---------- */
const DAYNAME=['1日目','2日目','3日目','4日目','5日目','6日目'];
const ACTLABEL={K:'授業',L:'レッスン',O:'おでかけ',G:'差し入れ',C:'相談'};
/* S.used の組み立て。core の simFinal は S.used[カードID][キー] を「発動済み回数」として読む。
   何も入力しなければ空（＝従来の計算と同一）。値が上限のもの（既定）は入れない。 */
function buildUsed(){
  const used={};
  const inForm=new Set(slotsState.map(s=>s.id));
  /* 項目15：サポカごとの「選抜での発動回数」 */
  slotsState.forEach(s=>{
    if(!s.id) return;
    const m={};
    slotCaps(s).forEach(e=>{ const v=s.used[e.key]; if(v!=null&&v<e.cap) m[e.key]=Math.max(0,Math.floor(v)); else if(v==null&&e.tr==='E') m[e.key]=usedDef(e); /* 項目62：core の既定は cap なので、試験終了後は既定の3を明示して送る */ });
    if(Object.keys(m).length) used[s.id]=m;
  });
  /* 項目3：Pアイテムの残り回数。残り N → used=cap−N。獲得なしは used=cap（既定のまま）。
     由来カードが編成にないものは反映しない */
  pitemsState.forEach(it=>{
    const t=piTarget(it); if(!t||!inForm.has(t.cid)||it.acq===false) return;
    const left=Math.max(0,Math.min(t.cap,Math.floor(+it.left||0)));
    if(left<=0) return;
    const u=t.cap-left, m=used[t.cid]=used[t.cid]||{};
    m[t.key]=m[t.key]!=null?Math.min(m[t.key],u):u;
  });
  return used;
}
function currentS(){
  const S=DEF();
  S.plan=+$('planSel').value;
  S.sel=[+$('sel0').value||0,+$('sel1').value||0,+$('sel2').value||0];
  S.pb=[parseFloat($('pb0').value)||0,parseFloat($('pb1').value)||0,parseFloat($('pb2').value)||0];
  S.star=+$('starFin').value||1335;
  S.fixed=slotsState.map(s=>s.id);
  S.owned=Object.fromEntries(slotsState.map(s=>[s.id,s.lb]));
  S.used=buildUsed();
  S.finCnt=readFinCnt();
  return S;
}
/* 項目21・22・26：Pアイテム由来の通りごとの加算。
   simFinal の finCnt（drOther / up）に足す分と、直接のパラメータ加算（協力シューティング、
   びっくり仮装グッズ等の直接加算つきドリンク）を返す。
   dr/up は探索の各通りごとに、SPレッスンのメインとカード取得回数から決まる。
   残り回数（remain）は項目26のバッジ読み取りで入る。未読（null）は 0 扱い（選抜で発動済みと仮定）。
   上限なしの3件（64・61・70）は「発動済み」（remain=0）のときだけ 0。 */
function schedulePItemExtra(sch,fc){
  const nSp=[0,0,0];
  for(const d of sch) if(d.a==='L'&&d.sp==='sp') nSp[d.m]++;
  const acq=(fc.get||0)+(fc.exch||0);
  let dr=0, up=0; const bonus=[0,0,0];
  const find=id=>pitemsState.find(x=>x.id===id);
  for(const [id,d] of Object.entries(PITEM_DRINK)){
    const it=find(id); if(!it) continue;
    const trig=d.tr==='gc'?acq:nSp[{vo:0,da:1,vi:2}[d.tr]];
    const times=d.cap===0?(it.remain===0?0:trig):Math.min(d.cap,it.remain==null?0:it.remain,trig);
    dr+=times*d.n;
    if(d.da) bonus[1]+=times*d.da;
  }
  for(const [id,m] of Object.entries(PITEM_UPGRADE)){
    const it=find(id); if(!it||it.remain===0) continue;
    up+=nSp[m==='vo'?0:2];
  }
  /* 項目27：カード取得時の直接ステータス加算（pi_gfc / pi_acq / pi_ga）。
     取得回数（get+exch）ごとに＋v、上限と残り回数まで。未読（null）は 0 扱い。 */
  for(const [id,g] of Object.entries(PITEM_GFC)){
    const it=find(id); if(!it) continue;
    const times=Math.min(g.cap,it.remain==null?0:it.remain,acq);
    bonus[g.a]+=times*g.v;
  }
  const d525=find('525');
  if(d525&&d525.remain!=null&&d525.remain>0) bonus[1]+=20;   /* 相談は1日なので1回分 */
  return {dr,up,bonus};
}
/* ---------- 最適スケジュールの編集（項目54） ----------
   計算後のスケジュールを選抜ツールの本戦スケジュール表示（行動セレクト＋
   レッスンの SP／メイン／サブ セレクト）で編集できるようにする。6日目は固定。
   変更のたびに simFinal を1回だけやり直し、評価値を上書き表示する。
   再計算ボタンで最適スケジュールに戻る（編集はリセットされる）。 */
let lastCalc=null;   /* {base, cs, best}：計算時のスナップショット */
function evSummaryHTML(ev,g,p,par,star){
  return `
  <div class="score"><span class="num">${ev}</span><span class="pill">${g[1]}</span></div>
  <div class="stats">
    <div class="st"><div class="k vo">ボーカル</div><div class="v vo">${p[0]}</div></div>
    <div class="st"><div class="k da">ダンス</div><div class="v da">${p[1]}</div></div>
    <div class="st"><div class="k vi">ビジュアル</div><div class="v vi">${p[2]}</div></div>
    <div class="st"><div class="k">パラ合計</div><div class="v">${par}</div></div>
    <div class="st"><div class="k">スター性（入力値）</div><div class="v">${star}</div></div>
  </div>`;
}
const ATCLS=['vo','da','vi']; /* 項目61：属性セレクトの色付け用クラス */
function atOpts(sel){ return [0,1,2].map(m=>`<option value="${m}"${m===sel?' selected':''}>${AT[m]}</option>`).join(''); }
function schEditorHTML(sch){
  return sch.map((d,j)=>{
    const day=DAYNAME[j];
    if(d.a==='K') return `<tr><td>${day}</td><td>授業 <select data-sch="${j}" data-f="m" class="${ATCLS[d.m]}">${atOpts(d.m)}</select></td></tr>`;
    if(d.a==='L') return `<tr><td>${day}</td><td>レッスン <select data-sch="${j}" data-f="sp"><option value="sp"${d.sp==='sp'?' selected':''}>SP</option><option value="n"${d.sp!=='sp'?' selected':''}>通常</option></select><br><select data-sch="${j}" data-f="m" class="${ATCLS[d.m]}">${atOpts(d.m)}</select>メイン／<select data-sch="${j}" data-f="s" class="${ATCLS[d.s]}">${atOpts(d.s)}</select>サブ</td></tr>`;
    if(d.a==='O'||d.a==='G') return `<tr><td>${day}</td><td><select data-sch="${j}" data-f="a"><option value="O"${d.a==='O'?' selected':''}>おでかけ</option><option value="G"${d.a==='G'?' selected':''}>差し入れ</option></select></td></tr>`;
    return `<tr><td>${day}</td><td>${ACTLABEL[d.a]||d.a}</td></tr>`;
  }).join('');
}
function readEditedSch(){
  const sch=lastCalc.best.sch.map(d=>({...d}));
  document.querySelectorAll('#maxOut [data-sch]').forEach(el=>{
    const j=+el.dataset.sch, f=el.dataset.f;
    if(f==='m'||f==='s') sch[j][f]=+el.value; else sch[j][f]=el.value;
  });
  sch.forEach((d,j)=>{
    if(d.a==='L'&&d.s===d.m){ d.s=(d.m+1)%3; const sel=document.querySelector(`#maxOut [data-sch="${j}"][data-f="s"]`); if(sel) sel.value=String(d.s); }
  });
  syncSchColors(); /* 項目61：属性セレクトの色を値に合わせて付け替える */
  return sch;
}
function syncSchColors(){ document.querySelectorAll('#maxOut [data-sch][data-f="m"],#maxOut [data-sch][data-f="s"]').forEach(el=>{ el.className=ATCLS[+el.value]||''; }); }
function recalcEdited(){
  if(!lastCalc) return;
  const {base,cs}=lastCalc;
  const sch=readEditedSch();
  const fc=readFinCnt();
  const ex=schedulePItemExtra(sch,fc);
  fc.drOther+=ex.dr; fc.up+=ex.up;
  const S={...base,finSch:sch,finCnt:fc};
  const r=simFinal(S,cs);
  const p=[0,1,2].map(m=>Math.min(3200,r.p[m]+ex.bonus[m]));
  const par=p[0]+p[1]+p[2];
  const ev=evalV(par,base.star);
  $('evSummary').innerHTML=evSummaryHTML(ev,grade(ev),p,par,base.star);
}
$('btnMax').addEventListener('click',()=>{
  const note=$('maxNote'), out=$('maxOut');
  const ids=slotsState.map(s=>s.id);
  if(ids.some(id=>!id)||new Set(ids).size<6){ out.innerHTML='<p class="warn">編成6枚がそろっていません。2.読み取り結果確認でカードを6枚選んでください。</p>'; return; }
  const cs=ids.map(id=>DATA.cards.find(c=>c.id===id));
  if(cs.some(c=>!c)){ out.innerHTML='<p class="warn">編成に不明なカードがあります。</p>'; return; }
  const badPlan=cs.filter(c=>!(c.p===0||c.p===+$('planSel').value));
  const base=currentS();
  let best=null;
  const sp5opts=['sp','n'];   /* 項目46：5日目のSPは選べることで固定 */
  for(const k1 of [0,1,2])
   for(const m2 of [0,1,2]) for(const s2 of [0,1,2]){ if(s2===m2) continue;
    for(const sp2 of ['sp','n'])
     for(const a3 of ['O','G'])
      for(const k4 of [0,1,2])
       for(const m5 of [0,1,2]) for(const s5 of [0,1,2]){ if(s5===m5) continue;
        for(const sp5v of sp5opts){
          const sch=[{a:'K',m:k1,s:1,sp:'sp'},{a:'L',m:m2,s:s2,sp:sp2},{a:a3,m:0,s:1,sp:'sp'},{a:'K',m:k4,s:1,sp:'sp'},{a:'L',m:m5,s:s5,sp:sp5v},{a:'C',m:0,s:1,sp:'sp'}];
          const fc=readFinCnt();
          const ex=schedulePItemExtra(sch,fc);
          fc.drOther+=ex.dr; fc.up+=ex.up;
          const S={...base,finSch:sch,finCnt:fc};
          const r=simFinal(S,cs);
          const p=[0,1,2].map(m=>Math.min(3200,r.p[m]+ex.bonus[m]));
          const par=p[0]+p[1]+p[2];
          const ev=evalV(par,base.star);
          if(!best||ev>best.ev){ best={ev,par,p,sch,ex}; }
        }}}
  out.innerHTML=`
  <div id="evSummary">${evSummaryHTML(best.ev,grade(best.ev),best.p,best.par,base.star)}</div>
  <h3 style="margin:16px 0 8px">最適スケジュール</h3>
  <table><tr><th>本戦</th><th>行動</th></tr>${schEditorHTML(best.sch)}</table>
  ${badPlan.length?`<p class="warn">注意：${badPlan.map(c=>c.n).join('、')} は現在のプランでは使えないカードです。honsen.html でも探索では無視されます。</p>`:''}`;
  lastCalc={base,cs,best};
  out.querySelectorAll('[data-sch]').forEach(el=>el.addEventListener('change',recalcEdited));
  note.textContent='';
});
