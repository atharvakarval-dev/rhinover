export type FormStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type FormFieldType =
  | 'SHORT_TEXT'
  | 'LONG_TEXT'
  | 'EMAIL'
  | 'PHONE'
  | 'NUMBER'
  | 'DATE'
  | 'DROPDOWN';

export type FormLogoPlacement =
  | 'AUTO'
  | 'INLINE_LEFT'
  | 'CENTERED_TOP'
  | 'STACKED_LEFT'
  | 'SPLIT_HEADER';

export interface LogoAnalysisMeta {
  width?: number;
  height?: number;
  aspectRatio?: number;
  averageLuminance?: number; // 0 (dark) to 255 (light)
  hasTransparency?: boolean;
  recommendedPlacement?: Exclude<FormLogoPlacement, 'AUTO'>;
  needsContrastBadge?: boolean;
  rationale?: string;
}

export interface FormFieldItem {
  id?: number;
  type: FormFieldType;
  label: string;
  placeholder?: string | null;
  required: boolean;
  options?: string[] | null;
  sequenceNo?: number;
}

export interface FormItem {
  id: number;
  title: string;
  description: string | null;
  slug: string;
  status: FormStatus;
  brandColor: string;
  brandForegroundColor: string;
  backgroundColor: string;
  logoUrl: string | null;
  logoPlacement: FormLogoPlacement;
  logoMeta: LogoAnalysisMeta | null;
  createLeadOnSubmit: boolean;
  submissionCount: number;
  fields: FormFieldItem[];
  createdAt: string;
  updatedAt: string;
}

export interface FormsListResponse {
  items: FormItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface FormSubmissionItem {
  id: number;
  formId: number;
  data: Record<string, any>;
  leadId: number | null;
  createdAt: string;
}

export interface FormSubmissionsResponse {
  items: FormSubmissionItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ListFormsQuery {
  page?: number;
  limit?: number;
  status?: FormStatus;
  search?: string;
}

export interface CreateFormPayload {
  title: string;
  description?: string | null;
  status?: FormStatus;
  brandColor?: string;
  brandForegroundColor?: string;
  backgroundColor?: string;
  logoUrl?: string | null;
  logoPlacement?: FormLogoPlacement;
  logoMeta?: LogoAnalysisMeta | null;
  createLeadOnSubmit?: boolean;
  fields: FormFieldItem[];
}

export type UpdateFormPayload = Partial<CreateFormPayload>;

export const FORM_FIELD_TYPE_LABELS: Record<FormFieldType, string> = {
  SHORT_TEXT: 'Short Text',
  LONG_TEXT: 'Long Text',
  EMAIL: 'Email',
  PHONE: 'Phone',
  NUMBER: 'Number',
  DATE: 'Date',
  DROPDOWN: 'Dropdown',
};

export const FORM_FIELD_TYPE_DESCRIPTIONS: Record<FormFieldType, string> = {
  SHORT_TEXT: 'Single line text input',
  LONG_TEXT: 'Multi-line paragraph response',
  EMAIL: 'Email address with validation',
  PHONE: 'Phone or mobile number',
  NUMBER: 'Numeric value input',
  DATE: 'Calendar date picker',
  DROPDOWN: 'Select one option from a list',
};

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived',
};

export const LOGO_PLACEMENT_LABELS: Record<FormLogoPlacement, string> = {
  AUTO: 'Smart Auto',
  INLINE_LEFT: 'Inline Left',
  STACKED_LEFT: 'Stacked Left',
  CENTERED_TOP: 'Centered Top',
  SPLIT_HEADER: 'Split Header',
};
