const fs=require('fs');
const lines=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean);
for(const l of lines){
  const o=JSON.parse(l);
  const c=o.message&&o.message.content;
  if(o.type!=='user'||!c) continue;
  const t=typeof c==='string'?c:c.filter(b=>b.type==='text').map(b=>b.text).join('\n');
  const a=t.search(/<!doctype html>/i), b=t.lastIndexOf('</html>');
  if(a>=0&&b>a){fs.writeFileSync('original.html',t.slice(a,b+7)+'\n');console.log('ok',b-a);break;}
}
