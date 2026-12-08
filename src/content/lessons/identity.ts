import { defineLesson } from '../schema'

export const identity = [
  defineLesson({
    slug: 'phishing',
    title: 'Phishing',
    cat: 'identity',
    level: 'Core',
    aka: ['email phishing', 'credential phishing'],
    prereq: 'Know how sign-in and sessions work.',
    needs: ['identity-crypto-basics'],
    def: `Phishing is a message that pretends to come from someone trusted in order to make the recipient do something harmful: type a password into a fake page, open a malicious file, or send money.

Most phishing is broad. The same lure goes to thousands of people, and the attacker only needs a few to respond.`,
    scenario:
      'Staff at Juniper Health receive an email that looks like a mailbox-full warning from IT. The link leads to a convincing copy of the sign-in page on a look-alike domain. One nurse enters her password.',
    conditions: [
      'The recipient cannot easily verify the sender or the link destination.',
      'The account accepts a password alone, or a code that can be relayed, as proof of identity.',
      'Urgency or fear pushes people past their usual checks.',
      'Look-alike domains and copied branding make the fake page plausible.',
    ],
    relations: [
      ['spear-phishing', 'A targeted variant written for a specific person.'],
      ['credential-theft', 'Phishing is one of several ways credentials are stolen.'],
      ['account-takeover', 'Stolen credentials are then used to take over accounts.'],
    ],
    observe: [
      'User reports of suspicious messages.',
      'Clicks to newly registered or look-alike domains in proxy logs.',
      'Sign-ins from unusual locations shortly after a campaign.',
      'Email authentication failures (SPF, DKIM, DMARC) on the message.',
    ],
    prevent: [
      'Use phishing-resistant MFA such as FIDO2 security keys or passkeys, which will not authenticate to a look-alike domain.',
      'Publish and enforce DMARC so spoofed mail from your domain is rejected.',
      'Make reporting easy with a one-click report button and thank reporters.',
      'Filter links and attachments, and warn on external senders.',
    ],
    respond: ['Reset the password and revoke sessions for anyone who entered credentials.', 'Search mailboxes for the same message and remove it.', 'Block the look-alike domain.'],
    myth: [
      'Only careless people fall for phishing.',
      'Well-made lures fool experienced staff, especially when busy. Controls that do not depend on perfect judgment, such as phishing-resistant MFA, matter more than blame.',
    ],
    quiz: [
      [
        'Why do FIDO2 security keys resist phishing?',
        ['They are expensive', 'They bind authentication to the real site’s domain, so a look-alike site gets nothing usable', 'They make passwords longer'],
        1,
        'The key checks the origin it is talking to and will not sign for the wrong one.',
      ],
      [
        'A staff member reports that they entered their password on a suspicious page. What comes first?',
        ['Wait to see if anything happens', 'Reset the password and revoke active sessions', 'Delete the email'],
        1,
        'Speed matters. Revoking sessions also stops any already stolen session cookies.',
      ],
    ],
    src: ['att-t1566', 'att-t1566-002', 'cisa-phishing', 'ncsc-phishing', 'rfc7489', 'cisa-mfa'],
    viz: {
      zones: '~Internet: a f | Juniper Health: m n | Identity provider: i',
      nodes: 'a=Phisher:attacker; f=Look-alike sign-in page:browser; m=Mail gateway:mail; n=Nurse:user; i=Real sign-in service:service; k=Security key (FIDO2):control?',
      assume: 'One campaign and one victim are shown. Domains are fictional.',
      attack: [
        ['setup', 'Staff sign in to a single identity provider. Email arrives through a gateway.', { hot: 'n i' }],
        ['precondition', 'Accounts accept a password plus a one-time code typed by the user. Both can be relayed by a fake page.', { hot: 'i' }],
        ['action', 'The phisher sends a mailbox-full warning to thousands of addresses.', { m: ['a>m:!"Mailbox full, sign in now"'], hot: 'a' }],
        ['flow', 'The gateway delivers it because the look-alike domain has no bad reputation yet.', { m: ['m>n:lure email'] }],
        ['action', 'The nurse follows the link and types her password and code into the fake page.', { m: ['n>f:!password + code'], hot: 'f' }],
        ['failure', 'The phisher replays them to the real service within seconds and gets a session.', { m: ['f>i:!relayed credentials'], bad: 'i n', cia: 'C' }],
        ['detect', 'The real service logs a sign-in from an unfamiliar network right after the email arrived.', { log: 'SIGNIN user=n.okafor ip=203.0.113.77 new ASN 2 min after mail' }],
      ],
      defense: [
        ['control', 'The nurse signs in with a FIDO2 security key bound to the real domain.', { good: 'k' }],
        ['flow', 'On the fake page, the key sees the wrong origin and produces nothing usable.', { m: ['f>k:!login challenge (wrong origin) #x'], good: 'n' }],
        ['detect', 'She reports the email with one click. Security pulls it from every inbox.', { m: ['n>m:report'], log: 'REPORT phish id=88 removed from 2,114 mailboxes', good: 'm' }],
        ['outcome', 'The password alone is not enough to sign in. The account stays protected.', { good: 'i', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'spear-phishing',
    title: 'Spear Phishing',
    cat: 'identity',
    level: 'Core',
    aka: ['targeted phishing', 'whaling'],
    prereq: 'Know what phishing is.',
    needs: ['phishing'],
    def: `Spear phishing is phishing aimed at a specific person or small group, using details about them to make the message believable. When the target is a senior executive it is sometimes called whaling.

The attacker researches first, often from public profiles, company websites, and earlier breaches, then writes a message that fits the target’s real work.`,
    scenario:
      'An attacker reads Halcyon Travel’s press release about a new partner and the finance lead’s public profile. They send her a message that appears to come from the partner, referencing the real project name, with an attached "updated contract" that installs malware when opened.',
    conditions: [
      'Public information about roles, projects, and suppliers is available to research.',
      'The target routinely receives similar messages from outside the organisation.',
      'Attachments or links can run code or capture credentials when opened.',
    ],
    relations: [
      ['phishing', 'Spear phishing is phishing with research and targeting added.'],
      ['business-email-compromise', 'BEC often starts with or replaces spear phishing.'],
      ['trojans', 'A malicious attachment is usually a trojan.'],
    ],
    observe: [
      'Messages from look-alike partner domains registered recently.',
      'Attachments that launch scripts or child processes when opened.',
      'The target reporting that a known contact sent something unexpected.',
    ],
    prevent: [
      'Verify unexpected attachments or requests with the sender through a known channel.',
      'Open external documents in protected view or a sandbox.',
      'Limit what role and project detail is published.',
      'Give high-risk roles extra mail filtering and phishing-resistant MFA.',
    ],
    myth: [
      'If the email mentions real internal details, it must be genuine.',
      'Many such details are public or leaked. Specificity is exactly what spear phishing adds.',
    ],
    quiz: [
      [
        'What distinguishes spear phishing from broad phishing?',
        ['It always uses phone calls', 'It is tailored to a specific person using research', 'It never uses attachments'],
        1,
        'Targeting and personalisation are the defining features.',
      ],
      [
        'A partner unexpectedly sends a contract you were not expecting. What is the safest check?',
        ['Reply to the same email and ask', 'Call the partner on a number you already have', 'Open it if your antivirus is on'],
        1,
        'Use an independent, known channel. Replying may reach the attacker.',
      ],
    ],
    src: ['att-t1566-001', 'ncsc-phishing', 'cisa-phishing', 'att-t1204'],
    viz: {
      zones: '~Public internet: a w | Halcyon Travel: g f | Laptop: l',
      nodes: 'a=Attacker:attacker; w=Public profiles and press:file; g=Mail gateway:mail; f=Finance lead:user; l=Finance laptop:device; s=Attachment sandbox:control?',
      assume: 'The attachment is represented as a token. No real document behaviour is shown.',
      attack: [
        ['setup', 'The finance lead works with outside partners and receives contracts by email.', { hot: 'f' }],
        ['precondition', 'Her role, the partner name, and the project are visible in public posts.', { hot: 'w' }],
        ['action', 'The attacker gathers names and context from public sources.', { m: ['w>a:project name, partner, role'], hot: 'a' }],
        ['action', 'A tailored message arrives from a look-alike partner domain with an attachment.', { m: ['a>g:!"Updated contract v3"', 'g>f:delivered'] }],
        ['flow', 'Opening the file runs a hidden script on her laptop.', { m: ['f>l:!opens attachment'] }],
        ['impact', 'The laptop now runs attacker code with her access to finance systems.', { bad: 'l', cia: 'CI' }],
        ['detect', 'Endpoint logging sees a document viewer start a script interpreter.', { log: 'EDR parent=docviewer child=script.exe net=198.51.100.9' }],
      ],
      defense: [
        ['control', 'External attachments open in an isolated sandbox first.', { good: 's' }],
        ['flow', 'The sandbox sees the script and blocks delivery of the file.', { m: ['g>s:!attachment #x'] }],
        ['flow', 'She calls the partner on a known number. They sent nothing.', { good: 'f' }],
        ['outcome', 'The laptop is untouched and the domain is blocked company-wide.', { good: 'l g', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'smishing',
    title: 'Smishing (SMS Phishing)',
    cat: 'identity',
    level: 'Core',
    aka: ['SMS phishing', 'text message scam'],
    prereq: 'Know what phishing is.',
    needs: ['phishing'],
    def: `Smishing is phishing by text message. Texts are short, arrive on a personal device, and often show only a link, which leaves little room to spot problems.

Common lures are parcel delivery fees, bank alerts, and road toll notices. The goal is usually card details, a password, or an app install.`,
    scenario:
      'A customer of Corvid Couriers gets a text saying a parcel is held until a small fee is paid. The link opens a page styled like Corvid’s site that asks for card details.',
    conditions: [
      'Sender names and numbers in SMS can be spoofed or come from bulk services.',
      'Phone browsers hide much of the URL, making look-alike domains harder to notice.',
      'The lure matches something the recipient might really be expecting.',
    ],
    relations: [
      ['phishing', 'Same goal, different channel.'],
      ['mobile-phishing', 'Covers the wider mobile picture, including apps and messaging platforms.'],
    ],
    observe: [
      'Customer reports to a published abuse address or the carrier’s spam reporting number.',
      'Look-alike domains registered with the brand name.',
      'Card fraud reports clustering after a campaign.',
    ],
    prevent: [
      'Tell customers which channels you will never use to request payments.',
      'Monitor and take down look-alike domains.',
      'Register sender IDs where carriers support it.',
      'Encourage users to open the official app or type the address themselves.',
    ],
    myth: [
      'Texts are safer than email because there are no attachments.',
      'A single link is enough to steal card details or install a malicious app.',
    ],
    quiz: [
      [
        'A text says your parcel is held and asks for a fee by link. What is the safest action?',
        ['Pay quickly to avoid delays', 'Open the courier’s official app or site yourself to check', 'Reply STOP'],
        1,
        'Going to the service independently avoids the attacker’s link.',
      ],
      [
        'Why is smishing effective on phones?',
        ['Phones cannot display links', 'Small screens hide URL details and messages feel personal', 'SMS is encrypted'],
        1,
        'Limited context and a personal channel make lures more convincing.',
      ],
    ],
    src: ['ftc-text', 'att-mobile', 'cisa-phishing', 'cisa-mobile'],
    viz: {
      zones: '~Mobile network: a p | Customer phone: c | Real Corvid service: r',
      nodes: 'a=Scam sender:attacker; p=Fake fee page:browser; c=Customer phone:phone; r=Corvid official app:service; t=Official app check:control?',
      assume: 'Carrier filtering differs by country and is not shown.',
      attack: [
        ['setup', 'The customer is waiting for a parcel and uses their phone for most tasks.', { hot: 'c' }],
        ['precondition', 'Text messages can carry any sender name, and the phone shows only a short link.', { hot: 'c' }],
        ['action', 'A text arrives about a held parcel with a payment link.', { m: ['a>c:!"Parcel held, pay 1.99"'], hot: 'a' }],
        ['flow', 'The link opens a page with Corvid’s colours and logo.', { m: ['c>p:opens link'] }],
        ['failure', 'The customer enters card number and security code.', { m: ['c>p:!card details'], bad: 'p', cia: 'C' }],
        ['impact', 'The card is used for fraudulent purchases within hours.', { bad: 'c', cia: 'C' }],
        ['detect', 'Corvid receives reports and finds a domain containing its name.', { log: 'ABUSE 41 reports corvid-parcel-fee.example registered 2d ago' }],
      ],
      defense: [
        ['control', 'Corvid states it never asks for fees by text and shows any real holds in its app.', { good: 't' }],
        ['flow', 'The customer checks the official app instead of the link. No hold exists.', { m: ['c>r:check parcel status #ok'], good: 'c' }],
        ['flow', 'The scam page is reported and taken down.', { m: ['r>p:takedown request #x'] }],
        ['outcome', 'No card details are entered.', { good: 'r', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'vishing',
    title: 'Vishing (Voice Phishing)',
    cat: 'identity',
    level: 'Core',
    aka: ['voice phishing', 'phone scam', 'help desk social engineering'],
    prereq: 'Know what phishing is.',
    needs: ['phishing'],
    def: `Vishing is phishing by phone call or voice message. The caller pretends to be IT support, a bank, a supplier, or an executive, and uses conversation to get information or actions.

Live conversation lets the attacker adapt, build rapport, and apply pressure in ways an email cannot.`,
    scenario:
      'Someone calls the Brightmoor Bank IT help desk claiming to be a branch manager locked out before an audit. They know the manager’s name and branch from public pages, and ask the agent to reset MFA to a new phone.',
    conditions: [
      'Help desk processes allow resets based on information that is public or guessable.',
      'Caller ID can be spoofed, so a familiar number is not proof.',
      'Agents are measured on speed and customer satisfaction, which pressure them to help.',
    ],
    relations: [
      ['account-takeover', 'An MFA reset by phone is a direct route to takeover.'],
      ['mfa-fatigue', 'Another way attackers get past MFA using people rather than technology.'],
    ],
    observe: [
      'MFA device changes followed quickly by sign-ins from new locations.',
      'Several reset requests for different users from similar callers.',
      'Calls that push urgency and authority while avoiding call-backs.',
    ],
    prevent: [
      'Require strong identity verification for resets, such as a call-back to a number on file or manager approval.',
      'Never treat caller ID or public details as proof.',
      'Give agents permission to slow down and escalate without penalty.',
      'Notify the user through their existing channel whenever MFA changes.',
    ],
    myth: [
      'If the number on the screen is our own office number, the caller is genuine.',
      'Caller ID can be spoofed. Verification must use a channel the caller does not control.',
    ],
    quiz: [
      [
        'Which help desk check best resists vishing?',
        ['Asking for the caller’s employee ID', 'Calling back on the number stored in the HR record', 'Checking the caller ID'],
        1,
        'A call-back uses a channel the attacker does not control. IDs and caller ID can be known or spoofed.',
      ],
      [
        'What should happen when an MFA device is changed?',
        ['Nothing, to avoid annoying users', 'Notify the user through their existing contact methods', 'Lock the account for a week'],
        1,
        'Notification lets the real user spot unauthorised changes quickly.',
      ],
    ],
    src: ['att-t1566-004', 'cisa-phishing', 'nist-800-63b', 'cs-forgot'],
    viz: {
      zones: '~Phone network: a | Brightmoor help desk: h | Identity system: i m',
      nodes: 'a=Caller posing as manager:attacker; h=Help desk agent:user; i=Identity admin console:service; m=Real manager:user; c=Call-back to number on file:control?',
      assume: 'One call and one agent. Real help desks have scripts and ticketing that vary.',
      attack: [
        ['setup', 'The help desk can reset passwords and MFA for staff.', { hot: 'h i' }],
        ['precondition', 'Resets are approved after the caller states name, branch, and employee ID.', { hot: 'h' }],
        ['action', 'The caller claims to be locked out before an audit and sounds urgent.', { m: ['a>h:!"I am the branch manager, reset my MFA"'], hot: 'a' }],
        ['flow', 'The agent checks details that are on the bank’s public site, then registers a new phone.', { m: ['h>i:register new MFA device'] }],
        ['failure', 'The attacker now controls the manager’s second factor.', { bad: 'i', cia: 'CI' }],
        ['impact', 'They sign in as the manager and reach branch systems.', { m: ['a>i:!sign in with new device'], bad: 'm', cia: 'CI' }],
        ['detect', 'An MFA change is followed by a sign-in from a new country within minutes.', { log: 'IAM mfa_device_added user=m.ruiz; signin new geo +4 min' }],
      ],
      defense: [
        ['control', 'Policy: MFA resets require a call-back to the number in the HR record.', { good: 'c' }],
        ['flow', 'The agent calls the real manager, who did not request anything.', { m: ['c>m:call-back #ok'], good: 'h' }],
        ['flow', 'The reset request is refused and flagged.', { m: ['a>h:!reset request #x'], log: 'TICKET social engineering attempt reported' }],
        ['outcome', 'The account and second factor stay with the real manager.', { good: 'i m', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'business-email-compromise',
    title: 'Business Email Compromise',
    cat: 'identity',
    level: 'Core',
    aka: ['BEC', 'CEO fraud', 'invoice fraud', 'payment diversion'],
    prereq: 'Know phishing and spear phishing.',
    needs: ['spear-phishing'],
    def: `Business email compromise (BEC) is fraud that uses email to trick an organisation into sending money or sensitive data. The message comes from a spoofed, look-alike, or genuinely compromised mailbox of an executive or supplier.

BEC often contains no link or malware at all. It relies on a plausible request and normal business processes.`,
    scenario:
      'Marigold Market’s accounts team receives an email from a real supplier’s mailbox, which an attacker has broken into. It says the supplier’s bank details have changed and the next invoice should go to a new account.',
    conditions: [
      'Payment detail changes are accepted by email alone.',
      'Attackers can read real threads in a compromised supplier mailbox and reply in context.',
      'Time pressure, such as a quarter-end, discourages verification.',
    ],
    relations: [
      ['account-takeover', 'BEC often uses a mailbox that was taken over.'],
      ['spear-phishing', 'BEC messages are a highly targeted form of social engineering.'],
    ],
    observe: [
      'Change-of-bank-details requests by email.',
      'New mailbox forwarding or hiding rules on supplier or internal accounts.',
      'Replies in long threads from a slightly different domain.',
    ],
    prevent: [
      'Verify any change of payment details by calling a known contact on a number already on file.',
      'Require two-person approval for new payees and large transfers.',
      'Use DMARC, and flag look-alike domains and external senders.',
      'Monitor for suspicious mailbox rules.',
    ],
    respond: ['Contact your bank immediately to try to recall the payment.', 'Report to national authorities, such as the FBI IC3 in the United States.', 'Tell the supplier their mailbox may be compromised.'],
    myth: [
      'Our email security will catch BEC because it scans for malware.',
      'Many BEC messages have no malware or links. Process controls such as call-back verification are the main defense.',
    ],
    quiz: [
      [
        'A known supplier emails new bank details. What should accounts do?',
        ['Update them, since the email is from the real supplier address', 'Call the supplier on the number already on file to confirm', 'Reply asking if the change is genuine'],
        1,
        'The real mailbox may be compromised. Verify out of band.',
      ],
      [
        'Why can BEC succeed without malware?',
        ['Banks never check payments', 'It exploits trusted business processes and human trust', 'It uses zero-day exploits'],
        1,
        'The request itself is the attack.',
      ],
    ],
    src: ['fbi-ic3-bec', 'acsc-bec', 'rfc7489', 'att-t1534'],
    viz: {
      zones: '~Supplier mailbox (compromised): s | Marigold finance: f p | Banks: b',
      nodes: 's=Supplier mailbox:mail; f=Accounts payable:user; p=Payments system:service; b=Attacker bank account:attacker; v=Call-back on file:control?',
      assume: 'The supplier’s mailbox compromise happened earlier and is not shown.',
      attack: [
        ['setup', 'Marigold pays a regular supplier by bank transfer each month.', { hot: 'f p' }],
        ['precondition', 'Bank detail changes are accepted by email, and the supplier’s mailbox is controlled by an attacker.', { hot: 's', bad: 's' }],
        ['action', 'A reply in the real invoice thread announces new bank details.', { m: ['s>f:!"New bank details from today"'], hot: 's' }],
        ['flow', 'Accounts updates the payee record without a second check.', { m: ['f>p:update payee'] }],
        ['failure', 'The next invoice is paid to the attacker’s account.', { m: ['p>b:!transfer 18,400'], bad: 'p', cia: 'I' }],
        ['detect', 'The supplier chases the unpaid invoice weeks later.', { log: 'AP supplier 220 reports invoice 5530 unpaid; payee changed 6 May' }],
      ],
      defense: [
        ['control', 'Payee changes require a call to the supplier contact already on file, plus a second approver.', { good: 'v' }],
        ['flow', 'The call reaches the real supplier, who made no change.', { m: ['f>v:verify change', 'v>s:call known number #ok'] }],
        ['flow', 'The payee update is rejected and the supplier is warned their mailbox is compromised.', { m: ['f>p:payee update #x'], good: 'p' }],
        ['outcome', 'Payments continue to the correct account.', { good: 'f', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'password-guessing',
    title: 'Password Guessing',
    cat: 'identity',
    level: 'Core',
    aka: ['brute force', 'online guessing'],
    prereq: 'Know how authentication works.',
    needs: ['identity-crypto-basics'],
    def: `Password guessing is trying many likely passwords against one account through a login interface. Attackers start with the most common passwords and with words related to the target.

Online guessing is limited by how many attempts the service allows. Weak or common passwords make a few guesses enough.`,
    scenario:
      'A small booking portal at Halcyon Travel lets anyone try passwords without limit. An attacker targets the admin account with a list of common passwords and seasonal words.',
    conditions: [
      'The service allows unlimited or fast login attempts.',
      'The account uses a common or predictable password.',
      'The account has no second factor.',
    ],
    relations: [
      ['password-spraying', 'Spraying flips guessing around: few passwords against many accounts.'],
      ['credential-stuffing', 'Uses already leaked pairs instead of guesses.'],
    ],
    observe: [
      'Many failed logins on one account in a short time.',
      'Failures from a single source or a rotating set of sources.',
      'A success following a long run of failures.',
    ],
    prevent: [
      'Rate-limit and progressively slow down failed attempts per account and per source.',
      'Block known-compromised and very common passwords at registration, as NIST SP 800-63B recommends.',
      'Require MFA, especially for administrators.',
      'Alert on failure bursts.',
    ],
    myth: [
      'Forcing complex character rules stops guessing.',
      'Composition rules often produce predictable patterns. Blocking common passwords, allowing long passphrases, and rate limiting work better.',
    ],
    quiz: [
      [
        'Which control most directly limits online guessing?',
        ['Password expiry every 30 days', 'Rate limiting and lockout or delay after failures', 'Requiring a symbol'],
        1,
        'Guessing depends on many attempts. Limits remove that.',
      ],
      [
        'Why does NIST recommend checking passwords against breached lists?',
        ['Those passwords are already in attackers’ guess lists', 'It saves storage', 'It replaces MFA'],
        0,
        'Known passwords are the first guesses attackers try.',
      ],
    ],
    src: ['att-t1110-001', 'nist-800-63b', 'cs-authn', 'wstg-lockout'],
    viz: {
      zones: '~Internet: a | Halcyon portal: l | Accounts: d',
      nodes: 'a=Guessing script:attacker; l=Login endpoint:api; d=Admin account:db; r=Rate limiter and MFA:control?',
      assume: 'Guesses are shown as counts, not as real password lists.',
      attack: [
        ['setup', 'The portal has a login endpoint and an admin account.', { hot: 'l d' }],
        ['precondition', 'No limit on attempts, no MFA, and the admin password is a common seasonal word.', { hot: 'l', bad: 'l' }],
        ['action', 'A script tries common passwords one after another against the admin account.', { m: ['a>l:!guess 1 to 500'], hot: 'a' }],
        ['flow', 'Each attempt is checked and quickly rejected, with no slowdown.', { m: ['l>a:401 x 499'] }],
        ['failure', 'Guess number 500 matches.', { m: ['a>l:!guess 500', 'l>d:valid'], bad: 'd', cia: 'CI' }],
        ['detect', 'Logs show hundreds of failures on one account, then a success from the same address.', { log: 'AUTH admin fail x499 from 192.0.2.44 then success' }],
      ],
      defense: [
        ['control', 'Attempts are throttled per account and source, common passwords are banned, and admins need MFA.', { good: 'r' }],
        ['flow', 'After a few failures, each new try waits longer.', { m: ['a>r:!guess 6 #x'] }],
        ['flow', 'Even a correct password still needs the second factor.', { m: ['r>l:password ok, MFA required #ok'], good: 'l' }],
        ['outcome', 'The admin account stays protected and an alert fires.', { good: 'd', log: 'ALERT failure burst on admin from 192.0.2.44', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'password-spraying',
    title: 'Password Spraying',
    cat: 'identity',
    level: 'Core',
    aka: ['spray attack', 'low-and-slow guessing'],
    prereq: 'Know password guessing.',
    needs: ['password-guessing'],
    def: `Password spraying tries one or two common passwords against many accounts, then waits before trying the next password. Each account sees only a few failures, so per-account lockouts rarely trigger.

It works because in a large organisation, someone is likely using a common password.`,
    scenario:
      'An attacker collects 3,000 employee email addresses for Fernhill School’s district from public pages. Once an hour, they try one common password against every address on the cloud email sign-in page.',
    conditions: [
      'Lockout and alerting are counted per account only.',
      'Usernames are predictable, such as first.last@domain.',
      'Some accounts have weak passwords and no MFA, or legacy protocols bypass MFA.',
    ],
    relations: [
      ['password-guessing', 'Same idea, spread across accounts to avoid lockouts.'],
      ['credential-stuffing', 'Also targets many accounts, but with leaked pairs.'],
    ],
    observe: [
      'One source, or a set of sources, failing once against many different accounts.',
      'The same password hash failing across accounts, where logging allows.',
      'Logins via legacy protocols that do not support MFA.',
    ],
    prevent: [
      'Detect failures across accounts, not only per account.',
      'Ban common passwords organisation-wide.',
      'Enforce MFA and disable legacy authentication protocols.',
      'Use smart lockout that considers source reputation.',
    ],
    myth: [
      'Account lockout after five failures stops password attacks.',
      'Spraying stays under per-account thresholds by design. Detection has to look across accounts.',
    ],
    quiz: [
      [
        'How does spraying avoid lockouts?',
        ['It uses very long passwords', 'It tries very few passwords per account, spread over time', 'It disables the lockout feature'],
        1,
        'Few attempts per account stay under thresholds.',
      ],
      [
        'Which detection catches spraying best?',
        ['Per-account failure counts', 'Failures from one source across many accounts', 'Password expiry reports'],
        1,
        'The pattern is visible across accounts, not within one.',
      ],
    ],
    src: ['att-t1110-003', 'ncsc-spray', 'nist-800-63b', 'cs-authn'],
    viz: {
      zones: '~Internet: a | District sign-in: s | Staff accounts: x y z',
      nodes: 'a=Spraying script:attacker; s=Cloud sign-in page:service; x=Account A (strong):db; y=Account B (strong):db; z=Account C (weak):db; d=Cross-account detection:control?',
      assume: 'Three accounts stand in for thousands. Real attacks spread attempts over many sources.',
      attack: [
        ['setup', 'Thousands of staff sign in through one cloud page.', { hot: 's' }],
        ['precondition', 'Lockout triggers after 5 failures per account. One account uses a very common password.', { hot: 'z', bad: 'z' }],
        ['action', 'The script tries one common password against every account.', { m: ['a>s:!1 password x 3,000 accounts'], hot: 'a' }],
        ['flow', 'Each account sees one failure, far below the lockout limit.', { m: ['s>x:1 failure', 's>y:1 failure'] }],
        ['failure', 'One account accepts it.', { m: ['s>z:!match'], cia: 'C' }],
        ['impact', 'The attacker reads that staff member’s mail and files.', { bad: 's', cia: 'C' }],
        ['detect', 'Only a cross-account view reveals one source failing on 2,999 accounts.', { log: 'AUTH src=198.51.100.0/24 fail on 2,999 users, 1 per user' }],
      ],
      defense: [
        ['control', 'Detection counts failures per source across accounts. Common passwords are banned and MFA is required.', { good: 'd' }],
        ['flow', 'The spray is flagged and its sources blocked after a few hundred attempts.', { m: ['a>d:!spray wave #x'] }],
        ['flow', 'The weak password was already rejected at the last password change.', { good: 'z' }],
        ['outcome', 'No account is opened. The pattern is recorded for future blocking.', { good: 's', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'credential-stuffing',
    title: 'Credential Stuffing',
    cat: 'identity',
    level: 'Core',
    aka: ['password reuse attack', 'combo list attack'],
    prereq: 'Know password guessing and spraying.',
    needs: ['password-spraying'],
    def: `Credential stuffing takes username and password pairs leaked from one breach and tries them automatically on other services. It works because many people reuse the same password.

Unlike guessing, each attempt uses a real password for a real person, so the success rate per attempt can be much higher.`,
    scenario:
      'A forum unrelated to Quillfeather Books leaks millions of email and password pairs. Days later, Quillfeather’s login sees a surge of attempts using those pairs, and a small percentage succeed on customers who reused passwords.',
    conditions: [
      'Users reuse passwords across services.',
      'The login endpoint does not resist automation.',
      'Accounts lack MFA.',
    ],
    relations: [
      ['account-takeover', 'Successful stuffing leads straight to takeover.'],
      ['password-spraying', 'Also hits many accounts, but with guesses rather than leaked pairs.'],
    ],
    observe: [
      'Login volume spikes with a high failure rate and many distinct usernames.',
      'Requests from residential proxy networks or automation tools.',
      'Successes followed by changes to email, address, or payment details.',
    ],
    prevent: [
      'Offer and encourage MFA or passkeys.',
      'Check passwords against known breached lists at signup and login.',
      'Use bot detection and rate limits on login.',
      'Notify users of new-device sign-ins.',
    ],
    myth: [
      'Our database was never breached, so stuffing cannot affect us.',
      'The passwords came from someone else’s breach. Your users’ reuse is the vulnerability.',
    ],
    quiz: [
      [
        'Where do credential stuffing pairs come from?',
        ['Guessing common passwords', 'Breaches of other services', 'The target’s own password database'],
        1,
        'They are reused credentials leaked elsewhere.',
      ],
      [
        'Which user habit makes stuffing work?',
        ['Using long passwords', 'Reusing the same password on several sites', 'Using a password manager'],
        1,
        'Unique passwords per site make leaked pairs useless elsewhere.',
      ],
    ],
    src: ['att-t1110-004', 'cs-stuffing', 'nist-800-63b', 'cs-mfa'],
    viz: {
      zones: '~Breach market: l a | Quillfeather: q | Customer accounts: c',
      nodes: 'l=Leaked combo list:file; a=Stuffing bot:attacker; q=Login API:api; c=Customer with reused password:user; b=Bot defense and breached-password check:control?',
      assume: 'Success rates vary widely and are not stated here.',
      attack: [
        ['setup', 'Quillfeather’s customers sign in with email and password.', { hot: 'q c' }],
        ['precondition', 'Some customers reuse a password that leaked from an unrelated forum.', { hot: 'c', bad: 'c' }],
        ['action', 'A bot loads the leaked list and replays each pair at the login API.', { m: ['l>a:email:password pairs', 'a>q:!login x 1,000,000'], hot: 'a' }],
        ['flow', 'Most fail. The reused ones succeed.', { m: ['q>a:200 for reused pairs'] }],
        ['impact', 'Attackers use saved cards and change delivery addresses.', { bad: 'q', cia: 'CI' }],
        ['detect', 'Login volume and failure rates jump, from many residential addresses.', { log: 'AUTH 940k attempts/h, 98.7% fail, 61k unique IPs' }],
      ],
      defense: [
        ['control', 'Bot defenses throttle automation. Breached passwords trigger a forced reset. MFA is offered by default.', { good: 'b' }],
        ['flow', 'The bot is slowed and challenged.', { m: ['a>b:!replayed pairs #x'] }],
        ['flow', 'A customer whose password appears in breach lists is asked to set a new one.', { m: ['b>c:reset required #ok'], good: 'c' }],
        ['outcome', 'Reused passwords stop working here, and stolen pairs lose their value.', { good: 'q', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'mfa-fatigue',
    title: 'MFA Fatigue',
    cat: 'identity',
    level: 'Core',
    aka: ['MFA bombing', 'push fatigue', 'MFA request generation'],
    prereq: 'Know MFA and phishing.',
    needs: ['phishing'],
    def: `MFA fatigue is an attack on push-notification MFA. An attacker who already has a password triggers sign-in prompts again and again until the tired or confused user taps Approve.

It turns a strong control into a weak one when approval needs only a single tap with no context.`,
    scenario:
      'An attacker has a Corvid Couriers dispatcher’s password from a phishing site. At 2 a.m. they trigger dozens of push prompts. Half asleep, the dispatcher approves one to make them stop.',
    conditions: [
      'The attacker already has the password.',
      'MFA uses simple approve or deny push prompts.',
      'There is no limit or alert on repeated prompts.',
    ],
    relations: [
      ['phishing', 'Often the source of the password that starts the attack.'],
      ['vishing', 'Attackers sometimes call pretending to be IT and ask the user to approve.'],
    ],
    observe: [
      'Many MFA prompts for one user in a short time.',
      'Prompts denied repeatedly then one approved.',
      'Sign-ins approved from a location different from the user’s device.',
    ],
    prevent: [
      'Use number matching or phishing-resistant MFA instead of simple push.',
      'Limit and alert on repeated prompts.',
      'Show the sign-in location and app in the prompt.',
      'Teach users to report unexpected prompts and change their password.',
    ],
    myth: [
      'Any MFA makes an account safe from takeover.',
      'Push approval with no context can be worn down. Number matching and phishing-resistant methods close that gap.',
    ],
    quiz: [
      [
        'What does number matching add to push MFA?',
        ['Faster sign-in', 'The user must type a number shown on the real sign-in screen, which the remote attacker controls, so random approvals do not work', 'A longer password'],
        1,
        'The user can only complete it while looking at the sign-in they started.',
      ],
      [
        'You receive MFA prompts you did not start. What does it mean?',
        ['The app is glitching', 'Someone likely has your password', 'Your phone needs an update'],
        1,
        'Unexpected prompts mean the first factor has been passed.',
      ],
    ],
    src: ['att-t1621', 'cisa-mfa', 'cs-mfa', 'nist-800-63b'],
    viz: {
      zones: '~Attacker location: a | Identity provider: i | Dispatcher’s phone: p',
      nodes: 'a=Attacker with stolen password:attacker; i=Sign-in service:service; p=Push app:phone; n=Number matching and prompt limit:control?',
      assume: 'Prompts are shown as a group, not individually.',
      attack: [
        ['setup', 'Staff approve sign-ins with a push notification on their phones.', { hot: 'i p' }],
        ['precondition', 'The attacker has the password. Prompts are simple Approve or Deny with no limit.', { hot: 'a', bad: 'i' }],
        ['action', 'The attacker repeats the sign-in over and over.', { m: ['a>i:!password, sign in x 40'], hot: 'a' }],
        ['flow', 'Each attempt sends another push in the middle of the night.', { m: ['i>p:Approve sign-in? x 40'] }],
        ['failure', 'The dispatcher taps Approve to make it stop.', { m: ['p>i:!approve'], bad: 'p', cia: 'C' }],
        ['impact', 'The attacker is signed in as the dispatcher.', { bad: 'i', cia: 'CI' }],
        ['detect', 'The sign-in log shows 39 denials and one approval within 20 minutes.', { log: 'MFA user=d.mensah push denied x39 approved x1 02:14' }],
      ],
      defense: [
        ['control', 'Number matching requires a code from the real sign-in screen. Prompts are capped and alert security.', { good: 'n' }],
        ['flow', 'The dispatcher cannot approve without the attacker’s on-screen number, which they never see.', { m: ['i>p:enter number shown on screen'], good: 'p' }],
        ['detect', 'After three prompts, further attempts are blocked and the user is told to reset the password.', { m: ['a>n:!more prompts #x'], log: 'ALERT MFA prompt limit reached for d.mensah' }],
        ['outcome', 'The account stays closed despite the stolen password.', { good: 'i', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'account-takeover',
    title: 'Account Takeover',
    cat: 'identity',
    level: 'Core',
    aka: ['ATO'],
    prereq: 'Know phishing, spraying, and stuffing.',
    needs: ['credential-stuffing', 'mfa-fatigue'],
    def: `Account takeover (ATO) is when an attacker gains control of a legitimate user’s account and uses it as if they were that user. It is an outcome, not a single technique.

Attackers then try to keep control by changing the email, phone, or MFA settings so the real owner cannot recover the account.`,
    scenario:
      'An attacker signs in to a Marigold Market customer account with a stuffed password. Within minutes they change the email address and phone number, then place orders with the saved card.',
    conditions: [
      'Any route to the credentials or session works: phishing, stuffing, malware, or help desk resets.',
      'The account allows contact and security details to be changed without re-authentication.',
      'The real owner is not notified of changes.',
    ],
    relations: [
      ['credential-stuffing', 'A common way in.'],
      ['session-hijacking', 'Stealing a session achieves takeover without a password.'],
      ['business-email-compromise', 'A taken-over mailbox powers BEC.'],
    ],
    observe: [
      'Sign-in from a new device followed by changes to recovery email or phone.',
      'Several accounts changed to the same new email domain.',
      'Orders shipped to new addresses right after a profile change.',
    ],
    prevent: [
      'Require re-authentication and MFA for security-sensitive changes.',
      'Notify the old email and phone when contact details change, with a way to reverse it.',
      'Add risk-based checks for new devices.',
      'Delay high-risk actions after recovery changes.',
    ],
    respond: ['Lock the account, revoke all sessions, and restore the owner’s contact details.', 'Reverse fraudulent orders and review what data was viewed.'],
    myth: [
      'Takeover only matters if the attacker learns the password.',
      'Session theft and recovery-flow abuse can take over accounts without the password.',
    ],
    quiz: [
      [
        'Which control best helps a real owner recover quickly?',
        ['Hiding the change-email feature', 'Sending a notice with an undo link to the old email when details change', 'Requiring a longer password'],
        1,
        'The owner learns immediately and can reverse it.',
      ],
      [
        'Is account takeover a specific technique?',
        ['Yes, it is a type of malware', 'No, it is an outcome that many techniques can lead to', 'Yes, it is a network attack'],
        1,
        'Phishing, stuffing, hijacking, and social engineering can all lead to ATO.',
      ],
    ],
    src: ['att-t1078', 'att-t1098', 'cs-authn', 'cs-stuffing'],
    viz: {
      zones: '~Attacker: a | Marigold account service: s | Owner’s contacts: o',
      nodes: 'a=Attacker session:attacker; s=Account settings:service; o=Owner’s old email:mail; c=Re-auth and change notice:control?',
      assume: 'Entry is assumed to have happened through stolen credentials.',
      attack: [
        ['setup', 'Customers can change email, phone, and delivery addresses in settings.', { hot: 's' }],
        ['precondition', 'Changes need no re-authentication and send no notice to the old address.', { hot: 's', bad: 's' }],
        ['action', 'The attacker signs in and changes the email and phone number.', { m: ['a>s:!change email and phone'], hot: 'a' }],
        ['flow', 'The owner gets no message. Password reset now goes to the attacker.', { m: ['s>a:reset links now go here'] }],
        ['impact', 'Orders are placed with the saved card. The owner is locked out.', { bad: 'o', cia: 'CIA' }],
        ['detect', 'A new device sign-in is followed within 3 minutes by a contact change.', { log: 'ACCT new_device then email_change 3m user=4471' }],
      ],
      defense: [
        ['control', 'Contact changes need the current password and MFA, and send an undo link to the old address.', { good: 'c' }],
        ['flow', 'The attacker cannot complete MFA for the change.', { m: ['a>c:!change email #x'] }],
        ['flow', 'The owner gets a notice of the attempted change and resets their password.', { m: ['c>o:notice with undo link #ok'], good: 'o' }],
        ['outcome', 'The owner keeps control. All other sessions are revoked.', { good: 's', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'credential-theft',
    title: 'Credential Theft',
    cat: 'identity',
    level: 'Core',
    aka: ['password theft', 'infostealer', 'credential dumping', 'token theft'],
    prereq: 'Know phishing and how sessions work.',
    needs: ['phishing', 'web-basics'],
    def: `Credential theft is any way of stealing the secrets used to prove identity: passwords, session cookies, API keys, or tokens. Phishing is one route. Others include malware that copies saved browser passwords and cookies, keyloggers, and reading secrets left in files.

Stolen session cookies are especially valuable because they can bypass MFA. The user already completed MFA when the session started.`,
    scenario:
      'A Halcyon Travel contractor installs a free tool from an unofficial site. It is an infostealer that copies the browser’s saved passwords and session cookies and uploads them. Days later, someone uses those cookies to open the company’s booking admin panel without any MFA prompt.',
    conditions: [
      'Secrets are stored where malware or another user can read them, such as browser profiles or plain files.',
      'Sessions remain valid for a long time and are not bound to the device.',
      'Endpoint protection does not detect the stealer.',
    ],
    relations: [
      ['session-hijacking', 'Using a stolen session cookie is session hijacking.'],
      ['spyware', 'Infostealers are a kind of spyware.'],
      ['leaked-secrets', 'The cloud chapter covers secrets in code and configuration.'],
    ],
    observe: [
      'Processes reading browser credential stores.',
      'Sessions used from a new location without a new sign-in.',
      'Outbound uploads to unknown hosts after a software install.',
    ],
    prevent: [
      'Install software only from approved sources.',
      'Use short session lifetimes and re-authentication for sensitive actions.',
      'Bind sessions or tokens to devices where the platform supports it.',
      'Run endpoint detection that watches credential store access.',
    ],
    respond: ['Revoke all sessions and tokens for affected users, not only passwords.', 'Reimage the infected device.'],
    myth: [
      'Changing the password undoes credential theft.',
      'Stolen session cookies and tokens may keep working until they are revoked or expire.',
    ],
    quiz: [
      [
        'Why are stolen session cookies dangerous even with MFA?',
        ['Cookies contain the MFA code', 'The session was created after MFA succeeded, so it can be reused without another prompt', 'MFA does not work in browsers'],
        1,
        'The cookie represents an already authenticated session.',
      ],
      [
        'After an infostealer infection, what must be revoked?',
        ['Only the password', 'Passwords, active sessions, and tokens', 'Nothing if MFA is on'],
        1,
        'Everything that could prove identity must be reset.',
      ],
    ],
    src: ['att-t1555', 'att-t1539', 'att-t1056', 'cs-session', 'nist-800-63b'],
    viz: {
      zones: '~Download site: d a | Contractor laptop: b | Halcyon admin panel: h',
      nodes: 'd=Unofficial download:file; a=Stealer operator:attacker; b=Browser profile:browser; h=Booking admin:service; e=Endpoint detection and short sessions:control?',
      assume: 'Infostealer behaviour is generalised. Specific families differ.',
      attack: [
        ['setup', 'The contractor’s browser holds saved passwords and an active admin session cookie.', { hot: 'b' }],
        ['precondition', 'Software can be installed from anywhere, and sessions last for weeks.', { hot: 'b' }],
        ['action', 'The contractor runs an installer that hides an infostealer.', { m: ['d>b:!installer with stealer'], hot: 'd' }],
        ['flow', 'The stealer copies passwords and cookies and uploads them.', { m: ['b>a:!passwords + cookies'] }],
        ['failure', 'The operator loads the session cookie and is already signed in.', { m: ['a>h:!replayed session'], bad: 'h', cia: 'C' }],
        ['detect', 'The admin panel sees one session used from two countries an hour apart.', { log: 'SESSION sid=e19 ip changed GB->Z1 no re-auth' }],
      ],
      defense: [
        ['control', 'Endpoint detection blocks processes reading browser stores. Admin sessions expire quickly.', { good: 'e' }],
        ['flow', 'The stealer’s access to the browser profile is blocked.', { m: ['d>e:!credential read #x'], good: 'b' }],
        ['flow', 'Even a copied cookie would expire before use, and sensitive actions demand fresh sign-in.', { m: ['a>h:!stale session #x'] }],
        ['outcome', 'The admin panel stays out of reach. The laptop is reimaged.', { good: 'h', cia: 'C' }],
      ],
    },
  }),
]
