import { defineLesson } from '../schema'

export const foundations = [
  defineLesson({
    slug: 'what-is-cybersecurity',
    title: 'What Cybersecurity Is: Ethics, Permission, and Scope',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['ethics', 'authorization', 'rules of engagement', 'scope', 'responsible disclosure'],
    prereq: 'None. This is the starting point.',
    def: `Cybersecurity is the practice of protecting systems, data, and the people who rely on them from harm, whether that harm is deliberate or accidental. It covers technology, processes, and human behaviour.

Security work is only legitimate with permission. Authorization means the owner of a system has agreed, usually in writing, that you may test it. Scope is the exact list of what you may touch, how, and when.`,
    scenario:
      'Priya is learning security and notices that the online shop of Marigold Market seems slow to reject bad input. She is tempted to try a few tests on the live site. Instead, she builds the same kind of shop in a lab on her own laptop and later joins Marigold\u2019s public bug bounty, which publishes a written scope.',
    conditions: [
      'Testing without permission can break laws on unauthorized computer access in many countries, even if no damage was intended.',
      'Permission from someone who does not own the system, such as a friend who works there, is not authorization.',
      'Scope limits matter: a bug bounty that covers www.shop.example does not cover the company\u2019s payroll system.',
      'Even authorized tests can cause outages, so good scopes include timing, rate limits, and an emergency contact.',
    ],
    relations: [
      ['cia-triad', 'The next lesson names the three properties that security work protects.'],
      ['insider-threats', 'Insiders already have access, which is why permission and scope apply to employees too.'],
    ],
    observe: [
      'Website owners see unexpected scanning and error spikes from unknown addresses.',
      'Security teams treat unsanctioned testing as a potential attack until proven otherwise.',
      'Authorized testers identify themselves through agreed headers, accounts, or source addresses.',
    ],
    prevent: [
      'Practice only in systems you own, deliberately vulnerable training apps, or official labs.',
      'Get written authorization that names systems, methods, dates, and contacts before any test.',
      'Stay inside scope even when you find something interesting just outside it.',
      'Report findings privately to the owner through their disclosure policy.',
    ],
    respond: ['If you accidentally go out of scope, stop, record what happened, and tell the system owner promptly.'],
    myth: [
      'If I do not cause damage, testing someone else\u2019s website is harmless and legal.',
      'Intent and damage do not create permission. Unauthorized access can be unlawful even when nothing breaks, and probes can cause real outages.',
    ],
    quiz: [
      [
        'A friend who works at a bank says you can test the bank\u2019s login page. Are you authorized?',
        ['Yes, an employee gave permission', 'No, only the system owner can authorize testing, normally in writing', 'Yes, as long as you only test the login page'],
        1,
        'Authorization must come from someone with authority over the system, with an agreed scope.',
      ],
      [
        'What does scope define in an authorized security test?',
        ['Which tools are the most powerful', 'Which systems, methods, and times are permitted', 'How many vulnerabilities must be found'],
        1,
        'Scope sets the boundaries of permitted activity, including targets, techniques, and timing.',
      ],
    ],
    src: ['nist-nice', 'nist-csf', 'nist-glossary', 'cisa-home'],
    viz: {
      zones: 'Your lab: l p | ~Someone else\u2019s systems: s o',
      nodes: 'l=Learner laptop:device; p=Practice shop (owned):server; s=Marigold live shop:server; o=Marigold security team:log; r=Written scope:control?',
      assume: 'Laws differ by country. This model shows why permission is required, not legal advice.',
      attack: [
        ['setup', 'A learner has a laptop and a practice shop they built. Marigold Market runs its own live shop on the internet.', { hot: 'l p s' }],
        ['precondition', 'The learner has no agreement with Marigold. The live shop is outside anything they are allowed to test.', { hot: 's' }],
        ['action', 'Out of curiosity, the learner sends unusual test inputs to the live shop instead of the lab.', { m: ['l>s:!unusual test input'], hot: 'l' }],
        ['flow', 'The live shop processes the inputs alongside real customers\u2019 orders.', { m: ['s>o:error spike'], hot: 's' }],
        ['failure', 'Some requests trigger slow error paths. Real customers see timeouts during the test.', { bad: 's', cia: 'A' }],
        ['impact', 'The learner has accessed a system without authorization. That can carry legal consequences regardless of intent.', { bad: 'l', cia: 'A' }],
        ['detect', 'Marigold\u2019s team sees unexplained probing from an unknown address and opens an incident.', { hot: 'o', log: 'ALERT unusual input pattern from 203.0.113.50, 412 errors in 3 min' }],
      ],
      defense: [
        ['control', 'The learner signs up for Marigold\u2019s published bug bounty, which defines a written scope.', { hot: 'r', good: 'r' }],
        ['flow', 'Exploratory practice happens against the practice shop the learner owns.', { m: ['l>p:test input #ok'], good: 'p' }],
        ['flow', 'Only in-scope tests reach Marigold, at the agreed rate and from an identified account.', { m: ['l>s:in-scope test #ok'], hot: 's' }],
        ['detect', 'Marigold\u2019s team can tell authorized testing apart from attacks.', { log: 'INFO tester id bounty-1182 within scope window', hot: 'o' }],
        ['outcome', 'Findings are reported privately and fixed. No customer is harmed.', { good: 's o', cia: 'A' }],
      ],
    },
  }),

  defineLesson({
    slug: 'cia-triad',
    title: 'Confidentiality, Integrity, and Availability',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['CIA triad', 'security properties'],
    prereq: 'Know that security protects systems and data.',
    needs: ['what-is-cybersecurity'],
    def: `Confidentiality means only the right people can read information. Integrity means information and systems are not changed without authorization. Availability means people can use the system when they need it.

Nearly every attack in this curriculum harms at least one of these three properties. Naming which one helps you choose the right defense.`,
    scenario:
      'Tidewater Clinic stores patient appointment notes. In one week, three different problems occur: a misdirected email exposes a note, a buggy import silently changes appointment times, and a power cut takes the booking system offline.',
    conditions: [
      'Confidentiality fails when data reaches someone who should not see it, by attack or by accident.',
      'Integrity fails when data or code is altered without authorization, including silent corruption.',
      'Availability fails when legitimate users cannot reach the service in time.',
      'Properties can trade off: locking data away improves confidentiality but can harm availability.',
    ],
    relations: [
      ['risk-vocabulary', 'Risk is judged by how badly a threat could harm these properties.'],
      ['sensitive-data-exposure', 'A confidentiality failure that later lessons explore in depth.'],
      ['denial-of-service', 'An availability failure caused on purpose.'],
    ],
    observe: [
      'Access logs showing who read which records (confidentiality).',
      'Checksums or audit trails that reveal unexpected changes (integrity).',
      'Uptime monitoring and error rates (availability).',
    ],
    prevent: [
      'Access control and encryption protect confidentiality.',
      'Validation, change control, and digital signatures protect integrity.',
      'Redundancy, backups, and capacity planning protect availability.',
      'Decide per system which property matters most and design for it.',
    ],
    myth: [
      'Security is mostly about keeping secrets.',
      'Secrecy is only one property. A hospital whose records are accurate and private but unreachable during an emergency has still suffered a serious security failure.',
    ],
    quiz: [
      [
        'Attackers change prices in an online shop\u2019s database. Which property is harmed first?',
        ['Confidentiality', 'Integrity', 'Availability'],
        1,
        'Unauthorized modification is an integrity failure.',
      ],
      [
        'A flood of traffic makes a booking site unreachable. Which property is harmed?',
        ['Availability', 'Integrity', 'Confidentiality'],
        0,
        'Legitimate users cannot use the service, which is an availability failure.',
      ],
    ],
    src: ['nist-glossary', 'nist-csf-pub', 'nist-800-53'],
    viz: {
      zones: '~Outside: x | Tidewater Clinic: n b',
      nodes: 'x=Wrong recipient:user; n=Patient notes:db; b=Booking service:server; v=Backups and checks:control?',
      assume: 'Three separate incidents are shown in sequence to contrast the three properties. None needs an attacker.',
      attack: [
        ['setup', 'The clinic keeps patient notes and runs a booking service used by patients.', { hot: 'n b' }],
        ['precondition', 'There is no review step on outgoing email, no integrity check on imports, and a single server with no backup power.', { hot: 'n b' }],
        ['action', 'A staff member autocompletes the wrong address and emails a patient note outside the clinic.', { m: ['n>x:!patient note'], hot: 'x' }],
        ['failure', 'Confidentiality is lost: someone outside the clinic can read private health data.', { bad: 'x', cia: 'C' }],
        ['flow', 'A faulty data import shifts every appointment time by one hour without any error.', { m: ['b>n:!shifted times'], bad: 'n', cia: 'I' }],
        ['impact', 'A power cut stops the booking server. Patients cannot book or check appointments.', { bad: 'b', cia: 'A' }],
        ['detect', 'Complaints arrive from three directions at once: a stranger, confused patients, and people who cannot log in.', { log: 'TICKETS +37 in 2h: wrong time, cannot load, received note' }],
      ],
      defense: [
        ['control', 'External email warnings, import checksums, and a standby server with tested backups are added.', { good: 'v', hot: 'v' }],
        ['flow', 'The import is checked against the previous day. The one-hour shift is caught before it is applied.', { m: ['b>v:import batch #x'], good: 'n' }],
        ['flow', 'When power fails, booking moves to the standby system.', { m: ['v>b:failover #ok'], good: 'b' }],
        ['detect', 'Monitoring now reports each property separately.', { log: 'OK integrity check mismatch blocked; failover 41s' }],
        ['outcome', 'Each property has its own control, so one failure no longer becomes a crisis.', { cia: 'CIA', good: 'n b' }],
      ],
    },
  }),

  defineLesson({
    slug: 'risk-vocabulary',
    title: 'Assets, Threats, Vulnerabilities, Risk, and Controls',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['risk assessment', 'threat model basics', 'security controls'],
    prereq: 'Know the three security properties.',
    needs: ['cia-triad'],
    def: `An asset is anything of value: data, devices, money, or reputation. A threat is something that could cause harm, such as a criminal group or a flood. A vulnerability is a weakness a threat could use.

Risk combines how likely harm is with how bad it would be. A control is a measure that reduces risk by preventing, detecting, or correcting harm.`,
    scenario:
      'Fernhill School keeps student records on a file server. A risk review asks: what is valuable (records), who might want them (identity thieves), what weakness exists (a shared admin password), and what would reduce the risk (unique accounts and MFA).',
    conditions: [
      'A vulnerability with no plausible threat may be low risk, and a severe threat with no reachable weakness may also be low risk.',
      'Risk changes as assets, threats, and systems change, so assessments need to be repeated.',
      'Severity scores such as CVSS describe a vulnerability\u2019s technical characteristics. They are not the same as your organisation\u2019s risk.',
    ],
    relations: [
      ['trust-boundaries', 'Threat modelling usually starts by drawing assets and boundaries.'],
      ['vulnerable-components', 'Public vulnerability catalogues feed this vocabulary.'],
    ],
    observe: [
      'An asset inventory and owner list.',
      'Vulnerability scan results and their age.',
      'A risk register that records decisions and who accepted residual risk.',
    ],
    prevent: [
      'Inventory assets before choosing controls.',
      'Pair preventive controls with detective and corrective ones.',
      'Prioritise by risk, not by the number of findings.',
      'Record accepted risks with an owner and a review date.',
    ],
    myth: [
      'A high CVSS score always means a high risk for us.',
      'CVSS rates technical severity. Your risk also depends on whether the affected system is exposed, what it holds, and what other controls exist.',
    ],
    quiz: [
      [
        'A shared administrator password used by six staff is best described as a:',
        ['Threat', 'Vulnerability', 'Control'],
        1,
        'It is a weakness that a threat could exploit.',
      ],
      [
        'Which is a detective control?',
        ['Multifactor authentication', 'An alert on logins from new countries', 'Encrypting the disk'],
        1,
        'Detective controls notice harm. MFA and encryption are preventive.',
      ],
    ],
    src: ['nist-800-30', 'nist-glossary', 'first-cvss', 'cs-threat'],
    viz: {
      zones: '~Threat source: t | Fernhill School: a r',
      nodes: 't=Identity thieves:attacker; a=Shared admin login:key; r=Student records:storage; m=Unique accounts and MFA:control?; d=Login alerting:log?',
      assume: 'Likelihood and impact are shown qualitatively. Real assessments use a defined scale.',
      attack: [
        ['setup', 'The asset is a server of student records. Its value comes from personal data that identity thieves could sell.', { hot: 'r' }],
        ['precondition', 'Vulnerability: six staff share one admin password that never changes and has no second factor.', { hot: 'a', bad: 'a' }],
        ['action', 'Threat: a criminal group guesses or buys the shared password.', { m: ['t>a:!guessed password'], hot: 't' }],
        ['flow', 'The single factor is enough to open the records server.', { m: ['a>r:admin session'] }],
        ['impact', 'Records are copied. Likelihood was high and impact was high, so the risk was high.', { m: ['r>t:!student records'], bad: 'r', cia: 'C' }],
        ['detect', 'Nothing alerts. The breach is found weeks later when parents report fraud.', { log: 'no alert configured; discovered via external report' }],
      ],
      defense: [
        ['control', 'Preventive control: each staff member gets a named account with MFA.', { good: 'm' }],
        ['flow', 'A guessed password alone no longer opens the server.', { m: ['t>m:!guessed password #x'], good: 'a' }],
        ['detect', 'Detective control: alerts fire on failed MFA and unusual login locations.', { m: ['m>d:failed MFA event'], log: 'WARN MFA failure for j.osei from new country', good: 'd' }],
        ['outcome', 'Likelihood falls sharply. The residual risk is recorded and reviewed each term.', { good: 'r', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'trust-boundaries',
    title: 'Trust Boundaries',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['attack surface', 'threat modeling', 'data flow diagram'],
    prereq: 'Know assets, threats, and vulnerabilities.',
    needs: ['risk-vocabulary'],
    def: `A trust boundary is a line where data or control passes between parts of a system that trust each other differently. The browser and the server, the internet and an internal network, and two companies\u2019 systems are all separated by trust boundaries.

Anything crossing a boundary from the less trusted side must be checked on the more trusted side. Many vulnerabilities are a missing check at a boundary.`,
    scenario:
      'Corvid Couriers\u2019 parcel app hides the "refund" button for normal customers in the web page. A developer assumes that because the button is hidden, customers cannot request refunds. The server never checks.',
    conditions: [
      'A check only on the client side can be bypassed because users control their own browsers and devices.',
      'Internal services that assume all callers are friendly become exposed when any one caller is compromised.',
      'Boundaries exist between components inside one company too, not only at the internet edge.',
    ],
    relations: [
      ['client-server', 'The browser to server line is the most common boundary in web lessons.'],
      ['broken-access-control', 'Missing server-side checks at a boundary often become access control failures.'],
      ['service-trust-abuse', 'Boundaries between services are explored in the cloud chapter.'],
    ],
    observe: [
      'Requests to server functions the user interface never offers that user.',
      'Parameter values that the official client would never send.',
      'Internal services receiving calls from unexpected sources.',
    ],
    prevent: [
      'Draw a data flow diagram and mark every boundary.',
      'Validate and authorize on the trusted side of each boundary.',
      'Treat client-side checks as convenience only.',
      'Authenticate service-to-service calls instead of trusting network location.',
    ],
    myth: [
      'If the button is hidden, users cannot use the feature.',
      'Hiding is presentation. Anyone can craft the underlying request, so the server must enforce the rule.',
    ],
    quiz: [
      [
        'Where should a rule like "only staff can issue refunds" be enforced?',
        ['In the web page JavaScript', 'On the server that processes the refund', 'In the CSS that hides the button'],
        1,
        'The server is on the trusted side of the boundary and is the only reliable enforcement point.',
      ],
      [
        'Which of these is a trust boundary?',
        ['Between two functions in the same server process', 'Between a user\u2019s browser and the company\u2019s API', 'Between two CSS files'],
        1,
        'Data from the browser is controlled by the user, so trust changes at that line.',
      ],
    ],
    src: ['cs-threat', 'cs-attacksurface', 'nist-800-207', 'top10-a06'],
    viz: {
      zones: '~Customer device: c | Corvid servers: a d',
      nodes: 'c=Customer browser:browser; a=Parcel API:api; d=Payments ledger:db; g=Server-side role check:control?',
      assume: 'The client is shown as fully user-controlled, which is true for any browser or app.',
      attack: [
        ['setup', 'The customer\u2019s browser talks to the parcel API across a trust boundary. The API writes to the payments ledger.', { hot: 'c a' }],
        ['precondition', 'The refund button is hidden in the page for customers, but the API accepts refund requests from anyone logged in.', { hot: 'a' }],
        ['action', 'A customer crafts the refund request the hidden button would have sent.', { m: ['c>a:!POST /refund parcel 8812'], hot: 'c' }],
        ['flow', 'The API trusts that only staff could have sent it and passes it on.', { m: ['a>d:credit 49.00'] }],
        ['failure', 'A refund is issued for a parcel that was delivered.', { bad: 'd', cia: 'I' }],
        ['detect', 'Finance sees refunds without a matching staff approval ticket.', { log: 'AUDIT refund 8812 actor=customer:5521 no staff ticket' }],
      ],
      defense: [
        ['control', 'The API checks the caller\u2019s role on every refund request, on the trusted side of the boundary.', { good: 'g' }],
        ['flow', 'The crafted request reaches the API but fails the role check.', { m: ['c>g:!POST /refund parcel 8812 #x'], good: 'a' }],
        ['detect', 'Denied attempts are logged with the account that tried.', { log: 'DENY refund role=customer id=5521' }],
        ['outcome', 'The ledger is unchanged. Hiding the button is now only a convenience.', { good: 'd', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'devices-os-processes',
    title: 'Devices, Operating Systems, Files, and Processes',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['operating system', 'permissions', 'user accounts', 'privileges'],
    prereq: 'Know what a trust boundary is.',
    needs: ['trust-boundaries'],
    def: `An operating system (OS) manages a device\u2019s hardware and runs programs. A running program is a process. Each process runs as a user account and inherits that account\u2019s permissions.

Files have permissions too: who may read, write, or execute them. The OS is the referee that enforces these rules between users and processes.`,
    scenario:
      'At Halcyon Travel, a booking clerk opens an invoice attachment while logged in as a local administrator. The attachment starts a process with administrator rights, which lets it change system files that a normal user could not touch.',
    conditions: [
      'Processes inherit the rights of the account that starts them, so running daily work as an administrator raises the impact of any malicious file.',
      'Weak file permissions, such as configuration files writable by everyone, let one user affect others.',
      'Kernel-level code runs with the highest privilege on the device, which is why drivers and updates matter.',
    ],
    relations: [
      ['privilege-escalation', 'Escalation is the act of gaining more OS rights than you started with.'],
      ['trojans', 'A trojan is a program the user starts, so it runs with that user\u2019s rights.'],
    ],
    observe: [
      'Process creation logs showing parent and child programs.',
      'Changes to system directories or startup locations.',
      'Accounts with administrator rights used for everyday tasks.',
    ],
    prevent: [
      'Use standard accounts for daily work and separate admin accounts for administration.',
      'Set file permissions to the minimum each user needs.',
      'Keep the OS and drivers patched.',
      'Use endpoint protection that records process activity.',
    ],
    myth: [
      'Being an administrator on my own laptop is safer because I can fix anything.',
      'Any program you run inherits those rights, including malicious ones. A standard account limits what a single mistake can change.',
    ],
    quiz: [
      [
        'A process started by a user normally runs with:',
        ['The highest privileges on the system', 'The permissions of that user account', 'No permissions at all'],
        1,
        'Processes inherit the identity and rights of the account that launched them.',
      ],
      [
        'Why separate administrator accounts from daily accounts?',
        ['It makes the computer faster', 'It limits damage when daily activity runs something malicious', 'It is required for email to work'],
        1,
        'Least privilege reduces the impact of mistakes and malware.',
      ],
    ],
    src: ['nist-800-83', 'nist-800-53', 'att-t1204', 'cwe-269'],
    viz: {
      zones: '~Inbox: f | Clerk laptop: p o | Protected system area: s',
      nodes: 'f=Invoice attachment:file; p=Launched process:service; o=Operating system:device; s=System files:file; u=Standard user account:control?',
      assume: 'Operating systems differ in detail. The model shows the general rule that processes inherit their user\u2019s rights.',
      attack: [
        ['setup', 'The OS separates normal user space from protected system files.', { hot: 'o s' }],
        ['precondition', 'The clerk works all day logged in as a local administrator.', { hot: 'o', bad: 'o' }],
        ['action', 'The clerk opens an attachment that launches a hidden program.', { m: ['f>p:!opens and runs'], hot: 'f' }],
        ['flow', 'The new process inherits administrator rights and asks the OS to modify system files.', { m: ['p>o:write request (admin)'] }],
        ['failure', 'Because the account is an administrator, the OS allows the change.', { m: ['o>s:!overwrite allowed'], bad: 's', cia: 'I' }],
        ['detect', 'Endpoint logging shows a document viewer starting an unusual child process that writes to system folders.', { log: 'EDR proc=viewer.exe -> child=upd.exe write C:\\Windows\\...' }],
      ],
      defense: [
        ['control', 'Daily work uses a standard account. Admin actions require a separate login.', { good: 'u' }],
        ['flow', 'The same process now runs with standard rights. Its write request is refused.', { m: ['p>o:write request (standard)', 'o>s:overwrite #x'], good: 'o' }],
        ['detect', 'The denied write is recorded and raised for review.', { log: 'DENY write system dir by user hk.clerk' }],
        ['outcome', 'System files are intact. The damage is limited to what the clerk alone could change.', { good: 's', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'client-server',
    title: 'Client and Server, Requests and Responses',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['client server model', 'request response'],
    prereq: 'Know what a process is.',
    needs: ['devices-os-processes'],
    def: `A client is a program that asks for something, such as a browser or a phone app. A server is a program that answers. The question is a request and the answer is a response.

The server cannot see the client\u2019s screen. It only sees the request, and every part of the request can be changed by whoever controls the client.`,
    scenario:
      'Quillfeather Books\u2019 app sends the book price along with each order request, and the server charges whatever price the request contains. A customer edits the request with a free browser tool and pays one cent.',
    conditions: [
      'The server trusts a value that it should have looked up itself.',
      'Browser developer tools and intercepting proxies let any user view and edit requests.',
      'Mobile apps are clients too. Their requests can be inspected and modified as easily as a website\u2019s.',
    ],
    relations: [
      ['trust-boundaries', 'Requests cross the boundary from user-controlled to server-controlled.'],
      ['business-logic-flaws', 'Trusting client-supplied prices is a classic logic flaw.'],
    ],
    observe: [
      'Order totals that do not match catalogue prices.',
      'Requests containing fields the official client never sets.',
      'Many orders from one account with unusual values.',
    ],
    prevent: [
      'Send identifiers from the client, and look up prices, roles, and limits on the server.',
      'Validate every field against what the server expects.',
      'Reconcile orders against the catalogue before charging.',
    ],
    myth: [
      'Users cannot change what the app sends because the fields are not editable on screen.',
      'The screen is not the request. Any request can be captured and edited before it reaches the server.',
    ],
    quiz: [
      [
        'Which value should a server trust from an order request?',
        ['The price', 'The product ID, after checking it exists', 'The discount percentage the client calculated'],
        1,
        'The server should look up price and discounts itself, using only identifiers from the client.',
      ],
      [
        'Can a mobile app\u2019s requests be modified by its user?',
        ['No, apps are sealed', 'Yes, with interception tools on a device they control', 'Only on jailbroken phones and never otherwise'],
        1,
        'Any client under the user\u2019s control can have its traffic observed and changed.',
      ],
    ],
    src: ['mdn-http', 'rfc9110', 'cs-input', 'wstg-logic'],
    viz: {
      zones: '~Customer side: c | Quillfeather side: s k',
      nodes: 'c=Shopping app:phone; s=Order server:server; k=Catalogue:db; q=Server price lookup:control?',
      assume: 'Shown with one request and one response. Real checkouts make several calls.',
      attack: [
        ['setup', 'The app sends an order request. The server answers with a confirmation.', { hot: 'c s' }],
        ['precondition', 'The order request includes the price field, and the server charges that number.', { hot: 's' }],
        ['action', 'The customer intercepts the request and changes the price.', { m: ['c>s:!book=4471 price=0.01'], hot: 'c' }],
        ['flow', 'The server never consults the catalogue and records the order.', { m: ['s>c:200 OK total 0.01'] }],
        ['failure', 'A 24.00 book is sold for one cent.', { bad: 's', cia: 'I' }],
        ['detect', 'A nightly report compares order totals to catalogue prices.', { log: 'RECON order 90117 paid 0.01 catalogue 24.00' }],
      ],
      defense: [
        ['control', 'The request now carries only the book ID. The server looks up the price.', { good: 'q' }],
        ['flow', 'Even if a price field is added, the server ignores it.', { m: ['c>s:!book=4471 price=0.01', 's>k:price of 4471?', 'k>s:24.00 #ok'], good: 's' }],
        ['outcome', 'The order is charged 24.00. The edited field had no effect.', { good: 'k', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'network-basics',
    title: 'URLs, Domains, DNS, IP Addresses, Routing, Ports, TCP, and UDP',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['DNS', 'IP address', 'port', 'TCP', 'UDP', 'URL', 'routing', 'domain name'],
    prereq: 'Know what a client and a server are.',
    needs: ['client-server'],
    def: `A URL such as https://shop.example:443/cart names a scheme (https), a host (shop.example), an optional port (443), and a path (/cart). The Domain Name System (DNS) turns the host name into an IP address, a number that identifies a machine on a network.

Routers forward packets hop by hop toward that address. The port picks which program on the machine receives the data. TCP delivers a reliable, ordered stream after a handshake. UDP sends independent datagrams with no handshake or delivery guarantee.`,
    scenario:
      'A learner types https://library.example into a browser at Larkspur Library. Before a single page loads, the laptop asks a DNS resolver for the address, opens a TCP connection to port 443, and only then sends the web request.',
    conditions: [
      'DNS answers are trusted by default unless validated, which later lessons show can be abused.',
      'An open port means a program is listening. Every listening service is part of the attack surface.',
      'UDP\u2019s lack of a handshake makes it easier to send traffic with a forged source address.',
    ],
    relations: [
      ['dns-spoofing', 'What happens when the DNS answer is forged.'],
      ['network-dos', 'Floods often abuse TCP and UDP behaviour.'],
      ['web-basics', 'HTTP runs on top of the connection set up here.'],
    ],
    observe: [
      'DNS query logs show which names devices look up.',
      'Firewall logs show connections by address and port.',
      'Unexpected listening ports on servers.',
    ],
    prevent: [
      'Close ports that do not need to be open.',
      'Use DNSSEC-validating resolvers where available.',
      'Use TLS so that even if routing or DNS misbehaves, impostors cannot prove they are the real server.',
      'Filter forged source addresses at network edges.',
    ],
    myth: [
      'The domain name in the address bar guarantees which machine I am talking to.',
      'The name is resolved to an address by DNS, which can be wrong. TLS certificate checks are what bind the name to a server you can trust.',
    ],
    quiz: [
      [
        'What does DNS do?',
        ['Encrypts web traffic', 'Translates host names into IP addresses', 'Chooses the fastest route between routers'],
        1,
        'DNS maps names like library.example to addresses.',
      ],
      [
        'Which protocol sets up a connection with a handshake before sending data?',
        ['UDP', 'TCP', 'DNS'],
        1,
        'TCP uses a three-way handshake. UDP sends datagrams without one.',
      ],
    ],
    src: ['rfc3986', 'rfc1034', 'rfc791', 'rfc9293', 'rfc768', 'mdn-url'],
    viz: {
      zones: '~Library Wi-Fi and internet: l t r | DNS service: d | Library web host: w',
      nodes: 'l=Visitor laptop:device; r=Routers:network; d=DNS resolver:service; w=library.example :443:server; t=TLS certificate check:control?',
      assume: 'Caching, IPv6, and many router hops are left out. Addresses are from documentation ranges.',
      attack: [
        ['setup', 'The laptop needs an IP address for library.example before it can connect.', { hot: 'l' }],
        ['precondition', 'The laptop trusts whatever answer its configured resolver returns.', { hot: 'd' }],
        ['flow', 'A DNS query goes out over UDP port 53.', { m: ['l>d:A? library.example'] }],
        ['flow', 'The resolver answers with an address.', { m: ['d>l:198.51.100.20'] }],
        ['action', 'If an attacker could forge that answer, the laptop would connect to the wrong machine. This is the weakness later lessons explore.', { m: ['d>l:!forged address'], hot: 'd' }],
        ['flow', 'TCP handshake to port 443, then the HTTPS request is routed hop by hop.', { m: ['l>r:SYN to :443', 'r>w:SYN forwarded'] }],
        ['failure', 'Without any identity check, the laptop cannot tell a real server from an impostor at that address.', { bad: 'l', cia: 'CI' }],
        ['detect', 'Resolver logs record the query and answer, which defenders can compare against known-good addresses.', { log: 'DNS q=library.example a=198.51.100.20 ttl=300' }],
      ],
      defense: [
        ['control', 'The TLS certificate check proves the server holds a private key for library.example.', { good: 't' }],
        ['flow', 'The real server presents a valid certificate, so the connection continues.', { m: ['w>t:certificate #ok'], good: 'w' }],
        ['flow', 'An impostor at a forged address cannot present a valid certificate, so the browser stops.', { m: ['r>t:!wrong certificate #x'] }],
        ['outcome', 'Name resolution can still fail, but the learner is warned instead of silently trusting the wrong host.', { good: 'l', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'web-basics',
    title: 'HTTP, APIs, Browser Origins, Cookies, and Sessions',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['HTTP', 'API', 'same-origin policy', 'origin', 'cookie', 'session'],
    prereq: 'Know how a browser reaches a server.',
    needs: ['network-basics'],
    def: `HTTP is the request and response format of the web: a method (GET, POST), a path, headers, and an optional body. An API is a set of HTTP endpoints designed for programs rather than people.

A browser origin is the combination of scheme, host, and port. The same-origin policy stops scripts from one origin reading responses from another. A cookie is a small value the server asks the browser to store and send back. A session ties those requests together so the server remembers who you are after login.`,
    scenario:
      'A student logs in to the Fernhill School portal. The server responds with a session cookie. On each later request, the browser attaches the cookie automatically. A script on a different site the student visits cannot read the portal\u2019s responses because of the same-origin policy.',
    conditions: [
      'Cookies are attached automatically to matching requests, which matters for cross-site attacks.',
      'The same-origin policy restricts reading responses, not sending requests.',
      'Cookie attributes (Secure, HttpOnly, SameSite) change how and where cookies are sent and who can read them.',
    ],
    relations: [
      ['cross-site-request-forgery', 'Exploits automatic cookie attachment.'],
      ['cors-misconfiguration', 'CORS deliberately relaxes the same-origin policy.'],
      ['session-hijacking', 'Steals the session identifier this lesson introduces.'],
    ],
    observe: [
      'Set-Cookie headers and their attributes.',
      'Requests with an Origin header from unexpected sites.',
      'Session identifiers that appear in URLs or logs.',
    ],
    prevent: [
      'Mark session cookies Secure and HttpOnly, and choose a suitable SameSite value.',
      'Keep sessions short-lived and renew them at login.',
      'Never put session identifiers in URLs.',
      'Treat API endpoints as public entry points that need the same checks as pages.',
    ],
    myth: [
      'The same-origin policy stops other sites from sending requests to my site.',
      'It mainly stops them reading the responses. Other sites can still cause the browser to send requests, which is why CSRF defenses exist.',
    ],
    quiz: [
      [
        'Which pair has the same origin?',
        ['https://a.example and http://a.example', 'https://a.example and https://a.example:443/page', 'https://a.example and https://b.a.example'],
        1,
        'Port 443 is the default for https, so scheme, host, and port all match.',
      ],
      [
        'What does the HttpOnly cookie attribute do?',
        ['Sends the cookie only over HTTP', 'Hides the cookie from page JavaScript', 'Deletes the cookie after one hour'],
        1,
        'HttpOnly prevents scripts from reading the cookie through document.cookie.',
      ],
    ],
    src: ['rfc9110', 'rfc6265', 'rfc6454', 'mdn-sop', 'mdn-cookies', 'cs-session'],
    viz: {
      zones: '~Other website: e | Student browser: b o | Fernhill portal: p s',
      nodes: 'e=Unrelated site script:browser; b=Browser cookie jar:browser; p=Portal API:api; s=Session store:db; o=Same-origin policy:control?',
      assume: 'Shown with one session cookie. Real sites may also use tokens in headers.',
      attack: [
        ['setup', 'The portal and an unrelated website live on different origins.', { hot: 'b p' }],
        ['flow', 'The student logs in. The portal creates a session and returns a cookie.', { m: ['b>p:POST /login', 'p>b:Set-Cookie sid=7f3c'] }],
        ['flow', 'Each later request carries the cookie automatically, and the portal looks up the session.', { m: ['b>p:GET /grades + sid', 'p>s:who is 7f3c?'] }],
        ['precondition', 'The cookie lacks the HttpOnly flag, so any script running on the portal page could read it.', { hot: 'b' }],
        ['action', 'A script on another site tries to read the portal\u2019s response.', { m: ['e>p:!fetch /grades'], hot: 'e' }],
        ['failure', 'The browser still sends that request, which is the starting point for cross-site attacks covered later.', { hot: 'p', cia: 'I' }],
        ['detect', 'The portal can see the cross-site Origin header on the request.', { log: 'REQ /grades origin=https://other.example cookie=present' }],
      ],
      defense: [
        ['control', 'The same-origin policy blocks the other site from reading the response body.', { good: 'o' }],
        ['flow', 'The response cannot be read by the other origin\u2019s script.', { m: ['p>e:grades response #x'], good: 'b' }],
        ['control', 'The cookie is set Secure, HttpOnly, and SameSite=Lax, reducing when it is sent and who can read it.', { good: 'b' }],
        ['outcome', 'Sessions work for the student while other origins cannot read portal data.', { good: 'p', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'server-side-basics',
    title: 'Databases, File Handling, and Server-Side Processing',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['database', 'SQL', 'interpreter', 'file system', 'backend'],
    prereq: 'Know how HTTP requests reach a server.',
    needs: ['web-basics'],
    def: `Behind most web pages, server code reads the request, talks to a database, reads or writes files, and builds a response. A database stores records and answers queries written in a query language such as SQL.

Many of these back-end parts are interpreters: they read text and act on it as commands. Whenever user input is mixed into text that an interpreter will run, the line between data and command can blur. That is the root of every injection lesson.`,
    scenario:
      'Larkspur Library\u2019s catalogue search takes the words a visitor types, builds a database query from them, and returns matching books. A separate feature lets staff upload cover images, which the server saves to disk.',
    conditions: [
      'Input becomes dangerous when an interpreter treats it as code: SQL engines, shells, template engines, XML parsers.',
      'File handling is risky when user input chooses file names, paths, or types.',
      'The server process\u2019s own permissions limit how much damage a mistake can do.',
    ],
    relations: [
      ['sql-injection', 'The first injection lesson, built directly on this model.'],
      ['path-traversal', 'What happens when input chooses file paths.'],
      ['unrestricted-file-upload', 'What happens when input chooses file types.'],
    ],
    observe: [
      'Database errors in application logs.',
      'Queries that take much longer than usual.',
      'Files written to unexpected directories.',
    ],
    prevent: [
      'Use parameterized database APIs so input is always data.',
      'Generate file names on the server and store uploads outside executable paths.',
      'Run server processes and database accounts with the least privilege they need.',
      'Log errors on the server and show users generic messages.',
    ],
    myth: [
      'Databases are safe because they are behind the web server.',
      'The web server talks to the database on the user\u2019s behalf. If input reaches a query unsafely, the user is effectively talking to the database.',
    ],
    quiz: [
      [
        'Why are interpreters relevant to security?',
        ['They are slow', 'They treat text as instructions, so mixed-in input can change behaviour', 'They cannot be patched'],
        1,
        'Injection happens when input is interpreted as code.',
      ],
      [
        'Who should choose the file name of an uploaded file?',
        ['The uploader', 'The server', 'The browser'],
        1,
        'Server-generated names avoid path and overwrite problems.',
      ],
    ],
    src: ['cs-injection', 'cs-param', 'cs-db', 'cs-upload'],
    viz: {
      zones: '~Visitor: v | Library app server: a p | Data tier: d f',
      nodes: 'v=Visitor browser:browser; a=Search handler:server; f=Cover image folder:file; d=Catalogue database:db; p=Parameterized query:control?',
      assume: 'Shown with SQL, but the same pattern applies to any interpreter.',
      attack: [
        ['setup', 'The search handler receives words, queries the catalogue, and returns results.', { hot: 'a d' }],
        ['flow', 'Normal use: a visitor searches for a title.', { m: ['v>a:q = garden birds', 'a>d:query text with the words'] }],
        ['precondition', 'The handler builds the query by joining strings, so input becomes part of the command text.', { hot: 'a', bad: 'a' }],
        ['action', 'Input containing query-language symbols arrives. It is a placeholder here, not a payload.', { m: ['v>a:![symbols that end the text early]'], hot: 'v' }],
        ['failure', 'The database reads part of the input as command structure, not as words to search for.', { m: ['a>d:!altered command'], bad: 'd', cia: 'CI' }],
        ['detect', 'Syntax errors and unusual query shapes appear in the logs.', { log: 'DB ERROR near "\u2026" in search_titles' }],
      ],
      defense: [
        ['control', 'The handler sends the query structure and the visitor\u2019s words separately.', { good: 'p' }],
        ['flow', 'The same input arrives, but the database receives it only as a value to match.', { m: ['v>a:![symbols that end the text early]', 'p>d:fixed query + value #ok'], good: 'a' }],
        ['outcome', 'The search simply finds no matching books. The command never changes.', { good: 'd', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'identity-crypto-basics',
    title: 'Authentication, Authorization, Encryption, Hashing, and Digital Signatures',
    cat: 'foundations',
    level: 'Foundation',
    aka: ['authn', 'authz', 'cryptography', 'hash', 'signature', 'public key'],
    prereq: 'Know what a session and a server are.',
    needs: ['server-side-basics'],
    def: `Authentication answers "who are you?" Authorization answers "what are you allowed to do?" They are separate checks and both are needed.

Encryption scrambles data so only someone with the right key can read it. Hashing turns data into a fixed-size fingerprint that cannot be reversed, which is useful for checking integrity and for storing passwords with a slow, salted algorithm. A digital signature uses a private key to prove who produced data and that it was not changed. Anyone with the matching public key can verify it.`,
    scenario:
      'Brightmoor Bank\u2019s app signs in a customer (authentication), checks that the customer owns the account before showing it (authorization), sends data over TLS (encryption in transit), stores passwords as salted slow hashes, and verifies a signature on each app update before installing it.',
    conditions: [
      'Encryption protects confidentiality but does not prove who sent the data unless combined with authentication.',
      'A plain fast hash of a password can be guessed quickly. Password storage needs a slow, salted algorithm.',
      'A signature is only as trustworthy as the protection of the private key that made it.',
    ],
    relations: [
      ['broken-authentication', 'Failures of the "who are you" check.'],
      ['broken-access-control', 'Failures of the "what may you do" check.'],
      ['weak-cryptography', 'Failures in how encryption and hashing are chosen or used.'],
    ],
    observe: [
      'Logins succeeding without the expected second factor.',
      'Requests for objects owned by other users.',
      'Signature verification failures on updates.',
    ],
    prevent: [
      'Authenticate with strong factors, then authorize every request.',
      'Encrypt in transit with TLS and at rest with managed keys.',
      'Store passwords with an algorithm designed for passwords, such as Argon2id or bcrypt, as recommended by OWASP.',
      'Protect signing keys in hardware or managed key services.',
    ],
    myth: [
      'Hashing and encryption are the same thing.',
      'Encryption is reversible with a key. A cryptographic hash is a one-way fingerprint. They solve different problems.',
    ],
    quiz: [
      [
        'A logged-in customer opens another customer\u2019s statement. Which check failed?',
        ['Authentication', 'Authorization', 'Encryption'],
        1,
        'The user was identified correctly but was allowed to do something they should not.',
      ],
      [
        'What does verifying a digital signature on an update prove?',
        ['The update is free of bugs', 'It was produced by the private key holder and has not been altered', 'It was downloaded over TLS'],
        1,
        'Signatures prove origin and integrity, not quality.',
      ],
    ],
    src: ['nist-800-63b', 'cs-password', 'nist-fips180', 'nist-fips186', 'nist-fips197', 'cs-authz'],
    viz: {
      zones: '~Network: c | Brightmoor services: g a | Data: d',
      nodes: 'c=Customer app:phone; g=Sign-in service:service; a=Accounts API:api; d=Account records:db; z=Per-request ownership check:control?',
      assume: 'The bank and all values are fictional. TLS is assumed on every connection.',
      attack: [
        ['setup', 'The app talks to a sign-in service and an accounts API over TLS, which encrypts traffic in transit.', { hot: 'c g a' }],
        ['flow', 'Authentication: the customer proves identity with a password and a second factor.', { m: ['c>g:password + one-time code', 'g>c:session token'] }],
        ['flow', 'The password is checked against a slow, salted hash, never stored in plain text.', { m: ['g>d:compare hash'] }],
        ['precondition', 'The accounts API checks that a session exists but not which accounts that session may read.', { hot: 'a', bad: 'a' }],
        ['action', 'The customer changes the account number in a request.', { m: ['c>a:!GET /accounts/77120 (not theirs)'], hot: 'c' }],
        ['failure', 'Authentication succeeded but authorization never happened, so another customer\u2019s balance is returned.', { m: ['a>c:!balance for 77120'], bad: 'd', cia: 'C' }],
        ['detect', 'Logs show one session reading many unrelated accounts.', { log: 'ACCESS sid=9a1 read acct 77120 owner=other' }],
      ],
      defense: [
        ['control', 'The API checks ownership on every request: is this account linked to this session\u2019s customer?', { good: 'z' }],
        ['flow', 'The altered request is refused.', { m: ['c>z:!GET /accounts/77120 #x'], good: 'a' }],
        ['flow', 'Updates to the app are verified against the bank\u2019s public key before install.', { m: ['g>c:signed update #ok'] }],
        ['outcome', 'Each tool does its own job: authentication, authorization, encryption, hashing, and signatures.', { good: 'd', cia: 'CI' }],
      ],
    },
  }),
]
