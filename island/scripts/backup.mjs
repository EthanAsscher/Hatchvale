// Capture the entire SQLite database, including login mappings. Use a new private file each time.
import {DatabaseSync,backup} from 'node:sqlite';
import {openSync,closeSync,rmSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export async function save(from,to) {
  const db=new DatabaseSync(from,{readOnly:true});
  let created=false;
  try {
    if (!db.prepare('SELECT 1 FROM hv_install WHERE id=1').get()) throw Error('Unknown installation');
    closeSync(openSync(to,'wx',0o600));
    created=true;
    await backup(db,to);
    const saved=new DatabaseSync(to,{readOnly:true});
    try {
      if (saved.prepare('PRAGMA integrity_check').get().integrity_check!=='ok') throw Error('Backup failed validation.');
    } finally {saved.close();}
  } catch(error){
    if(created) rmSync(to,{force:true});
    throw error;
  } finally {db.close();}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  process.umask(0o077);
  if(process.argv.length!==4) throw Error('Expected the source database and a new private destination file.');
  await save(process.argv[2],process.argv[3]);
  console.log('Database snapshot verified.');
}
