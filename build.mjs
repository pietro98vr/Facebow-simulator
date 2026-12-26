// node build.mjs: unisce i file di src/ in index.html, un solo file che funziona anche senza rete
import {readFileSync,writeFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('src/'+n,import.meta.url),'utf8').replace(/\r\n/g,'\n').trimEnd();
export const page=()=>`${read('head.html')}
<style>
${read('font.css')}
${read('style.css')}
</style>
</head>
${read('body.html')}
<script id="engine">
${read('engine.js')}
</script>
<script>
${read('frames.js')}
${read('en.js')}
${read('arco.js')}
${read('app.js')}
</script>
</body>
</html>
`;
if(process.argv[1]?.endsWith("build.mjs"))writeFileSync(new URL("index.html",import.meta.url),page());
