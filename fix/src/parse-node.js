return $input.all().map(({json:e})=>{
 const actor=new Map([['SYN-R1','rider'],['SYN-R2','other']]).get(e.from)
 if(!actor||!e.messageId||typeof e.text!=='string'||!e.text.trim()||e.text.length>280)throw Error('Invalid synthetic event')
 return {json:{...e,actor,cmd:command(e.text)}}
})
