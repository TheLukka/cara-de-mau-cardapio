import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function database(){
  const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys = ON');
  for(const name of readdirSync(new URL('../drizzle/',import.meta.url)).filter(x=>x.endsWith('.sql')).sort())sql.exec(readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
  function statement(query,args=[]){return {bind(...values){return statement(query,values);},async first(){return sql.prepare(query).get(...args)||null;},async all(){return {results:sql.prepare(query).all(...args)};},async run(){const info=sql.prepare(query).run(...args);return {success:true,meta:{changes:Number(info.changes),last_row_id:Number(info.lastInsertRowid)}};}};}
  return {sql,prepare:statement,async batch(queries){sql.exec('BEGIN');try{const results=[];for(const query of queries)results.push(await query.run());sql.exec('COMMIT');return results;}catch(error){sql.exec('ROLLBACK');throw error;}}};
}
