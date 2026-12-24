import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { SEVERITIES, STATUSES } from '../models/Incident.js';

const text = (label, min, max) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be ${max} characters or fewer`);

const fields = {
  title: text('Title', 3, 120),
  description: text('Description', 1, 5000),
  service: text('Affected service', 2, 60),
  severity: z.enum(SEVERITIES, 'Choose a severity'),
  // null means nobody is assigned.
  assignee: z.string().refine(isValidObjectId, 'Choose a person from the list').nullable().optional(),
};

export const createIncidentSchema = z.object(fields);

export const updateIncidentSchema = z
  .object(fields)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Nothing to update');

export const changeStatusSchema = z
  .object({
    status: z.enum(STATUSES, 'Choose a valid status'),
    resolutionSummary: z.string().trim().max(2000, 'Keep the summary under 2000 characters').optional(),
  })
  .refine((body) => body.status !== 'resolved' || body.resolutionSummary, {
    path: ['resolutionSummary'],
    message: 'Describe how it was fixed',
  });

export const addNoteSchema = z.object({ message: text('Note', 1, 2000) });

function isTimezone(value) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const statsSchema = z.object({
  timezone: z.string().max(60).refine(isTimezone, 'Use a timezone such as Asia/Kolkata').default('UTC'),
});

export const listIncidentsSchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  severity: z.enum(SEVERITIES).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
