import { handle } from '../../island/server/online.mjs';
export default function account(req, res) {
  return handle(req, res, 'account');
}
