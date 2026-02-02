import mongoose, {Schema, type Document} from 'mongoose';
import type {
  BasicDetails,
  Certification,
  Education,
  Experience,
  ProjectItem,
  ResumeContent,
  SkillCategory,
} from '../types/project.types';

export interface ProjectDocument extends Document {
  userId: string;
  name: string;
  resumeContent: ResumeContent;
  createdAt: Date;
  updatedAt: Date;
}

const BasicDetailsSchema = new Schema<BasicDetails>(
  {
    name: {type: String, trim: true},
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {type: String, trim: true},
    location: {type: String, trim: true},
    linkedin: {type: String, trim: true},
    github: {type: String, trim: true},
    website: {type: String, trim: true},
    summary: {type: String, trim: true},
  },
  {_id: false},
);

const ExperienceSchema = new Schema<Experience>(
  {
    company: {type: String, required: true, trim: true},
    position: {type: String, required: true, trim: true},
    location: {type: String, trim: true},
    startDate: {type: Date, required: true},
    endDate: {type: Date, default: null},
    description: [{type: String, trim: true}],
    technologies: [{type: String, trim: true}],
  },
  {_id: false},
);

const EducationSchema = new Schema<Education>(
  {
    institution: {type: String, required: true, trim: true},
    degree: {type: String, required: true, trim: true},
    field: {type: String, trim: true},
    location: {type: String, trim: true},
    graduationDate: {type: Date},
    gpa: {type: Number, min: 0, max: 4},
    honors: [{type: String, trim: true}],
  },
  {_id: false},
);

const ProjectItemSchema = new Schema<ProjectItem>(
  {
    name: {type: String, required: true, trim: true},
    description: {type: String, trim: true},
    technologies: [{type: String, trim: true}],
    links: {
      github: {type: String, trim: true},
      demo: {type: String, trim: true},
    },
    highlights: [{type: String, trim: true}],
  },
  {_id: false},
);

const SkillCategorySchema = new Schema<SkillCategory>(
  {
    category: {type: String, required: true, trim: true},
    items: [{type: String, trim: true}],
  },
  {_id: false},
);

const CertificationSchema = new Schema<Certification>(
  {
    name: {type: String, required: true, trim: true},
    issuer: {type: String, required: true, trim: true},
    date: {type: Date},
    expiryDate: {type: Date, default: null},
  },
  {_id: false},
);

const ResumeContentSchema = new Schema<ResumeContent>(
  {
    basicDetails: {type: BasicDetailsSchema, default: () => ({})},
    experience: {type: [ExperienceSchema], default: []},
    education: {type: [EducationSchema], default: []},
    projects: {type: [ProjectItemSchema], default: []},
    skills: {type: [SkillCategorySchema], default: []},
    certifications: {type: [CertificationSchema], default: []},
  },
  {_id: false},
);

const ProjectSchema = new Schema<ProjectDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [1, 'Project name must be at least 1 character'],
      maxlength: [100, 'Project name must not exceed 100 characters'],
    },
    resumeContent: {
      type: ResumeContentSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  },
);

// Unique compound index: userId + name (prevent duplicate names per user)
ProjectSchema.index({userId: 1, name: 1}, {unique: true});

// Index for listing/sorting by creation date
ProjectSchema.index({userId: 1, createdAt: -1});

// Index for sorting by update date
ProjectSchema.index({userId: 1, updatedAt: -1});

export const ProjectModel = mongoose.model<ProjectDocument>(
  'Project',
  ProjectSchema,
);
