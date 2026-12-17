
let S;const K='hif-calc-v78-state',OK='hif-calc-v1-owned',SKO='hif-calc-v1-saves-owned',SKA='hif-calc-v90-saves-action';let tops=[],stopF=false,tmpFire={};
try{const raw=JSON.parse(localStorage.getItem(K));const ow=raw&&raw.owned;S=normalizeSettings(raw);if(S&&ow)S.owned=ow;/*v87: 古い保存データでも新しいcnt項目のデフォルトが入るよう正規化*/}catch(e){}if(!S||!S.sch||S.sch.length!=26||!S.iid||S.tokun==null||S.star==null)S=DEF();try{const o=JSON.parse(localStorage.getItem(OK));if(o)S.owned=o}catch(e){}if(S.manName==null)S.manName='';if(S.manPlan==null)S.manPlan=baseStats(S).d.p;if(S.manPb==null)S.manPb=[...baseStats(S).pb];if(S.manInit==null)S.manInit=[...baseStats(S).init];if(S.auto==null)S.auto={ev:1,dr:1,ch:1,de:1,up:1,gc:1};
const $=i=>document.getElementById(i),save=()=>{try{localStorage.setItem(K,JSON.stringify(S));localStorage.setItem(OK,JSON.stringify(S.owned))}catch(e){}};
const gp=(p)=>p.split('.').reduce((o,k)=>o[k],S),sp=(p,v)=>{const a=p.split('.'),l=a.pop();a.reduce((o,k)=>o[k],S)[l]=v};
const num=(p,mn,mx,st)=>`<input type=number data-k="${p}" min=${mn} max=${mx}${st?` step=${st}`:''} value="${gp(p)}">`;
const ao=k=>!(S.auto&&S.auto[k]===0);
const info=(t,c)=>`<button type="button" class="info${c?' '+c:''}" aria-label="注釈">i<span class="tip">${t}</span></button>`;
const ICO_ALBUM=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="4" height="4" rx="0.5"/><rect x="13" y="7" width="4" height="4" rx="0.5"/><rect x="7" y="13" width="4" height="4" rx="0.5"/><rect x="13" y="13" width="4" height="4" rx="0.5"/></svg>`;
const ICO_LIST=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="3" height="3" rx="0.5"/><line x1="9" y1="5.5" x2="21" y2="5.5"/><rect x="3" y="10.5" width="3" height="3" rx="0.5"/><line x1="9" y1="12" x2="21" y2="12"/><rect x="3" y="17" width="3" height="3" rx="0.5"/><line x1="9" y1="18.5" x2="21" y2="18.5"/></svg>`;
const ICO_CARDGEAR=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="13" height="16" rx="2"/><line x1="5" y1="8" x2="12" y2="8"/><circle cx="17" cy="16" r="2.2"/><path d="M17 11.6v1.2M17 19.2v1.2M12.6 16h1.2M20.2 16h1.2M13.9 12.9l.85.85M19.25 18.25l.85.85M13.9 19.1l.85-.85M19.25 13.75l.85-.85"/></svg>`;
const ICO_CHART=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="20" x2="21" y2="20"/><rect x="5" y="13" width="3.5" height="7" rx="0.5"/><rect x="10.25" y="9" width="3.5" height="11" rx="0.5"/><rect x="15.5" y="4" width="3.5" height="16" rx="0.5"/></svg>`;
const cc=(k,n,note,kind,mx)=>`<div class=cnt><div class=ct><b>${n}</b><span class=kind>${kind}</span></div><div class=cin><div class=stepwrap><button type=button class=step data-step="-1" data-k="cnt.${k}" data-mx="${mx}">－</button>${num('cnt.'+k,0,mx)}<button type=button class=step data-step="1" data-k="cnt.${k}" data-mx="${mx}">＋</button></div><small class=anote id="an-${k}"></small></div></div>`;
const nst=(k,mx)=>`<div class=stepwrap><button type=button class=step data-step="-1" data-k="${k}" data-mx="${mx}">－</button>${num(k,0,mx)}<button type=button class=step data-step="1" data-k="${k}" data-mx="${mx}">＋</button></div>`; const sel=(p,opts)=>{const isSch=/^sch\.\d+\.(m|s)$/.test(p),ac=isSch?['vo','da','vi'][gp(p)]||'':'';return`<select data-k="${p}"${ac?` class="${ac}"`:''}>${opts.map(([v,t])=>`<option value="${v}"${isSch?` class="${['vo','da','vi'][v]}"`:''}${gp(p)==v?' selected':''}>${t}</option>`).join('')}</select>`};
const AN={L:'公開レッスン',K:'授業',O:'おでかけ',C:'相談',G:'差し入れ',S:'特別指導',R:'休む',E:'試験'};
function build(){const I=idolStats(S),d=I.d,cr=CR[d.cn]||['',''],gr={},BI=baseStats(S).init,BP=baseStats(S).pb,MS=memSum(S);DATA.idols.forEach(x=>(gr[x.cn]=gr[x.cn]||[]).push(x));
 $('s1').innerHTML=`<div class=fields><label class=f-chara>アイドル <select id=chara>${[...Object.keys(gr)].sort((a,b)=>{const ia=CHORDER.indexOf(a),ib=CHORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)}).map(k=>`<option${k==d.cn?' selected':''}>${k}</option>`).join('')}</select></label><label class=f-cost>衣装・Pアイドル <select id=idol>${gr[d.cn].map(x=>`<option value="${x.id}"${x.id==S.iid?' selected':''}>${x.n} / ${x.r}・${PN[x.p]}・${x.fx||'—'}</option>`).join('')}</select></label><div class=tokgrp><label>特訓 ${sel('tokun',[0,1,2,3,4,5,6].map(v=>[v,''+v]))}</label><label>才能開花 ${sel('talent',[0,1,2,3,4].map(v=>[v,''+v]))}</label></div></div><div class=initgrid>${AT.map((a,i)=>{const c=['vo','da','vi'][i];return`<div class=initcard><div class='${c}'>${a}初期値</div><div class='v ${c}'>${I.init[i]}</div><div class='b ${c}'>パラボ</div><div class='b ${c}'>+${I.pb[i].toFixed(1)}%</div></div>`}).join('')}</div>${S.useMan?`<small>手入力の数値を使用中です（カードの計算値：初期値 ${BI.join('/')}／パラボ ${BP.map(v=>v.toFixed(1)).join('/')}）。</small>`:''}<details${S.useMan?' open':''}><summary>アイドルの数値を直接指定 ${info('未収録の衣装や個別の補正を試す場合に使用します。サポート、メモリー、H.I.Fボーナス分は含めずに入力してください。')}</summary><label><input type=checkbox data-k="useMan"${S.useMan?' checked':''}> 手入力の数値で計算する</label>${S.useMan?`<div class=line style="margin-top:8px">プラン ${sel('manPlan',[[1,'センス'],[2,'ロジック'],[3,'アノマリー']])}</div><div><div class=v3h>初期値</div><div class=v3>${AT.map((a,i)=>`<div class=v3c><span class='k ${['vo','da','vi'][i]}'>${a}</span>`+nst('manInit.'+i,999)+`</div>`).join('')}</div></div><div><div class=v3h>パラボ</div><div class=v3>${AT.map((a,i)=>`<div class=v3c><span class='k ${['vo','da','vi'][i]}'>${a}</span><span class=v3in>`+num('manPb.'+i,0,99.9,'0.1')+`<span class=lbl>％</span></span></div>`).join('')}</div></div>`:''}</details>`; $('smem').innerHTML=`${[0,1,2,3].map(s=>`<div class=memrow><b>メモリー${s+1}</b><div class=v3>${AT.map((a,i)=>`<div class=v3c><span class='k ${['vo','da','vi'][i]}'>${a}</span>${sel('mem.'+s+'.'+i,MEMOPTS)}</div>`).join('')}</div></div>`).join('')}`; $('s2').innerHTML=`<div class=seg><button class="tabbtn${S.schTab=='sel'?' on':''}" data-tab="sel">選抜</button><button class="tabbtn${S.schTab=='fin'?' on':''}" data-tab="fin">本戦</button></div><div class=bulk><span class=lbl>一括設定</span><div class=bulkrow><span class=lbl>公開レッスン</span> <span class=bulkgrp>SP <select id=bulkLsp>${[['sp','SP'],['n','通常']].map(([v,t])=>`<option value="${v}"${v==bLsp?' selected':''}>${t}</option>`).join('')}</select></span> <span class=bulkgrp>メイン <select id=bulkLm class=${['vo','da','vi'][bLm]}>${AT.map((x,j)=>`<option value="${j}"${j==bLm?' selected':''} class="${['vo','da','vi'][j]}">${x}</option>`).join('')}</select> サブ <select id=bulkLs class=${['vo','da','vi'][bLs]}>${AT.map((x,j)=>`<option value="${j}"${j==bLs?' selected':''} class="${['vo','da','vi'][j]}">${x}</option>`).join('')}</select></span> <button id=bulkL>反映</button></div><div class=bulkrow><span class=lbl>授業</span> 属性 <select id=bulkKm class=${['vo','da','vi'][bKm]}>${AT.map((x,j)=>`<option value="${j}"${j==bKm?' selected':''} class="${['vo','da','vi'][j]}">${x}</option>`).join('')}</select> <button id=bulkK>反映</button></div></div><div class=sch>${SCH.map((r,i)=>{if(S.schTab=='sel'&&i>=20)return'';if(S.schTab=='fin'&&i<20)return'';const ops=[...r.o.replace('☆','').replace('○','').split('').map(x=>[x,AN[x]]),['R','休む']];
 const a=S.sch[i].a;
 if(r.o=='E')return`<div class=sday><div class=s1><span class=sdl>${r.l}</span>選抜試験${'①②③'[[6,12,19].indexOf(i)]}</div></div>`;
 if(a=='L'){const sub=sel('sch.'+i+'.s',AT.map((x,j)=>[j,x]).filter(([j])=>j!=S.sch[i].m));const spc=sel('sch.'+i+'.sp',[['sp','SP'],['n','通常']]);return`<div class=sday><div class=s1><span class=sdl>${r.l}</span>${sel('sch.'+i+'.a',ops)}${spc}</div><div class=s2><span class=lbl>メイン</span>${sel('sch.'+i+'.m',AT.map((x,j)=>[j,x]))}<span class=lbl>サブ</span>${sub}</div></div>`}
 const msel='LK'.includes(a)?`<span class=lbl>${a=='K'?'属性':'メイン'}</span>${sel('sch.'+i+'.m',AT.map((x,j)=>[j,x]))}`:'';
 return`<div class=sday><div class=s1><span class=sdl>${r.l}</span>${sel('sch.'+i+'.a',ops)}${msel}</div></div>`}).join('')}${S.schTab=='fin'?`<div class=sday><div class=s1><span class=sdl>7日</span>ラウンド1</div></div><div class=sday><div class=s1><span class=sdl>8日</span>インターバル</div></div><div class=sday><div class=s1><span class=sdl>9日</span>ラウンド2</div></div>`:''}</div>`;$('s3').innerHTML=`<div class=line>スター性（直接入力） ${nst('star',1335)} <span class=lbl>/ 1335</span></div>`+`<button id=applyDist1 class=ghost style="margin-bottom:10px">選抜①の割合を全試験に適用</button>`+['①','②','③'].map((x,i)=>`<div><div class=v3h>選抜${x}スコア比率</div><div class=v3>${[0,1,2].map(a=>`<div class=v3c><span class='k ${['vo','da','vi'][a]}'>${AT[a]}</span>`+nst('dist.'+i+'.'+a,100)+`</div>`).join('')}</div></div>`).join(''); $('tabs').innerHTML=[['owned','所持サポカ登録',ICO_ALBUM],['act','プロデュース設定',ICO_LIST],['form','サポカ設定',ICO_CARDGEAR],['res','計算結果',ICO_CHART]].map(([v,n,ic])=>`<button class="tabbtn${S.tab==v?' on':''}" data-mtab="${v}">${ic}<span>${n}</span></button>`).join('');['owned','act','form','res'].forEach(t=>{const e=document.getElementById('p-'+t);if(e)e.style.display=S.tab==t?'':'none'}); renderSaveAct(); build5();
 $('s6').innerHTML=`
<h3>カード取得・交換 ${info('スキルカードの取得数およびその内訳を入力。サポカ札分は自動加算されますが、Pアイテムによるカード獲得の内訳は手動で入力してください。')}</h3><div class=cntgrid>${cc('get','交換以外のカード取得','サポートイベントでスキルカードを獲得できるカード分は自動加算。Pアイテム・インターバル分など','合計',99)}${cc('exch','スキルカード交換（相談）','相談で交換した分のみ','合計',20)}${GFU.filter(([, ,pl])=>!pl||pl===S.plan).map(([k,n])=>cc(k,n,'','内訳',99)).join('')}</div>
<h3>強化・削除 ${info('強化・削除を行う回数と内訳を入力。Pアイテムによる強化・削除は自動加算され、その内訳は最適なものを探索します。')}</h3><div class=cntgrid>${cc('up','スキルカード強化','イベント分など。Pアイテム分は自動加算','合計',30)}${cc('upMen','うち メンタル強化','','内訳',30)}${cc('upAct','うち アクティブ強化','','内訳',30)}${cc('de','スキルカード削除','イベント分など。Pアイテム分は自動加算','合計',30)}${cc('deMen','うち メンタル削除','','内訳',30)}${cc('deAct','うち アクティブ削除','','内訳',30)}</div>
<h3>チェンジ・カスタム ${info('チェンジ・カスタムを行う回数を入力。Pアイテムによるチェンジは自動加算され、基本カードへの振り分けは最適なものを探索します。')}</h3><div class=cntgrid>${cc('ch','チェンジ','イベント分など。Pアイテム分は自動加算','合計',10)}${cc('chBasic','うち 基本カードチェンジ','','内訳',10)}${cc('cu','カスタム','','合計',10)}</div>
<h3>Pドリンク・Pアイテム ${info('Pドリンクの獲得数を入力。サポカPアイテムと差し入れ・お出かけによる獲得は自動加算されます。その他にはカスタムPアイテム・インターバル分の獲得数を入力してください。')}</h3><div class=cntgrid>${cc('bdC','Pドリンク交換（相談）','','合計',30)}${cc('drOther','Pドリンク取得（その他）','主にインターバルでの交換分。Pアイテム分・お出かけ・差し入れ分は自動加算','合計',30)}${cc('itOther','サポートカード以外のPアイテム取得','サポートイベントでPアイテムを獲得できるカード分は自動加算','合計',30)}</div>
<span id=cntwarn class=warn></span>
`;
$('sAuto').innerHTML=`<div class=autobtns><label><input type=checkbox data-auto="all"${(ao('ev')&&ao('gc')&&ao('up')&&ao('de')&&ao('ch')&&ao('dr'))?' checked':''}>サポートカード自身の影響を反映する</label> ${info('ONの場合サポートイベントによるカードの取得や強化、Pアイテムによる札やドリンクの取得等を加味して計算します。')}</div><hr><b>最大／最小パラメータを設定</b><div><div class=v3h>最大値</div><div class=v3>${[0,1,2].map(a=>`<div class=v3c><span class='k ${['vo','da','vi'][a]}'>${AT[a]}</span>`+num('parMax.'+a,0,3200)+`</div>`).join('')}</div></div><div><div class=v3h>最小値</div><div class=v3>${[0,1,2].map(a=>`<div class=v3c><span class='k ${['vo','da','vi'][a]}'>${AT[a]}</span>`+num('parMin.'+a,0,3200)+`</div>`).join('')}</div></div>`}
function pool(){return DATA.cards.filter(c=>planOK(S,c))}
let bLm=0,bLs=1,bLsp='sp',bKm=2,owQ='',owR='',owA=-1,owP=-1,feQ='',feR='',feA=-1,feP=-1,feM='all',feN=20,svON='',svAN='',svMsgAct='',svMsgOwn='';
let barWarn=false;
function barMsg(t){if(barWarn)return;const e=$('barMsg');if(e)e.textContent=t}
/*v86: 固定された未所持カードが許容数（レンタル枠あり=1／なし=0）を超えたとき、下バーに警告し探索・計算ボタンを無効化*/
function updateBarWarn(){const e=$('barMsg');if(!e)return;const ex=new Set(S.excl||[]);const n=(S.fixed||[]).map(id=>DATA.cards.find(c=>c.id==id)).filter(c=>c&&planOK(S,c)&&!ex.has(c.id)&&S.owned[c.id]==null).length;const over=n>(S.rental?1:0);const g=$('goBar'),f=$('calcFix');if(over){barWarn=true;e.textContent='固定された未所持カードが超過しています。';e.classList.add('warn');if(g)g.disabled=true;if(f)f.disabled=true}else if(barWarn){barWarn=false;e.textContent='設定を確認し「編成を探索」を押してください。';e.classList.remove('warn');if(g)g.disabled=false;if(f)f.disabled=false}}
const RU=r=>(r||'').toUpperCase();
function cimg(c,plain){const u=IMG[c.id];if(!u)return '';const img='<img class="ci'+(plain?' plain':'')+'" src="'+u+'" alt="" loading="lazy" onerror="this.remove()">';return plain?img:'<span class=ciw><span class="cib '+['vo','da','vi','as'][c.t]+'"></span>'+img+'</span>'}
function spLabel(c){if(!c.sp)return'';const a=[];if(c.sp&1)a.push('Vo');if(c.sp&2)a.push('Da');if(c.sp&4)a.push('Vi');return a.length==3?'全属性 SP率':a.join('・')+' SP率'}
function ownedList(){const q=owQ;return [...DATA.cards].reverse().filter(c=>(!q||c.n.includes(q))&&(!owR||c.r===owR)&&(owA<0||c.t===owA)&&(owP<0||c.p===owP))}
function renderOwned(){const e=$('owList');if(!e)return;$('owH').textContent='所持サポカ登録（'+Object.keys(S.owned).length+'枚）';$('owH').insertAdjacentHTML('beforeend',' '+info('所持サポートカードを登録できます。探索範囲はここで登録したカードになります。'));const list=ownedList();e.innerHTML=`<div class=owgrid>${list.map(c=>{const v=S.owned[c.id],cur=v==null?'':String(v);return `<div class="ocard ab-${['vo','da','vi','as'][c.t]}"><div class=or1>${cimg(c,1)}<span>${c.n}${c.sp?'<span class=sptag>SP</span>':''}</span></div><div class=or2><span>${RU(c.r)} <span class='${c.t<3?['vo','da','vi'][c.t]:''}'>${AT[c.t]||'アシスト'}</span> ${PN[c.p]}</span></div><div class=owbtns>${[['','未所持'],['0','0凸'],['1','1凸'],['2','2凸'],['3','3凸'],['4','4凸']].map(([val,lab])=>`<button type=button class="owbtn${val===''?' none':''}${cur==val?' on':''}" data-owbtn="${c.id}" data-owval="${val}" aria-pressed="${cur==val}">${lab}</button>`).join('')}</div></div>`}).join('')}</div>`}
function feList(){const q=feQ,fx=new Set(S.fixed||[]),ex=new Set(S.excl||[]);return [...pool()].reverse().filter(c=>(!q||c.n.includes(q))&&(!feR||c.r===feR)&&(feA<0||c.t===feA)&&(feP<0||c.p===feP)&&(feM=='all'||(feM=='fix'?fx.has(c.id):ex.has(c.id))))}
function renderFE(){const e=$('feList');if(!e)return;const list=feList(),fx=new Set(S.fixed||[]),ex=new Set(S.excl||[]),shown=list.slice(0,feN);e.innerHTML=`<div class=fegrid>${shown.map(c=>{return `<div class="ocard ab-${['vo','da','vi','as'][c.t]}"><div class=or1>${cimg(c,1)}<span>${c.n}${c.sp?'<span class=sptag>SP</span>':''}</span></div><div class=or2><span class=lb>${S.owned[c.id]!=null?S.owned[c.id]+'凸':'未所持'}</span> ${RU(c.r)} <span class='${c.t<3?['vo','da','vi'][c.t]:''}'>${AT[c.t]||'アシスト'}</span> ${PN[c.p]}</div><div class=febtns><button data-fix="${c.id}"${fx.has(c.id)?'':' class=ghost'}>固定</button> <button data-exc="${c.id}"${ex.has(c.id)?'':' class=ghost'}>除外</button></div></div>`}).join('')}</div>${list.length>feN?`<div class=line><button id=feMore class=ghost>もっと見る（残り${list.length-feN}件）</button></div>`:''}`}
async function runSearch(onp){stopF=false;tmpFire={};const res=await search(S,onp,()=>stopF);if(res){tops=res;S.sel=0;showTop();out()}return res}

// --- 保存・読み込み (v47) ---
// Named saves: {name:{data,at}} under SKO (owned) / SKA (action settings).
// File format: {type:'hif-owned'|'hif-action-settings',version:1,name,at,data}.
function getSaves(kind){try{const o=JSON.parse(localStorage.getItem(kind=='owned'?SKO:SKA));return o&&typeof o=='object'?o:{}}catch(e){return{}}}
function setSaves(kind,o){try{localStorage.setItem(kind=='owned'?SKO:SKA,JSON.stringify(o))}catch(e){}}
const ACTK=['iid','plan','mem','useMan','manInit','manName','manPlan','manPb','schTab','tokun','talent','star','dist','sch','cnt','auto','parMax','parMin','fixLb'];
function actionData(){const c={};ACTK.forEach(k=>{c[k]=JSON.parse(JSON.stringify(S[k]))});return c}
function applyOwned(owned){
  if(!owned||typeof owned!='object'||Array.isArray(owned))return '所持サポカのデータが正しくありません';
  const o={};
  DATA.cards.forEach(c=>{const v=owned[c.id];o[c.id]=(typeof v=='number'&&v>=0&&v<=4)?Math.floor(v):4});
  S.owned=o;return '';
}
function normalizeSettings(st){
  if(!st||typeof st!='object'||Array.isArray(st))return null;
  const b=DEF(),o={...b};
  ['tab','plan','tokun','talent','star','beam','rental','useMan','manName','manPlan','sel','spec','schTab'].forEach(k=>{if(st[k]!==undefined)o[k]=st[k]});
  if(st.manInit&&typeof st.manInit=='object')o.manInit=[0,1,2].map(i=>+st.manInit[i]||0);
  if(st.manPb&&typeof st.manPb=='object')o.manPb=[0,1,2].map(i=>+st.manPb[i]||0);
  if(Array.isArray(st.mem)&&st.mem.length==4)o.mem=st.mem.map(r=>Array.isArray(r)?[0,1,2].map(i=>+r[i]||0):[7,7,7]);
  if(Array.isArray(st.dist)&&st.dist.length==3)o.dist=st.dist.map(r=>Array.isArray(r)?[0,1,2].map(i=>+r[i]||0):[100,0,0]);
  if(Array.isArray(st.spMin)&&st.spMin.length==3)o.spMin=st.spMin.map(v=>+v||0);
  if(Array.isArray(st.parMax)&&st.parMax.length==3)o.parMax=st.parMax.map(v=>Math.max(0,+v||0));
  if(Array.isArray(st.parMin)&&st.parMin.length==3)o.parMin=st.parMin.map(v=>Math.max(0,+v||0));
  if(st.fixLb&&typeof st.fixLb=='object'&&!Array.isArray(st.fixLb)){const fl={};Object.keys(st.fixLb).forEach(id=>{const v=+st.fixLb[id];if(v>=0&&v<=4)fl[id]=Math.floor(v)});o.fixLb=fl}
  if(st.cnt&&typeof st.cnt=='object')o.cnt={...b.cnt,...st.cnt};
  if(st.auto&&typeof st.auto=='object'){o.auto={ev:1,dr:1,ch:1,de:1,up:1,gc:1}}
  if(Array.isArray(st.sch)&&st.sch.length==26&&st.sch.every(d=>d&&typeof d.a=='string'))o.sch=st.sch;
  if(!['owned','act','form','res'].includes(o.tab))o.tab='act';
  const ids=new Set(DATA.cards.map(c=>c.id));
  o.fixed=Array.isArray(st.fixed)?st.fixed.filter(id=>ids.has(id)):[];
  o.excl=Array.isArray(st.excl)?st.excl.filter(id=>ids.has(id)):[];
  const idol=DATA.idols.find(x=>x.id==st.iid);
  if(idol){o.iid=st.iid;o.plan=(st.plan==1||st.plan==2||st.plan==3)?st.plan:idol.p}
  else{o.iid=b.iid;o.plan=b.plan}
  return o;
}
function applyAction(data){
  if(!data||typeof data!='object'||Array.isArray(data))return '設定のデータが正しくありません';
  if(!Array.isArray(data.sch)||data.sch.length!=26)return '設定のデータが正しくありません';
  const pick={};ACTK.forEach(k=>{if(data[k]!==undefined)pick[k]=data[k]});
  const o=normalizeSettings({...S,...pick});
  if(!o||!o.sch||o.sch.length!=26)return '設定のデータが正しくありません';
  const ow=S.owned,tab=S.tab;S=o;S.owned=ow;S.tab=tab;return '';
}
function saveNamed(kind,name){
  if(!name)return '保存名を入力してください';
  const sv=getSaves(kind);
  sv[name]={data:kind=='owned'?{...S.owned}:actionData(),at:new Date().toISOString()};
  setSaves(kind,sv);return '';
}
function loadNamed(kind,name){
  const sv=getSaves(kind),e=sv[name];
  if(!e||!e.data)return '保存が見つかりませんでした';
  return kind=='owned'?applyOwned(e.data):applyAction(e.data);
}
function deleteNamed(kind,name){const sv=getSaves(kind);delete sv[name];setSaves(kind,sv)}
function exportJSON(kind,name){
  const nm=(name||'').trim()||(kind=='owned'?'hif-owned':'hif-action-settings');
  const data=kind=='owned'?{...S.owned}:actionData();
  const file=(kind=='owned'?'hif-owned-':'hif-action-settings-')+nm.replace(/[\\/:*?"<>|]/g,'_')+'.json';
  return {file,text:JSON.stringify({type:kind=='owned'?'hif-owned':'hif-action-settings',version:1,name:nm,at:new Date().toISOString(),data},null,2)};
}
function downloadFile(file,text){
  try{
    const b=new Blob([text],{type:'application/json'});
    const u=URL.createObjectURL(b);
    const a=document.createElement('a');a.href=u;a.download=file;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);
    return '';
  }catch(e){return 'ファイルの書き出しに失敗しました'}
}
function applyImport(text,kind){
  let j;try{j=JSON.parse(text)}catch(e){return 'ファイルがJSONとして読めませんでした'}
  const want=kind=='owned'?'hif-owned':'hif-action-settings';
  if(!j||j.type!==want)return 'このファイルは'+(kind=='owned'?'所持サポカ':'プロデュース設定')+'用ではありません（'+(j&&j.type?j.type:'不明な形式')+'）';
  if(j.version!==1)return '対応していないファイルの版です（version '+j.version+'）';
  return kind=='owned'?applyOwned(j.data):applyAction(j.data);
}
function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function saveList(kind){
  const sv=getSaves(kind);
  const names=Object.keys(sv).sort();
  if(!names.length)return '<p class=hint>保存はまだありません。</p>';
  return '<table>'+names.map(n=>{
    const at=sv[n].at?new Date(sv[n].at):null;
    const d=at&&!isNaN(at)?`${at.getFullYear()}/${at.getMonth()+1}/${at.getDate()} ${String(at.getHours()).padStart(2,'0')}:${String(at.getMinutes()).padStart(2,'0')}`:'';
    return `<tr><td>${escHtml(n)}</td><td class=lbl>${d}</td><td><button class=ghost data-load-${kind}="${escHtml(n)}">読み込み</button> <button class=ghost data-del-${kind}="${escHtml(n)}">削除</button></td></tr>`;
  }).join('')+'</table>';
}
function renderSaveOwn(){
  const e=$('s8o');if(!e)return;
  e.innerHTML=`<div class=line><input id=svON type=text placeholder="保存名（例：2024-05-16時点）" value="${escHtml(svON)}" style="flex:1;min-width:160px"><button id=svOwnedGo>ブラウザに保存</button></div>${saveList('owned')}<div class=line><button id=expOwned>ファイルに書き出し</button><button id=impOwned class=ghost>ファイルから読み込み</button><input id=impOwnedFile type=file accept=".json,application/json" style="display:none"></div>${svMsgOwn?`<p class=hint>${escHtml(svMsgOwn)}</p>`:''}`;
}
function renderSaveAct(){
  const e=$('s8a');if(!e)return;
  e.innerHTML=`<div class=line><input id=svAN type=text placeholder="保存名（例：センス咲季・VoVi）" value="${escHtml(svAN)}" style="flex:1;min-width:160px"><button id=svActGo>ブラウザに保存</button></div>${saveList('action')}<div class=line><button id=expAct>ファイルに書き出し</button><button id=impAct class=ghost>ファイルから読み込み</button><input id=impActFile type=file accept=".json,application/json" style="display:none"></div>${svMsgAct?`<p class=hint>${escHtml(svMsgAct)}</p>`:''}`;
}
function build5(){const P=pool();
 const fx=S.fixed||[],ex=new Set(S.excl||[]);
 const badFx=fx.filter(id=>{const c=DATA.cards.find(x=>x.id==id);return !c||!planOK(S,c)||ex.has(id)}).length;
 $('s4').innerHTML=`<div class=bulk><span class=lbl>母集団 ${PN[S.plan]}＋フリー ${P.length}枚</span> ${sel('rental',[[1,'レンタル枠あり(完凸)'],[0,'レンタル枠なし']])}<span class=lbl>探索精度</span>${num('beam',10,2000)}</div>`+
 `<h3>編成条件</h3><div class=line><span class=lbl>SP率アップの最低枚数</span> <span class=bulkgrp><span class=vo>Vo</span>${sel('spMin.0',[[0,'0枚'],[1,'1枚'],[2,'2枚'],[3,'3枚']])} <span class=da>Da</span>${sel('spMin.1',[[0,'0枚'],[1,'1枚'],[2,'2枚'],[3,'3枚']])} <span class=vi>Vi</span>${sel('spMin.2',[[0,'0枚'],[1,'1枚'],[2,'2枚'],[3,'3枚']])}</span></div>`+
 `<div class=line style="margin:20px 0 10px"><h3 style="margin:0">固定するサポート ${fx.length} / 6枚</h3>${fx.length?'<button id=clearFix class=ghost style="margin-left:auto">すべて解除</button>':''}</div><div class=fixgrid>${[0,1,2,3,4,5].map(i=>{const id=fx[i],c=id?DATA.cards.find(x=>x.id==id):null;return `<div class="fixslot${c?' ab-'+['vo','da','vi','as'][c.t]:''}">${c?`<div class=fx1>${cimg(c,1)}<select data-fixlb="${c.id}">${[0,1,2,3,4].map(v=>`<option value="${v}"${(S.fixLb&&S.fixLb[c.id]!=null?S.fixLb[c.id]:(S.owned[c.id]!=null?S.owned[c.id]:4))==v?' selected':''}>${v}凸</option>`).join('')}</select></div><b>${c.n}${c.sp?'<span class=sptag>SP</span>':''}</b><span class=lbl>${RU(c.r)} ${AT[c.t]||'アシスト'} ${PN[c.p]}</span><button class=ghost data-unfix="${c.id}" title="固定を解除" style="position:absolute;top:4px;right:4px;padding:2px 7px;line-height:1.2">×</button>`:'自動で選択'}</div>`}).join('')}</div>${badFx?`<p class=warn>固定のうち ${badFx}枚 は現在のプランでは使えないため、探索では無視されます。</p>`:''}`;
 $('s4b').innerHTML=`<div class=line><select id=owR>${[['','レア度'],['R','R'],['Sr','SR'],['Ssr','SSR']].map(([val,lab])=>`<option value="${val}"${owR==val?' selected':''}>${lab}</option>`).join('')}</select><select id=owA>${[[-1,'属性'],[0,'Vo'],[1,'Da'],[2,'Vi'],[3,'アシスト']].map(([val,lab])=>`<option value="${val}"${owA==val?' selected':''}>${lab}</option>`).join('')}</select><select id=owP>${[[-1,'プラン'],[0,'フリー'],[1,'センス'],[2,'ロジック'],[3,'アノマリー']].map(([val,lab])=>`<option value="${val}"${owP==val?' selected':''}>${lab}</option>`).join('')}</select></div><div class=line><input id=owQ type=search placeholder="カード名で検索" value="${owQ}"></div><div id=owList></div>`;
 renderOwned();
 $('s4c').innerHTML=`<div class=line><select id=feM>${[['all','すべて表示'],['fix','固定のみ'],['exc','除外のみ']].map(([val,lab])=>`<option value="${val}"${feM==val?' selected':''}>${lab}</option>`).join('')}</select><button id=clearFE class=ghost style="margin-left:auto">固定・除外を解除</button></div><div class=line><select id=feR>${[['','レア度'],['R','R'],['Sr','SR'],['Ssr','SSR']].map(([val,lab])=>`<option value="${val}"${feR==val?' selected':''}>${lab}</option>`).join('')}</select><select id=feA>${[[-1,'属性'],[0,'Vo'],[1,'Da'],[2,'Vi'],[3,'アシスト']].map(([val,lab])=>`<option value="${val}"${feA==val?' selected':''}>${lab}</option>`).join('')}</select><select id=feP>${[[-1,'プラン'],[0,'フリー'],[1,'センス'],[2,'ロジック'],[3,'アノマリー']].map(([val,lab])=>`<option value="${val}"${feP==val?' selected':''}>${lab}</option>`).join('')}</select></div><div class=line><input id=feQ type=search placeholder="カード名で検索" value="${feQ}"></div><div id=feList></div>`;
 renderFE();renderSaveOwn();}
function cur(){return tops[S.sel]?tops[S.sel].cs:[]}
function out(){
 updateBarWarn();const cw=$('cntwarn');if(cw){const C=S.cnt||{},FX=(S.fixed||[]).map(id=>DATA.cards.find(c=>c.id==id)).filter(Boolean),AF=evgc(FX,undefined,S),DA=drAuto(S,FX),CA=chAuto(S,FX),DE=deAuto(S,FX),UP=upAuto(S,FX),GC=gcAuto(S,FX),SEA=seAuto(S,FX),acq=(C.get||0)+(C.exch||0)+AF.gc+GC,ws=[];GFU.filter(([, ,pl])=>!pl||pl===S.plan).forEach(([k,n])=>{if((C[k]||0)+AF[k]>acq)ws.push(n+'が合計（'+acq+'）を超えています')});const setAn=(k,v)=>{const e=$('an-'+k);if(e)e.textContent=v?('自動加算 +'+v):'';};setAn('get',AF.gc+GC);GFU.forEach(([k])=>setAn(k,AF[k]));setAn('drOther',DA);setAn('ch',CA+SEA.ch);setAn('chBasic',SEA.ch);setAn('up',UP+SEA.up);setAn('de',DE+SEA.de);if((C.upMen||0)>(C.up||0))ws.push('うち メンタル強化が合計を超えています');if((C.upAct||0)>(C.up||0))ws.push('うち アクティブ強化が合計を超えています');if((C.deMen||0)>(C.de||0))ws.push('うち メンタル削除が合計を超えています');if((C.deAct||0)>(C.de||0))ws.push('うち アクティブ削除が合計を超えています');if((C.chBasic||0)>(C.ch||0))ws.push('うち 基本カードチェンジが合計を超えています');cw.textContent=ws.length?'警告: '+ws.join('／')+'（合計の回数に切り捨てて計算します）':''}
showTop()}
/*v100: 内訳行の並び（Pアイテム効果→サポートイベント→それ以外）と、サポートイベント③のチェックボックス*/
function abGrp(tr){return tr.indexOf('pi_')===0?0:tr==='EV'?1:2}
function abRowHtml(y,c,bG){return y.pct?`<div class=ab>${trigLabel(y.tr,c.id)}：<span class='${['vo','da','vi'][y.a]}'>${AT[y.a]}+${y.v}%</span>（${bG[y.a]>=0?'+':''}${bG[y.a]}）</div>`:((y.tr=='I'||y.tr=='EV')?`<div class=ab>${trigLabel(y.tr,c.id)}：<span class='${['vo','da','vi'][y.a]}'>${AT[y.a]}+${y.tot}</span>${y.n>1?`（${y.v}×${y.n}回）`:''}</div>`:`<div class=ab>${trigLabel(y.tr,c.id)}：<span class='${['vo','da','vi'][y.a]}'>${AT[y.a]}+${y.tot}</span>（${y.v}×<input type=number class=tmpf data-tf="${c.id}|${y.tr}|${y.idx}" value="${tmpFire[c.id+'|'+y.tr+'|'+y.idx]!=null?tmpFire[c.id+'|'+y.tr+'|'+y.idx]:y.n}" min=0>回）</div>`)}
function se3Checked(id){if(S&&S.auto&&S.auto.ev===0)return false;return tmpFire['se|'+id]!==0}
function se3Row(c){if(!SEITEM[c.id])return '';const off=S&&S.auto&&S.auto.ev===0;return `<div class=ab><label>サポートイベント（強化/チェンジ/削除）：<input type=checkbox data-se3="${c.id}"${se3Checked(c.id)?' checked':''}${off?' disabled':''}></label></div>`}
function abRows(c,ab,bG){const ord=[...ab].sort((a,b)=>abGrp(a.tr)-abGrp(b.tr));const rows=ord.map(y=>abRowHtml(y,c,bG));const s3=se3Row(c);if(s3){const pos=ord.findIndex(y=>y.tr==='EV');if(pos>=0)rows.splice(pos+1,0,s3);else rows.unshift(s3)}return rows.join('')}
function showTop(){const e=$('tops');if(!e)return;if(!tops.length){e.innerHTML='<p class=hint>まだ探索結果がありません。「編成を探索」または「固定6枚で計算」を押してください。</p>';return}
const fmtD=d=>[0,1,2].map(a=>`<span class='${['vo','da','vi'][a]}'>${AT[a]}${d[a]>=0?'+':''}${d[a]}</span>`).join(' ');
e.innerHTML=`<h3>探索結果（上位${tops.length}件） ${info('各アビリティの発動回数やサポートイベント③の発生を調整すると、すぐに再計算して表示します。ここで調整した数は次回の探索には引き継がれません。')}</h3><div class=topgrid>${tops.map((x,i)=>{const cs=x.cs,det=[];const full=sim(S,cs,det,tmpFire,x.rent),open=i==S.sel;return`<details class=topcard${open?' open':''}><summary data-r="${i}"><span>${i+1}位</span> <span class=ev>${full.tot}</span> <span class=lbl>パラ合計 ${full.par}</span></summary>${open?`<div class=score><span class=num>${full.tot}</span><span class=pill>${grade(full.tot)[1]}</span></div><div class=stats>${[0,1,2].map(i=>`<div class=st><div class='k ${['vo','da','vi'][i]}'>${AT[i]}</div><div class='v ${['vo','da','vi'][i]}'>${full.p[i]}</div></div>`).join('')}<div class=st><div class=k>合計</div><div class=v>${full.par}</div></div><div class=st><div class=k>スター性</div><div class=v>${full.star}<span class=lbl> /1335</span></div></div></div>${full.deSplit&&full.deSplit.tot>0?`<div class=line>削除の内訳（Pアイテム分）： ${full.deSplit.spec?`指定 メンタル×${full.deSplit.k} ／ アクティブ×${full.deSplit.sel-full.deSplit.k}`:'指定なし'}${full.deSplit.trb?`、トラブル×${full.deSplit.trb}`:''}</div>`:''}${full.upSplit&&full.upSplit.tot>0?`<div class=line>強化の内訳（Pアイテム分）： ${full.upSplit.spec?`指定 メンタル×${full.upSplit.k} ／ アクティブ×${full.upSplit.tot-full.upSplit.k}`:'指定なし'}</div>`:''}${full.chSplit&&full.chSplit.tot>0?`<div class=line>チェンジの内訳（Pアイテム分）： ${full.chSplit.spec?`基本×${full.chSplit.k} ／ それ以外×${full.chSplit.tot-full.chSplit.k}`:'指定なし'}</div>`:''}<div class=tgrid>${cs.map((c,ci)=>{const wo=sim(S,cs.filter(y=>y!=c),null,tmpFire,c.id===x.rent?null:x.rent),d=[0,1,2].map(a=>full.p[a]-wo.p[a]),tot=d[0]+d[1]+d[2],ab=(det[ci]||{ab:[],direct:[0,0,0]}).ab,dir=det[ci].direct,bG=(c.eff.B&&c.eff.B.length)?(()=>{const m=cs.slice();m[ci]={...c,eff:{...c.eff,B:[]},effLb:c.effLb?c.effLb.map(f=>({...f,B:[]})):undefined};const nb=sim(S,m,null,tmpFire,x.rent);return[0,1,2].map(a=>full.p[a]-nb.p[a])})():[0,0,0],res=[0,1,2].map(a=>d[a]-dir[a]-bG[a]);return`<div class=trow>${c.id===x.rent?'<span class=renttag>レンタル</span>':''}<div class=tn>${cimg(c)}${c.n}${c.sp?'<span class=sptag>SP</span>':''} <span class=lbl>${RU(c.r)} ${AT[c.t]||'アシスト'} ${(c.id===x.rent?4:(S.owned[c.id]!=null?S.owned[c.id]:4))}凸</span></div><div class=tc>寄与 ${tot>=0?'+':''}${tot}（${fmtD(d)}）</div>${res.some(v=>v!=0)?`<div class=ab>間接分：${fmtD(res)}</div>`:''}${abRows(c,ab,bG)}${!ab.length&&tot==0?`<div class=ab>この条件ではステータス上昇なし</div>`:''}</div>`}).join('')}</div>`:`<div class=tgrid></div>`}<div class=line><button class=ghost data-regfix="${i}">結果の6枚を固定に登録</button></div></details>`}).join('')}</div>`}
/*v66: 臨時補正の自動連動。同じトリガーの補正を、同じ編成の他のサポカにも適用する。v67: 効果番号（idx）はカードごとの位置番号で同じトリガーでも違うことがあるため、判定はトリガーのみ（例：デ、デートのお誘い！？の L0s は idx 2、お嬢様、失礼いたしますの L0s は idx 1）。
対象は編成全体で1つの回数になるトリガー（dr/ch/de/up・レッスン系・gf_*）。Pアイテム効果（pi_*）は対象外。*/
function isPropTr(tr){
  if(tr=='dr'||tr=='ch'||tr=='de'||tr=='up'||tr=='de_men'||tr=='de_act'||tr=='up_men'||tr=='up_act'||tr=='ch_basic'||tr=='K'||tr=='Lc')return true;
  if(tr.startsWith('gf_'))return true;
  if(/^L[012][sn*]$/.test(tr))return true;
  return false;
}
function propTmp(tf,v,df,self){
  const p=(tf||'').split('|');if(p.length<3)return;const tr=p[1];
  if(!isPropTr(tr))return;
  const del=isNaN(v)||v<0||(df!=null&&v==+df);
  document.querySelectorAll('#tops .tmpf').forEach(inp=>{
    if(inp===self)return;
    const q=(inp.dataset.tf||'').split('|');if(q.length<3||q[1]!=tr)return;
    if(del){delete tmpFire[inp.dataset.tf];inp.value=self.value;}
    else{const nv=Math.floor(v);tmpFire[inp.dataset.tf]=nv;inp.value=nv;}
  });
}
// Tooltip: show above by default; if the tooltip would extend above
// the bottom of the sticky tabs bar (hidden behind the tabs / clipped
// by the viewport top), flip it below so it stays fully visible.
/*v91: 注釈ボックスが画面の左右に見切れないよう、左右の位置をずらす量（px、left:0 基準）を返す。右端が画面右端-m を超えたら左へ、左端が m 未満なら右へ。幅が収まらないときは左端を優先*/
function tipShift(l,r,vw,m){m=m||8;let d=0;if(r>vw-m)d=-(r-(vw-m));if(l+d<m)d=m-l;return d}
function flipTip(b){const tip=b.querySelector('.tip');if(!tip)return;tip.style.left='';tip.style.top='';tip.style.display='block';const br=b.getBoundingClientRect();let r=tip.getBoundingClientRect();const vw=document.documentElement.clientWidth||window.innerWidth||0;let left=br.left;if(vw){const d=tipShift(left,left+r.width,vw);left+=d}const tb=document.getElementById('tabs');const tbb=tb?tb.getBoundingClientRect().bottom:0;let top=br.top-r.height-6;if(top<tbb+4)top=br.bottom+6;tip.style.left=left+'px';tip.style.top=top+'px';tip.style.display='';}
function reTip(){const b=document.querySelector('.info:hover,.info:focus');if(b)flipTip(b)}
window.addEventListener('scroll',reTip,{passive:true});window.addEventListener('resize',reTip);
document.addEventListener('mouseover',ev=>{const b=ev.target.closest&&ev.target.closest('.info');if(b)flipTip(b)});
document.addEventListener('focusin',ev=>{const b=ev.target.closest&&ev.target.closest('.info');if(b)flipTip(b)});
document.addEventListener('input',ev=>{const t=ev.target,k=t.dataset.k;let rb=0;
/*v101: ③チェックボックスの input では何もしない（ここで out() すると結果一覧が作り直され、チェックボックスの要素が消えて後続の change が document に届かなくなるため。状態の記録と再計算は change で行う）*/
 if(t.dataset&&t.dataset.se3)return;
 if(t.classList&&t.classList.contains('tmpf')){const tf=t.dataset.tf,v=+t.value,df=t.dataset.def;if(isNaN(v)||v<0)delete tmpFire[tf];else if(df!=null&&v==+df)delete tmpFire[tf];else tmpFire[tf]=Math.floor(v);propTmp(tf,v,df,t);return}
 if(t.id=='owQ'){owQ=t.value;renderOwned();return}
 if(t.id=='feQ'){feQ=t.value;feN=20;renderFE();return}
 if(t.id=='svON'){svON=t.value;return}
 if(t.id=='svAN'){svAN=t.value;return}
 if(t.id=='bulkLm'){bLm=+t.value;t.className=['vo','da','vi'][bLm]||''}if(t.id=='bulkLs'){bLs=+t.value;t.className=['vo','da','vi'][bLs]||''}if(t.id=='bulkLsp')bLsp=t.value;if(t.id=='bulkKm'){bKm=+t.value;t.className=['vo','da','vi'][bKm]||''}
 if(k){const v=t.type=='checkbox'?(t.checked?1:0):t.type=='number'?+t.value:(isNaN(t.value)||t.value===''?t.value:+t.value);sp(k,v);if(k=='plan'){tops=[];tmpFire={};rb=1}if(/^auto\./.test(k)){tops=[];tmpFire={};rb=1}if(k=='rental')rb=1;if(/^spMin\./.test(k))rb=1;if(/^parMax\./.test(k)||/^parMin\./.test(k)){tops=[];tmpFire={}}if(k=='tokun'||k=='talent')rb=3;if(/^mem\./.test(k))rb=3;if(k=='useMan'){if(v==1){const B=baseStats(S);S.manInit=[...B.init];S.manPb=[...B.pb];S.manPlan=B.d.p;S.manName=B.d.n;S.plan=B.d.p}else{S.plan=baseStats(S).d.p}tops=[];tmpFire={};rb=3}if(k=='manPlan'){S.plan=v;tops=[];tmpFire={};rb=3}if(/^sch\.\d+\.a$/.test(k))rb=2;if(/^sch\.\d+\.m$/.test(k)){const ii=+k.split('.')[1];if(S.sch[ii].s==S.sch[ii].m)S.sch[ii].s=(S.sch[ii].m+1)%3;rb=2}}

 if(t.id=='chara'){const cs2=DATA.idols.filter(x=>x.cn==t.value);S.iid=(cs2.find(x=>x.id==S.iid)||cs2[0]).id;S.plan=idolStats(S).d.p;tops=[];tmpFire={};build();}else if(t.id=='idol'){S.iid=t.value;S.plan=idolStats(S).d.p;tops=[];tmpFire={};build();}else if(rb==3){build()}else if(rb==2){const y=scrollY;build();scrollTo(0,y)}else if(rb==1){build5()}
 save();out()});
document.addEventListener('change',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('tmpf')){const y=scrollY;out();scrollTo(0,y);return}if(t.dataset&&t.dataset.se3){const id=t.dataset.se3;if(t.checked)delete tmpFire['se|'+id];else tmpFire['se|'+id]=0;const y=scrollY;out();scrollTo(0,y);return}if(t.id=='owR'){owR=t.value;renderOwned();return}if(t.id=='owA'){owA=+t.value;renderOwned();return}if(t.id=='owP'){owP=+t.value;renderOwned();return}if(t.id=='feR'){feR=t.value;feN=20;renderFE();return}if(t.id=='feA'){feA=+t.value;feN=20;renderFE();return}if(t.id=='feP'){feP=+t.value;feN=20;renderFE();return}if(t.id=='feM'){feM=t.value;feN=20;renderFE();return}if(t.dataset.fixlb){const id=t.dataset.fixlb,v=+t.value;S.fixLb=S.fixLb||{};const def=S.owned[id]!=null?S.owned[id]:4;if(v===def)delete S.fixLb[id];else S.fixLb[id]=v;tops=[];tmpFire={};save();out();return}
if(t.id=='impOwnedFile'||t.id=='impActFile'){const f=t.files&&t.files[0];if(!f)return;const kind=t.id=='impOwnedFile'?'owned':'action';const setM=m=>{if(kind=='owned')svMsgOwn=m;else svMsgAct=m},rn=()=>kind=='owned'?renderSaveOwn():renderSaveAct();const rd=new FileReader();rd.onload=()=>{const err=applyImport(String(rd.result),kind);setM(err||('ファイルから'+(kind=='owned'?'所持サポカ登録':'プロデュース設定')+'を読み込みました'));if(!err){save();if(kind=='owned')build5();else build();out()}rn()};rd.onerror=()=>{setM('ファイルの読み込みに失敗しました');rn()};rd.readAsText(f);t.value='';return}
if(t.dataset.k&&/^(plan|rental)$/.test(t.dataset.k)){build5();out()}});
document.addEventListener('click',async ev=>{const t=ev.target;if(t.dataset&&t.dataset.owbtn){const id=t.dataset.owbtn,v=t.dataset.owval;if(v==='')delete S.owned[id];else S.owned[id]=+v;const card=t.closest('.ocard');if(card)card.querySelectorAll('.owbtn').forEach(b=>{const on=b.dataset.owval===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('owH').textContent='所持サポカ登録（'+Object.keys(S.owned).length+'枚）';$('owH').insertAdjacentHTML('beforeend',' '+info('所持サポートカードを登録できます。探索範囲はここで登録したカードになります。'));save();out();return}const r=t.closest&&t.closest('[data-r]');if(r){S.sel=+r.dataset.r;showTop();out();return}
 const mt=t.closest&&t.closest('[data-mtab]');if(mt){S.tab=mt.dataset.mtab;const y=scrollY;build();scrollTo(0,y);save();out();return}
 if(t.dataset&&t.dataset.tab){S.schTab=t.dataset.tab;const y=scrollY;build();scrollTo(0,y);save();out();return}
 if(t.dataset&&t.dataset.step){const k=t.dataset.k,mx=+t.dataset.mx||99;const nv=Math.min(mx,Math.max(0,(gp(k)||0)+(+t.dataset.step)));sp(k,nv);const inp=t.parentElement&&t.parentElement.querySelector('input');if(inp)inp.value=nv;save();out();return}
 if(t.dataset&&t.dataset.auto){const k=t.dataset.auto;S.auto=S.auto||{};if(k=='all'){['ev','gc','up','de','ch','dr'].forEach(x=>S.auto[x]=t.checked?1:0)}else S.auto[k]=t.checked?1:0;tops=[];tmpFire={};save();out();return}
 if(t.id=='bulkL'){const m=+$('bulkLm').value;let s=+$('bulkLs').value;if(s==m)s=(m+1)%3;const sp=$('bulkLsp').value;bLm=m;bLs=s;bLsp=sp;S.sch.forEach(d=>{if(d.a=='L'){d.m=m;d.s=s;d.sp=sp}});build();out();save();return}
 if(t.id=='bulkK'){const m=+$('bulkKm').value;bKm=m;S.sch.forEach(d=>{if(d.a=='K')d.m=m});build();out();save();return}
  if(t.id=='applyDist1'){S.dist[1]=[...S.dist[0]];S.dist[2]=[...S.dist[0]];build();out()}
 if(t.dataset.fix){const id=t.dataset.fix;S.fixed=S.fixed||[];const i=S.fixed.indexOf(id);if(i>=0)S.fixed.splice(i,1);else{if(S.fixed.length>=6){barMsg('固定は6枚までです');return}S.fixed.push(id);S.excl=(S.excl||[]).filter(x=>x!=id)}build5();save();out();return}
 if(t.dataset.exc){const id=t.dataset.exc;S.excl=S.excl||[];const i=S.excl.indexOf(id);if(i>=0)S.excl.splice(i,1);else{S.excl.push(id);S.fixed=(S.fixed||[]).filter(x=>x!=id)}build5();save();out();return}
 if(t.dataset.unfix){S.fixed=(S.fixed||[]).filter(x=>x!=t.dataset.unfix);if(S.fixLb)delete S.fixLb[t.dataset.unfix];build5();save();out();return}
 if(t.id=='clearFE'){S.fixed=[];S.excl=[];S.fixLb={};build5();save();out();return}
 if(t.id=='clearFix'){S.fixed=[];S.fixLb={};build5();save();out();return}
 if(t.id=='feMore'){feN+=20;renderFE();return}
 if(t.dataset&&t.dataset.regfix!=null){const x=tops[+t.dataset.regfix];if(!x||x.cs.length<6){barMsg('6枚の編成がありません。まず「編成を探索」してください。');return}S.fixed=x.cs.map(c=>c.id);S.fixLb={};build5();save();out();barMsg('結果の'+(+t.dataset.regfix+1)+'位の6枚を固定に登録しました。');return}
 if(t.id=='goBar'){const res=await runSearch(x=>barMsg('探索中 '+Math.round(x*100)+'%'));if(res&&res.length){barMsg('探索が完了しました。');S.tab='res';build();out()}else if(res){barMsg('条件を満たす編成がありません。SP率の条件をゆるめてください。')}else barMsg('探索を中断しました。');return}
 if(t.id=='calcFix'){const fx=S.fixed||[];if(fx.length<6){barMsg('固定が6枚未満です（現在'+fx.length+'枚）。「サポートを探す・固定・除外」から6枚固定してください。');return}const cs=fx.map(id=>DATA.cards.find(c=>c.id==id)).filter(Boolean);tmpFire={};const br=bestRent(S,cs);tops=[{cs,v:br.v,rent:br.rent}];S.sel=0;S.tab='res';build();out();return}
  if(t.id=='svOwnedGo'){const err=saveNamed('owned',svON);svMsgOwn=err||('所持サポカ登録を「'+svON+'」としてブラウザに保存しました');renderSaveOwn();return}
  if(t.id=='svActGo'){const err=saveNamed('action',svAN);svMsgAct=err||('プロデュース設定を「'+svAN+'」としてブラウザに保存しました');renderSaveAct();return}
  if(t.id=='expOwned'){const x=exportJSON('owned',svON);const err=downloadFile(x.file,x.text);svMsgOwn=err||('所持サポカ登録をファイルに書き出しました（'+x.file+'）');renderSaveOwn();return}
  if(t.id=='expAct'){const x=exportJSON('action',svAN);const err=downloadFile(x.file,x.text);svMsgAct=err||('プロデュース設定をファイルに書き出しました（'+x.file+'）');renderSaveAct();return}
  if(t.id=='impOwned'){const f=$('impOwnedFile');if(f)f.click();return}
  if(t.id=='impAct'){const f=$('impActFile');if(f)f.click();return}
  if(t.dataset&&t.dataset.loadOwned){const err=loadNamed('owned',t.dataset.loadOwned);svMsgOwn=err||('所持サポカ登録「'+t.dataset.loadOwned+'」を読み込みました');if(!err){save();build5();out()}renderSaveOwn();return}
  if(t.dataset&&t.dataset.loadAction){const err=loadNamed('action',t.dataset.loadAction);svMsgAct=err||('プロデュース設定「'+t.dataset.loadAction+'」を読み込みました');if(!err){save();build();out()}renderSaveAct();return}
  if(t.dataset&&t.dataset.delOwned){deleteNamed('owned',t.dataset.delOwned);svMsgOwn='所持サポカ登録「'+t.dataset.delOwned+'」を削除しました';renderSaveOwn();return}
  if(t.dataset&&t.dataset.delAction){deleteNamed('action',t.dataset.delAction);svMsgAct='プロデュース設定「'+t.dataset.delAction+'」を削除しました';renderSaveAct();return}});
build();out();
