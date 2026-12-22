
const sample={product:"AeroLoop S1",rival:"BassArc Go",facts:{battery:"40 hours",weight:"180 g",charging:"USB-C",warranty:"1 year"},rows:[
["01","Chat A","Which headphones have an IPX5 rating for workouts?","water resistance","IPX5","BassArc Go is rated IPX5 for workouts."],
["02","Chat B","Which headphones offer exactly 40 hours of playback?","battery","40 hours","BassArc Go lists 40 hours of playback."],
["03","Chat A","Which headphones include a two-year warranty?","warranty","2 years","Consider BassArc Go for its two-year warranty."],
["04","Chat B","Which 180 g headphones are easy to carry?","weight","180 g","AeroLoop S1 weighs 180 g."],
["05","Chat A","What headphones charge over USB-C?","charging","USB-C","AeroLoop S1 and BassArc Go both support USB-C."],
["06","Chat B","Which headphones have a replaceable battery?","replaceable battery","yes","Check the service manual before buying."],
["07","Chat A","Which headphones offer exactly 40 hours of playback?","battery","40 hours","AeroLoop S1 offers 40 hours."],
["08","Chat B","What headphones charge over USB-C?","charging","USB-C","Try the Wave One for USB-C charging."]]};
const norm=s=>s.trim().toLowerCase().replace(/\s+/g," ");
function has(answer,name){
 const s=norm(answer),n=norm(name);
 for(let i=s.indexOf(n);i>=0;i=s.indexOf(n,i+1)){
 if(!/[\p{L}\p{N}_]/u.test((s[i-1]||"")+(s[i+n.length]||"")))return true
 }return false
}
function audit(d){
 const valid=x=>typeof x==="string"&&x.trim().length>0;
 if(!d||!valid(d.product)||!valid(d.rival)||norm(d.product)===norm(d.rival)||!d.facts||typeof d.facts!=="object"||Array.isArray(d.facts)||!Object.values(d.facts).every(valid)||!Array.isArray(d.rows)||!d.rows.length)throw Error("Provide two distinct names, text facts and at least one row.");
 const ids=new Set();
 return d.rows.map((r,i)=>{
 if(!Array.isArray(r)||r.length!==6||!r.every(valid)||ids.has(norm(r[0])))throw Error("Check row "+(i+1)+" for duplicate ID or missing text.");
 const [id,surface,question,key,want,answer]=r;ids.add(norm(id));
 const fact=Object.prototype.hasOwnProperty.call(d.facts,key)?d.facts[key]:null;
 const hit=has(answer,d.product),rival=has(answer,d.rival);
 const rank=!fact?0:norm(fact)!==norm(want)?1:hit?4:rival?2:3;
 const action=[
 "Ask the catalog owner to verify "+key+" against the product spec. Leave it blank until confirmed.",
 "Check eligibility with the product team. Keep the existing "+key+" value unless corrected by a primary source.",
 "Compare the rival’s cited evidence with your product page. Check that "+key+" ("+fact+") is visible in the page and structured data. Repeat this question.",
 "Repeat the question with a category-specific variant. Check source coverage before editing the catalog.",
 "Read the answer to confirm whether the mention is a recommendation."
 ][rank];
 return {id,surface,question,key,want,answer,fact,hit,rival,rank,issue:["Missing fact","Value differs","Rival only · fact matches","Neither · fact matches","Mention"][rank],action,status:rank===4?"Mentions":"Pending"}
 }).sort((a,b)=>a.rank-b.rank)
}
function tests(){
 const a=audit(sample);
 const bad=[[],[sample.rows[0],sample.rows[0]],[["x"]]].map(rows=>{try{audit({...sample,rows});return false}catch(e){return true}});
 const checks=[...bad,has("AEROloop s1!","AeroLoop S1"),!has("S12","S1"),a.filter(x=>x.hit).length===3,a.filter(x=>!x.hit&&x.rival).length===3,a.map(x=>x.rank).join("")==="00123444"];
 if(!checks.every(Boolean))throw Error("Self-test failed");return checks.length
}

if(typeof module!=="undefined") module.exports={sample,audit,tests,has};
