import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const STATUSES = ['open', 'investigating', 'resolved'];

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };

const timelineEntrySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['created', 'status', 'note'], required: true },
    message: { type: String, required: true },
    // The status the incident moved to. Not set for notes.
    status: { type: String, enum: STATUSES },
    author: { ...userRef, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { toJSON: jsonOptions },
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    service: { type: String, required: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: 'open' },
    reporter: { ...userRef, required: true },
    assignee: { ...userRef, default: null },
    resolutionSummary: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true, toJSON: jsonOptions },
);

incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ createdAt: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);
