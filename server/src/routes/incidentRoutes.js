import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { changeStatus, create, get, list, remove, update } from '../controllers/incidentController.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import {
  changeStatusSchema,
  createIncidentSchema,
  listIncidentsSchema,
  updateIncidentSchema,
} from '../validators/incidentValidators.js';

export const incidentRoutes = Router();

// Runs for every route with :id, so a malformed id is a 404 and not a database error.
incidentRoutes.param('id', (req, res, next, id) => {
  next(isValidObjectId(id) ? undefined : new AppError(404, 'Incident not found'));
});

incidentRoutes.get('/', validateQuery(listIncidentsSchema), list);
incidentRoutes.post('/', validateBody(createIncidentSchema), create);
incidentRoutes.get('/:id', get);
incidentRoutes.patch('/:id', validateBody(updateIncidentSchema), update);
incidentRoutes.patch('/:id/status', validateBody(changeStatusSchema), changeStatus);
incidentRoutes.delete('/:id', remove);
