/* AccountPlus Payroll: monthly SSS, PhilHealth and Pag-IBIG remittance reports.
   Load it in index.html, just before </body>:  <script src="remittance.js"></script>
   It only reads approved payroll runs. It does not change any saved data. */
(function(){
var KIND={sss:'SSS',phic:'PhilHealth',hdmf:'Pag-IBIG'},COLK={sss:'sss',phic:'philhealth',hdmf:'pagibig'};
// Employer rates. Check these whenever an agency issues a new circular.
var RATE={sssEr:0.10,ecLow:10,ecHigh:30,ecFrom:15000,regularMax:20000,hdmfEr:0.02,hdmfMax:200};
var MON='',REP=null,NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
function r2(x){return Math.round((x+Number.EPSILON)*100)/100}
function label(k){var a=k.split('-');return NAMES[a[1]-1]+' '+a[0]}
function months(){var d={};RUNS.forEach(function(r){if(ap(r))d[monthOf(r)]=1});return Object.keys(d).sort().reverse()}
function runsOf(k){return RUNS.filter(function(r){return ap(r)&&monthOf(r)===k})}
function complete(k){var R=runsOf(k),f=C.frequency;if(f==='semi-monthly')return R.some(function(r){return cutOf(r)===1})&&R.some(function(r){return cutOf(r)===2});if(f==='monthly')return R.length>0;
 return R.some(function(r){var x=r.period_to.split('-'),n=new Date(+x[0],x[1]-1,+x[2]+(f==='weekly'?7:1));return n.getMonth()!==x[1]-1})}
function credit(basic){if(basic<=0||!SS.length)return null;var y=Math.max.apply(null,SS.map(function(a){return a.effective_year})),hit=null;
 SS.filter(function(a){return a.effective_year===y}).sort(function(a,b){return a.comp_from-b.comp_from}).forEach(function(a){if(hit===null||basic>=+a.comp_from)hit=a});return hit}
function line(kind,x){var b=x.basic,ee=r2(x.ee),want=0,er=0,o={name:x.name,basic:r2(b),ee:ee};
 if(kind==='sss'){var c=credit(b),msc=c?+c.salary_credit:0;want=c?+c.employee_share:0;er=msc*RATE.sssEr;o.msc=msc;o.mpf=r2(Math.max(0,msc-RATE.regularMax)*0.15);o.ec=msc?(msc<RATE.ecFrom?RATE.ecLow:RATE.ecHigh):0}
 else if(kind==='phic'){want=phic(b);er=want}
 else{want=Math.min(b*(b<=1500?0.01:0.02),+C.pagibig_amount);er=Math.min(b*RATE.hdmfEr,RATE.hdmfMax)}
 o.er=r2(er);o.total=r2(ee+o.er+(o.ec||0));o.diff=Math.abs(ee-want)>0.02;return o}
function build(kind,items){var g={};items.forEach(function(x){var k=x.employee_id||x.employee_name,a=g[k]=g[k]||{name:x.employee_name,basic:0,ee:0};a.basic+=num(x.basic_pay);a.ee+=num(x[COLK[kind]])});
 return Object.keys(g).map(function(k){return line(kind,g[k])}).filter(function(o){return o.total>0}).sort(function(a,b){return String(a.name).localeCompare(String(b.name))})}
function cols(kind){return kind==='sss'?[['basic','Monthly basic pay'],['msc','MSC'],['ee','Employee share'],['er','Employer share'],['ec','EC (employer)'],['total','Total'],['mpf','MPF part']]:[['basic','Monthly basic pay'],['ee','Employee share'],['er','Employer share'],['total','Total']]}
function sum(rows,k){return r2(rows.reduce(function(a,o){return a+num(o[k])},0))}
function title(){return KIND[REP.kind]+' remittance report for '+label(REP.month)+(complete(REP.month)?'':' (PARTIAL)')}
function table(){var c=cols(REP.kind),R=REP.rows;
 return'<table style="width:100%;border-collapse:collapse"><tr><th>No.</th><th>Employee</th>'+c.map(function(x){return'<th class="n">'+x[1]+'</th>'}).join('')+'</tr>'+R.map(function(o,i){return'<tr><td>'+(i+1)+'</td><td>'+esc(o.name)+(o.diff?' *':'')+'</td>'+c.map(function(x){return'<td class="n">'+m(o[x[0]])+'</td>'}).join('')+'</tr>'}).join('')+'<tr class="tot"><td></td><td>TOTAL</td>'+c.map(function(x){return'<td class="n">'+m(sum(R,x[0]))+'</td>'}).join('')+'</tr></table>'}
function notes(){var n=[];if(!complete(REP.month))n.push('Partial: not every payroll for this month is approved yet, so these amounts are not final.');
 if(REP.rows.some(function(o){return o.diff}))n.push('* The amount deducted differs from the computed monthly share. Check this employee before you remit.');
 return n.map(function(t){return'<p style="color:#b45309;font-weight:600;margin:10px 0 0">'+t+'</p>'}).join('')}
function head(){return'<div style="text-align:center;margin-bottom:10px"><div style="font-weight:700;font-size:18px">'+esc(CP.company_name||T.name)+'</div><div>'+esc(CP.address||'')+'</div><div style="font-weight:700;margin-top:6px">'+esc(title())+'</div></div>'}
function view(){var M=months(),kind=RTAB;if(!M.length)return'<div class="card k">No finalized payroll to report yet.</div>';
 if(M.indexOf(MON)<0)MON=M[0];if(REP&&(REP.tid!==T.id||REP.kind!==kind||REP.month!==MON))REP=null;
 return'<div class="card"><h2>Monthly '+KIND[kind]+' remittance report</h2><div class="lrbar" style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end"><div style="width:240px;max-width:100%"><label for="rmm">Month</label><select id="rmm" style="width:100%" onchange="RMT.month(this.value)">'+M.map(function(k){return'<option value="'+k+'"'+(k===MON?' selected':'')+'>'+label(k)+'</option>'}).join('')+'</select></div><button class="b lrg" onclick="RMT.gen()">Generate</button></div>'+(REP?'<p><button class="b g" onclick="RMT.csv()">Excel (CSV)</button> <button class="b g" onclick="RMT.print()">Print / PDF</button></p>':'')+'</div>'+(REP?'<div class="card sc">'+head()+table()+notes()+'</div>':'')}
async function gen(){var kind=RTAB,mon=MON,tid=T.id,ids=runsOf(mon).map(function(r){return r.id}),all=[];
 for(var f=0;;f+=1000){var q=await sb.from('payroll_run_items').select('run_id,employee_id,employee_name,basic_pay,sss,philhealth,pagibig').in('run_id',ids).order('employee_name').order('run_id').range(f,f+999);if(q.error){say(q.error.message);return}all=all.concat(q.data);if(q.data.length<1000)break}
 if(T.id!==tid||RTAB!==kind||MON!==mon)return;REP={tid:tid,kind:kind,month:mon,rows:build(kind,all)};render()}
function csv(){var c=cols(REP.kind),rows=[[CP.company_name||T.name],[title()],[],['No.','Employee'].concat(c.map(function(x){return x[1]}))].concat(REP.rows.map(function(o,i){return[i+1,o.name].concat(c.map(function(x){return num(o[x[0]]).toFixed(2)}))}),[['','TOTAL'].concat(c.map(function(x){return sum(REP.rows,x[0]).toFixed(2)}))]);
 var t='\ufeff'+rows.map(function(r){return r.map(function(v){v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=KIND[REP.kind].toLowerCase()+'-remittance-'+REP.month+'.csv';a.click()}
function print(){var w=window.open('','_blank');if(!w){say('Allow pop-ups to print the report.');return}
 w.document.write('<!doctype html><meta charset="utf-8"><title>'+esc(title())+'</title><style>@page{size:landscape;margin:10mm}body{font:12px Arial,sans-serif}th,td{border:1px solid #999;padding:4px 6px;text-align:left}.n{text-align:right}.tot{font-weight:700}</style>'+head()+table()+notes()+'<div style="display:flex;gap:40px;margin-top:36px">'+SIGN.map(function(t){return'<div style="flex:1">'+t+':<div style="border-bottom:1px solid #000;height:34px"></div>Name and Signature</div>'}).join('')+'</div>');w.document.close();w.focus();w.print()}
window.RMT={month:function(v){MON=v;REP=null;render()},gen:gen,csv:csv,print:print,rows:function(){return REP&&REP.rows}};
var oldRep=window.repV;window.repV=function(){return KIND[RTAB]?view():oldRep()};
window.repMenu=function(ev,btn){ev.stopPropagation();var old=document.getElementById('rmenu');if(old){old.remove();return}
 var r=btn.getBoundingClientRect(),d=document.createElement('div');d.id='rmenu';
 d.style.cssText='position:fixed;z-index:50;top:'+r.bottom+'px;left:'+Math.max(8,Math.min(r.left,window.innerWidth-250))+'px;width:240px;background:#fff;border:1px solid var(--bd);border-radius:6px;box-shadow:0 8px 20px #0b172622;padding:4px';
 [['pay','Payroll summary'],['loan','Outstanding loans'],['leave','Leave balance'],['sss','SSS remittance'],['phic','PhilHealth remittance'],['hdmf','Pag-IBIG remittance']].forEach(function(x){var b=document.createElement('button');b.className='l';b.textContent=x[1];b.style.cssText='display:block;width:100%;text-align:left;padding:9px 12px'+(x[0]===RTAB?';background:var(--ac2);font-weight:600':'');b.onclick=function(){d.remove();RTAB=x[0];go('rep')};d.appendChild(b)});
 document.body.appendChild(d);setTimeout(function(){document.addEventListener('click',function(){d.remove()},{once:true});window.addEventListener('scroll',function(){d.remove()},{once:true})},0)};
})();
