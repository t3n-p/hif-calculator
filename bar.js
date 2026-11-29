updateBarWarn();
/*v94: 下バーをスクロールで出し入れ。下スクロールで引っ込め、上に5px戻したら出す。ページ上部80px以内と一番下では常に表示*/
(function(){const bar=document.getElementById('bar');if(!bar)return;let last=window.scrollY||0,up=0;
function upd(){const y=window.scrollY||0,h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);const bottom=window.innerHeight+y>=h-2;
if(y<=80||bottom){bar.classList.remove('hide');up=0}
else if(y>last){bar.classList.add('hide');up=0}
else if(y<last){up+=last-y;if(up>=5)bar.classList.remove('hide')}
last=y}
window.addEventListener('scroll',upd,{passive:true})})()