(() => {
"use strict";
const KEY="mriirs-sem3-calculator-v1";
const S=[
{id:"python",name:"Python – PP",code:"5.0CE202E02H",c:3,i:120,e:80},
{id:"cle",name:"Cyber Law & Ethics – PP",code:"5.0CE106C01",c:2,i:70,e:80},
{id:"dsa",name:"Data Structures & Algorithms – PP",code:"5.0CE100C01H",c:5,i:120,e:80},
{id:"oop",name:"Object Oriented Programming – PP",code:"5.0CE101C01H",c:4,i:120,e:80},
{id:"ai",name:"Artificial Intelligence – PP",code:"5.0CE107C01H",c:5,i:120,e:80},
{id:"qapd",name:"QAPD – I – PR",code:"5.0CDC151C05",c:1,i:70,e:30},
{id:"azure",name:"Azure AI Fundamentals – PR",code:"5.0CE153E02",c:2,i:70,e:30},
{id:"ctlab",name:"Computational Techniques Lab – PR",code:"5.0MA251C00",c:2,i:70,e:30},
{id:"internship",name:"Internship – I – PR",code:"5.0CE153C06A",c:1,i:200,e:100},
{id:"dti",name:"Design Thinking and Innovation – I",code:"5.0SET100C05",c:1,i:70,e:30}
];
const G=[{g:"O",p:10,m:95},{g:"A+",p:9,m:85},{g:"A",p:8,m:75},{g:"B+",p:7,m:65},{g:"B",p:6,m:55},{g:"C",p:5,m:45},{g:"P",p:4,m:40},{g:"F",p:0,m:0}];
const TOTAL=S.reduce((a,x)=>a+x.c,0), $=id=>document.getElementById(id);
const st={marks:{},previousCgpa:"",previousCredits:"",targetSgpa:"",targetCgpa:""};
const num=v=>v===""||v===null||v===undefined?null:(Number.isFinite(Number(v))?Number(v):null);
function grade(pct){return G.find(x=>pct+1e-9>=x.m)||G[7];}
function req(s,internal,point){
 if(internal===null)return {v:null,n:"Enter internal marks"};
 if(internal<0||internal>s.i)return {v:null,n:"Check internal marks"};
 const x=G.find(z=>z.p===point), need=Math.max(0,Math.ceil((x.m/100)*(s.i+s.e)-internal-1e-9));
 if(need>s.e)return {v:null,n:"Not achievable"};
 return {v:need,n:need===0?"Already met internally":"Minimum external marks"};
}
function result(s){
 const m=st.marks[s.id]||{},i=num(m.internal),e=num(m.external);
 if(i===null||e===null)return {done:false};
 if(i<0||i>s.i||e<0||e>s.e)return {invalid:true};
 const total=i+e,max=s.i+s.e,pct=100*total/max,g=grade(pct);
 return {done:true,i,e,total,max,pct,g};
}
function renderRows(){
 $("subject-rows").innerHTML=S.map(s=>{
  const m=st.marks[s.id]||{},target=String(m.target||9);
  const opts=G.filter(x=>x.p>=4).map(x=>'<option value="'+x.p+'"'+(String(x.p)===target?" selected":"")+'>'+x.g+" · "+x.p+"</option>").join("");
  return '<tr data-id="'+s.id+'"><td><div class="subject-name">'+s.name+'</div><div class="subject-code">'+s.code+'</div></td>'+
  '<td><span class="credit-value">'+s.c+'</span></td>'+
  '<td><input class="mark-input" type="number" min="0" max="'+s.i+'" step="0.01" inputmode="decimal" data-field="internal" aria-label="'+s.name+' internal marks" placeholder="0–'+s.i+'" value="'+(m.internal??"")+'"><span class="result-detail">Max '+s.i+'</span></td>'+
  '<td><input class="mark-input" type="number" min="0" max="'+s.e+'" step="0.01" inputmode="decimal" data-field="external" aria-label="'+s.name+' expected or obtained external marks" placeholder="0–'+s.e+'" value="'+(m.external??"")+'"><span class="result-detail">Max '+s.e+'</span></td>'+
  '<td><select class="target-select" data-field="target" aria-label="'+s.name+' target grade">'+opts+'</select></td>'+
  '<td><span class="required-value unavailable" data-out="req">—</span><span class="result-detail" data-out="reqnote">Enter internal marks</span></td>'+
  '<td><span class="result-grade" data-out="grade">—</span><span class="result-detail" data-out="detail">Enter both marks</span></td></tr>';
 }).join("");
 update();
}
function rowUpdate(s){
 const row=document.querySelector('tr[data-id="'+s.id+'"]');if(!row)return;
 const m=st.marks[s.id]||{},r=req(s,num(m.internal),Number(m.target||9)),v=row.querySelector('[data-out="req"]');
 v.textContent=r.v===null?"—":r.v+" / "+s.e;v.classList.toggle("unavailable",r.v===null);
 row.querySelector('[data-out="reqnote"]').textContent=r.n;
 const x=result(s),ge=row.querySelector('[data-out="grade"]'),de=row.querySelector('[data-out="detail"]');
 if(x.invalid){ge.textContent="Check";de.textContent="Marks exceed maximum";}
 else if(!x.done){ge.textContent="—";de.textContent="Enter both marks";}
 else{ge.textContent=x.g.g;de.textContent=x.pct.toFixed(2)+"% · "+x.g.p+" GP · "+x.total+"/"+x.max;}
}
function stats(){
 const all=S.map(s=>({s,x:result(s)})),done=all.filter(x=>x.x.done),valid=done.filter(x=>x.x.g.p>=4);
 const credits=valid.reduce((a,x)=>a+x.s.c,0),qp=valid.reduce((a,x)=>a+x.s.c*x.x.g.p,0);
 return {all,done,valid,credits,qp,sgpa:credits?qp/credits:null,entered:done.reduce((a,x)=>a+x.s.c,0)};
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));$("save-status").textContent="Changes saved in this browser";}catch(e){$("save-status").textContent="Browser storage unavailable";}}
function update(){
 S.forEach(rowUpdate);const z=stats();
 $("summary-sgpa").textContent=z.sgpa===null?"—":z.sgpa.toFixed(2);
 $("summary-sgpa-note").textContent=z.done.length+" of 10 subjects have complete marks";
 $("summary-credits").textContent=z.entered+" / "+TOTAL;
 $("summary-coverage").textContent=z.credits+" credits currently included in SGPA";
 $("summary-subjects").textContent=z.done.length+" / 10";
 const pc=num(st.previousCgpa),cr=num(st.previousCredits),total=cr===null?0:cr+z.credits;
 if(pc===null||cr===null||pc<0||pc>10||cr<0||!total){$("summary-cgpa").textContent="—";$("summary-cgpa-note").textContent="Add previous CGPA and credits";}
 else{$("summary-cgpa").textContent=((pc*cr+z.qp)/total).toFixed(2);$("summary-cgpa-note").textContent="Based on "+total+" eligible credits";}
}
function load(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x){Object.assign(st,x);if(!st.marks||typeof st.marks!=="object")st.marks={};}}
 catch(e){localStorage.removeItem(KEY);}
}
function plannerMessage(id,title,msg){$(id).innerHTML='<p class="result-label">Your target plan</p><strong>'+title+'</strong><p>'+msg+'</p>';}
function planSgpa(){
 const target=num($("target-sgpa").value);st.targetSgpa=$("target-sgpa").value;save();
 if(target===null||target<=0||target>10){plannerMessage("sgpa-plan-result","Enter a valid target","Choose an SGPA greater than 0 and no higher than 10.");return;}
 const fixed=[],open=[],bad=[];
 S.forEach(s=>{
  const m=st.marks[s.id]||{},i=num(m.internal),e=num(m.external);
  if(i===null||i<0||i>s.i){bad.push(s.name);return;}
  if(e!==null){
   const x=result(s);if(x.invalid){bad.push(s.name);return;}
   if(x.done)fixed.push({s,point:x.g.p,grade:x.g.g,failed:x.g.p===0});
  }else open.push({s,i});
 });
 if(bad.length){plannerMessage("sgpa-plan-result","Check subject marks","Enter valid internal marks for every subject. Invalid: "+bad.join(", ")+".");return;}
 const fixedPass=fixed.filter(x=>!x.failed),baseC=fixedPass.reduce((a,x)=>a+x.s.c,0),baseP=fixed.reduce((a,x)=>a+x.s.c*x.point,0);
 const denominator=baseC+open.reduce((a,x)=>a+x.s.c,0);
 if(!denominator){plannerMessage("sgpa-plan-result","No GPA credits available","Enter marks before building a target plan.");return;}
 let dp=new Map([[0,{cost:0,choices:[]}]]);
 for(const item of open){
  const next=new Map();
  for(const [points,rec] of dp){
   G.filter(x=>x.p>=4).forEach(g=>{
    const need=Math.max(0,Math.ceil((g.m/100)*(item.s.i+item.s.e)-item.i-1e-9));
    if(need>item.s.e)return;
    const score=points+item.s.c*g.p,cost=rec.cost+need,old=next.get(score);
    if(!old||cost<old.cost)next.set(score,{cost,choices:rec.choices.concat([{s:item.s,e:need,g}])});
   });
  }
  dp=next;
 }
 let best=null;
 for(const [points,rec] of dp){
  const totalP=baseP+points,gpa=totalP/denominator;
  if(gpa+1e-9>=target&&(!best||rec.cost<best.cost))best={...rec,gpa,totalP};
 }
 if(!best){plannerMessage("sgpa-plan-result","Target not achievable with these entries","The fixed external marks and entered internal marks do not leave a grade combination that reaches "+target.toFixed(2)+". Lower the target or review the fixed marks.");return;}
 const rows=best.choices.map(x=>"<tr><td>"+x.s.name+"</td><td>"+x.g.g+" ("+x.g.p+")</td><td><strong>"+x.e+" / "+x.s.e+"</strong></td></tr>").join("");
 $("sgpa-plan-result").innerHTML='<p class="result-label">Lowest-mark combination found</p><strong>Target '+target.toFixed(2)+' · Plan SGPA '+best.gpa.toFixed(2)+'</strong>'+
 '<p>External marks already entered were treated as fixed. Blank external fields were optimized. The plan assumes each unfilled subject earns at least grade P.</p>'+
 (rows?'<div class="table-wrap"><table class="plan-table"><thead><tr><th>Subject</th><th>Planned grade</th><th>External marks</th></tr></thead><tbody>'+rows+'</tbody></table></div>':"<p>All external marks are already entered.</p>")+
 '<div class="plan-total">Weighted grade points: '+best.totalP+' · GPA credits: '+denominator+' · Additional external marks: '+best.cost+'</div>';
}
function planCgpa(){
 const pc=num($("previous-cgpa").value),cr=num($("previous-credits").value),target=num($("target-cgpa").value);
 st.previousCgpa=$("previous-cgpa").value;st.previousCredits=$("previous-credits").value;st.targetCgpa=$("target-cgpa").value;save();
 if(pc===null||cr===null||pc<0||pc>10||cr<0){plannerMessage("cgpa-plan-result","Enter your previous record","Enter a previous CGPA from 0 to 10 and completed credits. Use 0 credits if this is your first semester.");return;}
 if(target===null){
  const z=stats(),den=cr+z.credits,est=den?(pc*cr+z.qp)/den:null;
  plannerMessage("cgpa-plan-result",est===null?"Waiting for marks":"Estimated CGPA: "+est.toFixed(2),"Previous quality points: "+(pc*cr).toFixed(2)+". Current quality points: "+z.qp.toFixed(2)+" across "+z.credits+" eligible credits.");return;
 }
 if(target<0||target>10){plannerMessage("cgpa-plan-result","Enter a valid target","Target CGPA must be between 0 and 10.");return;}
 const need=(target*(cr+TOTAL)-pc*cr)/TOTAL;
 let msg="To reach CGPA "+target.toFixed(2)+", you need approximately "+need.toFixed(2)+" SGPA in this 26-credit semester.";
 if(need>10)msg="This target cannot be reached in this semester alone because it requires an SGPA above 10.00.";
 if(need<=0)msg="Your previous record is already at or above this target; any non-negative semester result keeps you at or above it under this model.";
 plannerMessage("cgpa-plan-result","Required Semester SGPA: "+need.toFixed(2),msg+" Previous CGPA: "+pc.toFixed(2)+" · Previous credits: "+cr+" · Current credits assumed: "+TOTAL+".");
}
function clearMarks(){
 if(!confirm("Clear all subject marks and target grades? Previous CGPA and credits will be kept."))return;
 st.marks={};save();renderRows();plannerMessage("sgpa-plan-result","Ready when you are","Choose a target SGPA to see the required external-mark plan.");
}
function resetAll(){
 if(!confirm("Reset all marks, previous CGPA, credits and targets saved in this browser?"))return;
 st.marks={};st.previousCgpa="";st.previousCredits="";st.targetSgpa="";st.targetCgpa="";localStorage.removeItem(KEY);
 ["previous-cgpa","previous-credits","target-sgpa","target-cgpa"].forEach(id=>$(id).value="");
 renderRows();plannerMessage("sgpa-plan-result","Ready when you are","Choose a target SGPA to see the required external-mark plan.");
 plannerMessage("cgpa-plan-result","Previous record not entered","Enter your previous CGPA and completed credits to calculate your estimated CGPA.");
}
function exportData(){
 const blob=new Blob([JSON.stringify({app:"MRIIRS Semester III SGPA Calculator",version:1,state:st},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="mriirs-semester-3-backup.json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
function importData(file){
 if(!file)return;const reader=new FileReader();
 reader.onload=()=>{
  try{const data=JSON.parse(String(reader.result||"")),x=data.state||data;if(!x||!x.marks||typeof x.marks!=="object")throw Error("bad backup");
   st.marks=x.marks;st.previousCgpa=x.previousCgpa??"";st.previousCredits=x.previousCredits??"";st.targetSgpa=x.targetSgpa??"";st.targetCgpa=x.targetCgpa??"";
   $("previous-cgpa").value=st.previousCgpa;$("previous-credits").value=st.previousCredits;$("target-sgpa").value=st.targetSgpa;$("target-cgpa").value=st.targetCgpa;renderRows();save();alert("Backup imported.");
  }catch(e){alert("This is not a valid calculator backup.");}
  $("import-data").value="";
 };reader.readAsText(file);
}
function init(){
 load();$("previous-cgpa").value=st.previousCgpa;$("previous-credits").value=st.previousCredits;
 $("target-sgpa").value=st.targetSgpa;$("target-cgpa").value=st.targetCgpa;renderRows();
 $("subject-rows").addEventListener("input",ev=>{const f=ev.target.dataset.field,row=ev.target.closest("tr[data-id]");if(!f||!row)return;const id=row.dataset.id;st.marks[id]=st.marks[id]||{};st.marks[id][f]=ev.target.value;update();save();});
 $("subject-rows").addEventListener("change",ev=>{const f=ev.target.dataset.field,row=ev.target.closest("tr[data-id]");if(!f||!row)return;const id=row.dataset.id;st.marks[id]=st.marks[id]||{};st.marks[id][f]=ev.target.value;update();save();});
 ["previous-cgpa","previous-credits","target-sgpa","target-cgpa"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="previous-cgpa")st.previousCgpa=$(id).value;if(id==="previous-credits")st.previousCredits=$(id).value;if(id==="target-sgpa")st.targetSgpa=$(id).value;if(id==="target-cgpa")st.targetCgpa=$(id).value;update();save();}));
 $("calculate-sgpa-plan").addEventListener("click",planSgpa);$("calculate-cgpa-plan").addEventListener("click",planCgpa);
 $("clear-marks").addEventListener("click",clearMarks);$("reset-all").addEventListener("click",resetAll);
 $("export-data").addEventListener("click",exportData);$("import-data").addEventListener("change",ev=>importData(ev.target.files[0]));
}
document.addEventListener("DOMContentLoaded",init);
})();