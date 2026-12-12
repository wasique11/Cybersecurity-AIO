import type { Source } from './schema'

/**
 * Source registry. Every lesson cites sources by id. The Sources page shows
 * each source with the lessons it supports (computed from lesson data).
 * `reviewed` is the date the URL and version were checked for this build.
 */
const REVIEWED = '2026-12-08'

type Raw = Omit<Source, 'reviewed' | 'id'>
const reg: Record<string, Raw> = {}
const add = (id: string, s: Raw) => {
  if (reg[id]) throw new Error(`Duplicate source ${id}`)
  reg[id] = s
}

// OWASP Cheat Sheet Series (continuously updated, not versioned)
const cs = (id: string, file: string, title: string) =>
  add(id, {
    title: `OWASP Cheat Sheet: ${title}`,
    publisher: 'OWASP Cheat Sheet Series',
    url: `https://cheatsheetseries.owasp.org/cheatsheets/${file}.html`,
    version: 'Living document',
    primary: true,
  })

cs('cs-sqli', 'SQL_Injection_Prevention_Cheat_Sheet', 'SQL Injection Prevention')
cs('cs-param', 'Query_Parameterization_Cheat_Sheet', 'Query Parameterization')
cs('cs-injection', 'Injection_Prevention_Cheat_Sheet', 'Injection Prevention')
cs('cs-xss', 'Cross_Site_Scripting_Prevention_Cheat_Sheet', 'Cross Site Scripting Prevention')
cs('cs-domxss', 'DOM_based_XSS_Prevention_Cheat_Sheet', 'DOM based XSS Prevention')
cs('cs-csp', 'Content_Security_Policy_Cheat_Sheet', 'Content Security Policy')
cs('cs-oscmd', 'OS_Command_Injection_Defense_Cheat_Sheet', 'OS Command Injection Defense')
cs('cs-xxe', 'XML_External_Entity_Prevention_Cheat_Sheet', 'XML External Entity Prevention')
cs('cs-ldap', 'LDAP_Injection_Prevention_Cheat_Sheet', 'LDAP Injection Prevention')
cs('cs-input', 'Input_Validation_Cheat_Sheet', 'Input Validation')
cs('cs-authz', 'Authorization_Cheat_Sheet', 'Authorization')
cs('cs-idor', 'Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet', 'Insecure Direct Object Reference Prevention')
cs('cs-authn', 'Authentication_Cheat_Sheet', 'Authentication')
cs('cs-session', 'Session_Management_Cheat_Sheet', 'Session Management')
cs('cs-csrf', 'Cross-Site_Request_Forgery_Prevention_Cheat_Sheet', 'Cross-Site Request Forgery Prevention')
cs('cs-ssrf', 'Server_Side_Request_Forgery_Prevention_Cheat_Sheet', 'Server-Side Request Forgery Prevention')
cs('cs-upload', 'File_Upload_Cheat_Sheet', 'File Upload')
cs('cs-deser', 'Deserialization_Cheat_Sheet', 'Deserialization')
cs('cs-headers', 'HTTP_Headers_Cheat_Sheet', 'HTTP Security Response Headers')
cs('cs-redirect', 'Unvalidated_Redirects_and_Forwards_Cheat_Sheet', 'Unvalidated Redirects and Forwards')
cs('cs-clickjack', 'Clickjacking_Defense_Cheat_Sheet', 'Clickjacking Defense')
cs('cs-dos', 'Denial_of_Service_Cheat_Sheet', 'Denial of Service')
cs('cs-crypto', 'Cryptographic_Storage_Cheat_Sheet', 'Cryptographic Storage')
cs('cs-password', 'Password_Storage_Cheat_Sheet', 'Password Storage')
cs('cs-tls', 'Transport_Layer_Security_Cheat_Sheet', 'Transport Layer Security')
cs('cs-stuffing', 'Credential_Stuffing_Prevention_Cheat_Sheet', 'Credential Stuffing Prevention')
cs('cs-mfa', 'Multifactor_Authentication_Cheat_Sheet', 'Multifactor Authentication')
cs('cs-secrets', 'Secrets_Management_Cheat_Sheet', 'Secrets Management')
cs('cs-deps', 'Vulnerable_Dependency_Management_Cheat_Sheet', 'Vulnerable Dependency Management')
cs('cs-supply', 'Software_Supply_Chain_Security_Cheat_Sheet', 'Software Supply Chain Security')
cs('cs-cicd', 'CI_CD_Security_Cheat_Sheet', 'CI/CD Security')
cs('cs-docker', 'Docker_Security_Cheat_Sheet', 'Docker Security')
cs('cs-k8s', 'Kubernetes_Security_Cheat_Sheet', 'Kubernetes Security')
cs('cs-llm', 'LLM_Prompt_Injection_Prevention_Cheat_Sheet', 'LLM Prompt Injection Prevention')
cs('cs-logging', 'Logging_Cheat_Sheet', 'Logging')
cs('cs-errors', 'Error_Handling_Cheat_Sheet', 'Error Handling')
cs('cs-mobile', 'Mobile_Application_Security_Cheat_Sheet', 'Mobile Application Security')
cs('cs-rest', 'REST_Security_Cheat_Sheet', 'REST Security')
cs('cs-threat', 'Threat_Modeling_Cheat_Sheet', 'Threat Modeling')
cs('cs-segment', 'Network_Segmentation_Cheat_Sheet', 'Network Segmentation')
cs('cs-db', 'Database_Security_Cheat_Sheet', 'Database Security')
cs('cs-html5', 'HTML5_Security_Cheat_Sheet', 'HTML5 Security')
cs('cs-forgot', 'Forgot_Password_Cheat_Sheet', 'Forgot Password')
cs('cs-attacksurface', 'Attack_Surface_Analysis_Cheat_Sheet', 'Attack Surface Analysis')
cs('cs-massassign', 'Mass_Assignment_Cheat_Sheet', 'Mass Assignment')
cs('cs-iac', 'Infrastructure_as_Code_Security_Cheat_Sheet', 'Infrastructure as Code Security')
cs('cs-npm', 'NPM_Security_Cheat_Sheet', 'NPM Security')

// OWASP Web Security Testing Guide v4.2 (stable). Versioned links are recommended for citation.
const wstg = (id: string, path: string, title: string) =>
  add(id, {
    title: `WSTG: ${title}`,
    publisher: 'OWASP Web Security Testing Guide',
    url: `https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/${path}/`,
    version: 'v4.2',
    primary: true,
  })

wstg('wstg-sqli', '07-Input_Validation_Testing/05-Testing_for_SQL_Injection', 'Testing for SQL Injection')
wstg('wstg-nosql', '07-Input_Validation_Testing/05.6-Testing_for_NoSQL_Injection', 'Testing for NoSQL Injection')
wstg('wstg-rxss', '07-Input_Validation_Testing/01-Testing_for_Reflected_Cross_Site_Scripting', 'Testing for Reflected Cross Site Scripting')
wstg('wstg-sxss', '07-Input_Validation_Testing/02-Testing_for_Stored_Cross_Site_Scripting', 'Testing for Stored Cross Site Scripting')
wstg('wstg-domxss', '11-Client-side_Testing/01-Testing_for_DOM-based_Cross_Site_Scripting', 'Testing for DOM-Based Cross Site Scripting')
wstg('wstg-cmd', '07-Input_Validation_Testing/12-Testing_for_Command_Injection', 'Testing for Command Injection')
wstg('wstg-ssti', '07-Input_Validation_Testing/18-Testing_for_Server-side_Template_Injection', 'Testing for Server-side Template Injection')
wstg('wstg-xml', '07-Input_Validation_Testing/07-Testing_for_XML_Injection', 'Testing for XML Injection')
wstg('wstg-ldap', '07-Input_Validation_Testing/06-Testing_for_LDAP_Injection', 'Testing for LDAP Injection')
wstg('wstg-xpath', '07-Input_Validation_Testing/09-Testing_for_XPath_Injection', 'Testing for XPath Injection')
wstg('wstg-lfi', '07-Input_Validation_Testing/11.1-Testing_for_Local_File_Inclusion', 'Testing for Local File Inclusion')
wstg('wstg-rfi', '07-Input_Validation_Testing/11.2-Testing_for_Remote_File_Inclusion', 'Testing for Remote File Inclusion')
wstg('wstg-hpp', '07-Input_Validation_Testing/04-Testing_for_HTTP_Parameter_Pollution', 'Testing for HTTP Parameter Pollution')
wstg('wstg-smuggle', '07-Input_Validation_Testing/15-Testing_for_HTTP_Splitting_Smuggling', 'Testing for HTTP Splitting and Smuggling')
wstg('wstg-host', '07-Input_Validation_Testing/17-Testing_for_Host_Header_Injection', 'Testing for Host Header Injection')
wstg('wstg-ssrf', '07-Input_Validation_Testing/19-Testing_for_Server-Side_Request_Forgery', 'Testing for Server-Side Request Forgery')
wstg('wstg-traversal', '05-Authorization_Testing/01-Testing_Directory_Traversal_File_Include', 'Testing Directory Traversal File Include')
wstg('wstg-authz', '05-Authorization_Testing/02-Testing_for_Bypassing_Authorization_Schema', 'Testing for Bypassing Authorization Schema')
wstg('wstg-idor', '05-Authorization_Testing/04-Testing_for_Insecure_Direct_Object_References', 'Testing for Insecure Direct Object References')
wstg('wstg-lockout', '04-Authentication_Testing/03-Testing_for_Weak_Lock_Out_Mechanism', 'Testing for Weak Lock Out Mechanism')
wstg('wstg-sessschema', '06-Session_Management_Testing/01-Testing_for_Session_Management_Schema', 'Testing for Session Management Schema')
wstg('wstg-fixation', '06-Session_Management_Testing/03-Testing_for_Session_Fixation', 'Testing for Session Fixation')
wstg('wstg-csrf', '06-Session_Management_Testing/05-Testing_for_Cross_Site_Request_Forgery', 'Testing for Cross Site Request Forgery')
wstg('wstg-hijack', '06-Session_Management_Testing/09-Testing_for_Session_Hijacking', 'Testing for Session Hijacking')
wstg('wstg-upload', '10-Business_Logic_Testing/09-Test_Upload_of_Malicious_Files', 'Test Upload of Malicious Files')
wstg('wstg-logic', '10-Business_Logic_Testing/01-Test_Business_Logic_Data_Validation', 'Test Business Logic Data Validation')
wstg('wstg-timing', '10-Business_Logic_Testing/04-Test_for_Process_Timing', 'Test for Process Timing')
wstg('wstg-cors', '11-Client-side_Testing/07-Testing_Cross_Origin_Resource_Sharing', 'Testing Cross Origin Resource Sharing')
wstg('wstg-clickjack', '11-Client-side_Testing/09-Testing_for_Clickjacking', 'Testing for Clickjacking')
wstg('wstg-redirect', '11-Client-side_Testing/04-Testing_for_Client-side_URL_Redirect', 'Testing for Client-side URL Redirect')
wstg('wstg-subdomain', '02-Configuration_and_Deployment_Management_Testing/10-Test_for_Subdomain_Takeover', 'Test for Subdomain Takeover')
wstg('wstg-config', '02-Configuration_and_Deployment_Management_Testing/02-Test_Application_Platform_Configuration', 'Test Application Platform Configuration')
wstg('wstg-crypto', '09-Testing_for_Weak_Cryptography/04-Testing_for_Weak_Encryption', 'Testing for Weak Encryption')

// OWASP Top 10 2025 (risk overview, prioritisation)
const top10 = (id: string, slug: string, title: string) =>
  add(id, {
    title: `OWASP Top 10 ${title}`,
    publisher: 'OWASP Top 10',
    url: `https://top10.owasp.org/2025/${slug}/`,
    version: '2025',
    primary: true,
  })
add('top10', { title: 'OWASP Top 10 (risk overview)', publisher: 'OWASP Top 10', url: 'https://top10.owasp.org/2025/', version: '2025', primary: true })
top10('top10-a01', 'A01_2025-Broken_Access_Control', 'A01:2025 Broken Access Control')
top10('top10-a02', 'A02_2025-Security_Misconfiguration', 'A02:2025 Security Misconfiguration')
top10('top10-a03', 'A03_2025-Software_Supply_Chain_Failures', 'A03:2025 Software Supply Chain Failures')
top10('top10-a04', 'A04_2025-Cryptographic_Failures', 'A04:2025 Cryptographic Failures')
top10('top10-a05', 'A05_2025-Injection', 'A05:2025 Injection')
top10('top10-a06', 'A06_2025-Insecure_Design', 'A06:2025 Insecure Design')
top10('top10-a07', 'A07_2025-Authentication_Failures', 'A07:2025 Authentication Failures')
top10('top10-a08', 'A08_2025-Software_or_Data_Integrity_Failures', 'A08:2025 Software or Data Integrity Failures')
top10('top10-a09', 'A09_2025-Security_Logging_and_Alerting_Failures', 'A09:2025 Security Logging and Alerting Failures')
top10('top10-a10', 'A10_2025-Mishandling_of_Exceptional_Conditions', 'A10:2025 Mishandling of Exceptional Conditions')

add('owasp-api', {
  title: 'OWASP API Security Top 10',
  publisher: 'OWASP API Security Project',
  url: 'https://owasp.org/www-project-api-security/',
  version: '2023 edition',
  primary: true,
})
add('owasp-llm', {
  title: 'OWASP Top 10 for LLM Applications',
  publisher: 'OWASP GenAI Security Project',
  url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/',
  version: '2026',
  primary: true,
})
add('owasp-llm-2025', {
  title: 'OWASP Top 10 for LLM Applications 2025 (previous edition)',
  publisher: 'OWASP GenAI Security Project',
  url: 'https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/',
  version: '2025',
  primary: true,
})
add('owasp-agentic', {
  title: 'OWASP Top 10 for Agentic Applications',
  publisher: 'OWASP GenAI Security Project',
  url: 'https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications/',
  version: '2026 edition (published December 2025)',
  primary: true,
})
add('owasp-redos', {
  title: 'Regular expression Denial of Service (ReDoS)',
  publisher: 'OWASP Community',
  url: 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS',
  primary: false,
})
add('owasp-masvs', {
  title: 'OWASP Mobile Application Security (MASVS and MASTG)',
  publisher: 'OWASP',
  url: 'https://mas.owasp.org/',
  version: 'Current at review',
  primary: true,
})

// CWE (MITRE)
const cwe = (n: number, title: string) =>
  add(`cwe-${n}`, {
    title: `CWE-${n}: ${title}`,
    publisher: 'MITRE CWE',
    url: `https://cwe.mitre.org/data/definitions/${n}.html`,
    version: 'CWE 5.0',
    primary: true,
  })
cwe(89, 'SQL Injection')
cwe(943, 'Improper Neutralization of Special Elements in Data Query Logic')
cwe(79, 'Cross-site Scripting')
cwe(78, 'OS Command Injection')
cwe(1336, 'Improper Neutralization of Special Elements Used in a Template Engine')
cwe(611, 'Improper Restriction of XML External Entity Reference')
cwe(90, 'LDAP Injection')
cwe(643, 'XPath Injection')
cwe(94, 'Code Injection')
cwe(284, 'Improper Access Control')
cwe(639, 'Authorization Bypass Through User-Controlled Key')
cwe(287, 'Improper Authentication')
cwe(613, 'Insufficient Session Expiration')
cwe(384, 'Session Fixation')
cwe(352, 'Cross-Site Request Forgery')
cwe(918, 'Server-Side Request Forgery')
cwe(22, 'Path Traversal')
cwe(98, 'PHP Remote File Inclusion')
cwe(434, 'Unrestricted Upload of File with Dangerous Type')
cwe(502, 'Deserialization of Untrusted Data')
cwe(942, 'Permissive Cross-domain Policy with Untrusted Domains')
cwe(235, 'Improper Handling of Extra Parameters')
cwe(444, 'Inconsistent Interpretation of HTTP Requests')
cwe(1104, 'Use of Unmaintained Third Party Components')
cwe(200, 'Exposure of Sensitive Information to an Unauthorized Actor')
cwe(327, 'Use of a Broken or Risky Cryptographic Algorithm')
cwe(840, 'Business Logic Errors')
cwe(362, 'Race Condition')
cwe(601, 'Open Redirect')
cwe(1021, 'Improper Restriction of Rendered UI Layers or Frames')
cwe(400, 'Uncontrolled Resource Consumption')
cwe(1333, 'Inefficient Regular Expression Complexity')
cwe(16, 'Configuration')
cwe(269, 'Improper Privilege Management')
cwe(798, 'Use of Hard-coded Credentials')
cwe(312, 'Cleartext Storage of Sensitive Information')
cwe(294, 'Authentication Bypass by Capture-replay')
cwe(1427, 'Improper Neutralization of Input Used for LLM Prompting')
cwe(441, 'Unintended Proxy or Intermediary')
cwe(15, 'External Control of System or Configuration Setting')

// MITRE ATT&CK Enterprise techniques and tactics
const attack = (id: string, path: string, title: string) =>
  add(id, {
    title: `MITRE ATT&CK: ${title}`,
    publisher: 'MITRE ATT&CK',
    url: `https://attack.mitre.org/${path}/`,
    version: 'v20.1 (Oct 2026)',
    primary: true,
  })
add('attack-versions', {
  title: 'MITRE ATT&CK version history',
  publisher: 'MITRE ATT&CK',
  url: 'https://attack.mitre.org/resources/versions/',
  version: 'v20.1 (Oct 2026)',
  primary: true,
})
attack('att-t1566', 'techniques/T1566', 'T1566 Phishing')
attack('att-t1566-001', 'techniques/T1566/001', 'T1566.001 Spearphishing Attachment')
attack('att-t1566-002', 'techniques/T1566/002', 'T1566.002 Spearphishing Link')
attack('att-t1566-004', 'techniques/T1566/004', 'T1566.004 Spearphishing Voice')
attack('att-t1110', 'techniques/T1110', 'T1110 Brute Force')
attack('att-t1110-001', 'techniques/T1110/001', 'T1110.001 Password Guessing')
attack('att-t1110-003', 'techniques/T1110/003', 'T1110.003 Password Spraying')
attack('att-t1110-004', 'techniques/T1110/004', 'T1110.004 Credential Stuffing')
attack('att-t1621', 'techniques/T1621', 'T1621 Multi-Factor Authentication Request Generation')
attack('att-t1078', 'techniques/T1078', 'T1078 Valid Accounts')
attack('att-t1078-004', 'techniques/T1078/004', 'T1078.004 Cloud Accounts')
attack('att-t1557', 'techniques/T1557', 'T1557 Adversary-in-the-Middle')
attack('att-t1557-002', 'techniques/T1557/002', 'T1557.002 ARP Cache Poisoning')
attack('att-t1498', 'techniques/T1498', 'T1498 Network Denial of Service')
attack('att-t1499', 'techniques/T1499', 'T1499 Endpoint Denial of Service')
attack('att-t1486', 'techniques/T1486', 'T1486 Data Encrypted for Impact')
attack('att-t1068', 'techniques/T1068', 'T1068 Exploitation for Privilege Escalation')
attack('att-ta0004', 'tactics/TA0004', 'TA0004 Privilege Escalation')
attack('att-ta0003', 'tactics/TA0003', 'TA0003 Persistence')
attack('att-t1547', 'techniques/T1547', 'T1547 Boot or Logon Autostart Execution')
attack('att-ta0008', 'tactics/TA0008', 'TA0008 Lateral Movement')
attack('att-t1021', 'techniques/T1021', 'T1021 Remote Services')
attack('att-ta0010', 'tactics/TA0010', 'TA0010 Exfiltration')
attack('att-t1041', 'techniques/T1041', 'T1041 Exfiltration Over C2 Channel')
attack('att-t1014', 'techniques/T1014', 'T1014 Rootkit')
attack('att-t1195', 'techniques/T1195', 'T1195 Supply Chain Compromise')
attack('att-t1195-001', 'techniques/T1195/001', 'T1195.001 Compromise Software Dependencies and Development Tools')
attack('att-t1195-002', 'techniques/T1195/002', 'T1195.002 Compromise Software Supply Chain')
attack('att-t1530', 'techniques/T1530', 'T1530 Data from Cloud Storage')
attack('att-t1552', 'techniques/T1552', 'T1552 Unsecured Credentials')
attack('att-t1552-001', 'techniques/T1552/001', 'T1552.001 Credentials In Files')
attack('att-t1190', 'techniques/T1190', 'T1190 Exploit Public-Facing Application')
attack('att-t1204', 'techniques/T1204', 'T1204 User Execution')
attack('att-t1091', 'techniques/T1091', 'T1091 Replication Through Removable Media')
attack('att-t1200', 'techniques/T1200', 'T1200 Hardware Additions')
attack('att-t1056', 'techniques/T1056', 'T1056 Input Capture')
attack('att-t1210', 'techniques/T1210', 'T1210 Exploitation of Remote Services')
attack('att-t1539', 'techniques/T1539', 'T1539 Steal Web Session Cookie')
attack('att-t1550', 'techniques/T1550', 'T1550 Use Alternate Authentication Material')
attack('att-t1611', 'techniques/T1611', 'T1611 Escape to Host')
attack('att-t1199', 'techniques/T1199', 'T1199 Trusted Relationship')
attack('att-t1098', 'techniques/T1098', 'T1098 Account Manipulation')
attack('att-t1534', 'techniques/T1534', 'T1534 Internal Spearphishing')
attack('att-t1659', 'techniques/T1659', 'T1659 Content Injection')
attack('att-t1565', 'techniques/T1565', 'T1565 Data Manipulation')
attack('att-ics', 'matrices/ics', 'ATT&CK for ICS matrix')
attack('att-mobile', 'matrices/mobile', 'ATT&CK for Mobile matrix')
attack('att-t1003', 'techniques/T1003', 'T1003 OS Credential Dumping')
attack('att-t1555', 'techniques/T1555', 'T1555 Credentials from Password Stores')

add('atlas', {
  title: 'MITRE ATLAS (Adversarial Threat Landscape for AI Systems)',
  publisher: 'MITRE',
  url: 'https://atlas.mitre.org/',
  version: 'Current at review',
  primary: true,
})

// NIST
add('nist-csf', { title: 'NIST Cybersecurity Framework', publisher: 'NIST', url: 'https://www.nist.gov/cyberframework', version: 'CSF 2.0', primary: true })
add('nist-csf-pub', { title: 'The NIST Cybersecurity Framework (CSF) 2.0 (NIST CSWP 29)', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final', version: '2.0 (Feb 2024)', primary: true })
add('nist-nice', {
  title: 'NICE Framework current versions',
  publisher: 'NIST NICE',
  url: 'https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions',
  version: 'Components v2.2.0',
  primary: true,
})
add('nist-800-63b', { title: 'SP 800-63B-4 Digital Identity Guidelines: Authentication and Authenticator Management', publisher: 'NIST', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html', version: 'Revision 4', primary: true })
add('nist-800-61', { title: 'SP 800-61 Rev. 3 Incident Response Recommendations and Considerations for Cybersecurity Risk Management', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', version: 'Rev. 3 (Apr 2025)', primary: true })
add('nist-800-30', { title: 'SP 800-30 Rev. 1 Guide for Conducting Risk Assessments', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final', version: 'Rev. 1', primary: true })
add('nist-800-207', { title: 'SP 800-207 Zero Trust Architecture', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/207/final', version: '2020', primary: true })
add('nist-800-218', { title: 'SP 800-218 Secure Software Development Framework (SSDF) Version 1.1', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/218/final', version: '1.1', primary: true })
add('nist-800-190', { title: 'SP 800-190 Application Container Security Guide', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/190/final', version: '2017', primary: true })
add('nist-800-82', { title: 'SP 800-82 Rev. 3 Guide to Operational Technology (OT) Security', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final', version: 'Rev. 3', primary: true })
add('nist-800-83', { title: 'SP 800-83 Rev. 1 Guide to Malware Incident Prevention and Handling for Desktops and Laptops', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/83/r1/final', version: 'Rev. 1', primary: true })
add('nist-800-153', { title: 'SP 800-153 Guidelines for Securing Wireless Local Area Networks', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/153/final', version: '2012', primary: true })
add('nist-800-124', { title: 'SP 800-124 Rev. 2 Guidelines for Managing the Security of Mobile Devices in the Enterprise', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/124/r2/final', version: 'Rev. 2', primary: true })
add('nist-800-111', { title: 'SP 800-111 Guide to Storage Encryption Technologies for End User Devices', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/111/final', version: '2007', primary: true })
add('nist-800-131a', { title: 'SP 800-131A Rev. 2 Transitioning the Use of Cryptographic Algorithms and Key Lengths', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/131/a/r2/final', version: 'Rev. 2', primary: true })
add('nist-fips180', { title: 'FIPS 180-4 Secure Hash Standard', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final', version: '180-4', primary: true })
add('nist-fips186', { title: 'FIPS 186-5 Digital Signature Standard', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/fips/186-5/final', version: '186-5', primary: true })
add('nist-fips197', { title: 'FIPS 197 Advanced Encryption Standard (AES)', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/fips/197/final', version: '197 (updated 2023)', primary: true })
add('nist-ai-100-2', { title: 'NIST AI 100-2 E2025 Adversarial Machine Learning: A Taxonomy and Terminology', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/ai/100/2/e2025/final', version: 'E2025', primary: true })
add('nist-ai-600-1', { title: 'NIST AI 600-1 Artificial Intelligence Risk Management Framework: Generative AI Profile', publisher: 'NIST', url: 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence', version: 'July 2024', primary: true })
add('hf-pickle', { title: 'Pickle Scanning (Hugging Face Hub security docs)', publisher: 'Hugging Face', url: 'https://huggingface.co/docs/hub/security-pickle', version: 'Living document', primary: true })
add('py-pickle', { title: 'Python documentation: pickle (security warning on untrusted data)', publisher: 'Python Software Foundation', url: 'https://docs.python.org/3/library/pickle.html', version: 'Python 3 docs', primary: true })
add('nist-glossary', { title: 'NIST CSRC Glossary', publisher: 'NIST', url: 'https://csrc.nist.gov/glossary', primary: true })
add('nist-800-53', { title: 'SP 800-53 Rev. 5 Security and Privacy Controls', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final', version: 'Rev. 5', primary: true })
add('nist-800-88', { title: 'SP 800-88 Rev. 2 Guidelines for Media Sanitization', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/88/r2/final', version: 'Rev. 2', primary: true })
add('nist-800-204', { title: 'SP 800-204 Security Strategies for Microservices-based Application Systems', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/204/final', version: '2019', primary: true })
add('nist-800-81', { title: 'SP 800-81 Secure Domain Name System (DNS) Deployment Guide', publisher: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/81/r3/final', version: 'Rev. 3', primary: true })

// CISA
const cisa = (id: string, path: string, title: string) =>
  add(id, { title: `CISA: ${title}`, publisher: 'CISA', url: `https://www.cisa.gov/${path}`, primary: true })
cisa('cisa-home', '', 'Cybersecurity and Infrastructure Security Agency')
cisa('cisa-phishing', 'secure-our-world/recognize-and-report-phishing', 'Recognize and Report Phishing')
cisa('cisa-mfa', 'MFA', 'More than a Password (multifactor authentication)')
cisa('cisa-ransomware', 'stopransomware/ransomware-guide', '#StopRansomware Guide')
cisa('cisa-sbom', 'sbom', 'Software Bill of Materials (SBOM)')
cisa('cisa-ddos', 'resources-tools/resources/understanding-and-responding-distributed-denial-service-attacks', 'Understanding and Responding to Distributed Denial-of-Service Attacks')
cisa('cisa-insider', 'topics/physical-security/insider-threat-mitigation', 'Insider Threat Mitigation')
cisa('cisa-kev', 'known-exploited-vulnerabilities-catalog', 'Known Exploited Vulnerabilities Catalog')
cisa('cisa-sbd', 'securebydesign', 'Secure by Design')
cisa('cisa-ics', 'topics/industrial-control-systems', 'Industrial Control Systems')
cisa('cisa-physical', 'topics/physical-security', 'Physical Security')
cisa('cisa-mobile', 'resources-tools/resources/mobile-communications-best-practice-guidance', 'Mobile Communications Best Practice Guidance')

// IETF RFCs (stable, versioned by number)
const rfc = (n: number, title: string) =>
  add(`rfc${n}`, { title: `RFC ${n}: ${title}`, publisher: 'IETF', url: `https://www.rfc-editor.org/rfc/rfc${n}`, version: `RFC ${n}`, primary: true })
rfc(9110, 'HTTP Semantics')
rfc(9111, 'HTTP Caching')
rfc(9112, 'HTTP/1.1')
rfc(6265, 'HTTP State Management Mechanism (cookies)')
rfc(6454, 'The Web Origin Concept')
rfc(3986, 'Uniform Resource Identifier (URI): Generic Syntax')
rfc(1034, 'Domain Names: Concepts and Facilities')
rfc(1035, 'Domain Names: Implementation and Specification')
rfc(9293, 'Transmission Control Protocol (TCP)')
rfc(768, 'User Datagram Protocol')
rfc(791, 'Internet Protocol')
rfc(826, 'An Ethernet Address Resolution Protocol')
rfc(8446, 'The Transport Layer Security (TLS) Protocol Version 1.3')
rfc(4033, 'DNS Security Introduction and Requirements')
rfc(5452, 'Measures for Making DNS More Resilient against Forged Answers')
rfc(6797, 'HTTP Strict Transport Security (HSTS)')
rfc(2827, 'Network Ingress Filtering (BCP 38)')
rfc(4987, 'TCP SYN Flooding Attacks and Common Mitigations')
rfc(7208, 'Sender Policy Framework (SPF)')
rfc(7489, 'Domain-based Message Authentication, Reporting, and Conformance (DMARC)')
rfc(6238, 'TOTP: Time-Based One-Time Password Algorithm')

// MDN Web Docs (Mozilla), vendor documentation for browser behaviour
const mdn = (id: string, path: string, title: string) =>
  add(id, { title: `MDN: ${title}`, publisher: 'MDN Web Docs (Mozilla)', url: `https://developer.mozilla.org/en-US/docs/${path}`, version: 'Living document', primary: false })
mdn('mdn-sop', 'Web/Security/Same-origin_policy', 'Same-origin policy')
mdn('mdn-cors', 'Web/HTTP/Guides/CORS', 'Cross-Origin Resource Sharing (CORS)')
mdn('mdn-cookies', 'Web/HTTP/Guides/Cookies', 'Using HTTP cookies')
mdn('mdn-csp', 'Web/HTTP/Guides/CSP', 'Content Security Policy (CSP)')
mdn('mdn-http', 'Web/HTTP/Guides/Overview', 'An overview of HTTP')
mdn('mdn-url', 'Learn_web_development/Howto/Web_mechanics/What_is_a_URL', 'What is a URL?')
mdn('mdn-frame-ancestors', 'Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors', 'CSP: frame-ancestors')
mdn('mdn-samesite', 'Web/HTTP/Reference/Headers/Set-Cookie', 'Set-Cookie header (SameSite, HttpOnly, Secure)')
mdn('mdn-trustedtypes', 'Web/API/Trusted_Types_API', 'Trusted Types API')
mdn('mdn-subtle', 'Web/API/SubtleCrypto', 'SubtleCrypto (hashing and signatures in the browser)')
mdn('mdn-hsts', 'Web/HTTP/Reference/Headers/Strict-Transport-Security', 'Strict-Transport-Security header')
mdn('mdn-cache', 'Web/HTTP/Guides/Caching', 'HTTP caching')

// PortSwigger Web Security Academy (vendor research and education)
const ps = (id: string, path: string, title: string) =>
  add(id, { title: `PortSwigger Web Security Academy: ${title}`, publisher: 'PortSwigger', url: `https://portswigger.net/web-security/${path}`, version: 'Living document', primary: false })
ps('ps-blind-sqli', 'sql-injection/blind', 'Blind SQL injection')
ps('ps-nosql', 'nosql-injection', 'NoSQL injection')
ps('ps-ssti', 'server-side-template-injection', 'Server-side template injection')
ps('ps-smuggling', 'request-smuggling', 'HTTP request smuggling')
ps('ps-cache-poison', 'web-cache-poisoning', 'Web cache poisoning')
ps('ps-cache-deception', 'web-cache-deception', 'Web cache deception')
ps('ps-host', 'host-header', 'HTTP Host header attacks')
ps('ps-race', 'race-conditions', 'Race conditions')
ps('ps-logic', 'logic-flaws', 'Business logic vulnerabilities')
ps('ps-cors', 'cors', 'Cross-origin resource sharing (CORS)')
ps('ps-deser', 'deserialization', 'Insecure deserialization')
ps('ps-xxe', 'xxe', 'XML external entity (XXE) injection')

// Cloud and platform vendor documentation
add('aws-s3-bpa', { title: 'Blocking public access to your Amazon S3 storage', publisher: 'AWS Documentation', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html', version: 'Living document', primary: true })
add('aws-iam-bp', { title: 'Security best practices in IAM', publisher: 'AWS Documentation', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', version: 'Living document', primary: true })
add('aws-imds', { title: 'Use the Instance Metadata Service (IMDSv2)', publisher: 'AWS Documentation', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html', version: 'Living document', primary: true })
add('github-secret-scanning', { title: 'About secret scanning', publisher: 'GitHub Docs', url: 'https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning', version: 'Living document', primary: true })
add('github-oidc', { title: 'About security hardening with OpenID Connect', publisher: 'GitHub Docs', url: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect', version: 'Living document', primary: true })
add('k8s-security', { title: 'Kubernetes: Security concepts', publisher: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs/concepts/security/', version: 'Living document', primary: true })
add('k8s-pss', { title: 'Kubernetes: Pod Security Standards', publisher: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/', version: 'Living document', primary: true })
add('k8s-rbac', { title: 'Kubernetes: Using RBAC Authorization', publisher: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/', version: 'Living document', primary: true })
add('slsa', { title: 'SLSA: Supply-chain Levels for Software Artifacts', publisher: 'OpenSSF', url: 'https://slsa.dev/spec/v1.2/', version: 'v1.2', primary: true })
add('npm-scopes', { title: 'npm Docs: About scopes', publisher: 'npm Docs', url: 'https://docs.npmjs.com/about-scopes', version: 'Living document', primary: true })
add('cyclonedx', { title: 'CycloneDX specification overview', publisher: 'OWASP CycloneDX', url: 'https://cyclonedx.org/specification/overview/', version: 'Current at review', primary: true })
add('spdx', { title: 'SPDX specifications', publisher: 'Linux Foundation SPDX', url: 'https://spdx.dev/use/specifications/', version: 'Current at review', primary: true })
add('android-perms', { title: 'Permissions on Android', publisher: 'Android Developers', url: 'https://developer.android.com/guide/topics/permissions/overview', version: 'Living document', primary: true })
add('android-storage', { title: 'Android: Security tips and data storage guidance', publisher: 'Android Developers', url: 'https://developer.android.com/privacy-and-security/security-tips', version: 'Living document', primary: true })
add('apple-security', { title: 'Apple Platform Security guide (includes Keychain data protection)', publisher: 'Apple', url: 'https://support.apple.com/guide/security/toc', version: 'Living document', primary: true })
add('acsc-bec', { title: 'Preventing business email compromise', publisher: 'Australian Signals Directorate (cyber.gov.au)', url: 'https://www.cyber.gov.au/protect-yourself/securing-your-email/email-security/preventing-business-email-compromise', primary: true })
add('fbi-ic3-bec', { title: 'FBI IC3 Public Service Announcements (Business Email Compromise)', publisher: 'FBI Internet Crime Complaint Center', url: 'https://www.ic3.gov/PSA', primary: true })
add('ftc-phishing', { title: 'How to Recognize and Avoid Phishing Scams', publisher: 'US Federal Trade Commission', url: 'https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams', primary: true })
add('ftc-text', { title: 'How to Recognize and Report Spam Text Messages', publisher: 'US Federal Trade Commission', url: 'https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages', primary: true })
add('ncsc-phishing', { title: 'Phishing attacks: defending your organisation', publisher: 'UK National Cyber Security Centre', url: 'https://www.ncsc.gov.uk/guidance/phishing', primary: true })
add('ncsc-spray', { title: 'Password policy: updating your approach', publisher: 'UK National Cyber Security Centre', url: 'https://www.ncsc.gov.uk/collection/passwords/updating-your-approach', primary: true })
add('ncsc-ddos', { title: 'Denial of Service (DoS) guidance', publisher: 'UK National Cyber Security Centre', url: 'https://www.ncsc.gov.uk/collection/denial-service-dos-guidance-collection', primary: true })
add('first-cvss', { title: 'Common Vulnerability Scoring System (CVSS)', publisher: 'FIRST', url: 'https://www.first.org/cvss/', version: 'v4.0', primary: true })
add('cve', { title: 'CVE Program', publisher: 'CVE Program (MITRE)', url: 'https://www.cve.org/', primary: true })
add('w3c-xpath', { title: 'XML Path Language (XPath) 3.1', publisher: 'W3C', url: 'https://www.w3.org/TR/xpath-31/', version: '3.1 Recommendation', primary: true })
add('w3c-xml', { title: 'Extensible Markup Language (XML) 1.0 (Fifth Edition)', publisher: 'W3C', url: 'https://www.w3.org/TR/xml/', version: '1.0 Fifth Edition', primary: true })
add('rfc4515', { title: 'RFC 4515: LDAP String Representation of Search Filters', publisher: 'IETF', url: 'https://www.rfc-editor.org/rfc/rfc4515', version: 'RFC 4515', primary: true })
add('whatwg-html-origin', { title: 'HTML Standard: Origin', publisher: 'WHATWG', url: 'https://html.spec.whatwg.org/multipage/browsers.html#origin', version: 'Living Standard', primary: true })
add('whatwg-fetch', { title: 'Fetch Standard (CORS protocol)', publisher: 'WHATWG', url: 'https://fetch.spec.whatwg.org/#http-cors-protocol', version: 'Living Standard', primary: true })

export const SOURCES: Record<string, Source> = Object.fromEntries(
  Object.entries(reg).map(([id, s]) => [id, { ...s, id, reviewed: REVIEWED }]),
)

export const REVIEW_DATE = REVIEWED
