/** 实体/标识符归一化的唯一来源；改规则时必须同时递增版本号。 */
export const ENTITY_NORMALIZATION_VERSION = 2;

const IDENTIFIER_SYNONYMS = new Map                ([
    ['aarch64', 'arm64'],
    ['arm64', 'arm64'],
    ['x86_64', 'x86_64'],
    ['amd64', 'x86_64'],
    ['x64', 'x86_64'],
    ['armv7', 'arm32'],
    ['armhf', 'arm32'],
    ['nodejs', 'node'],
]);

export function canonicalIdentifier(token        )         {
    const key = token.trim().toLowerCase().replace(/_/g, '');
    return IDENTIFIER_SYNONYMS.get(key) ?? key;
}

export function normalizeEntityIdentifier(raw        )         {
    return canonicalIdentifier(raw);
}


//# sourceURL=source/memory-local/src/entity-normalize.ts