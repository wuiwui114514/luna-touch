import {readFileSync as read,writeFileSync as write} from 'node:fs'
const get=name=>read(name,'utf8')
const app=['play.js','soft.js','games.js','render.js','main.js'].map(get).join('\n')
new Function(app)
const vendor='/* '+get('LICENSE-three')+' */\n'+get('three.js')
write('index.html',get('page.html').replace('<!--scripts-->',()=>'<script>'+vendor+'</script>\n<script>\n(()=>{\n'+app+'\n})()\n</script>'))
write('lite.html',get('page.html').replace('<!--scripts-->',()=>'<script>\n(()=>{\n'+app+'\n})()\n</script>'))
