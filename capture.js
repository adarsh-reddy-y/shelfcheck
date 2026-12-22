const {audit}=require('./audit')
const fs=require('fs')
async function capture(input,model,generate){
  audit(input)
  const rows=[]
  const timestamp=new Date().toISOString()
  for(const [id,,question,key,value] of input.rows){
    const answer=await generate(model,question)
    if(typeof answer!=='string'||!answer.trim())throw Error('Missing answer for '+id)
    rows.push([id,model,question,key,value,answer.trim()])
  }
  return {...input,timestamp,rows}
}
async function generate(model,prompt){
  const response=await fetch('http://127.0.0.1:11434/api/generate',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model,prompt,stream:false}),
    signal:AbortSignal.timeout(180000),redirect:'error'
  })
  if(!response.ok)throw Error('Local model returned HTTP '+response.status)
  return (await response.json()).response
}
if(require.main===module){
  const [model,path]=process.argv.slice(2)
  if(!model||!path)throw Error('Usage: node capture.js MODEL INPUT.json')
  const input=JSON.parse(fs.readFileSync(path,'utf8'))
  capture(input,model,generate).then(result=>{
    fs.mkdirSync('captures',{recursive:true})
    const out='captures/'+Date.now()+'.json'
    fs.writeFileSync(out,JSON.stringify(result,null,2),{flag:'wx'})
    console.log(out)
  }).catch(error=>{console.error(error.message);process.exitCode=1})
}
module.exports=capture
