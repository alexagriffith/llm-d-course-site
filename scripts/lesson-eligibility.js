// Public website release and social publication are separate evidence routes.
function isPublicLesson(lesson) {
  if (lesson.withdrawn || lesson.status === 'draft' || lesson.status === 'rejected' || lesson.status === 'held') return false;
  const publication = lesson.publication;
  if (publication && /^https:\/\/(x\.com|www\.instagram\.com|[^/]+\.substack\.com)\//.test(publication.url || '') && /^\d{4}-\d{2}-\d{2}$/.test(publication.verifiedOn || '')) return true;
  const release = lesson.siteRelease;
  const hashField = lesson.image ? 'imageSha256' : 'videoSha256';
  return Boolean(release && release.state === 'public-ready' && release.authorizedBy === 'Alexa Griffith' &&
    /^\d{4}-\d{2}-\d{2}$/.test(release.authorizedOn || '') &&
    typeof release.authorization === 'string' && release.authorization.trim().length >= 20 &&
    release[hashField] === lesson[hashField] && /^[a-f0-9]{64}$/.test(lesson[hashField] || ''));
}
if (typeof module !== 'undefined') module.exports = { isPublicLesson };
else globalThis.isPublicLesson = isPublicLesson;
