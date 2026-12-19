export { noteError } from './errors.js';
export { canonicalWorkspacePath, defaultScopeDescription, isAbsoluteWorkspacePath, normalizeScopeInput, resolveCurrentScopes, resolveScopeRef, scopeDisplayName, sessionShortId,               } from './scope.js';
export { normalizeInjectSettings,                                                                                       } from './inject-settings.js';
export { estimateTokens } from './rerank.js';
export { redactSecrets } from './secrets.js';
export { estimateCoverage } from './retrieval/metamemory.js';


//# sourceURL=source/memory-local/src/kernel.ts