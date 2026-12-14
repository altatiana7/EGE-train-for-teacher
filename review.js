/* Teacher view. Only manual decisions count, keyed by submission, on this device. */
(function(){
'use strict';
const keys={"hw1214-g1":["eating","more","will become","shortest","is called","was built","first"],"hw1214-g2":["was introduced","first","became","have been","is used","do not want","best"],"hw1214-g3":["are spoken","highest","first","saw","talking","mice","did not have"],"hw1214-g4":["went","your","will not forget","children","was brought","first","later"],"hw1214-g5":["hears","does not have","found","was working","first","further","his"],"hw1214-g6":["wolves","his","held","more","was inspired","spent","best"],"hw1214-g7":["called","is raised","lives","second","was named","led","better"],"hw1214-g8":["its","written","most important","first","was meant","was not","became"],"hw1214-g9":["were shaking","put","him","is considered","first","best","will stay"],"hw1214-g10":["was invited","was playing","have been","understood","them","first","safer"],"hw1214-v1":["sight","assumed","speak","down","dwelt","reminded","journey"],"hw1214-v2":["up","tell","hardly","occupied","remember","wondered","enjoyed"],"hw1214-v3":["However","arrange","permission","at","tell","make","inspired"],"hw1214-v4":["long","struggling","just","give","Although","join","by"],"hw1214-v5":["seemed","enthusiastic","looked","on","Moreover","supposed","did"],"hw1214-v6":["keep","admired","at","impressed","looked","wearing","doing"],"hw1214-v7":["Although","seen","according","way","permission","hardly","fault"],"hw1214-v8":["for","treated","look","remember","According","However","count"],"hw1214-v9":["Although","promised","remembering","managed","tell","down","of"],"hw1214-v10":["agreed","mood","Although","said","realised","bother","forward"]};
const esc=v=>arinaEsc(String(v??''));
const storeKey=r=>'arina-review:'+r.test_id+':'+(r.code||r.created_at);
const marks=r=>{try{return JSON.parse(localStorage.getItem(storeKey(r)))||{}}catch{return {}}};
window.isArina1214=r=>Object.hasOwn(keys,r.test_id);
function label(r,m){
 const n=keys[r.test_id].length,a=Object.values(m).filter(x=>x==='yes'||x==='no');
 return a.length===n?'Проверено · '+a.filter(x=>x==='yes').length+' из '+n:a.length?'Проверено '+a.length+' из '+n:'На проверку';
}
window.arinaReviewLabel=r=>label(r,marks(r));
window.arinaReviewPanel=rows=>{
 if(!rows.length)return '';
 return '<section class="arReview"><h2>Грамматика и лексика · На проверку</h2><p>Сопоставьте ответы с ключом тренажёра. Ваши отметки сохраняются только в этом браузере.</p>'+
 rows.map((r,i)=>{
  const m=marks(r),k=keys[r.test_id],details=r.details||[];
  const items=k.map((key,j)=>{
   const d=details[j]||{},q=(r.test_id.startsWith('hw1214-g')?19:30)+j;
   return '<tr><td>'+q+'</td><td>'+esc(d.chosen??r.answers?.[q])+'</td><td>'+esc(key)+(r.test_id==='hw1214-v1'&&j===1?'<br><small>По контексту лучше suggested. В ключе тренажёра спорный ответ.</small>':'')+'</td><td><select aria-label="Оценка за № '+q+'" data-mark="'+j+'"><option value="">—</option><option value="yes" '+(m[j]==='yes'?'selected':'')+'>Верно</option><option value="no" '+(m[j]==='no'?'selected':'')+'>Ошибка</option></select></td></tr>';
  }).join('');
  return '<details data-work="'+i+'"><summary>'+esc(r.test_title)+' · <b>'+label(r,m)+'</b></summary><small>'+esc(new Date(r.created_at).toLocaleString('ru-RU'))+'</small><div style="overflow:auto"><table><thead><tr><th>№</th><th>Ответ Арины</th><th>Ключ</th><th>Оценка</th></tr></thead><tbody>'+items+'</tbody></table></div><details><summary>Текст задания</summary><p style="white-space:pre-line">'+esc(r.answers?.passage||details.map(d=>d.question).join(' '))+'</p></details></details>';
 }).join('')+'</section>';
};
window.arinaBindReviews=(host,rows)=>{
 host.querySelectorAll('[data-work]').forEach(box=>{
  const r=rows[+box.dataset.work],m=marks(r);
  box.addEventListener('change',e=>{
   if(!e.target.matches('[data-mark]'))return;
   m[e.target.dataset.mark]=e.target.value;
   const b=box.querySelector('summary b');b.textContent=label(r,m);
   try{localStorage.setItem(storeKey(r),JSON.stringify(m))}catch{b.textContent+=' · не удалось сохранить'}
   const report=document.getElementById('arinaReportBox');
   if(report)report.outerHTML=arinaReportHTML(arinaLastRows);
  });
 });
};
const s=document.createElement('style');s.textContent=`
.arReview{background:white;border:1px solid #b1cfc3;border-radius:14px;padding:14px;color:#143e35}
.arReview h2,.arReview p{margin:0 0 8px}.arReview details{border-top:1px solid #dfece6;padding:5px 0}
.arReview summary{cursor:pointer;padding:9px 0;font-weight:650}.arReview b{color:#17634d}
.arReview table{width:100%;border-collapse:collapse;font-size:17px}
.arReview td,.arReview th{padding:5px;text-align:left;border-bottom:1px solid #deebe5;overflow-wrap:anywhere}
.arReview select{background:#f5f9f7;color:#154238;padding:6px;border:1px solid #aac9bb;border-radius:7px;font:inherit}`;
document.head.append(s);
if(new URLSearchParams(location.search).get('review')==='1214'){
 window.addEventListener('load',()=>setTimeout(()=>openArinaHomeworkResults(),150),{once:true});
}
})();
