export interface BasicDetails {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary?: string;
}

export interface Experience {
  company: string;
  position: string;
  location?: string;
  startDate: Date;
  endDate?: Date | null;
  description?: string[];
  technologies?: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  graduationDate?: Date;
  gpa?: number;
  honors?: string[];
}

export interface ProjectItem {
  name: string;
  description?: string;
  technologies?: string[];
  links?: {
    github?: string;
    demo?: string;
  };
  highlights?: string[];
}

export interface SkillCategory {
  category: string; // e.g., "Programming Languages", "Frameworks"
  items: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date?: Date;
  expiryDate?: Date | null;
}

export interface ResumeContent {
  basicDetails?: BasicDetails;
  experience?: Experience[];
  education?: Education[];
  projects?: ProjectItem[];
  skills?: SkillCategory[];
  certifications?: Certification[];
}

export interface Project {
  _id: string;
  userId: string;
  name: string;
  resumeContent: ResumeContent;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectRequest {
  name: string;
  resumeContent?: ResumeContent;
}

export interface UpdateProjectNameRequest {
  name: string;
}

export interface UpdateResumeContentRequest extends Partial<ResumeContent> {}

export interface ListProjectsQuery {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
}

export interface DeleteProjectQuery {
  cascade?: boolean;
}

export interface ProjectListItem {
  _id: string;
  name: string;
  userId: string;
  resumeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ListProjectsResponse {
  projects: ProjectListItem[];
  pagination: PaginationMeta;
}

export interface ProjectDetailResponse extends Omit<
  Project,
  'createdAt' | 'updatedAt'
> {
  createdAt: string;
  updatedAt: string;
  resumes: ResumeReference[];
}

export interface ResumeReference {
  _id: string;
  name: string;
  templateId: string;
  templateName: string;
}

export interface DeleteProjectResponse {
  message: string;
  deletedResumeCount?: number;
}
