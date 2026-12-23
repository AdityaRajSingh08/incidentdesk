import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { addNote, changeStatus, create, get, list, remove, update } from '../controllers/incidentController.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import {
  addNoteSchema,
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
incidentRoutes.post('/:id/notes', validateBody(addNoteSchema), addNote);
incidentRoutes.delete('/:id', remove);
