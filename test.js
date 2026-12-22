const assert=require('assert').strict
const {sample,tests,audit}=require('./audit')
const capture=require('./capture')
async function run(){
 console.log(tests(),'built-in checks passed')
 const one={...sample,rows:[sample.rows[2]]}
 const result=await capture(one,'mock',async(model,prompt)=>{
   assert.equal(prompt,one.rows[0][2])
   return 'AeroLoop S1 only offers one year.'
 })
 const [row]=audit(result)
 assert.equal(row.hit,true)
 assert.equal(row.issue,'Value differs')
 assert.equal(row.status,'Pending')
 assert.equal(row.surface,'mock')
 await assert.rejects(capture(one,'mock',async()=>''),/Missing answer/)
 console.log('Capture, conflicting mention and failure tests passed')
}
run().catch(error=>{console.error(error);process.exitCode=1})
