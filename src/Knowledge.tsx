/**
 * Public module surface. tests/coach.test.ts imports `reviewedLibrary` and the
 * `Article` type from this path, so the specifier stays stable while the
 * implementation is split between data and presentation.
 */
export { reviewedLibrary, articles, moduleNames, articleKinds, type Article } from './knowledge/library';
export { Knowledge, SourceLink } from './knowledge/KnowledgePanel';
