import entries from '../../catalog/knowledge-index.json';
const manifests=import.meta.glob('/knowledge/**/manifest.json',{eager:true,import:'default'});
export const units=entries.filter(e=>e.manifestPath).map(e=>manifests['/'+e.manifestPath]);
export const demos=import.meta.glob('/knowledge/**/examples/*/Demo.jsx',{eager:true,import:'default'});
export const files=import.meta.glob(['/knowledge/**/*.md','/knowledge/**/*.jsx','/knowledge/**/*.css','/knowledge/**/*.json','/catalog/library-registry.json'],{eager:true,query:'?raw',import:'default'});
export {entries};
