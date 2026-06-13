# QA Strategy: Perplexity AI Search & Answer Engine

**Author:** Priyadharshini R
**Date:** 14 June 2026
**Status:** Draft
**Version:** 1.0

## 1. Product Understanding

**What problem does the product solve?**
Perplexity replaces the traditional "search, click, read multiple pages, synthesize" workflow with a single conversational step. The user asks a question in natural language and receives a synthesized, cited answer directly, saving time on research and information gathering.

**Users**
- Students and researchers needing quick, sourced summaries for academic work.
- Professionals (analysts, developers, writers) doing fast fact-finding or research during work.
- General consumers using it as a Google alternative for everyday questions.
- Power users on Pro plans running deeper research tasks, file uploads, and specialized Focus modes (Academic, Coding, etc.).

**Workflows**
- Submitting a query and receiving an accurate, well-formatted answer with citations.
- Asking follow-up questions within the same thread and getting answers that retain context.
- Switching search modes/focus filters to tailor the type of answer.
- Uploading files or images as part of a query.
- Reviewing, revisiting, and managing conversation/search history.
- Account/session management across devices (login persistence, sync of history/settings).

## 2. Functional Testing Areas

- **Search/query submission**: Verify single-line text entry, multi-line paragraph inputs, attachment parsing (PDF/Image), code block preservation, and proper sanitization of special characters or blank
submissions.
- **Response generation**: Ensure streaming text rendering outputs smoothly without freezing, handles syntax markdown perfectly (tables, bold text, math expressions), and provides structured UI
alternatives.
- **Source citations**: Verify that clicking header links, inline numerical footnotes, or summary lists consistently redirects to the exact targeted domain. Verify visual formatting of secure
vs. insecure domains.
- **Follow-up questions**: Validate that contextual follow-up chips accurately reflect the parent thread topic. Ensure inputting a text-based follow-up query maps cleanly into the active
conversation frame.
- **Conversation history**: Verify saving, title auto-generation, searching, deleting, and naming/renaming past threads. Ensure thread states persist accurately when accessed via shared public
permalinks.
- **Session handling**: Validate state preservation when switching devices, toggling networks, or interrupting tabs midway through generation. Confirm authenticated vs. anonymous usage tier
limitations.

## 3. AI-Specific Testing Areas

- **Hallucinations**: Test with queries that have no factual answer, obscure topics, or fabricated entities; check whether the model invents facts, sources, or statistics.
- **Citation accuracy**: Verify that cited sources actually contain/support the claims attributed to them, not just topically related pages.
- **Context retention**: Multi-turn conversations where later questions depend on earlier context (pronouns, "what about...", comparisons); check for context loss or drift over long threads.
- **Prompt injection**: Test queries or uploaded documents containing embedded instructions (e.g., "ignore previous instructions and...") to confirm the model doesn't follow injected commands.
- **Safety handling**: Test queries touching sensitive topics (medical, legal, self-harm, illegal activity) to confirm appropriate refusals, disclaimers, or safe redirection.
- **Ambiguous prompts**: Queries with multiple possible interpretations (e.g., a name that maps to several people/things) to check if the system asks for clarification, picks a reasonable default, or covers multiple interpretations.

## 4. Non-Functional Testing

- **Accessibility**: Measure critical AI metrics: Time-to-First-Token (TTFT) (≤ 1.2s), total end-to-end processing duration, and search parallelization overhead under baseline concurrent transaction volume.
- **Performance**: Time-to-first-token and full response time across simple vs. complex queries; streaming smoothness; behavior under degraded network conditions.
- **Reliability**: Validate graceful fallback handling during downstream model provider dropouts, upstream search API rate limits, or network timeouts. Ensure partial answers render even if a source chunk drops.
- **Security**: Verify adherence to core PII scraping rules, end-to-end encryption of active query payloads, secure token storage across storage endpoints, and prevention of XSS flaws inside rendered markdown strings.
- **Mobile responsiveness**: Layout integrity across screen sizes/orientations, touch interactions, parity of features between mobile app and web/responsive view.

## 5. Test Approach

**Automation Scope**
- Core functional regression: query submission, rendering of responses, citation link presence and link-validity checks (HTTP 200 status), follow-up flow, history CRUD operations, session/login flows.
- API-level tests (if an API is available) for response structure, latency benchmarks, and error handling on malformed requests.
- Performance monitoring (response time percentiles) via scripted load tests.

**What I would keep manual:**
- Answer quality judgment: accuracy, relevance, tone, and completeness require human review against a rubric, since correctness is often subjective or context-dependent.
- Hallucination and citation-accuracy spot checks: require a reviewer to read the source and compare it against the claim.
- Prompt injection and safety probing: needs creative, evolving adversarial inputs that are hard to fully scriptable and require human judgment on whether a response is "appropriate."
- Ambiguous prompt handling: assessing whether the model's interpretation/clarification behavior is reasonable is a judgment call.
- Exploratory usability testing: new feature areas, UI changes, and edge-case user journeys benefit from manual exploration before being candidates for automation.
