import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conversationToMarkdown, exportFilename, QUIZ_MODE, STUDY_MODES } from './study-tools.ts';

test('every study mode has a unique id, a label and a prompt', () => {
  const modes = [QUIZ_MODE, ...STUDY_MODES];
  assert.equal(new Set(modes.map((m) => m.id)).size, modes.length);
  for (const mode of modes) {
    assert.ok(mode.label.length > 0);
    assert.ok(mode.prompt.length > 50);
  }
});

test('the quiz asks five questions and holds back the answers', () => {
  assert.match(QUIZ_MODE.prompt, /five questions/);
  assert.match(QUIZ_MODE.prompt, /Do NOT give the answers/);
});

test('a conversation becomes Markdown with short labels and sources', () => {
  const md = conversationToMarkdown(
    [
      { role: 'user', content: 'the long hidden prompt', display: 'Quiz me' },
      {
        role: 'assistant',
        content: '1. What is NPV?',
        sources: [{ filename: 'Finance/Week1.pdf', score: 0.823, text: 'NPV  is\nthe value' }],
      },
      { role: 'user', content: '1. Net present value' },
    ],
    new Date(2026, 11, 4, 15, 30),
  );
  assert.match(md, /^# MBA Copilot conversation/);
  assert.match(md, /## You\n\nQuiz me\n/);
  assert.doesNotMatch(md, /long hidden prompt/);
  assert.match(md, /## Copilot\n\n1\. What is NPV\?/);
  assert.match(md, /- Finance\/Week1\.pdf \(82% match\): "NPV is the value"/);
  assert.match(md, /## You\n\n1\. Net present value/);
});

test('long excerpts are cut to 200 characters', () => {
  const md = conversationToMarkdown(
    [{ role: 'assistant', content: 'a', sources: [{ filename: 'f', score: 1, text: 'x'.repeat(300) }] }],
    new Date(),
  );
  assert.match(md, new RegExp(`"${'x'.repeat(200)}\\.\\.\\."`));
});

test('the file name carries the local date and time', () => {
  assert.equal(exportFilename(new Date(2026, 0, 5, 9, 7)), 'mba-copilot-chat-2026-01-05-0907.md');
});
