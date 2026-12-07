import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p));const raw=read('catalog/original-data.json'),audit=read('reports/source-audit.json'),index=read('catalog/knowledge-index.json'),examples=read('catalog/example-registry.json');const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
assert.equal(hash(audit.path),audit.sha256,'原始文件已变化');assert.equal(hash('catalog/original-data.json'),audit.sha256,'本地快照不一致');assert.deepEqual(read('catalog/relation-graph.json'),raw.relations);assert.equal(index.length,raw.knowledge.length);assert.equal(new Set(examples.map(e=>e.id)).size,examples.length);
const statuses=['NOT_IMPLEMENTED','IMPLEMENTED','DEMO_VERIFIED','NEEDS_FIX','VERIFIED'];const authorized=read('catalog/build-batches.json').flatMap(b=>b.knowledgeIds);let built=[];
function verifyComponentEvidence(unit) {
  const ledger = componentRecords.get(unit.id);
  assert(ledger?.verified && ledger.coreDeclaration && ledger.bindings.length, unit.id + ' 缺少核心实现或实操结果');
  assert(unit.verificationEvidence.some(e => e.path === 'reports/component-interactions/ledger.json'));
  for (const report of componentJourneys) {
    const rows = report.get(unit.id) || [];
    assert.equal(rows.length, 2);
    for (const variant of ['recommended', 'avoid']) {
      assert(rows.some(row => row.variant === variant && row.pass && row.commands && row.initial && row.final), unit.id + '/' + variant + ' 缺少操作证据');
    }
  }
}
const evidenceDir = 'reports/component-interactions';
const componentRecords = new Map();
const componentJourneys = [];
if (fs.existsSync(evidenceDir + '/ledger.json')) {
  for (const row of read(evidenceDir + '/ledger.json')) componentRecords.set(row.id,row);
  for (const mode of ['desktop','narrow','comparison']) {
    const groups = new Map();
    for (const row of read(evidenceDir + '/' + mode + '-journeys.json')) {
      if (!groups.has(row.id)) groups.set(row.id,[]);
      groups.get(row.id).push(row);
    }
    componentJourneys.push(groups);
  }
}
for(const [i,entry]of index.entries()){const original=raw.knowledge[i];assert.equal(entry.id,original.id);assert.equal(entry.kind,original.kind);assert.equal(entry.reviewStatus,original.review.status);assert.equal(entry.evidenceLevel,original.evidenceLevel);assert.deepEqual(entry.sourceReferences,original.sourceReferences);assert(statuses.includes(entry.implementationStatus));if(!entry.manifestPath){assert.equal(entry.implementationStatus,'NOT_IMPLEMENTED');assert.equal(entry.rulePath,null);continue}built.push(entry.id);assert(authorized.includes(entry.id),'越过已登记授权批次');const m=read(entry.manifestPath);for(const key of ['id','name','kind','category','evidenceLevel','reviewStatus','implementationStatus','demoVerificationStatus','componentTypes','relatedKnowledge','sourceReferences','rulePath','recommendedExamples','avoidExamples','comparisonExamples','implementationFiles','libraries','supportedFrameworks','verificationEvidence'])assert(key in m,`${m.id} 缺少 ${key}`);for(const p of [m.rulePath,...m.implementationFiles,...m.verificationEvidence.map(e=>e.path)])assert(fs.existsSync(p),`缺失 ${p}`);for(const type of ['recommendedExamples','avoidExamples','comparisonExamples']){assert(m[type].length>0);for(const e of m[type]){assert.equal(e.knowledgeId,m.id);assert(fs.existsSync(e.path));assert(fs.existsSync(e.sourcePath));assert(fs.readFileSync(m.rulePath,'utf8').includes(e.id),`文章未映射 ${e.id}`)}}const ref=read(m.rulePath.replace('rule.md','references/sources.json'));assert.deepEqual(ref.originalRecord,original);if(m.demoVerificationStatus==='VERIFIED' && m.componentVerification){verifyComponentEvidence(m)}else if(m.demoVerificationStatus==='VERIFIED'){const report=read(m.verificationEvidence.find(e=>e.path.endsWith('/results.json')).path);assert(!report.results.some(r=>r.status==='FAIL'));assert(report.results.some(r=>r.scenario.includes('recommended')))}}
function manifests(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?manifests(dir+'/'+e.name):e.name==='manifest.json'?[dir+'/'+e.name]:[])}
assert.deepEqual(manifests('knowledge').sort(),index.filter(e=>e.manifestPath).map(e=>e.manifestPath).sort(),'存在未登记或越界单元');
assert.deepEqual(built,authorized);assert.deepEqual(authorized.slice(0,audit.firstBatch.length),audit.firstBatch);console.log(`PASS: ${index.length} 原始索引，${built.length} 授权单元，${examples.length} 实例，源哈希与全部原始关联保持不变。`);
