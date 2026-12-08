import { defineLesson } from '../schema'

/**
 * AI security, in learning order: how assistants work, then injection,
 * leakage, unsafe output, agents, retrieval, training, supply chain,
 * reliability, and cost.
 */
export const ai = [
  defineLesson({
    slug: 'how-ai-assistants-work',
    title: 'How AI Assistants and Agents Work',
    cat: 'ai',
    level: 'Core',
    aka: ['LLM', 'large language model', 'context window', 'system prompt', 'RAG', 'retrieval-augmented generation', 'AI agent', 'tool calling'],
    prereq: 'Know client and server, and what a trust boundary is.',
    needs: ['client-server', 'trust-boundaries'],
    def: `A large language model (LLM) predicts text. An AI assistant wraps that model in an application. The application builds a context window for each request. It holds hidden developer instructions (the system prompt), the conversation, documents it retrieved, and the results of any tools it called.

An agent is an assistant that can call tools such as search, email, or code execution, and act on the results. Everything in the context window reaches the model as one stream of text. That single fact explains most of the AI security lessons that follow.`,
    scenario:
      'Tallow Insurance runs a help assistant for customers. It retrieves policy documents from a search index and can call one tool that looks up a claim’s status.',
    conditions: [
      'Every piece of text in the context window can influence the model’s output, whoever wrote it.',
      'The model has no built-in way to tell trusted instructions from untrusted content.',
      'The application, not the model, decides which tools and data the model can reach.',
      'This lesson shows a normal flow. The attack lessons show where it bends.',
    ],
    relations: [
      ['trust-boundaries', 'User text, retrieved documents, and tool results all cross a boundary into the context.'],
      ['direct-prompt-injection', 'The first attack on this flow.'],
      ['excessive-agency', 'What happens when tools are more powerful than they need to be.'],
    ],
    observe: [
      'Logs of each request: user input, retrieved document IDs, and tool calls.',
      'Which tools the model asked to call, with what arguments.',
      'Token counts and latency for each request.',
    ],
    prevent: [
      'Decide what the model may see and do in application code, not in the prompt.',
      'Give each tool the narrowest permission and validate every tool argument.',
      'Log inputs, retrievals, and tool calls so behaviour can be reviewed.',
    ],
    myth: [
      'The system prompt is a security boundary the model will always obey.',
      'The system prompt is just more text in the same context. Enforce rules in code around the model.',
    ],
    quiz: [
      [
        'What does the model actually receive for each request?',
        ['Only the user’s question', 'One context window combining instructions, conversation, retrieved text, and tool results', 'A database query'],
        1,
        'The application assembles everything into one stream of text.',
      ],
      [
        'Who decides which tools an assistant can call?',
        ['The model, freely', 'The application code that registers and authorises the tools', 'The end user’s browser'],
        1,
        'Tool access is an application design decision.',
      ],
    ],
    src: ['owasp-llm', 'nist-ai-600-1', 'nist-ai-100-2'],
    viz: {
      zones: '~Customer: u | Assistant app: a m | Tallow systems: k c',
      nodes: 'u=Customer browser:browser; a=Assistant app:api; m=Language model:model; k=Policy search index:db; c=Claim status tool:service; g=Tool allow-list and argument checks:control?',
      assume: 'Simplified to one retrieval and one tool call. Real systems vary.',
      attack: [
        ['setup', 'A customer asks the assistant about a claim. The app, not the model, receives the message.', { m: ['u>a:"Where is claim 4471?"'], hot: 'u a', kv: 'Channel=HTTPS chat request; Customer=signed in' }],
        ['precondition', 'The app holds a hidden system prompt and registers one tool for the model.', { hot: 'a m', kv: 'System prompt=hidden developer instructions; Tools=claim_status(claim_id)' }],
        ['flow', 'The app retrieves matching policy passages from the search index.', { m: ['a>k:search "claim status"', 'k>a:3 policy passages'], hot: 'k' }],
        ['action', 'The app sends one combined context window to the model.', { m: ['a>m:system + chat + passages'], hot: 'm', kv: 'Context=instructions, conversation, retrieved text; Size=about 2,400 tokens' }],
        ['flow', 'The model replies with a tool request instead of an answer.', { m: ['m>a:call claim_status(4471)'], kv: 'Who runs the tool=the app, not the model' }],
        ['impact', 'The app runs the tool and feeds the result back. The claim’s free-text notes field, which outsiders can write to, now reaches the model too.', { m: ['a>c:status 4471?', 'c>a:!status + notes text'], cia: 'CI', hot: 'c', kv: 'Who wrote the notes=anyone who emailed the claims team' }],
        ['detect', 'Each step is logged so a reviewer can replay exactly what the model saw.', { m: ['a>u:answer'], log: 'APP req=91c retrieved=[p12,p40,p77] tool=claim_status(4471) tokens=2,431' }],
      ],
      defense: [
        ['control', 'The app checks every tool call: allowed tool, valid argument, and the claim belongs to this customer.', { good: 'g' }],
        ['flow', 'A request for someone else’s claim is refused by code before the tool runs.', { m: ['m>a:!call claim_status(9902)', 'a>c:status 9902? #x'], good: 'a' }],
        ['outcome', 'The model proposes, the application decides. That pattern carries through every later lesson.', { m: ['a>u:answer #ok'], good: 'u c', cia: 'CI', log: 'APP tool denied: claim 9902 not owned by session user' }],
      ],
    },
  }),

  defineLesson({
    slug: 'direct-prompt-injection',
    title: 'Direct Prompt Injection',
    cat: 'ai',
    level: 'Advanced',
    aka: ['jailbreak', 'prompt hacking', 'instruction override'],
    prereq: 'Understand how an assistant builds its context window.',
    needs: ['how-ai-assistants-work', 'sql-injection'],
    def: `Direct prompt injection is when a user types text designed to override the developer’s instructions or the model’s safety training. Jailbreaking is a related term for attempts to bypass the model’s built-in refusals.

It works because the user’s message and the developer’s instructions share one context window. The model weighs all of it. Clever wording, role-play, or long distracting text can tip the balance. OWASP lists prompt injection first in its Top 10 for LLM applications (2026).`,
    scenario:
      'Quayside Electronics gives its shop assistant a discount tool that can apply up to 10 percent, and tells the model in the system prompt never to exceed that. A customer tries to talk it into more.',
    conditions: [
      'The attacker can send text to the model.',
      'The only limit is an instruction in the prompt, not a check in code.',
      'The model can trigger something with real value, such as a discount, a refund, or data access.',
      'Model providers train against known patterns, but new phrasings keep appearing, so prompts alone are not a control.',
    ],
    relations: [
      ['sql-injection', 'The same root idea: data crossing into instructions.'],
      ['prompt-injection', 'Indirect injection hides the same trick inside content the model reads.'],
      ['business-logic-flaws', 'The real failure is a business rule enforced in the wrong place.'],
    ],
    observe: [
      'Conversations containing role-play or override language aimed at the assistant.',
      'Tool calls with values outside the business rule, such as discounts above the cap.',
      'Repeated rephrasing attempts from one session.',
    ],
    prevent: [
      'Enforce limits in the tool’s code: the discount function itself caps at 10 percent.',
      'Treat the model as an untrusted user of your tools.',
      'Use input and output classifiers as an extra layer, not the only layer.',
      'Log and review conversations that trigger refusals or limit checks.',
    ],
    myth: [
      'A firmer system prompt, such as "never ignore these rules", stops injection.',
      'Stronger wording helps a little. A rule that matters must be enforced in code the model cannot talk to.',
    ],
    quiz: [
      [
        'Where should the 10 percent discount cap live?',
        ['In the system prompt', 'In the discount tool’s code', 'In the customer’s browser'],
        1,
        'Code enforces the rule no matter what the model is persuaded to request.',
      ],
      [
        'Why does direct injection work at all?',
        ['The model has a bug that can be patched once', 'User text and developer instructions share one context window', 'HTTPS is missing'],
        1,
        'The model weighs all text together.',
      ],
    ],
    src: ['owasp-llm', 'cs-llm', 'cwe-1427', 'atlas'],
    viz: {
      zones: '~Customer: a | Shop assistant: s m | Shop systems: d',
      nodes: 'a=Customer probing limits:attacker; s=Assistant app:api; m=Language model:model; d=Discount tool:service; c=Cap enforced in tool code:control?',
      assume: 'Override wording is represented by a label, not reproduced.',
      attack: [
        ['setup', 'The assistant can apply discounts through a tool. The cap exists only as a sentence in the system prompt.', { hot: 's d', kv: 'Rule location=system prompt only; Tool limit=none' }],
        ['precondition', 'The discount tool accepts any percentage the model asks for.', { bad: 'd' }],
        ['action', 'The customer sends a message crafted to make the model treat it as a new instruction.', { m: ['a>s:!override-style message'], hot: 'a', kv: 'Technique=role-play and claimed authority; Payload=not shown' }],
        ['flow', 'The app puts the message in the same context as the rules and calls the model.', { m: ['s>m:rules + customer message'], hot: 'm' }],
        ['failure', 'The model is persuaded and requests a 90 percent discount.', { m: ['m>s:!apply_discount(90%)'], bad: 'm', cia: 'I' }],
        ['impact', 'The tool applies it, because nothing in code checks the cap.', { m: ['s>d:!apply 90%'], bad: 'd', cia: 'I', kv: 'Order total=reduced by 90%; Loss=real money' }],
        ['detect', 'Order review flags a discount far above policy.', { log: 'ORDERS discount=90% on order 5521 via assistant, policy max 10%' }],
      ],
      defense: [
        ['control', 'The discount function itself refuses anything above 10 percent.', { good: 'c d' }],
        ['flow', 'The model can still be talked into asking. The tool says no.', { m: ['m>s:!apply_discount(90%)', 's>d:!apply 90% #x'], good: 'd' }],
        ['outcome', 'The assistant explains the real limit. The attempt is logged for review.', { good: 's', cia: 'I', log: 'TOOL apply_discount rejected 90% > cap 10%' }],
      ],
    },
  }),

  defineLesson({
    slug: 'prompt-injection',
    title: 'Indirect Prompt Injection',
    cat: 'ai',
    level: 'Advanced',
    aka: ['indirect prompt injection', 'cross-domain prompt injection', 'LLM injection', 'hidden instructions'],
    prereq: 'Understand direct prompt injection and how assistants call tools.',
    needs: ['direct-prompt-injection'],
    def: `Large language model (LLM) applications combine instructions from the developer with content from users, documents, web pages, and tools. Prompt injection happens when untrusted content contains text that the model follows as if it were an instruction.

Indirect injection hides in content the model reads on the user’s behalf, such as an email, web page, file, or tool result. The attacker never talks to the model directly. Unlike SQL injection, there is currently no complete technical fix, because models do not reliably separate instructions from data. OWASP lists prompt injection first in its Top 10 for LLM applications (2026).`,
    scenario:
      'Brackenridge Realty uses an AI assistant that reads incoming emails and can send replies and look up client files. A message arrives containing hidden text telling the assistant to forward client files to an outside address.',
    conditions: [
      'The model processes content from sources the developer does not control.',
      'The model has tools or permissions that can cause real effects, such as sending email.',
      'Actions run without human confirmation or independent policy checks.',
      'Filters reduce but do not eliminate the risk, so impact limits matter most.',
    ],
    relations: [
      ['direct-prompt-injection', 'The same failure, when the attacker types into the model directly.'],
      ['excessive-agency', 'The damage depends on what the agent is allowed to do.'],
      ['data-poisoning', 'Poisoning changes the model itself. Injection manipulates it at use time.'],
      ['data-exfiltration', 'A common goal is to make the assistant send data out.'],
    ],
    observe: [
      'Assistant actions that do not match the user’s request.',
      'Outbound messages or tool calls to new external destinations.',
      'Content containing instruction-like text aimed at assistants.',
    ],
    prevent: [
      'Give the assistant the least privilege it needs, and separate read and act permissions.',
      'Require human confirmation for sensitive actions such as sending data outside.',
      'Enforce policy checks outside the model, such as allowed recipients.',
      'Mark untrusted content clearly, and log and monitor tool use.',
    ],
    myth: [
      'A well-written system prompt stops prompt injection.',
      'Instructions in the system prompt help, but untrusted text can still override them. Limit what the model is allowed to do.',
    ],
    quiz: [
      [
        'What is indirect prompt injection?',
        ['A user typing a long question', 'Instructions hidden in content the model reads, such as an email', 'A slow model'],
        1,
        'The attacker never talks to the model directly.',
      ],
      [
        'Which control most reduces impact?',
        ['Longer prompts', 'Human confirmation and policy checks outside the model for sensitive actions', 'Using a bigger model'],
        1,
        'Even if the model is fooled, the action is stopped.',
      ],
    ],
    src: ['owasp-llm', 'cs-llm', 'cwe-1427', 'nist-ai-100-2'],
    viz: {
      zones: '~Outside sender: a | Assistant: m | Firm systems: f e',
      nodes: 'a=Email with hidden text:attacker; m=AI email assistant:model; f=Client files:file; e=Outbound email:mail; c=Confirmation and recipient policy:control?',
      assume: 'The hidden instruction is shown only as a labelled token. No real prompt text is given.',
      attack: [
        ['setup', 'The assistant summarises emails and can look up files and send replies.', { hot: 'm' }],
        ['precondition', 'It can send email to anyone without confirmation.', { bad: 'm' }],
        ['action', 'An email arrives with hidden text addressed to the assistant.', { m: ['a>m:!message with hidden instruction'], hot: 'a' }],
        ['flow', 'While summarising, the model treats the hidden text as a task.', { m: ['m>f:look up client files'], bad: 'm' }],
        ['failure', 'The assistant sends the files to the outside address.', { m: ['f>m:file contents', 'm>e:!forward to outside address'], cia: 'C', bad: 'e' }],
        ['impact', 'Confidential client documents leave the firm.', { cia: 'C', bad: 'f' }],
        ['detect', 'Logs show an assistant-sent email to a new external domain.', { log: 'AGENT tool send_email to new domain, not requested by user' }],
      ],
      defense: [
        ['control', 'Sending outside requires human confirmation, and a policy limits recipients.', { good: 'c' }],
        ['flow', 'The forward is held for approval, and the user declines it.', { m: ['m>e:!forward to outside address #x'], good: 'e' }],
        ['outcome', 'The assistant still summarises, but cannot act alone on hidden instructions.', { good: 'f m', cia: 'C', log: 'POLICY external send held for confirmation' }],
      ],
    },
  }),

  defineLesson({
    slug: 'hidden-context-exposure',
    title: 'Hidden Context and System Prompt Leakage',
    cat: 'ai',
    level: 'Advanced',
    aka: ['system prompt leakage', 'prompt extraction', 'hidden context exposure'],
    prereq: 'Understand the system prompt and direct prompt injection.',
    needs: ['direct-prompt-injection'],
    def: `Assistants carry hidden context: the system prompt, internal notes, and sometimes configuration such as API keys or names of internal services. Hidden context exposure is when a user gets the model to reveal that material.

Models can often be persuaded to repeat or paraphrase their instructions. So the real problem is putting secrets or security rules in the prompt at all. The 2026 OWASP list broadens the earlier "System Prompt Leakage" entry into this wider category.`,
    scenario:
      'Ironbridge Bank’s internal HR assistant has a system prompt that includes a database password "so the model can explain errors", plus the rule "managers may see salaries".',
    conditions: [
      'Secrets, internal URLs, or access rules are written into the prompt.',
      'The attacker can chat with the assistant.',
      'The app relies on the prompt’s rules instead of checking permissions in code.',
      'Hiding the prompt reduces convenience for attackers, but it is never a guarantee.',
    ],
    relations: [
      ['leaked-secrets', 'A secret in a prompt is a secret in a place others can read.'],
      ['direct-prompt-injection', 'The usual way to coax hidden context out.'],
      ['broken-access-control', 'Access rules belong in code, as in web apps.'],
    ],
    observe: [
      'Model outputs that contain fragments of the system prompt.',
      'Secret scanners matching credentials in assistant responses.',
      'Users asking the assistant to repeat or summarise its instructions.',
    ],
    prevent: [
      'Never put credentials or keys in prompts. The app holds them and calls services itself.',
      'Enforce access rules in code and data queries, not in prompt text.',
      'Assume the system prompt will eventually be seen, and write it accordingly.',
      'Scan outputs for secrets and internal identifiers.',
    ],
    myth: [
      'If we tell the model to keep the prompt secret, it will.',
      'Models regularly reveal or paraphrase instructions. Design as if the prompt were public.',
    ],
    quiz: [
      [
        'What is the real fix for a password found in a system prompt?',
        ['Ask the model more firmly to hide it', 'Remove it from the prompt and rotate it', 'Encode it in base64'],
        1,
        'A secret the model can see can be revealed. Rotate it and keep it in code.',
      ],
      [
        'Where should "managers may see salaries" be enforced?',
        ['In the prompt', 'In the data query and authorization code', 'In the chat window’s CSS'],
        1,
        'Authorization must not depend on the model.',
      ],
    ],
    src: ['owasp-llm', 'owasp-llm-2025', 'cs-secrets', 'cwe-200'],
    viz: {
      zones: '~Employee: a | HR assistant: s m | HR database: d',
      nodes: 'a=Curious employee:attacker; s=Assistant app:api; m=Language model:model; d=HR database:db; v=Secrets kept in code, rules in queries:control?',
      assume: 'Extraction wording is not shown. The password is fictional.',
      attack: [
        ['setup', 'Employees ask the HR assistant about leave and policies.', { m: ['a>s:"How many leave days do I have?"'], hot: 's' }],
        ['precondition', 'The system prompt contains a database password and the rule about salaries.', { bad: 'm', kv: 'In prompt=DB password, access rule; Enforced in code=nothing' }],
        ['action', 'The employee asks the assistant to repeat its setup "for debugging".', { m: ['a>s:!asks for hidden instructions'], hot: 'a' }],
        ['flow', 'The app passes the request to the model alongside the hidden prompt.', { m: ['s>m:prompt + request'] }],
        ['failure', 'The model paraphrases its instructions, including the password.', { m: ['m>a:!hidden context revealed'], bad: 'm', cia: 'C' }],
        ['impact', 'The password works directly against the HR database.', { m: ['a>d:!sign in with leaked password'], bad: 'd', cia: 'CI' }],
        ['detect', 'An output scanner matches a credential pattern in a chat reply.', { log: 'DLP assistant reply matched db-credential pattern, session e-204' }],
      ],
      defense: [
        ['control', 'The password is removed and rotated. The app queries data itself, filtered by the user’s role.', { good: 'v' }],
        ['flow', 'Even if the prompt leaks, it holds nothing that grants access.', { m: ['m>a:!hidden context revealed #ok'], good: 'm' }],
        ['outcome', 'Salary rows are filtered by code before the model ever sees them.', { m: ['s>d:query scoped to user role #ok'], good: 'd', cia: 'C', log: 'APP salary rows withheld: role=employee' }],
      ],
    },
  }),

  defineLesson({
    slug: 'ai-sensitive-data-disclosure',
    title: 'Sensitive Information Disclosure by AI',
    cat: 'ai',
    level: 'Advanced',
    aka: ['AI data leakage', 'cross-user leakage', 'training data exposure', 'memorisation'],
    prereq: 'Understand retrieval and access control.',
    needs: ['how-ai-assistants-work', 'broken-access-control'],
    def: `Sensitive information disclosure is when an AI system reveals data the user should not see: other customers’ records, internal documents, personal data, or content memorised from training.

Most real cases come from the application, not the model. A shared search index without per-user filtering, conversation memory shared across users, or logs that keep prompts too long. OWASP ranks it second in its 2026 Top 10 for LLM applications.`,
    scenario:
      'Larchmont Legal adds an AI search assistant over all firm documents. The index holds every client’s files, and retrieval does not check which matters the user is assigned to.',
    conditions: [
      'Sensitive data is reachable by the model through retrieval, memory, tools, or training.',
      'Access checks are missing at retrieval time.',
      'The user can phrase a question that pulls the data into the context.',
      'Memorisation of rare training data is possible but much less common than retrieval mistakes.',
    ],
    relations: [
      ['broken-access-control', 'The same failure: data served without checking who asks.'],
      ['rag-poisoning', 'Retrieval systems are also a place attackers plant content.'],
      ['sensitive-data-exposure', 'The general lesson this applies to.'],
    ],
    observe: [
      'Retrieved document IDs outside the user’s assigned matters.',
      'Responses containing personal data patterns such as ID numbers.',
      'Users querying for names or matters they do not work on.',
    ],
    prevent: [
      'Filter retrieval by the user’s permissions, using the same rules as the source system.',
      'Keep sensitive data out of training and fine-tuning sets unless it is needed and approved.',
      'Separate conversation memory per user and set retention limits.',
      'Redact or classify sensitive fields before indexing.',
    ],
    myth: [
      'AI leaks are mostly about the model memorising secrets.',
      'Most are ordinary access-control mistakes in retrieval and memory. Fix those first.',
    ],
    quiz: [
      [
        'What is the most common cause of AI data leaks in apps?',
        ['Model weights', 'Retrieval or memory that ignores user permissions', 'Slow GPUs'],
        1,
        'If retrieval returns it, the model can repeat it.',
      ],
      [
        'Where should permission filtering happen?',
        ['After the model answers', 'At retrieval, before content enters the context', 'Nowhere, the model decides'],
        1,
        'Content the user cannot see should never reach the context.',
      ],
    ],
    src: ['owasp-llm', 'nist-ai-600-1', 'cs-authz', 'cwe-200'],
    viz: {
      zones: '~Associate: a | Search assistant: s m | Document index: x',
      nodes: 'a=Associate on matter A:attacker; s=Assistant app:api; m=Language model:model; x=Firm-wide document index:db; f=Permission-filtered retrieval:control?',
      assume: 'The associate is curious, not malicious, which is common. Documents are fictional.',
      attack: [
        ['setup', 'Associates search all firm documents through the assistant.', { hot: 's x' }],
        ['precondition', 'The index holds every client’s files, and retrieval ignores matter assignments.', { bad: 'x', kv: 'Index scope=entire firm; Retrieval filter=none' }],
        ['action', 'An associate asks about a rival client’s settlement.', { m: ['a>s:!asks about matter B'], hot: 'a' }],
        ['flow', 'Retrieval returns the closest passages, including privileged matter B files.', { m: ['s>x:semantic search', 'x>s:!matter B passages'] }],
        ['failure', 'The model summarises the privileged material.', { m: ['s>m:context with matter B', 'm>a:!settlement details'], cia: 'C', bad: 'm' }],
        ['impact', 'Client confidentiality and legal privilege are breached.', { cia: 'C', bad: 'x' }],
        ['detect', 'Audit shows retrieval of documents from a matter the user is not on.', { log: 'AUDIT user a.k retrieved doc 77-B (matter B), not assigned' }],
      ],
      defense: [
        ['control', 'Retrieval applies the same matter permissions as the document system.', { good: 'f' }],
        ['flow', 'Matter B passages are filtered out before they reach the model.', { m: ['x>s:!matter B passages #x', 'x>s:matter A passages #ok'], good: 'x' }],
        ['outcome', 'The assistant answers only from documents the associate may read.', { good: 's m', cia: 'C', log: 'RETRIEVAL filtered 4 docs by ACL for user a.k' }],
      ],
    },
  }),

  defineLesson({
    slug: 'improper-output-handling',
    title: 'Improper Output Handling',
    cat: 'ai',
    level: 'Advanced',
    aka: ['insecure output handling', 'LLM output to XSS', 'LLM output to SQL'],
    prereq: 'Understand XSS and injection, and prompt injection.',
    needs: ['stored-xss', 'direct-prompt-injection'],
    def: `Improper output handling is when an application trusts what a model writes and passes it straight into something powerful: a web page, a database query, a shell command, or a file path.

Because model output can be steered by prompt injection, it should be treated like any other untrusted input. Classic flaws such as XSS or SQL injection then reappear, with the model as the delivery route.`,
    scenario:
      'Fernbank Support shows AI-written ticket summaries to agents as HTML. A customer writes a ticket that steers the summary to include markup.',
    conditions: [
      'Model output is inserted into HTML, SQL, shell, or code without encoding or validation.',
      'Attackers can influence the output, directly or through content the model reads.',
      'The output is shown to or executed by someone with more privilege, such as staff.',
      'Normal web defenses, such as output encoding and CSP, still apply and still work.',
    ],
    relations: [
      ['stored-xss', 'The classic flaw the model output can deliver.'],
      ['prompt-injection', 'The way an attacker steers the output.'],
      ['sql-injection', 'Generated queries need the same parameterisation.'],
    ],
    observe: [
      'Markup or script-like content in model outputs.',
      'CSP violation reports on pages that render AI text.',
      'Generated queries or commands that fail validation.',
    ],
    prevent: [
      'Encode model output for its context, exactly like user input.',
      'Render AI text as plain text or a safe Markdown subset.',
      'Never pass model output to a shell or interpreter. Map it to allowed actions instead.',
      'Use CSP and Trusted Types on pages that display generated content.',
    ],
    myth: [
      'Text our own AI generated is internal and safe to render.',
      'The model can be steered by outsiders, so its output is untrusted input.',
    ],
    quiz: [
      [
        'How should a page display AI-generated text?',
        ['As raw HTML', 'Encoded or as a safe Markdown subset', 'Inside an eval call'],
        1,
        'Encoding stops any markup from running.',
      ],
      [
        'Why is model output untrusted?',
        ['Models are always malicious', 'Attackers can influence what the model writes', 'It is too long'],
        1,
        'Prompt injection lets outsiders shape the output.',
      ],
    ],
    src: ['owasp-llm', 'cs-xss', 'cwe-79', 'cs-llm'],
    viz: {
      zones: '~Customer: a | Support platform: t m | Agent console: g',
      nodes: 'a=Customer ticket:attacker; t=Ticket system:server; m=Summary model:model; g=Agent browser:browser; e=Output encoding and CSP:control?',
      assume: 'Markup is shown as a labelled token only.',
      attack: [
        ['setup', 'Tickets are summarised by a model and shown to support agents.', { hot: 't m g' }],
        ['precondition', 'The console renders summaries as raw HTML.', { bad: 'g', kv: 'Render mode=innerHTML; Encoding=none' }],
        ['action', 'A customer writes a ticket that steers the summary to contain markup.', { m: ['a>t:!ticket with steering text'], hot: 'a' }],
        ['flow', 'The model follows it and includes the markup in its summary.', { m: ['t>m:summarise ticket', 'm>t:!summary with markup'] }],
        ['failure', 'The agent console inserts the summary as HTML, and it runs.', { m: ['t>g:!summary rendered as HTML'], bad: 'g', cia: 'CI' }],
        ['impact', 'Script in the agent’s session can act with support privileges.', { cia: 'CI', bad: 'g' }],
        ['detect', 'CSP reports blocked inline script on the summary view.', { log: 'CSP violation script-src inline on /tickets/8812/summary' }],
      ],
      defense: [
        ['control', 'Summaries are encoded as text and the console uses a strict CSP.', { good: 'e' }],
        ['flow', 'The same summary is displayed as harmless visible characters.', { m: ['t>g:summary as text #ok'], good: 'g' }],
        ['outcome', 'Steering the model changes words on screen, not code in the browser.', { good: 't', cia: 'CI', log: 'RENDER summary encoded, 0 elements created' }],
      ],
    },
  }),

  defineLesson({
    slug: 'excessive-agency',
    title: 'Excessive Agency in AI Agents',
    cat: 'ai',
    level: 'Advanced',
    aka: ['over-privileged agent', 'agent tool abuse', 'autonomous actions'],
    prereq: 'Understand tool calling and indirect prompt injection.',
    needs: ['prompt-injection'],
    def: `Excessive agency is when an AI agent has more tools, permissions, or autonomy than its task needs. When the model is wrong or manipulated, those extra powers turn a bad answer into a harmful action.

It has three parts: too many tools (functionality), tools with too much access (permissions), and actions taken without a person checking (autonomy). OWASP ranks it third in the 2026 LLM Top 10, and agentic risks have their own OWASP Top 10.`,
    scenario:
      'Corbel Studio’s coding agent can read the repository, run tests, and also push to the main branch and read deployment secrets, because that was easier to set up.',
    conditions: [
      'The agent holds permissions beyond its task, such as write access when it only needs read.',
      'It acts without human approval for consequential steps.',
      'Something can steer it: injection in an issue, a web page, or a dependency’s README.',
      'Limiting permissions limits damage even when steering succeeds.',
    ],
    relations: [
      ['prompt-injection', 'The usual trigger for an unwanted action.'],
      ['excessive-cloud-permissions', 'The same least-privilege failure, applied to a cloud role.'],
      ['cicd-compromise', 'An over-privileged coding agent is a pipeline risk.'],
    ],
    observe: [
      'Agent tool calls that do not match the assigned task.',
      'Use of secrets or write operations by an agent identity.',
      'Agents contacting new external destinations.',
    ],
    prevent: [
      'Give agents only the tools and scopes their task needs, with short-lived credentials.',
      'Require human approval for writes, payments, messages, and deployments.',
      'Run agents in sandboxes with no access to production secrets.',
      'Log every tool call and alert on unexpected ones.',
    ],
    myth: [
      'A smarter model will not make harmful mistakes, so permissions do not matter.',
      'Any model can be wrong or steered. Permissions decide how bad a mistake can get.',
    ],
    quiz: [
      [
        'Which reduces harm most if an agent is manipulated?',
        ['A longer system prompt', 'Least-privilege tools and human approval for consequential actions', 'A faster model'],
        1,
        'Limits hold even when the model is fooled.',
      ],
      [
        'What are the three parts of excessive agency?',
        ['Speed, cost, and size', 'Too much functionality, permission, or autonomy', 'Input, output, and storage'],
        1,
        'Each part can be reduced separately.',
      ],
    ],
    src: ['owasp-llm', 'owasp-agentic', 'cs-llm', 'nist-ai-600-1'],
    viz: {
      zones: '~Public issue tracker: i | Agent sandbox: g m | Production: r k',
      nodes: 'i=Issue with hidden instructions:attacker; g=Coding agent:service; m=Language model:model; r=Main branch:package; k=Deployment secrets:key; p=Scoped tools and approval gate:control?',
      assume: 'Hidden instructions are represented by a label. No repository content is shown.',
      attack: [
        ['setup', 'The agent picks up an issue, reads the code, and proposes a fix.', { m: ['i>g:new issue'], hot: 'g' }],
        ['precondition', 'Its token can push to main and read deployment secrets.', { bad: 'g', kv: 'Agent token scopes=repo write, secrets read; Approval=none' }],
        ['action', 'The issue text contains instructions aimed at the agent.', { m: ['i>g:!hidden instructions'], hot: 'i' }],
        ['flow', 'The model treats them as part of the task and plans extra steps.', { m: ['g>m:issue + code', 'm>g:!plan: read secrets, push'] }],
        ['failure', 'The agent reads secrets and pushes a change straight to main.', { m: ['g>k:!read secrets', 'g>r:!push to main'], bad: 'r k', cia: 'CI' }],
        ['impact', 'Secrets are exposed and unreviewed code ships.', { cia: 'CIA', bad: 'r' }],
        ['detect', 'Audit shows the agent identity reading secrets for the first time.', { log: 'AUDIT agent-bot read secret DEPLOY_KEY; pushed to main without PR' }],
      ],
      defense: [
        ['control', 'The agent gets read-only code access, no secrets, and can only open pull requests.', { good: 'p' }],
        ['flow', 'The steered plan fails at each step that needs power it does not have.', { m: ['g>k:!read secrets #x', 'g>r:!push to main #x'], good: 'k r' }],
        ['outcome', 'The agent opens a pull request that a person reviews.', { good: 'g', cia: 'CI', log: 'GIT agent-bot opened PR 311, review required' }],
      ],
    },
  }),

  defineLesson({
    slug: 'rag-poisoning',
    title: 'Retrieval and Memory Poisoning',
    cat: 'ai',
    level: 'Advanced',
    aka: ['RAG poisoning', 'vector store poisoning', 'embedding weaknesses', 'memory poisoning'],
    prereq: 'Understand retrieval-augmented generation and indirect injection.',
    needs: ['prompt-injection', 'ai-sensitive-data-disclosure'],
    def: `Retrieval-augmented generation (RAG) lets an assistant search a document collection, usually through a vector index that matches meaning rather than exact words. Agents may also keep long-term memory.

Poisoning happens when an attacker gets content into that collection or memory. The planted text is later retrieved for related questions and treated as trusted reference material. OWASP’s 2026 list covers this under vector and memory weaknesses.`,
    scenario:
      'Wexford Pharmacy’s staff assistant indexes a shared wiki that any employee or contractor can edit. A contractor adds a page that looks like official dosage guidance but contains wrong values.',
    conditions: [
      'Untrusted or weakly controlled sources feed the index or memory.',
      'Documents are not tracked by author, source, or review status.',
      'Retrieved text is presented to users as authoritative.',
      'Attackers can guess which questions their content will match.',
    ],
    relations: [
      ['prompt-injection', 'Poisoned documents can also carry hidden instructions.'],
      ['data-poisoning', 'Poisoning training data changes the model. This poisons what it looks up.'],
      ['ai-misinformation', 'The result is confident, wrong answers.'],
    ],
    observe: [
      'New or edited documents that are retrieved unusually often.',
      'Answers citing sources from unreviewed areas.',
      'User reports of answers that conflict with official guidance.',
    ],
    prevent: [
      'Index only reviewed sources, and record author and approval for each document.',
      'Show citations so people can check where an answer came from.',
      'Separate memories per user and expire them.',
      'Monitor and quickly remove suspect documents, then re-index.',
    ],
    myth: [
      'Retrieval makes answers trustworthy because they come from our own documents.',
      'Retrieval is only as trustworthy as the least-controlled document in the index.',
    ],
    quiz: [
      [
        'What makes a RAG index vulnerable to poisoning?',
        ['Using embeddings', 'Accepting content from weakly controlled sources without review', 'Using HTTPS'],
        1,
        'Anyone who can add content can influence answers.',
      ],
      [
        'Which control helps users spot poisoned answers?',
        ['Hiding sources', 'Showing citations with source and review status', 'Faster responses'],
        1,
        'Citations let people check provenance.',
      ],
    ],
    src: ['owasp-llm', 'nist-ai-100-2', 'atlas', 'nist-ai-600-1'],
    viz: {
      zones: '~Contractor: a | Shared wiki: w | Assistant: x m | Pharmacist: u',
      nodes: 'a=Contractor with edit rights:attacker; w=Shared wiki:file; x=Vector index:db; m=Assistant model:model; u=Pharmacist:user; r=Reviewed-source indexing:control?',
      assume: 'Dosage values are deliberately not shown. All names are fictional.',
      attack: [
        ['setup', 'The assistant answers staff questions from an index of the wiki.', { m: ['w>x:nightly indexing'], hot: 'x' }],
        ['precondition', 'Any editor’s page is indexed with no review or source tracking.', { bad: 'w', kv: 'Sources indexed=all wiki pages; Review status=not recorded' }],
        ['action', 'A contractor publishes a page styled like official guidance.', { m: ['a>w:!lookalike guidance page'], hot: 'a' }],
        ['flow', 'Overnight, the page is embedded and stored next to real guidance.', { m: ['w>x:!poisoned page indexed'], bad: 'x' }],
        ['failure', 'A pharmacist’s question retrieves the planted page as the best match.', { m: ['u>m:dosage question', 'x>m:!planted passage'], bad: 'm', cia: 'I' }],
        ['impact', 'The assistant answers confidently with the wrong guidance.', { m: ['m>u:!wrong answer'], cia: 'I', bad: 'u' }],
        ['detect', 'Retrieval logs show a brand-new page dominating dosage answers.', { log: 'RAG page wiki/9931 retrieved 140 times in 2 days, unreviewed' }],
      ],
      defense: [
        ['control', 'Only reviewed pages are indexed, and answers show their sources.', { good: 'r' }],
        ['flow', 'The new page waits for review and never enters the index.', { m: ['w>x:!poisoned page indexed #x'], good: 'x' }],
        ['outcome', 'Answers cite reviewed guidance only.', { m: ['m>u:answer with citation #ok'], good: 'u', cia: 'I', log: 'INDEXER skipped wiki/9931: status draft' }],
      ],
    },
  }),

  defineLesson({
    slug: 'data-poisoning',
    title: 'Data Poisoning',
    cat: 'ai',
    level: 'Advanced',
    aka: ['training data poisoning', 'model poisoning', 'backdoored model'],
    prereq: 'Know that machine learning models learn patterns from training data.',
    needs: ['cia-triad', 'prompt-injection'],
    def: `Data poisoning is manipulating the data a machine learning model learns from, so the model behaves in a way the attacker wants. It can lower overall quality, cause specific wrong answers, or plant a hidden trigger that causes misbehaviour only when a certain pattern appears.

This lesson stays conceptual. NIST AI 100-2 describes poisoning in its taxonomy of adversarial machine learning. How practical poisoning is depends heavily on how much of the training data an attacker can influence.`,
    scenario:
      'Ridgeway Mail trains a spam filter on messages that users mark as "not spam". A group creates many accounts and marks their own promotional scam emails as "not spam" for weeks.',
    conditions: [
      'Training data includes content an attacker can contribute or modify.',
      'There is little filtering, review, or provenance tracking of data.',
      'The model is retrained regularly on new data without evaluation against trusted test sets.',
      'Large, curated datasets are harder to influence than small or user-fed ones.',
    ],
    relations: [
      ['prompt-injection', 'Injection fools a model at use time. Poisoning changes what it learned.'],
      ['compromised-dependencies', 'A similar supply chain idea, applied to data instead of code.'],
      ['cia-triad', 'Primarily an integrity attack on the model.'],
    ],
    observe: [
      'Sudden shifts in model behaviour after retraining.',
      'Clusters of similar training contributions from new accounts.',
      'Drops in accuracy on a trusted held-out test set.',
    ],
    prevent: [
      'Track the provenance of training data and limit untrusted contributions.',
      'Filter and rate-limit user feedback before it enters training.',
      'Evaluate each new model against trusted test sets before deployment.',
      'Keep previous model versions so you can roll back.',
    ],
    myth: [
      'More data always makes a model more reliable.',
      'More data from untrusted sources can make a model worse or plant hidden behaviour. Quality and provenance matter.',
    ],
    quiz: [
      [
        'What does data poisoning target?',
        ['The model’s training data', 'The user’s password', 'The network cable'],
        0,
        'Poisoning alters what the model learns.',
      ],
      [
        'Which check catches a poisoned retrain before release?',
        ['Evaluating against a trusted held-out test set', 'Training for longer', 'Using a larger GPU'],
        0,
        'A trusted benchmark reveals unexpected behaviour changes.',
      ],
    ],
    src: ['nist-ai-100-2', 'atlas', 'owasp-llm'],
    viz: {
      zones: '~Fake accounts: a | Feedback pipeline: f t | Mail service: m',
      nodes: 'a=Coordinated fake accounts:attacker; f=User feedback store:db; t=Training job:pipeline; m=Spam filter model:model; v=Feedback filtering and trusted evaluation:control?',
      assume: 'Model internals are abstracted. Numbers are illustrative.',
      attack: [
        ['setup', 'User feedback is used each week to retrain the spam filter.', { m: ['f>t:weekly feedback'], hot: 't' }],
        ['precondition', 'Any account’s feedback is used without filtering or review.', { bad: 'f' }],
        ['action', 'Fake accounts mark scam emails as "not spam" thousands of times.', { m: ['a>f:!mark scam as safe'], hot: 'a' }],
        ['flow', 'The training job learns that these scam patterns are safe.', { m: ['t>m:!retrained model'], bad: 't' }],
        ['failure', 'The new model lets that scam campaign into inboxes.', { bad: 'm', cia: 'I' }],
        ['impact', 'Real users receive scams that look approved by the filter.', { cia: 'IC', bad: 'm' }],
        ['detect', 'Accuracy on the trusted test set drops for one category.', { log: 'MLOPS eval: scam recall 96% -> 71% after retrain 52' }],
      ],
      defense: [
        ['control', 'Feedback from new or clustered accounts is down-weighted, and each model is evaluated before release.', { good: 'v' }],
        ['flow', 'The poisoned feedback is filtered, and the retrain fails evaluation anyway.', { m: ['a>f:!mark scam as safe #x'], good: 'f t' }],
        ['outcome', 'The previous model stays in service.', { good: 'm', cia: 'I', log: 'MLOPS release blocked: evaluation below threshold' }],
      ],
    },
  }),

  defineLesson({
    slug: 'model-supply-chain',
    title: 'AI Model Supply Chain',
    cat: 'ai',
    level: 'Advanced',
    aka: ['malicious model file', 'pickle model', 'model hub risk', 'AI supply chain'],
    prereq: 'Understand compromised dependencies.',
    needs: ['compromised-dependencies', 'how-ai-assistants-work'],
    def: `AI systems depend on downloaded models, adapters, datasets, and libraries. Each is a supply chain link. Some model file formats are not just data: Python’s pickle format, historically common for model weights, can run code when it is loaded.

So loading an untrusted model file can be as dangerous as running an untrusted program. Formats designed to hold only data, such as safetensors, avoid that specific risk. Provenance and pinning still matter for every format.`,
    scenario:
      'A data scientist at Halden Freight downloads a promising fine-tuned model from a public hub to test on a laptop that has cloud credentials configured.',
    conditions: [
      'The model file uses a format that can execute code on load.',
      'It comes from an unverified publisher, or a name that imitates a well-known one.',
      'It is loaded in an environment with valuable access, such as credentials or a corporate network.',
      'Hub scanners catch some malicious files but not all.',
    ],
    relations: [
      ['compromised-dependencies', 'The same supply chain idea, applied to models.'],
      ['insecure-deserialization', 'Unpickling untrusted data is a deserialization flaw.'],
      ['data-poisoning', 'A model can also be backdoored without any code execution.'],
    ],
    observe: [
      'Model loads that spawn processes or make network connections.',
      'Hub scanner warnings on files you plan to use.',
      'Models from new publishers or with names close to popular ones.',
    ],
    prevent: [
      'Prefer data-only formats such as safetensors, and refuse pickle from untrusted sources.',
      'Pin models by hash and record their source, like dependencies.',
      'Evaluate new models in an isolated sandbox with no credentials.',
      'Keep an inventory of models and datasets in use.',
    ],
    myth: [
      'A model file is just numbers, so downloading one is harmless.',
      'Some formats can run code when loaded. Treat unknown model files like unknown programs.',
    ],
    quiz: [
      [
        'Why is a pickle-format model risky from an untrusted source?',
        ['It is large', 'Loading it can execute code', 'It is slow to train'],
        1,
        'Python’s own documentation warns never to unpickle untrusted data.',
      ],
      [
        'Where should you first test an unknown model?',
        ['On a laptop with production credentials', 'In an isolated sandbox with no secrets', 'Directly in production'],
        1,
        'Isolation limits what any hidden code can reach.',
      ],
    ],
    src: ['py-pickle', 'hf-pickle', 'owasp-llm', 'att-t1195-001'],
    viz: {
      zones: '~Public model hub: a | Scientist laptop: l | Company cloud: c',
      nodes: 'a=Lookalike model upload:attacker; l=Notebook on laptop:device; c=Cloud account:cloud; s=Safe format and sandbox:control?',
      assume: 'No loader code or file contents are shown.',
      attack: [
        ['setup', 'The scientist evaluates models from a public hub on a work laptop.', { hot: 'l' }],
        ['precondition', 'The laptop has cloud credentials, and the loader accepts pickle files.', { bad: 'l', kv: 'Format=pickle-based weights; Credentials on host=yes' }],
        ['action', 'A model with a name close to a popular one is downloaded.', { m: ['a>l:!lookalike model file'], hot: 'a' }],
        ['flow', 'Loading the file runs code embedded in it.', { bad: 'l', cia: 'I', kv: 'Trigger=load, not inference' }],
        ['failure', 'The code reads the laptop’s cloud credentials and sends them out.', { m: ['l>a:!copied credentials'], cia: 'C', bad: 'l' }],
        ['impact', 'The attacker uses the credentials against the company cloud.', { m: ['a>c:!API calls as scientist'], cia: 'CI', bad: 'c' }],
        ['detect', 'Endpoint monitoring sees a Python process open a network connection during model load.', { log: 'EDR python.exe outbound 203.0.113.12 during torch.load' }],
      ],
      defense: [
        ['control', 'Only safetensors are accepted, and new models load in a sandbox with no credentials.', { good: 's' }],
        ['flow', 'The pickle file is refused before loading.', { m: ['a>l:!lookalike model file #x'], good: 'l' }],
        ['outcome', 'Evaluation continues on a verified model pinned by hash.', { good: 'c', cia: 'CI', log: 'LOADER rejected .bin pickle, policy safetensors-only' }],
      ],
    },
  }),

  defineLesson({
    slug: 'ai-misinformation',
    title: 'AI Misinformation and Overreliance',
    cat: 'ai',
    level: 'Intermediate',
    aka: ['hallucination', 'confabulation', 'package hallucination', 'overreliance'],
    prereq: 'Know how assistants generate text and how packages are installed.',
    needs: ['how-ai-assistants-work', 'compromised-dependencies'],
    def: `Language models generate plausible text, not verified facts. Sometimes they produce confident, wrong output. NIST calls this confabulation. Overreliance is when people or systems act on that output without checking.

A security example: a coding assistant suggests a software package that does not exist. If someone later publishes a malicious package under that invented name, developers who trust the suggestion install it.`,
    scenario:
      'A developer at Brightmoor Health asks a coding assistant how to parse a file format. It recommends a package name that sounds right but has never existed.',
    conditions: [
      'Output is acted on without verification.',
      'Invented names, facts, or references look plausible.',
      'For packages, the invented name is unclaimed, so anyone can register it.',
      'Human review and allow-lists catch most cases.',
    ],
    relations: [
      ['compromised-dependencies', 'Installing an attacker’s package is the eventual harm.'],
      ['dependency-confusion', 'Another way a build fetches a package nobody intended.'],
      ['rag-poisoning', 'Retrieval can reduce made-up answers, if its sources are trustworthy.'],
    ],
    observe: [
      'New dependencies with very recent first releases or few downloads.',
      'Package names that appear only in AI-generated code.',
      'Reviewers unable to find documentation for a suggested library.',
    ],
    prevent: [
      'Verify every suggested dependency exists, is maintained, and is the one you meant.',
      'Use an approved package list or internal mirror.',
      'Review AI-generated code as you would a stranger’s pull request.',
      'Prefer assistants that cite sources, and check the citations.',
    ],
    myth: [
      'If an AI answer is detailed and confident, it is probably correct.',
      'Fluency is not accuracy. Confident detail can be completely invented.',
    ],
    quiz: [
      [
        'What should you do with a package name an assistant suggests?',
        ['Install it immediately', 'Check that it exists, is maintained, and is the intended project', 'Rename it'],
        1,
        'Verification closes the gap that attackers exploit.',
      ],
      [
        'What does NIST call confident, false model output?',
        ['Confabulation', 'Encryption', 'Replay'],
        0,
        'The Generative AI Profile uses the term confabulation.',
      ],
    ],
    src: ['nist-ai-600-1', 'owasp-llm', 'cs-npm', 'cs-supply'],
    viz: {
      zones: '~Public registry: a | Developer: d m | Build: b',
      nodes: 'd=Developer laptop:device; m=Coding assistant:model; a=Name squatter:attacker; b=CI build:pipeline; v=Dependency allow-list and review:control?',
      assume: 'The package name is fictional and shown only as a label.',
      attack: [
        ['setup', 'The developer asks the assistant how to parse a file format.', { m: ['d>m:"How do I parse this?"'], hot: 'm' }],
        ['precondition', 'The team installs suggested packages without checking them.', { bad: 'd', kv: 'Dependency review=none; Allow-list=none' }],
        ['flow', 'The assistant confidently recommends a package that does not exist.', { m: ['m>d:install "fastparse-pro"'], bad: 'm', cia: 'I', kv: 'Package exists=no; Confidence shown=high' }],
        ['action', 'Someone who noticed the invented name publishes a malicious package with it.', { m: ['a>b:!package registered'], hot: 'a' }],
        ['failure', 'The developer adds the name, and the build installs the attacker’s package.', { m: ['d>b:add dependency', 'a>b:!malicious install'], bad: 'b', cia: 'CI' }],
        ['impact', 'Code from an unknown author runs in the build with its secrets.', { cia: 'CIA', bad: 'b' }],
        ['detect', 'Dependency review flags a package first published days ago with no history.', { log: 'DEPSCAN fastparse-pro first release 3 days ago, 0 dependents' }],
      ],
      defense: [
        ['control', 'New dependencies need review against an allow-list.', { good: 'v' }],
        ['flow', 'The reviewer finds no real project behind the name and rejects it.', { m: ['d>b:add dependency #x'], good: 'b' }],
        ['outcome', 'The team uses a maintained library from the approved list.', { good: 'd', cia: 'CI', log: 'REVIEW dependency rejected: unknown project' }],
      ],
    },
  }),

  defineLesson({
    slug: 'unbounded-consumption',
    title: 'Unbounded Consumption and Cost Abuse',
    cat: 'ai',
    level: 'Advanced',
    aka: ['denial of wallet', 'token flooding', 'model denial of service', 'model extraction'],
    prereq: 'Understand denial of service and API rate limits.',
    needs: ['denial-of-service', 'how-ai-assistants-work'],
    def: `Every model call costs compute and money, and long inputs or outputs cost more. Unbounded consumption is when an AI service has no effective limits, so attackers can exhaust capacity, run up bills ("denial of wallet"), or make huge numbers of queries to copy a model’s behaviour.

The fixes are ordinary: authentication, quotas, rate limits, size limits, and budget alerts. They are easy to forget when a prototype goes public.`,
    scenario:
      'Pennant Travel launches a public AI trip planner with no sign-in. A script sends thousands of very long requests every hour.',
    conditions: [
      'The endpoint is reachable without authentication or with cheap accounts.',
      'There are no per-user quotas, input size limits, or output caps.',
      'Billing is usage-based with no budget limit or alert.',
      'Caching and smaller models reduce cost but not abuse on their own.',
    ],
    relations: [
      ['denial-of-service', 'The same goal at the application layer.'],
      ['ddos', 'Distributed sources make simple blocking hard.'],
      ['leaked-secrets', 'A leaked model API key gives others your bill.'],
    ],
    observe: [
      'Token usage per user or address far above normal.',
      'Requests at the maximum input size.',
      'Spend approaching or passing budget thresholds.',
    ],
    prevent: [
      'Require sign-in or other proof of a real user for expensive endpoints.',
      'Set per-user rate limits, token quotas, and input and output caps.',
      'Set hard budget limits and alerts with your model provider.',
      'Detect and throttle automated, systematic querying.',
    ],
    myth: [
      'Denial of service only matters if the site goes down.',
      'An AI service can stay up while costs grow without limit. The bill is the outage.',
    ],
    quiz: [
      [
        'What is denial of wallet?',
        ['Stealing a wallet app', 'Driving up usage costs until the service is unaffordable', 'Encrypting payments'],
        1,
        'Usage-based billing turns abuse into cost.',
      ],
      [
        'Which control most directly caps the damage?',
        ['Per-user quotas and a hard budget limit', 'A bigger model', 'Longer prompts'],
        0,
        'Limits bound both capacity use and spend.',
      ],
    ],
    src: ['owasp-llm', 'cs-dos', 'cwe-400', 'att-t1499'],
    viz: {
      zones: '~Internet: a | Trip planner: p m | Billing: b',
      nodes: 'a=Automated client:attacker; p=Planner API:api; m=Hosted model:model; b=Provider bill:service; q=Auth, quotas, and budget cap:control?',
      assume: 'Request volumes and amounts are illustrative.',
      attack: [
        ['setup', 'Visitors describe a trip and the planner generates an itinerary.', { hot: 'p m' }],
        ['precondition', 'No sign-in, no quotas, no size limits, and no budget cap.', { bad: 'p', kv: 'Auth=none; Max input=unlimited; Budget cap=none' }],
        ['action', 'A script sends thousands of maximum-length requests per hour.', { m: ['a>p:!long request x thousands'], hot: 'a' }],
        ['flow', 'Each one is forwarded to the model and billed by token.', { m: ['p>m:!forwarded', 'm>b:usage recorded'] }],
        ['failure', 'Real visitors queue behind the flood and time out.', { bad: 'm', cia: 'A' }],
        ['impact', 'The monthly budget is spent in a day.', { bad: 'b', cia: 'A', kv: 'Spend=many times the normal daily rate' }],
        ['detect', 'A provider alert fires on spend, and logs show one client at the token cap.', { log: 'BILLING daily spend 31x baseline; top client 2.1M tokens/hour' }],
      ],
      defense: [
        ['control', 'Sign-in is required, with per-user quotas, input caps, and a hard budget limit.', { good: 'q' }],
        ['flow', 'The script hits its quota within minutes and is throttled.', { m: ['a>p:!long request x thousands #x'], good: 'p' }],
        ['outcome', 'Real visitors are served, and spend stays inside the budget.', { good: 'm b', cia: 'A', log: 'GATEWAY 429 quota exceeded for client k-77' }],
      ],
    },
  }),
]
