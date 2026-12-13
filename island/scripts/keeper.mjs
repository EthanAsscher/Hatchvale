// Run only in the private host shell. Look up the immutable ID after you register and verify your own keeper.
import {DatabaseSync} from 'node:sqlite';
const [,,path,handle]=process.argv;
if(!path||!handle) throw Error('Expected database path and your own login name.');
const db=new DatabaseSync(path,{readOnly:true});
const row=db.prepare("SELECT account.uid, CAST(hv_current.body AS INTEGER) AS keeper FROM account JOIN hv_current ON hv_current.section='keys' AND hv_current.ref='id:'||account.uid WHERE account.handle=?").get(handle.toLowerCase());
db.close();
if(!row) throw Error('Sign in and open your island first.');
console.log(row);
