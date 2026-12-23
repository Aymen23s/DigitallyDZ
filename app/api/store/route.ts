import {catalog,json} from '../../../lib/server'
export const dynamic='force-dynamic'
export async function GET(){try{return json(await catalog())}catch{return json({error:'Unavailable'},503)}}
