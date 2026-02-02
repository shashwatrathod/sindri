/**
 * Service layer for Project business logic.
 * Orchestrates business operations, delegates to repository for data access.
 */

import type {
  CreateProjectRequest,
  ListProjectsQuery,
  PaginationMeta,
  ProjectListItem,
  ResumeContent,
} from '../types/project.types';
import type {IProjectRepository} from '../repositories/ProjectRepository';
import type {ProjectDocument} from '../models/Project';
import {ConflictError} from '../utils/errors';

/**
 * Project service containing business logic
 */
export class ProjectService {
  constructor(private readonly projectRepository: IProjectRepository) {}

  /**
   * Create a new project
   */
  async createProject(
    userId: string,
    data: CreateProjectRequest,
  ): Promise<ProjectDocument> {
    // Check for duplicate name
    const nameExists = await this.projectRepository.checkNameExists(
      userId,
      data.name,
    );

    if (nameExists) {
      throw new ConflictError('A project with this name already exists');
    }

    return await this.projectRepository.create(userId, data);
  }

  /**
   * Get project by ID
   */
  async getProjectById(
    projectId: string,
    userId: string,
  ): Promise<ProjectDocument> {
    return await this.projectRepository.findById(projectId, userId);
  }

  /**
   * List projects for a user
   */
  async listProjects(
    userId: string,
    query: ListProjectsQuery,
  ): Promise<{projects: ProjectListItem[]; pagination: PaginationMeta}> {
    return await this.projectRepository.findByUserId(userId, query);
  }

  /**
   * Update project name
   */
  async updateProjectName(
    projectId: string,
    userId: string,
    name: string,
  ): Promise<ProjectDocument> {
    // Check for duplicate name (excluding current project)
    const nameExists = await this.projectRepository.checkNameExists(
      userId,
      name,
      projectId,
    );

    if (nameExists) {
      throw new ConflictError('A project with this name already exists');
    }

    return await this.projectRepository.updateName(projectId, userId, name);
  }

  /**
   * Update resume content
   */
  async updateResumeContent(
    projectId: string,
    userId: string,
    content: Partial<ResumeContent>,
  ): Promise<ProjectDocument> {
    return await this.projectRepository.updateContent(
      projectId,
      userId,
      content,
    );
  }

  /**
   * Delete project
   */
  async deleteProject(
    projectId: string,
    userId: string,
    cascade: boolean,
  ): Promise<{deletedResumeCount?: number}> {
    return await this.projectRepository.delete(projectId, userId, cascade);
  }
}
