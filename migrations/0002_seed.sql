-- Migration 0002: Verified open beginner-friendly GitHub issues (checked 2026-12-11)

INSERT OR IGNORE INTO curated_issues (
  slug,
  title,
  issue_url,
  repo_url,
  repo_full_name,
  project_description,
  language,
  difficulty,
  estimated_time,
  labels_json,
  github_description,
  beginner_summary,
  setup_guidance,
  suggested_skills_json,
  contribution_guide_url,
  issue_status,
  last_checked_at,
  issue_updated_at
) VALUES
(
  'vinitshahdeo-inspirational-quotes-4',
  'Add More Inspirational Quotes',
  'https://github.com/vinitshahdeo/inspirational-quotes/issues/4',
  'https://github.com/vinitshahdeo/inspirational-quotes',
  'vinitshahdeo/inspirational-quotes',
  'A lightweight npm package that returns random inspirational quotes and authors.',
  'JavaScript',
  'Starter',
  '< 1 hour',
  '["help wanted","good first issue","up for grabs","first-timers-only","beginner friendly"]',
  'Append your quote to `data.json` inside the `data/` folder and raise the PR:

```json
{
  "text": "Your new Quote",
  "from": "Author of your quote"
}
```

Notes from maintainer:
- Please avoid repetition of quotes.
- Do not make any changes in other files.
- Provide a source of truth (relevant link) in the PR description for the quote you added.
- Each PR should contain a single quote.',
  'An ideal very first GitHub pull request. You only edit one JSON file (`data/data.json`) to add a single verified quote and author, without touching build scripts or other files.',
  'Fork the repository, clone it locally, open `data/data.json`, verify your quote is not already listed, and add one JSON object with `text` and `from` fields. Run `npm test` if configured, or validate that `data/data.json` remains valid JSON before opening a PR.',
  '["Git & GitHub basics","JSON syntax","Fork & Pull Request workflow"]',
  'https://github.com/vinitshahdeo/inspirational-quotes/blob/master/README.md',
  'open',
  '2026-12-11',
  '2026-08-12T14:18:47Z'
),
(
  'mdn-content-23722',
  'VirtualKeyboard API Doc Tweaks',
  'https://github.com/mdn/content/issues/23722',
  'https://github.com/mdn/content',
  'mdn/content',
  'The official source repository for MDN Web Docs covering HTML, CSS, JavaScript, HTTP, and Web APIs.',
  'Markdown',
  'Starter',
  '1-2 hours',
  '["help wanted","Content:WebAPI","effort: medium"]',
  'Target page: https://developer.mozilla.org/en-US/docs/Web/API/VirtualKeyboard_API

The page could benefit from these improvements:
- Make a clear distinction between the visual viewport and the layout viewport: by default, only the visual viewport gets resized when the Virtual Keyboard appears, while the layout viewport remains untouched.
- Link to the Viewport meta tag documentation on the effect of interactive UI widgets (`overlays-content` behavior).

Supporting references listed in the issue:
- https://github.com/bramus/viewport-resize-behavior/blob/main/explainer.md
- https://developer.chrome.com/blog/viewport-resize-behavior/',
  'A focused documentation contribution to MDN Web Docs. You will clarify how mobile browsers resize the visual viewport (not the layout viewport) when the on-screen keyboard opens, and cross-link the viewport meta tag guide.',
  'Fork and clone `mdn/content`, locate the VirtualKeyboard API Markdown file under `files/en-us/web/api/virtualkeyboard_api/`, read the linked explainer so your wording is accurate, and run MDN''s local preview or lint checks (`yarn` / `npm` scripts listed in the repo) before submitting.',
  '["Markdown","Technical writing","Web API basics"]',
  'https://github.com/mdn/content/blob/main/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-12-03T05:16:54Z'
),
(
  'freecodecamp-71918',
  'Debugging a Registration Form Step 1 rejects a semicolonless final declaration',
  'https://github.com/freeCodeCamp/freeCodeCamp/issues/71918',
  'https://github.com/freeCodeCamp/freeCodeCamp',
  'freeCodeCamp/freeCodeCamp',
  'freeCodeCamp.org''s open-source codebase and interactive programming curriculum.',
  'TypeScript',
  'Easy',
  '1-2 hours',
  '["help wanted","scope: curriculum","js v9 cert"]',
  'Statement without semicolon failed to pass the test case on:
https://www.freecodecamp.org/learn/javascript-v9/workshop-debugging-registration-form/step-1

Submitted learner code:
```js
const nameInput = document.getElementById("name-input")
const ageInput = document.getElementById("age-input")
const btn = document.getElementById("submit-btn")
const result = document.getElementById("result")
```

Expected behavior: valid JavaScript statements without trailing semicolons should be accepted by the step''s test assertions.',
  'Learners writing valid JavaScript without semicolons are currently failing Step 1 of the Registration Form debugging workshop. Your fix will update the step''s test assertion so optional semicolons are accepted.',
  'Follow freeCodeCamp''s local setup guide (Node.js + pnpm). Search the curriculum directory for `workshop-debugging-registration-form` Step 1, inspect how the test checks the four `document.getElementById` declarations, and run the curriculum challenge tests locally.',
  '["JavaScript","TypeScript","AST or regex test assertions"]',
  'https://github.com/freeCodeCamp/freeCodeCamp/blob/main/README.md',
  'open',
  '2026-12-11',
  '2026-12-11T05:11:31Z'
),
(
  'processing-p5js-9316',
  '[p5.js 2.0+ Bug Report]: createRadio().disable(false) does not re-enable radio inputs',
  'https://github.com/processing/p5.js/issues/9316',
  'https://github.com/processing/p5.js',
  'processing/p5.js',
  'Client-side JavaScript creative coding platform for artists, designers, students, and educators.',
  'JavaScript',
  'Easy',
  '1-2 hours',
  '["Area:DOM","Good First Issue","p5.js 2.0+"]',
  'Calling `radio.disable(false)` does not re-enable radio inputs created with `createRadio()`.

Expected behavior:
Calling `radio.disable(false)` should re-enable the radio inputs so the user can select an option again.

Actual behavior:
Both radio inputs remain disabled (`disabled === true`) and their `disabled` attribute stays set to `"false"`.',
  'In HTML, setting `disabled="false"` on an `<input>` still disables it because `disabled` is a boolean attribute — it must be removed (`removeAttribute("disabled")`) or set via `.disabled = false`. This issue tracks fixing `disable(false)` on p5.js radio DOM elements.',
  'Clone `processing/p5.js`, install dependencies with `npm install`, locate `createRadio` and its `.disable()` method in the DOM module, update how `false` removes the `disabled` state, and add a unit test covering `disable(true)` followed by `disable(false)`.',
  '["JavaScript","HTML DOM boolean attributes","Unit testing"]',
  'https://github.com/processing/p5.js/blob/main/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-12-02T07:28:00Z'
),
(
  'keploy-3429',
  '[blog-website]: Fix new blog navbar alignment on scroll and shrink',
  'https://github.com/keploy/keploy/issues/3429',
  'https://github.com/keploy/keploy',
  'keploy/keploy',
  'Open-source platform for creating safe, isolated production sandboxes for API, integration, and E2E testing.',
  'Next.js',
  'Easy',
  '2-4 hours',
  '["Good First Issue","Help Wanted","blog-website","nextjs","OSS"]',
  'The new navbar on `keploy/blog-website` shrinks on scroll. When shrunk on the landing/home page, it does not match the exact width of the main content sections below (such as technology blogs and community blogs), causing visual misalignment.',
  'A clean frontend CSS/layout fix in Keploy''s Next.js blog website. You will inspect the scrolled/shrunk navbar container classes and align its max-width and horizontal padding with the blog grid sections.',
  'Check the `keploy/blog-website` repo referenced in the issue, run the Next.js dev server locally, scroll past the navbar threshold on the home page, and match the scrolled navbar container width/padding to the content wrapper. Include before/after screenshots in your PR.',
  '["Next.js / React","CSS / Tailwind layout","Browser DevTools"]',
  'https://github.com/keploy/keploy/blob/main/.github/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-12-11T08:33:12Z'
),
(
  'palisadoes-talawa-api-5032',
  'Test: src/graphql/types/Mutation/requestPasswordReset.ts',
  'https://github.com/PalisadoesFoundation/talawa-api/issues/5032',
  'https://github.com/PalisadoesFoundation/talawa-api',
  'PalisadoesFoundation/talawa-api',
  'GraphQL API backend powering the Talawa community management platform.',
  'TypeScript',
  'Moderate',
  '2-4 hours',
  '["good first issue","unapproved","no-issue-activity","test"]',
  'Improve code coverage for `src/graphql/types/Mutation/requestPasswordReset.ts` using integration testing via `mercuriusClient`.

Tasks:
1. Review uncovered branches in `requestPasswordReset.ts`.
2. Create `test/src/graphql/types/Mutation/requestPasswordReset.test.ts`.
3. Cover unauthenticated access, non-existent resources, authorization failures, invalid input arguments, and success cases.
4. Use unique identifiers (uuid/faker) and clean up test data in `afterEach`.',
  'A well-structured TypeScript testing task. Instead of changing production logic, you write integration tests for the `requestPasswordReset` GraphQL mutation following existing test files in `test/src/graphql/types/Mutation/`.',
  'Follow Talawa API''s setup instructions to start local services/test runner, read 2–3 sibling mutation test files to copy the exact `mercuriusClient` and cleanup conventions, and verify all new tests pass cleanly in isolation.',
  '["TypeScript","Vitest / unit & integration testing","GraphQL basics"]',
  'https://github.com/PalisadoesFoundation/talawa-api/blob/main/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-11-28T19:26:47Z'
),
(
  'scikit-learn-16370',
  'Lack of comparisons between regression forest split criteria',
  'https://github.com/scikit-learn/scikit-learn/issues/16370',
  'https://github.com/scikit-learn/scikit-learn',
  'scikit-learn/scikit-learn',
  'Machine learning library in Python providing tools for predictive data analysis.',
  'Python',
  'Moderate',
  'Half day',
  '["Documentation","help wanted","module:ensemble"]',
  'There are several types of split criteria (`criterion` parameter) when performing regression using `RandomForestRegressor` in scikit-learn, but insufficient documentation comparing them.

Suggested improvement:
Add an example plotting how prediction scores and behavior are affected by different split criteria across simulated datasets.',
  'A Python + scikit-learn documentation example task. You will write a clear, reproducible Sphinx-Gallery example script comparing `RandomForestRegressor` split criteria (such as `squared_error`, `absolute_error`, `friedman_mse`, `poisson`) with informative plots.',
  'Set up a scikit-learn Python development environment (conda or venv + editable install), inspect existing examples in `examples/ensemble/`, read the Sphinx-Gallery style rules in `CONTRIBUTING.md`, and check issue comments first in case someone already started a draft PR.',
  '["Python","scikit-learn","Matplotlib","Technical documentation"]',
  'https://github.com/scikit-learn/scikit-learn/blob/main/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-12-09T06:04:55Z'
),
(
  'prettier-20608',
  'Markdown: reference definition labels are decoded, breaking the link (regression in 3.9.0)',
  'https://github.com/prettier/prettier/issues/20608',
  'https://github.com/prettier/prettier',
  'prettier/prettier',
  'An opinionated code formatter supporting JavaScript, TypeScript, CSS, Markdown, and more.',
  'JavaScript',
  'Moderate',
  '2-4 hours',
  '["help wanted","lang:markdown"]',
  'When formatting Markdown reference link definitions such as:
```markdown
See [RFC&nbsp;9111][].

[RFC&nbsp;9111]: https://example.com/
```
Prettier 3.9.0+ decodes `&nbsp;` into a regular space in the definition label (`[RFC 9111]`) while keeping `[RFC&nbsp;9111][]` in the link, breaking CommonMark label matching.',
  'A focused bug fix in Prettier''s Markdown printer. CommonMark matches reference link labels using raw characters rather than decoded HTML entities, so the definition printer needs to preserve the raw label text.',
  'Clone `prettier/prettier`, install dependencies with Yarn, run existing Markdown tests (`yarn test tests/format/markdown/`), locate how reference definitions are printed in `src/language-markdown/`, and add a regression test snapshot.',
  '["JavaScript","AST / Markdown formatting","Jest snapshots"]',
  'https://github.com/prettier/prettier/blob/main/CONTRIBUTING.md',
  'open',
  '2026-12-11',
  '2026-12-03T08:10:16Z'
);
