export type SensitivityTag = 'Confidential' | 'Public' | 'Internal Only' | 'Restricted';

export type VdrRole = 'Admin' | 'Compliance Officer' | 'Advisor' | 'Auditor';

export type AccessLevel = 'View' | 'Edit' | 'Share';

export type AuditAction =
  | 'Uploaded'
  | 'Viewed'
  | 'Downloaded'
  | 'Flagged'
  | 'Permission Changed';

export interface RolePermission {
  role: VdrRole;
  access: AccessLevel[];
}

export interface VdrFolder {
  id: string;
  name: string;
  parentId: string | null;
}

export interface FlaggedSection {
  id: string;
  label: string;
  excerpt: string;
  severity: 'low' | 'medium' | 'high';
}

export interface VdrDocument {
  id: string;
  name: string;
  folderId: string;
  fileType: 'txt' | 'md' | 'pdf' | 'json' | 'image';
  sizeKb: number;
  updatedAt: string;
  owner: string;
  sensitivity: SensitivityTag;
  permissions: RolePermission[];
  content: string;
  flaggedSections: FlaggedSection[];
}

export interface AuditLogEntry {
  id: string;
  documentId: string;
  documentName: string;
  action: AuditAction;
  actor: string;
  actorRole: VdrRole;
  timestamp: string;
  detail?: string;
}
