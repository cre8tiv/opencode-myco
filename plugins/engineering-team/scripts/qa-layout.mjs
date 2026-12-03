// Where a project keeps QA plans and results, as path templates inside `qa_dir`.
//
// `qa_plan_path`, `qa_results_path` and `qa_multi_results_path` in project.md are templates
// with these tokens: {area} {ticket} {story} {epic} {date} {sha8}. The defaults reproduce
// the layout the plugin always used (`plans/{area}.md`, `runs/{date}-{ticket}/report.md`), so
// a project that sets none of them is unchanged. The agents resolve the tokens when they
// write; the merge gate turns a results template back into a pattern to find the file.
//
// A template that isn't repository-relative inside qa_dir, or that names a token that doesn't
// exist, counts as unset, for the same reason an unusable qa_dir does: the gate passes the
// paths to git.

export const DEFAULT_PLAN_PATH = 'plans/{area}.md';
export const DEFAULT_RESULTS_PATH = 'runs/{date}-{ticket}/report.md';
/** What the gate has always accepted, whatever the templates say. */
export const LEGACY_RESULTS = /^runs\/[^/]+\/report\.md$/;

const TOKENS = {
  area: '[^/]+',
  ticket: '[^/]+',
  story: '[^/]+',
  epic: '[^/]+',
  date: '\\d{4}-\\d{2}-\\d{2}',
  sha8: '[0-9a-fA-F]{8}',
};

/** @returns {string|null} the template cleaned up, or null when it can't be used */
export function cleanTemplate(value) {
  const v = String(value ?? '').trim().replace(/\\/g, '/').replace(/^(\.\/)+/, '');
  if (!v || v.startsWith('/') || /^[A-Za-z]:/.test(v) || v.endsWith('/')) return null;
  if (v.split('/').some((s) => s === '' || s === '.' || s === '..')) return null;
  for (const [, name] of v.matchAll(/\{([^}]*)\}/g)) if (!(name in TOKENS)) return null;
  if (/[{}]/.test(v.replace(/\{[a-z0-9]+\}/g, ''))) return null;
  return v;
}

/** A regular expression for the paths a template can resolve to, relative to qa_dir. */
export function templatePattern(template) {
  const parts = template.split(/(\{[a-z0-9]+\})/).map((p) => {
    const token = p.match(/^\{([a-z0-9]+)\}$/);
    return token ? TOKENS[token[1]] : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  });
  return new RegExp(`^${parts.join('')}$`);
}

/** The directory a template starts in, for a message that says where the gate looked: `plans/`. */
export function templateRoot(template) {
  const dirs = template.split('/').slice(0, -1);
  const fixed = [];
  for (const d of dirs) { if (d.includes('{')) break; fixed.push(d); }
  return fixed.length ? `${fixed.join('/')}/` : '';
}

/**
 * What the gate accepts as a QA results file.
 * @param {(key: string) => string|undefined} get reads a key from project.md
 */
export function resultsMatcher(get) {
  const main = cleanTemplate(get('qa_results_path')) ?? DEFAULT_RESULTS_PATH;
  const multi = cleanTemplate(get('qa_multi_results_path'));
  const patterns = [templatePattern(main), LEGACY_RESULTS, ...(multi ? [templatePattern(multi)] : [])];
  return { template: main, root: templateRoot(main), matches: (path) => patterns.some((p) => p.test(path)) };
}
