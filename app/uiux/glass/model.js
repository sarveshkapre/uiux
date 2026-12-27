// Elapsed time in ms. Only the controls change, never the user's focus.
export const sequence = [
  [0,'timer'],[350,'wifi',1],[680,'question',1],[900,'tint',64],[1250,'switch',false],
  [1580,'member',3],[2000,'levels',[82,34]],[2500,'question',0],[2900,'wifi',1],
  [3300,'switch',true],[3750,'tint',30],[4300,'levels',[56,68]],[4800,'member',-1],
  [5400,'wifi',0],[6000,'wifi',0],[6600,'wifi',3],[7200,'remember'],[8400,'member',0],
  [8750,'count',4],[9000,'badge',0],[9200,'switch',false],[9500,'member',-1],[9700,'publish'],
  [10000,'count',5],[10300,'badge',4],[10500,'switch',true],[10600,'number',4],
  [11100,'number',6],[11400,'badge',3],[11600,'switch',false],[11800,'number',5],
  [12700,'island','open'],[14600,'island','next'],[15600,'island','close'],
  [16000,'island','timer'],[19900,'action',0],[21100,'action',1],[22300,'action',2],
  [23700,'action',3],[25200,'field'],[26500,'photo',1],[27800,'photo',2],
  [29600,'dock',1],[30200,'dock',2],[30900,'dock',3],[31600,'search'],
  [35600,'end']
];

export const images = [
  ['flowers','Bougainvillea against blue sky','flowers blossom pink garden lisbon'],
  ['alps','Snow above the Swiss Alps','mountain alpine ski clouds'],
  ['beach','Surf at Palm Coast','sunset waves ocean sea beach sand']
];
export function findPhoto(query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return terms.length ? images.findIndex(parts => terms.every(t => parts.join(' ').toLowerCase().includes(t))) : -1;
}

export const wrap = (n, size) => (n % size + size) % size;
export const two = n => String(n).padStart(2,'0');
export const clock = s => Math.floor(s/60) + ':' + two(Math.floor(s%60));
export function dates(year,month) {
  const start = new Date(Date.UTC(year,month,1)).getUTCDay();
  return Array.from({length:start + new Date(Date.UTC(year,month+1,0)).getUTCDate()},(_,i)=> i<start ? 0 : i-start+1);
}

export const bell = 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zm5 10q2 3 4 0M12 3V2';
