import type {Router as ExpressRouter} from 'express';
import {Router} from 'express';
import {body, param, query} from 'express-validator';
import {ProjectController} from '../controllers/projectController';
import {authMiddleware} from '../middleware/auth';
import {validateRequest} from '../middleware/validation';

const router: ExpressRouter = Router();
const projectController = new ProjectController();

router.use(authMiddleware);

router.post(
  '/',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Project name is required')
      .isLength({min: 1, max: 100})
      .withMessage('Project name must be between 1 and 100 characters'),
    body('resumeContent').optional().isObject(),
    validateRequest,
  ],
  projectController.createProject,
);

router.get(
  '/',
  [
    query('page')
      .optional()
      .isInt({min: 1})
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({min: 1, max: 100})
      .withMessage('Limit must be between 1 and 100'),
    query('sort')
      .optional()
      .isIn([
        'name',
        '-name',
        'createdAt',
        '-createdAt',
        'updatedAt',
        '-updatedAt',
      ])
      .withMessage('Invalid sort parameter'),
    query('search').optional().trim(),
    validateRequest,
  ],
  projectController.getProjects,
);

router.get(
  '/:projectId',
  [
    param('projectId').isMongoId().withMessage('Invalid project ID'),
    validateRequest,
  ],
  projectController.getProjectById,
);

router.put(
  '/:projectId',
  [
    param('projectId').isMongoId().withMessage('Invalid project ID'),
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Project name is required')
      .isLength({min: 1, max: 100})
      .withMessage('Project name must be between 1 and 100 characters'),
    validateRequest,
  ],
  projectController.updateProjectName,
);

router.put(
  '/:projectId/content',
  [
    param('projectId').isMongoId().withMessage('Invalid project ID'),
    body('basicDetails').optional().isObject(),
    body('experience').optional().isArray(),
    body('education').optional().isArray(),
    body('projects').optional().isArray(),
    body('skills').optional().isArray(),
    body('certifications').optional().isArray(),
    validateRequest,
  ],
  projectController.updateResumeContent,
);

router.delete(
  '/:projectId',
  [
    param('projectId').isMongoId().withMessage('Invalid project ID'),
    query('cascade')
      .optional()
      .isBoolean()
      .withMessage('Cascade must be a boolean'),
    validateRequest,
  ],
  projectController.deleteProject,
);

export default router;
