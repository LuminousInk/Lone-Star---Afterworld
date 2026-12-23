import {writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {pairedTrial} from './advisor-trial.mjs';

const [out='artifacts/frontier/advisors-sweep.json',size='50']=process.argv.slice(2);
if(!Number.isSafeInteger(+size)||+size<1)throw Error('The trial needs a positive number of paired seeds.');
const trial=pairedTrial(+size,n=>{
  if(n===1||n%5===0)console.log('Replayed',n,'of',size);
});
console.log(trial.report);
await mkdir(dirname(out),{recursive:true});
await writeFile(out,JSON.stringify(trial,null,2)+'\n');
