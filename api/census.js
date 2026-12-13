import { handle } from '../island/server/online.mjs';
export default function census(req, res) {
  return handle(req, res, 'census');
}
