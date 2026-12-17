// SQLite adapter for isolated tests only. Never serve this on the network.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'

export function testDatabase(){
  const db=new DatabaseSync(':memory:')
  for(const name of readdirSync(new URL('./drizzle/',import.meta.url)).sort())
    db.exec(readFileSync(new URL('./drizzle/'+name,import.meta.url),'utf8'))
  return {
    prepare(sql){
      const stmt=db.prepare(sql)
      return {bind(...values){return {
        first:()=>stmt.get(...values),
        all:()=>({results:stmt.all(...values)}),
        run:()=>stmt.run(...values)
      }}}
    },
    batch(statements){
      db.exec('BEGIN')
      try{
        const results=statements.map(s=>s.run())
        db.exec('COMMIT')
        return results
      }catch(e){db.exec('ROLLBACK');throw e}
    }
  }
}
