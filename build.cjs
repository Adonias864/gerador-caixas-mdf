const fs=require('node:fs');
const tpl=fs.readFileSync('page.html','utf8');
const js=['geometry.js','view3d.js','exports.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
if(js.includes('</script>'))throw Error('Unsafe script end');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',tpl.replace('/*__APP__*/',()=>js));
