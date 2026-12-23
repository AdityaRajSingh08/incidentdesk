import * as incidents from '../services/incidentService.js';

export async function list(req, res) {
  res.json(await incidents.listIncidents(req.filters));
}

export async function get(req, res) {
  res.json({ incident: await incidents.getIncident(req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ incident: await incidents.createIncident(req.body, req.user) });
}

export async function update(req, res) {
  res.json({ incident: await incidents.updateIncident(req.params.id, req.body) });
}

export async function changeStatus(req, res) {
  res.json({ incident: await incidents.changeStatus(req.params.id, req.body, req.user) });
}

export async function addNote(req, res) {
  res.status(201).json({ incident: await incidents.addNote(req.params.id, req.body, req.user) });
}

export async function remove(req, res) {
  await incidents.deleteIncident(req.params.id, req.user);
  res.status(204).end();
}
