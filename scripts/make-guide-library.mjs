/**
 * Lists the app's plans, prayers and sleep psalms for the Bible guide, so it can point people to them.
 * Run it after adding or renaming content:  node scripts/make-guide-library.mjs
 */
import { existsSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const SRC = new URL('../src/', import.meta.url);
globalThis.require = () => 0;

// The app's files leave out ".ts" and use "@/" for the src folder.
registerHooks({
  resolve: (specifier, context, next) => {
    const base = specifier.startsWith('@/') ? new URL(specifier.slice(2), SRC) : specifier.startsWith('.') ? new URL(specifier, context.parentURL) : null;
    const file = base && [`${base.href}.ts`, `${base.href}/index.ts`].find((href) => existsSync(new URL(href)));
    return file ? { url: file, format: 'module-typescript', shortCircuit: true } : next(specifier, context);
  },
});

const { PLANS, planLength } = await import('../src/data/plans.ts');
const { PSALM_SESSIONS, SESSIONS } = await import('../src/data/prayers.ts');

const KINDS = { prayer: 'prayer', sleep: 'sleep story', reflection: 'reflection' };
const library = [
  ...PLANS.map((plan) => ({ id: `plan:${plan.id}`, title: plan.title, about: `${planLength(plan)}-day reading plan, ${plan.label}` })),
  ...SESSIONS.map((session) => ({ id: `session:${session.id}`, title: session.title, about: `${session.minutes}-minute ${KINDS[session.kind]}, ${session.subtitle}` })),
  ...PSALM_SESSIONS.map((session) => ({ id: `session:${session.id}`, title: session.title, about: `psalm for sleep, Psalm ${session.passage.chapter}` })),
];
writeFileSync(new URL('../server/supabase/functions/ask/library.json', import.meta.url), `[\n${library.map((item) => `  ${JSON.stringify(item)}`).join(',\n')}\n]\n`);
console.log(`${library.length} items`);
