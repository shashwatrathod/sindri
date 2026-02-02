/**
 * Controller for Project endpoints.
 * Uses tsoa decorators for OpenAPI spec generation and route handling.
 */

import type {Request as ExpressRequest} from 'express';
import {
  Body,
  Controller,
  Delete,
  Get,
  Path,
  Post,
  Put,
  Query,
  Request,
  Response,
  Route,
  Security,
  SuccessResponse,
} from 'tsoa';
import {ProjectService} from '../services/ProjectService';
import {ProjectRepository} from '../repositories/ProjectRepository';
import type {
  CreateProjectRequest,
  DeleteProjectResponse,
  ListProjectsResponse,
  ProjectDetailResponse,
  UpdateProjectNameRequest,
  UpdateResumeContentRequest,
} from '../types/project.types';
import type {ErrorResponse} from '../types/error.types';

/**
 * Project controller class with tsoa decorators for OpenAPI spec generation
 */
@Route('projects')
@Security('user_id_header')
export class ProjectController extends Controller {
  private readonly projectService: ProjectService;

  constructor() {
    super();
    const projectRepository = new ProjectRepository();
    this.projectService = new ProjectService(projectRepository);
  }

  /**
   * Create a new project
   * @param request Express request object containing user info
   * @param requestBody Project creation data
   * @returns The created project
   */
  @Post()
  @SuccessResponse('201', 'Created')
  @Response<ErrorResponse>('400', 'Bad Request')
  @Response<ErrorResponse>('401', 'Unauthorized')
  @Response<ErrorResponse>('409', 'Conflict - Project name already exists')
  public async createProject(
    @Request() request: ExpressRequest,
    @Body() requestBody: CreateProjectRequest,
  ): Promise<ProjectDetailResponse> {
    const userId = request.user!.userId;
    const project = await this.projectService.createProject(
      userId,
      requestBody,
    );

    this.setStatus(201);
    return {
      _id: project._id.toString(),
      name: project.name,
      userId: project.userId,
      resumeContent: project.resumeContent,
      resumes: [],
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  /**
   * List all projects for the authenticated user
   * @param request Express request object containing user info
   * @param page Page number for pagination (default: 1)
   * @param limit Items per page (default: 10, max: 100)
   * @param sort Sort order (e.g., 'name', '-createdAt')
   * @param search Search query for project names
   * @returns Paginated list of projects
   */
  @Get()
  @SuccessResponse('200', 'OK')
  @Response<ErrorResponse>('400', 'Bad Request')
  @Response<ErrorResponse>('401', 'Unauthorized')
  public async getProjects(
    @Request() request: ExpressRequest,
    @Query() page?: number,
    @Query() limit?: number,
    @Query() sort?: string,
    @Query() search?: string,
  ): Promise<ListProjectsResponse> {
    const userId = request.user!.userId;
    const result = await this.projectService.listProjects(userId, {
      page,
      limit,
      sort,
      search,
    });

    return result;
  }

  /**
   * Get a specific project by ID
   * @param request Express request object containing user info
   * @param projectId MongoDB ObjectId of the project
   * @returns Project details
   */
  @Get('{projectId}')
  @SuccessResponse('200', 'OK')
  @Response<ErrorResponse>('400', 'Bad Request - Invalid project ID')
  @Response<ErrorResponse>('401', 'Unauthorized')
  @Response<ErrorResponse>('404', 'Not Found')
  public async getProjectById(
    @Request() request: ExpressRequest,
    @Path() projectId: string,
  ): Promise<ProjectDetailResponse> {
    const userId = request.user!.userId;
    const project = await this.projectService.getProjectById(projectId, userId);

    return {
      _id: project._id.toString(),
      name: project.name,
      userId: project.userId,
      resumeContent: project.resumeContent,
      resumes: [],
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  /**
   * Update a project's name
   * @param request Express request object containing user info
   * @param projectId MongoDB ObjectId of the project
   * @param requestBody New project name
   * @returns Updated project
   */
  @Put('{projectId}')
  @SuccessResponse('200', 'OK')
  @Response<ErrorResponse>('400', 'Bad Request')
  @Response<ErrorResponse>('401', 'Unauthorized')
  @Response<ErrorResponse>('404', 'Not Found')
  @Response<ErrorResponse>('409', 'Conflict - Project name already exists')
  public async updateProjectName(
    @Request() request: ExpressRequest,
    @Path() projectId: string,
    @Body() requestBody: UpdateProjectNameRequest,
  ): Promise<ProjectDetailResponse> {
    const userId = request.user!.userId;
    const project = await this.projectService.updateProjectName(
      projectId,
      userId,
      requestBody.name,
    );

    return {
      _id: project._id.toString(),
      name: project.name,
      userId: project.userId,
      resumeContent: project.resumeContent,
      resumes: [],
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  /**
   * Update a project's resume content
   * @param request Express request object containing user info
   * @param projectId MongoDB ObjectId of the project
   * @param content Updated resume content sections
   * @returns Updated project with new content
   */
  @Put('{projectId}/content')
  @SuccessResponse('200', 'OK')
  @Response<ErrorResponse>('400', 'Bad Request')
  @Response<ErrorResponse>('401', 'Unauthorized')
  @Response<ErrorResponse>('404', 'Not Found')
  public async updateResumeContent(
    @Request() request: ExpressRequest,
    @Path() projectId: string,
    @Body() content: UpdateResumeContentRequest,
  ): Promise<Partial<ProjectDetailResponse>> {
    const userId = request.user!.userId;
    const project = await this.projectService.updateResumeContent(
      projectId,
      userId,
      content,
    );

    return {
      _id: project._id.toString(),
      name: project.name,
      resumeContent: project.resumeContent,
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  /**
   * Delete a project
   * @param request Express request object containing user info
   * @param projectId MongoDB ObjectId of the project
   * @param cascade Whether to delete associated resumes (default: false)
   * @returns Deletion confirmation with count of deleted resumes
   */
  @Delete('{projectId}')
  @SuccessResponse('200', 'OK')
  @Response<ErrorResponse>('400', 'Bad Request')
  @Response<ErrorResponse>('401', 'Unauthorized')
  @Response<ErrorResponse>('404', 'Not Found')
  public async deleteProject(
    @Request() request: ExpressRequest,
    @Path() projectId: string,
    @Query() cascade?: boolean,
  ): Promise<DeleteProjectResponse> {
    const userId = request.user!.userId;
    const result = await this.projectService.deleteProject(
      projectId,
      userId,
      cascade || false,
    );

    return {
      message: 'Project deleted successfully',
      ...result,
    };
  }
}
