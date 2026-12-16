const assert = require('node:assert/strict');
const { isPublicLesson } = require('./lesson-eligibility.js');
const videoSha256 = 'a'.repeat(64);
const published = {videoSha256, publication:{url:'https://x.com/alexa_griffith_/status/123',verifiedOn:'2026-12-15'}};
const released = {videoSha256, siteRelease:{state:'public-ready',authorizedBy:'Alexa Griffith',authorizedOn:'2026-12-15',authorization:'Explicit permission to release this exact finished lesson.',videoSha256}};
assert(isPublicLesson(published)); assert(isPublicLesson(released));
for (const status of ['draft','held','rejected']) assert(!isPublicLesson({...published,status}));
assert(!isPublicLesson({...published,withdrawn:true}));
assert(!isPublicLesson({videoSha256,status:'review-ready'}));
assert(!isPublicLesson({...released,siteRelease:{...released.siteRelease,videoSha256:'b'.repeat(64)}}));
assert(!isPublicLesson({...released,siteRelease:{...released.siteRelease,authorization:''}}));
assert(!isPublicLesson({...published,publication:{...published.publication,verifiedOn:undefined}}));
console.log('PASS: published and explicitly cleared site-first releases; drafts, holds, withdrawals and mismatched evidence rejected.');

const image = {image:'reference.png',imageSha256:videoSha256,siteRelease:{state:'public-ready',authorizedBy:'Alexa Griffith',authorizedOn:'2026-12-15',authorization:'Explicit permission to release this exact finished image.',imageSha256:videoSha256}};
assert(isPublicLesson(image));
assert(!isPublicLesson({...image,siteRelease:{...image.siteRelease,imageSha256:'b'.repeat(64)}}));
assert(!isPublicLesson({...image,status:'draft'}));
console.log('PASS: site-first image clearance binds the image hash; mismatches and drafts rejected.');
