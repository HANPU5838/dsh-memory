import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryGetResultIds, memoryGetRequestsContent, toolCallDescription } from '../src/signals.ts';
test('memory_get 的纯文本渲染结果不会被当成 JSON 报错', () => {
    const event = {
        data: {
            message: {
                content: [{ type: 'text', text: '[0.812] abcdef12 (全局/fact) 部署脚本在 scripts/deploy.sh' }],
            },
        },
    };
    assert.deepEqual(memoryGetResultIds(event), []);
});
test('memory_get 的 JSON 结果仍能解析出 records', () => {
    const event = {
        data: {
            message: {
                content: [{ type: 'text', text: JSON.stringify({ records: [{ id: 'aaaa1111' }, { id: 'bbbb2222' }] }) }],
            },
        },
    };
    assert.deepEqual(memoryGetResultIds(event), ['aaaa1111', 'bbbb2222']);
});
test('工具参数解析：坏 JSON 静默返回 undefined / false', () => {
    assert.equal(toolCallDescription('{bad json'), undefined);
    assert.equal(memoryGetRequestsContent('[oops'), false);
    assert.equal(memoryGetRequestsContent('{"fields":["content"]}'), true);
});
