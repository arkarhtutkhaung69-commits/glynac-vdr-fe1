import { VdrFolder, VdrDocument, AuditLogEntry } from '../types/vdr';

export const INITIAL_FOLDERS: VdrFolder[] = [
  { id: 'root', name: 'All Data Rooms', parentId: null },
  { id: 'sec-disclosures', name: 'SEC Disclosures', parentId: 'root' },
  { id: 'client-agreements', name: 'Client Agreements', parentId: 'root' },
  { id: 'financial-audits', name: 'Financial Audits 2026', parentId: 'root' },
  { id: 'q4-filings', name: 'Q4 Form 10-K Drafts', parentId: 'sec-disclosures' },
];

export const INITIAL_DOCUMENTS: VdrDocument[] = [
  {
    id: 'doc-1',
    name: 'SEC_Form_10K_Compliance_Summary.md',
    folderId: 'q4-filings',
    fileType: 'md',
    sizeKb: 248,
    updatedAt: '2026-12-21 16:40',
    owner: 'Venu Gopal Boga',
    sensitivity: 'Confidential',
    permissions: [
      { role: 'Admin', access: ['View', 'Edit', 'Share'] },
      { role: 'Compliance Officer', access: ['View', 'Edit'] },
      { role: 'Advisor', access: ['View'] },
      { role: 'Auditor', access: ['View'] },
    ],
    content: `# SEC Form 10-K Quarterly Compliance Review

## 1. Executive Disclosure Overview
Springer Capital Holdings hereby submits preliminary financial disclosures for Q4 2026 under Section 13(a) of the Securities Exchange Act.

## 2. Material Risk & Off-Balance Sheet Exposure
Certain cross-border custodial accounts require dual-signature attestation prior to external distribution. Unredacted counterparty identifiers must not leave the Virtual Data Room.

## 3. Auditor Sign-Off Status
Preliminary verification completed by External Audit Committee on December 20, 2026.`,
    flaggedSections: [
      {
        id: 'flag-1',
        label: 'Cross-Border Custodial Clause',
        excerpt: 'dual-signature attestation prior to external distribution',
        severity: 'high',
      },
      {
        id: 'flag-2',
        label: 'PII / Counterparty Restriction',
        excerpt: 'Unredacted counterparty identifiers must not leave the Virtual Data Room',
        severity: 'medium',
      },
    ],
  },
  {
    id: 'doc-2',
    name: 'Portfolio_Risk_Metrics_Q4.json',
    folderId: 'financial-audits',
    fileType: 'json',
    sizeKb: 112,
    updatedAt: '2026-12-20 11:15',
    owner: 'Thu Zar',
    sensitivity: 'Restricted',
    permissions: [
      { role: 'Admin', access: ['View', 'Edit', 'Share'] },
      { role: 'Compliance Officer', access: ['View', 'Edit'] },
      { role: 'Advisor', access: [] },
      { role: 'Auditor', access: ['View'] },
    ],
    content: JSON.stringify(
      {
        fundId: 'SC-ALPHA-2026',
        reportingPeriod: '2026-Q4',
        var99ConfidenceUsd: 4820000,
        liquidityCoverageRatio: 1.42,
        complianceFlags: ['AML_VERIFIED', 'KYC_CURRENT', 'LEVERAGE_CAP_OK'],
        custodianBank: 'Tier-1 Institutional Custody NY',
      },
      null,
      2
    ),
    flaggedSections: [
      {
        id: 'flag-3',
        label: 'VaR Threshold Check',
        excerpt: '"var99ConfidenceUsd": 4820000',
        severity: 'medium',
      },
    ],
  },
  {
    id: 'doc-3',
    name: 'Master_Advisory_NDA_Template.txt',
    folderId: 'client-agreements',
    fileType: 'txt',
    sizeKb: 84,
    updatedAt: '2026-12-19 09:30',
    owner: 'Sarah Chen',
    sensitivity: 'Internal Only',
    permissions: [
      { role: 'Admin', access: ['View', 'Edit', 'Share'] },
      { role: 'Compliance Officer', access: ['View', 'Edit', 'Share'] },
      { role: 'Advisor', access: ['View', 'Edit'] },
      { role: 'Auditor', access: ['View'] },
    ],
    content: `MUTUAL NON-DISCLOSURE AND CONFIDENTIALITY AGREEMENT

This Agreement is entered into as of December 2026 between Springer Capital and Counterparty Advisor.

1. Confidential Information includes all portfolio valuations, deal pipeline memos, and compliance audit logs.
2. Receiving Party shall retain all records inside encrypted VDR environments for a minimum of seven (7) years under SEC Rule 17a-4.`,
    flaggedSections: [
      {
        id: 'flag-4',
        label: 'SEC Rule 17a-4 Retention',
        excerpt: 'minimum of seven (7) years under SEC Rule 17a-4',
        severity: 'low',
      },
    ],
  },
  {
    id: 'doc-4',
    name: 'Annual_Audit_Certificate_2026.pdf',
    folderId: 'financial-audits',
    fileType: 'pdf',
    sizeKb: 1420,
    updatedAt: '2026-12-18 14:20',
    owner: 'Marcus Vance',
    sensitivity: 'Public',
    permissions: [
      { role: 'Admin', access: ['View', 'Edit', 'Share'] },
      { role: 'Compliance Officer', access: ['View', 'Edit', 'Share'] },
      { role: 'Advisor', access: ['View', 'Share'] },
      { role: 'Auditor', access: ['View', 'Share'] },
    ],
    content: `INDEPENDENT AUDITOR'S ATTESTATION REPORT (PDF RENDER PREVIEW)

Page 1 of 4 — Executive Opinion
In our opinion, the consolidated financial statements of Springer Capital present fairly, in all material respects, the financial position as of December 2026 in accordance with US GAAP.

Signed: Vance & Sterling LLP, Certified Public Accountants`,
    flaggedSections: [],
  },
  {
    id: 'doc-5',
    name: 'Custody_Architecture_Diagram.png',
    folderId: 'sec-disclosures',
    fileType: 'image',
    sizeKb: 640,
    updatedAt: '2026-12-17 17:05',
    owner: 'Thu Zar',
    sensitivity: 'Confidential',
    permissions: [
      { role: 'Admin', access: ['View', 'Edit', 'Share'] },
      { role: 'Compliance Officer', access: ['View'] },
      { role: 'Advisor', access: ['View'] },
      { role: 'Auditor', access: ['View'] },
    ],
    content: 'Zero-Trust VDR Encryption & Multi-Sig Key Vault Topology Diagram (2400x1600px)',
    flaggedSections: [],
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-1',
    documentId: 'doc-1',
    documentName: 'SEC_Form_10K_Compliance_Summary.md',
    action: 'Flagged',
    actor: 'Venu Gopal Boga',
    actorRole: 'Compliance Officer',
    timestamp: '2026-12-21 16:42',
    detail: 'Marked 2 compliance clauses for senior review',
  },
  {
    id: 'log-2',
    documentId: 'doc-2',
    documentName: 'Portfolio_Risk_Metrics_Q4.json',
    action: 'Permission Changed',
    actor: 'Thu Zar',
    actorRole: 'Admin',
    timestamp: '2026-12-20 11:20',
    detail: 'Updated sensitivity tag to Restricted',
  },
  {
    id: 'log-3',
    documentId: 'doc-1',
    documentName: 'SEC_Form_10K_Compliance_Summary.md',
    action: 'Viewed',
    actor: 'Marcus Vance',
    actorRole: 'Auditor',
    timestamp: '2026-12-20 09:05',
    detail: 'Opened in split-screen compliance previewer',
  },
  {
    id: 'log-4',
    documentId: 'doc-4',
    documentName: 'Annual_Audit_Certificate_2026.pdf',
    action: 'Uploaded',
    actor: 'Marcus Vance',
    actorRole: 'Auditor',
    timestamp: '2026-12-18 14:20',
    detail: 'Initial signed PDF attestation uploaded (1.42 MB)',
  },
];
