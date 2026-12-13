// Offline only. Read an owner-controlled frozen export. Never accept a player inventory file.
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { closeSync, openSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { open, atomic } from '../server/db.mjs';
import { codeHash, newCode } from '../server/auth.mjs';
import { recover } from './recover.mjs';
import { assemble, validate } from '../app/store.js';
const check=(v,message)=>{ if(!v) throw Error(message); };
const tables=['hv_commit','hv_history','hv_wallet','hv_current'];
export function migrate(source,destination,codeFile){
  const sourceDb=new DatabaseSync(source,{readOnly:true});
  const temp=mkdtempSync(join(tmpdir(),'hv-check-'));
  let db, created=false, codeCreated=false, done=false;
  try {
    sourceDb.exec('BEGIN');
    check(sourceDb.prepare("PRAGMA integrity_check").get().integrity_check==='ok','Invalid source');
    const verified=recover(source,join(temp,'audit.sqlite'));
    const head=sourceDb.prepare('SELECT * FROM hv_commit ORDER BY revision DESC LIMIT 1').get();
    check(head && head.revision===verified.revision && head.legacy>=0,'Source changed or missing legacy revision');
    const original=assemble(sourceDb.prepare('SELECT * FROM hv_current').all()).w;
    validate(original);
    check(verified.keepers===Object.keys(original.keys).length && verified.serials===original.pets.length,'Journal mismatch');
    // Require an exact match against the last journaled state, including every serial and wallet.
    const audit=new DatabaseSync(join(temp,'audit.sqlite'),{readOnly:true});
    try {
      const matches=sourceDb.prepare('SELECT 1 FROM hv_current WHERE section=? AND ref=? AND body=? AND serial IS ? AND revision=?');
      for(const r of audit.prepare('SELECT * FROM hv_current').iterate()) check(matches.get(r.section,r.ref,r.body,r.serial,r.revision),'Live record differs from journal');
    } finally { audit.close(); }
    closeSync(openSync(destination,'wx',0o600)); created=true;
    db=open(destination,'preview');
    const map=new Map(), codes=[];
    atomic(db,()=>{
      db.prepare('UPDATE hv_install SET world=?').run('migrated');
      // Preserve the legacy version guard. The private pre-beta snapshot stays in the source archive.
      db.prepare('UPDATE realms SET revision=?,data=? WHERE id=1').run(head.legacy,'{}');
      const add=db.prepare('INSERT INTO transfer(code_hash,uid,keeper) VALUES(?,?,?)');
      for(const [key,keeper] of Object.entries(original.keys)){
        const uid=randomUUID(), code=newCode();
        map.set(key,'id:'+uid);
        add.run(codeHash(code),uid,keeper);
        codes.push({keeper,code});
      }
      // Only permanent tables and current social state. Discard in-progress match seats and test wallets.
      for(const table of tables){
        const cols=db.prepare('SELECT * FROM '+table).columns().map(c=>c.name);
        const statement=db.prepare('INSERT INTO '+table+' VALUES ('+cols.map(()=>'?').join(',')+')');
        const q=sourceDb.prepare('SELECT '+cols.join(',')+' FROM '+table);
        for (const row of q.iterate()) {
          if (row.section==='splashRooms') continue;
          if (row.section==='keys'){
            check(map.has(row.ref),'Unknown identity');
            row.ref=map.get(row.ref);
          }
          statement.run(...cols.map(c=>row[c]));
        }
      }
      const migrated=assemble(db.prepare('SELECT * FROM hv_current').all()).w;
      validate(migrated);
      check(migrated.founders===verified.founders && Object.keys(migrated.keys).length===codes.length,'Keeper total changed');
      const f=openSync(codeFile,'wx',0o600); codeCreated=true;
      try { writeFileSync(f,JSON.stringify(codes)); } finally {closeSync(f);}
    });
    db.close();db=null;
    open(destination,'migrated').close();
    recover(destination,join(temp,'recheck.sqlite'));
    done=true;
    return verified;
  } finally {
    db?.close(); sourceDb.close();
    if(!done && created) for(const suffix of ['','-wal','-shm']) rmSync(destination+suffix,{force:true});
    if(!done && codeCreated) rmSync(codeFile,{force:true});
    rmSync(temp,{recursive:true,force:true});
  }
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  process.umask(0o077);
  const [, , from,to,codes]=process.argv;
  if(!from||!to||!codes) throw Error('Expected a frozen source, a new destination and a new private code file.');
  console.log(migrate(from,to,codes));
}
