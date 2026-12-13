import { handle } from '../island/server/online.mjs';
export default function status(req, res) {
  return handle(req, res, 'status');
}
