/**
 * Controller for Project endpoints.
 * Handles HTTP request/response, delegates business logic to service.
 */

import type {Request, Response, NextFunction} from 'express';
import {ProjectService} from '../services/ProjectService';
import {ProjectRepository} from '../repositories/ProjectRepository';
import {successResponse} from '../utils/response';
import type {
  CreateProjectRequest,
  ListProjectsQuery,
  UpdateProjectNameRequest,
  UpdateResumeContentRequest,
} from '../types/project.types';

/**
 * Project controller class.
 * Each method handles a specific HTTP endpoint.
 */
export class ProjectController {
  private readonly projectService: ProjectService;

  constructor() {
    // Initialize dependencies
    const projectRepository = new ProjectRepository();
    this.projectService = new ProjectService(projectRepository);
  }

  /**
   * POST /api/projects - Create new project
   */
  createProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const data: CreateProjectRequest = req.body;

      const project = await this.projectService.createProject(userId, data);

      res.status(201).json(
        successResponse({
          _id: project._id.toString(),
          name: project.name,
          userId: project.userId,
          resumeContent: project.resumeContent,
          createdAt: project.createdAt.toISOString(),
          updatedAt: project.updatedAt.toISOString(),
        }),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/projects - List projects
   */
  getProjects = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const query: ListProjectsQuery = {
        page: req.query.page
          ? parseInt(req.query.page as string, 10)
          : undefined,
        limit: req.query.limit
          ? parseInt(req.query.limit as string, 10)
          : undefined,
        sort: req.query.sort as string | undefined,
        search: req.query.search as string | undefined,
      };

      const result = await this.projectService.listProjects(userId, query);

      res.status(200).json(successResponse(result));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/projects/:projectId - Get project by ID
   */
  getProjectById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const {projectId} = req.params;

      const project = await this.projectService.getProjectById(
        projectId,
        userId,
      );

      // TODO: Populate resumes when Resume model exists
      res.status(200).json(
        successResponse({
          _id: project._id.toString(),
          name: project.name,
          userId: project.userId,
          resumeContent: project.resumeContent,
          resumes: [], // Placeholder
          createdAt: project.createdAt.toISOString(),
          updatedAt: project.updatedAt.toISOString(),
        }),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/projects/:projectId - Update project name
   */
  updateProjectName = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const {projectId} = req.params;
      const {name}: UpdateProjectNameRequest = req.body;

      const project = await this.projectService.updateProjectName(
        projectId,
        userId,
        name,
      );

      res.status(200).json(
        successResponse({
          _id: project._id.toString(),
          name: project.name,
          userId: project.userId,
          resumeContent: project.resumeContent,
          createdAt: project.createdAt.toISOString(),
          updatedAt: project.updatedAt.toISOString(),
        }),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/projects/:projectId/content - Update resume content
   */
  updateResumeContent = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const {projectId} = req.params;
      const content: UpdateResumeContentRequest = req.body;

      const project = await this.projectService.updateResumeContent(
        projectId,
        userId,
        content,
      );

      res.status(200).json(
        successResponse({
          _id: project._id.toString(),
          name: project.name,
          resumeContent: project.resumeContent,
          updatedAt: project.updatedAt.toISOString(),
        }),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/projects/:projectId - Delete project
   */
  deleteProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const {projectId} = req.params;
      const cascade = req.query.cascade === 'true';

      const result = await this.projectService.deleteProject(
        projectId,
        userId,
        cascade,
      );

      res.status(200).json(
        successResponse({
          message: 'Project deleted successfully',
          ...result,
        }),
      );
    } catch (error) {
      next(error);
    }
  };
}
