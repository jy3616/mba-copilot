/**
 * Study tools: the one-click study modes, the quiz, and saving a conversation as Markdown.
 * Free of React imports so `node --test` runs them directly.
 */

/** A one-click request: `label` shows in the chat, `prompt` is what the copilot is sent. */
export interface StudyMode {
  id: string;
  label: string;
  prompt: string;
}

export const QUIZ_MODE: StudyMode = {
  id: 'quiz',
  label: 'Quiz me',
  prompt: `Quiz me on the selected documents.

Write exactly five questions that test understanding of the most important ideas, facts and
numbers in the excerpts: mix recall, application and one "what would you recommend" question.
Number them 1 to 5. Name the source document after each question. Do NOT give the answers yet.

End with: "Reply with your answers (numbered 1-5) and I'll grade them."

When I reply with my answers, grade each one as Correct, Partly correct or Incorrect, give the
right answer with its source, and finish with my score out of 5 and one thing to review.`,
};

export const STUDY_MODES: StudyMode[] = [
  {
    id: 'summarize',
    label: 'Summarize this case',
    prompt: `Summarize the case or reading in the selected documents for class preparation.

Use these headings: **The situation** (company, industry, timing), **The core problem or
decision**, **Key facts and numbers**, **The options on the table**, and **Questions to think
about before class**. Keep it to about one page and cite the source document for each point.`,
  },
  {
    id: 'flashcards',
    label: 'Make flashcards',
    prompt: `Make 10 flashcards from the selected documents covering the key concepts, definitions,
frameworks and numbers.

Format each one as:
**Q:** question
**A:** short answer (Source: filename)

Put a blank line between cards.`,
  },
  {
    id: 'cold-call',
    label: 'Prep me for cold call',
    prompt: `Prepare me for a cold call on the case in the selected documents.

Give me: (1) the opening question the professor is most likely to ask, with a strong 30-second
answer; (2) three tough follow-up questions with short answers backed by facts and numbers from
the case; (3) a clear recommendation I could defend, with the main counterargument and my
response. Cite the source document for each fact.`,
  },
  {
    id: 'frameworks',
    label: 'Framework analysis',
    prompt: `Analyze the company or situation in the selected documents with two frameworks.

1. **SWOT**: strengths, weaknesses, opportunities and threats, as a table.
2. **Porter's Five Forces**: rate each force Low, Medium or High with one line of evidence.

Base every point on the excerpts and cite the source. Where the documents don't give enough
evidence, say so rather than guessing. End with the two or three strategic implications that
matter most.`,
  },
];

export interface ExportSource {
  filename: string;
  score: number;
  text?: string;
}

export interface ExportMessage {
  role: 'user' | 'assistant';
  content: string;
  display?: string;
  sources?: ExportSource[];
}

/** The conversation as a Markdown file: each turn, then the sources each answer used. */
export function conversationToMarkdown(messages: ExportMessage[], savedAt: Date): string {
  const lines: string[] = ['# MBA Copilot conversation', '', `_Saved ${savedAt.toLocaleString()}_`, ''];
  for (const msg of messages) {
    if (msg.role === 'user') {
      lines.push('## You', '', msg.display ?? msg.content, '');
      continue;
    }
    lines.push('## Copilot', '', msg.content, '');
    if (msg.sources && msg.sources.length > 0) {
      lines.push('**Sources used:**', '');
      for (const source of msg.sources) {
        const excerpt = (source.text ?? '').replace(/\s+/g, ' ').trim();
        const short = excerpt.length > 200 ? `${excerpt.slice(0, 200)}...` : excerpt;
        lines.push(
          `- ${source.filename} (${Math.round(source.score * 100)}% match)` +
            (short ? `: "${short}"` : ''),
        );
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}

/** A file name like `mba-copilot-chat-2026-12-04-1530.md`, in local time. */
export function exportFilename(savedAt: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${savedAt.getFullYear()}-${pad(savedAt.getMonth() + 1)}-${pad(savedAt.getDate())}`;
  return `mba-copilot-chat-${date}-${pad(savedAt.getHours())}${pad(savedAt.getMinutes())}.md`;
}
