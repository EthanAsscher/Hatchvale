import { handle } from '../island/server/online.mjs';
export default function game(req, res) {
  return handle(req, res, 'game');
}
