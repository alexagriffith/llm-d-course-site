const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'shorts'),data=JSON.parse(fs.readFileSync(path.join(dir,'lessons.json')));
const {isPublicLesson}=require('./lesson-eligibility.js');
const ids=new Set();for(const x of data.lessons){assert(!ids.has(x.id),'Duplicate lesson');ids.add(x.id);assert(isPublicLesson(x),'Missing public-release evidence: '+x.id);assert(/^[a-f0-9]{64}$/.test(x.videoSha256),'Missing video hash');assert(fs.existsSync(path.join(dir,x.poster)),'Missing poster '+x.id);assert(!x.src.includes('/'),'Asset filename only');assert(Number.isInteger(x.width)&&x.width>0&&Number.isInteger(x.height)&&x.height>0,'Missing video dimensions '+x.id);if(x.animation)assert(fs.existsSync(path.resolve(dir,x.animation.split('?')[0].replace(/\/$/,'/index.html'))),'Missing animation '+x.id);}
assert(fs.readFileSync(path.join(dir,'course.css'),'utf8').includes('video[hidden]'),'Hidden video rule missing');
for(const p of ['course.js','flow-control.html','shared-inference.html','endpoint-picker.html'])assert(fs.existsSync(path.join(dir,p)));
console.log('PASS: '+ids.size+' public lessons, unique IDs, release evidence, hashes, posters, interactive assets and toggle rule.');

const catalog=JSON.parse(fs.readFileSync(path.join(root,'courses.json')));assert.deepEqual(catalog.map(c=>c.id),['inference-fundamentals','foundations','shared-inference','flow-control','red-hat-ai-platform']);for(const c of catalog)assert(fs.existsSync(path.join(root,c.href.split('?')[0])));assert(fs.readFileSync(path.join(dir,'course.js'),'utf8').includes('video.width=item.width'));console.log('PASS: stable player dimensions and one navigation catalog.');

const shortCourses=new Set(['flow-control','shared-inference','foundations','inference-fundamentals']);for(const lesson of data.lessons){const course=lesson.course||(lesson.id.startsWith('inference-')?'shared-inference':'flow-control');assert(shortCourses.has(course),'Unknown short course '+course);}console.log('PASS: every published short belongs to a known course.');

const llmd=JSON.parse(fs.readFileSync(path.join(root,'chapters.json'))).course.chapters.find(c=>c.id==='chapter-01');
const saturation=llmd.items.find(i=>i.id==='endpoint-saturation'), published=data.lessons.find(i=>i.id==='endpoint-saturation');
assert(saturation && published.course==='foundations');assert.equal(saturation.videoSha256,published.videoSha256);assert.equal(saturation.publication.url,published.publication.url);assert(saturation.src.endsWith('/'+published.src));
assert(fs.readFileSync(path.join(dir,'endpoint-picker.html'),'utf8').includes('chapter.html?c=chapter-01#endpoint-saturation'));
console.log('PASS: Saturation belongs to llm-d, matches the publication ledger, and retains its old URL.');

const fundamentals=JSON.parse(fs.readFileSync(path.join(root,'chapters.json'))).course.chapters.find(c=>c.id==='inference-fundamentals');
const grouped=fundamentals.groups.flatMap(g=>g.items);
assert.equal(new Set(grouped).size,grouped.length,'A fundamentals lesson occurs in more than one section');
assert.deepEqual(new Set(grouped),new Set(fundamentals.items.map(i=>i.id)),'Every fundamentals lesson must have one section');
for(const lesson of data.lessons.filter(x=>x.course==='inference-fundamentals')){
 const item=fundamentals.items.find(i=>i.id===lesson.id);assert(item,'Missing fundamentals lesson '+lesson.id);
 assert.equal(item.videoSha256,lesson.videoSha256);assert.equal(item.publication.url,lesson.publication.url);assert.equal(item.src,data.videoBase+lesson.src);
}
assert(fs.readFileSync(path.join(dir,'inference-basics.html'),'utf8').includes("'../chapter.html?c=inference-fundamentals'+location.hash"));
console.log('PASS: one fundamentals course, complete section coverage, exact media bindings and preserved old lesson anchors.');

for(const chapter of JSON.parse(fs.readFileSync(path.join(root,'chapters.json'))).course.chapters){
 if(chapter.groups?.length){
  const ids=chapter.items.map(item=>item.id);
  const assigned=chapter.groups.flatMap(group=>group.items);
  assert(assigned.length===new Set(assigned).size,'Lesson appears in multiple sections: '+chapter.id);
  assert(ids.length===assigned.length&&ids.every(id=>assigned.includes(id)),'Every lesson needs an explicit section: '+chapter.id);
  for(const group of chapter.groups){
   const mediaKinds=new Set(group.items.map(id=>Boolean(chapter.items.find(item=>item.id===id)?.image)));
   assert(mediaKinds.size<=1,'Static images and videos need separate sections: '+group.id);
  }
 }

 for(const item of chapter.items.filter(x=>x.image)){
  assert(isPublicLesson(item),'Missing static-reference release evidence '+item.id);
  assert(/^[a-f0-9]{64}$/.test(item.imageSha256),'Missing image hash '+item.id);
  assert(typeof item.alt==='string'&&item.alt.trim(),'Missing image description '+item.id);
  assert(item.width>0&&item.height>0,'Missing image dimensions '+item.id);
  assert(/^https:\/\/github.com\/alexagriffith\/llm-d-course-site\/releases\/download\//.test(item.image),'Image must use maintained release storage');
  assert(chapter.groups.some(g=>g.items.includes(item.id)),'Static reference missing course section '+item.id);
 }
}
console.log('PASS: static references have public-release evidence, hashes, descriptions, dimensions and course placement.');

assert(fs.existsSync(path.join(root,'reference.html')),'Missing full-resolution reference viewer');
assert(fs.readFileSync(path.join(root,'site.js'),'utf8').includes("'reference.html?id=' + encodeURIComponent(item.id)"),'Static viewer link is missing');
assert(fs.readFileSync(path.join(root,'site.js'),'utf8').includes('diagramCarouselEl(group, groupItems, resolver)'),'Static groups must render inline as a carousel');
console.log('PASS: static groups use an inline carousel; legacy viewer links remain available.');

for (const chapter of [...JSON.parse(fs.readFileSync(path.join(root,'chapters.json'))).course.chapters, ...Object.entries(data.readings||{}).map(([id,readings])=>{assert(shortCourses.has(id),'Unknown reading course '+id);return {id,readings}})]) {
 const urls=new Set();
 for (const reading of chapter.readings||[]) {
  assert(reading.title?.trim(),'Reading needs a title');
  assert(/^https:\/\//.test(reading.href),'Reading needs an HTTPS URL');
  assert(reading.publication?.url===reading.href && reading.publication.verifiedOn,'Reading must point to its verified published source');
  assert(!urls.has(reading.href),'Duplicate reading'); urls.add(reading.href);
 }
}
console.log('PASS: reading links use verified canonical publications without duplicating article drafts.');
