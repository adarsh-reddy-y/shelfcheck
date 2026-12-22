const $=id=>document.getElementById(id);
$("checks").textContent=tests()+" checks passed";
let current,cases;
function el(parent,tag,value){const n=document.createElement(tag);n.textContent=value;parent.append(n);return n}
function draw(){
 const count=f=>cases.filter(f).length;
 $("stats").replaceChildren();
 for(const [label,v] of [["Target mentions",count(x=>x.hit)+" / "+cases.length],["Rival only",count(x=>x.rival&&!x.hit)],["Pending review",count(x=>x.status==="Pending")],["Approved actions",count(x=>x.status==="Approved")]])el(el($("stats"),"div",label),"strong",v);
 $("caption").textContent=current.product+" vs "+current.rival+" · "+(JSON.stringify(current)===JSON.stringify(sample)?"Synthetic demo":"Custom input");
 
 const panel=$("sources");
 panel.replaceChildren();
 for(const source of new Set(cases.map(c=>c.surface))){
   const subset=cases.filter(c=>c.surface===source);
   const line=el(panel,"section","");
   el(line,"b",source+" · "+subset.length+" answers");
   for(const [field,name] of [["hit",current.product],["rival",current.rival]]){
     const total=subset.filter(c=>c[field]).length;
     const label=el(line,"div",name+" · "+total+"/"+subset.length);
     const bar=el(label,"progress","");
     bar.max=subset.length;
     bar.value=total;
     bar.setAttribute("aria-label",name+" mentions on "+source);
   }
 }
 $("queue").replaceChildren();
 for(const x of cases.filter(c=>$("filter").value==="All cases"||c.status===$("filter").value)){
 const card=el($("queue"),"article",""),top=el(card,"div","");top.className="row";
 el(top,"small",x.id+" / "+x.surface+" · "+x.status);el(top,"mark",x.issue);
 el(card,"h3",x.question);el(card,"blockquote",x.answer);
 el(card,"small",x.key.toUpperCase()+"   /   Requested "+x.want+"   /   Catalog "+(x.fact||"Unknown"));
 el(card,"p",x.action);
 if(x.hit && x.rank!==4) el(card,"b","Mention detected. Check the wording before acting. ");
 if(x.rank!==4)for(const [value,label] of [["Approved","Approve action"],["Dismissed","Dismiss"],["Pending","Undo"]]){
 if((x.status==="Pending")===(value==="Pending"))continue;
 const btn=el(card,"button",label);if(value==="Approved")btn.className="active";btn.onclick=()=>{x.status=value;draw()}
 }
 }
 if(!$("queue").children.length)el($("queue"),"p","No cases in this view.")
}
function load(d){cases=audit(d);current=d;$("filter").selectedIndex=0;$("data").value=JSON.stringify(d,null,2);$("editor").open=false;$("error").textContent="";draw()}
$("run").onclick=()=>{try{restore(JSON.parse($("data").value))}catch(e){$("error").textContent=e.message}};
$("filter").onchange=draw;$("reset").onclick=()=>load(sample);
$("exportBtn").onclick=()=>{
 const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([JSON.stringify({source:$("caption").textContent,input:current,approved:cases.filter(x=>x.status==="Approved"),audit:cases},null,2)],{type:"application/json"}));link.download="ShelfCheck-review.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
};load(sample)

function restore(doc){
 if(!doc.input || !Array.isArray(doc.audit))return load(doc);
 const checked=audit(doc.input);
 const saved=new Map(doc.audit.map(row=>[row.id,row]));
 for(const row of checked){
   const prior=saved.get(row.id);
   if(!prior || Object.keys(row).some(k=>k!=="status" && row[k]!==prior[k]) ||
      !(row.rank===4?["Mentions"]:["Pending","Approved","Dismissed"]).includes(prior.status))
       throw Error("Review does not match its input. Import the original data instead.");
   row.status=prior.status;
 }
 load(doc.input);
 cases=checked;
 draw();
}
$("file").onchange=async e=>{
 try{
  const file=e.target.files[0];
  if(file)restore(JSON.parse(await file.text()));
 }catch(err){$("error").textContent=err.message}
 e.target.value="";
};
