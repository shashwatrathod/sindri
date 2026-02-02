/**
 * Repository pattern for Project data access.
 * Abstracts Mongoose operations to enable easier testing and potential database swapping.
 */

import type {
  CreateProjectRequest,
  ListProjectsQuery,
  PaginationMeta,
  ProjectListItem,
  ResumeContent,
} from '../types/project.types';
import {ProjectModel, type ProjectDocument} from '../models/Project';
import {NotFoundError, ForbiddenError} from '../utils/errors';

/**
 * Repository interface defining the contract for Project data access.
 * Enables dependency inversion: services depend on this interface, not the concrete implementation.
 */
export interface IProjectRepository {
  create(userId: string, data: CreateProjectRequest): Promise<ProjectDocument>;
  findById(projectId: string, userId: string): Promise<ProjectDocument>;
  findByUserId(
    userId: string,
    query: ListProjectsQuery,
  ): Promise<{projects: ProjectListItem[]; pagination: PaginationMeta}>;
  updateName(
    projectId: string,
    userId: string,
    name: string,
  ): Promise<ProjectDocument>;
  updateContent(
    projectId: string,
    userId: string,
    content: Partial<ResumeContent>,
  ): Promise<ProjectDocument>;
  delete(
    projectId: string,
    userId: string,
    cascade: boolean,
  ): Promise<{deletedResumeCount?: number}>;
  checkNameExists(
    userId: string,
    name: string,
    excludeId?: string,
  ): Promise<boolean>;
}

/**
 * Concrete implementation of the Project repository using Mongoose.
 */
export class ProjectRepository implements IProjectRepository {
  /**
   * Create a new project
   */
  async create(
    userId: string,
    data: CreateProjectRequest,
  ): Promise<ProjectDocument> {
    const project = new ProjectModel({
      userId,
      name: data.name,
      resumeContent: data.resumeContent || {},
    });

    return await project.save();
  }

  /**
   * Find project by ID with ownership verification
   */
  async findById(projectId: string, userId: string): Promise<ProjectDocument> {
    const project = await ProjectModel.findById(projectId);

    if (!project) {
      throw new NotFoundError('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenError('You do not have access to this project');
    }

    return project;
  }

  /**
   * List projects for a user with pagination and filtering
   */
  async findByUserId(
    userId: string,
    query: ListProjectsQuery,
  ): Promise<{projects: ProjectListItem[]; pagination: PaginationMeta}> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    // Build filter
    const filter: Record<string, unknown> = {userId};

    if (query.search) {
      filter.name = {$regex: query.search, $options: 'i'};
    }

    // Parse sort parameter
    const sortField = this.parseSortField(query.sort || '-createdAt');

    // Execute count and find in parallel
    const [totalItems, projects] = await Promise.all([
      ProjectModel.countDocuments(filter),
      ProjectModel.find(filter)
        .select('_id name userId createdAt updatedAt')
        .sort(sortField)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    // TODO: Add resume count aggregation when Resume model exists
    const projectsWithCount: ProjectListItem[] = projects.map(p => ({
      _id: p._id.toString(),
      name: p.name,
      userId: p.userId,
      resumeCount: 0, // Placeholder
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    const totalPages = Math.ceil(totalItems / limit);

    return {
      projects: projectsWithCount,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  /**
   * Update project name
   */
  async updateName(
    projectId: string,
    userId: string,
    name: string,
  ): Promise<ProjectDocument> {
    const project = await this.findById(projectId, userId);

    project.name = name;
    return await project.save();
  }

  /**
   * Update resume content (partial update)
   */
  async updateContent(
    projectId: string,
    userId: string,
    content: Partial<ResumeContent>,
  ): Promise<ProjectDocument> {
    const project = await this.findById(projectId, userId);

    // Merge content (only update provided fields)
    project.resumeContent = {
      ...project.resumeContent,
      ...content,
    };

    return await project.save();
  }

  /**
   * Delete project
   */
  async delete(
    projectId: string,
    userId: string,
    cascade: boolean,
  ): Promise<{deletedResumeCount?: number}> {
    const project = await this.findById(projectId, userId);

    // TODO: Check for associated resumes when Resume model exists
    // TODO: If cascade=true, delete all associated resumes
    // TODO: If cascade=false and resumes exist, throw ConflictError

    await project.deleteOne();

    return cascade ? {deletedResumeCount: 0} : {};
  }

  /**
   * Check if a project name already exists for this user
   */
  async checkNameExists(
    userId: string,
    name: string,
    excludeId?: string,
  ): Promise<boolean> {
    const filter: Record<string, unknown> = {
      userId,
      name: {$regex: `^${name}$`, $options: 'i'}, // Case-insensitive exact match
    };

    if (excludeId) {
      filter._id = {$ne: excludeId};
    }

    const count = await ProjectModel.countDocuments(filter);
    return count > 0;
  }

  /**
   * Parse sort parameter into Mongoose sort object
   */
  private parseSortField(sort: string): Record<string, 1 | -1> {
    const validFields = ['name', 'createdAt', 'updatedAt'];
    const descending = sort.startsWith('-');
    const field = descending ? sort.slice(1) : sort;

    if (!validFields.includes(field)) {
      return {createdAt: -1}; // Default sort
    }

    return {[field]: descending ? -1 : 1};
  }
}
