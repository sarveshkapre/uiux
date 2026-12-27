// Elapsed time in ms. Only the controls change, never the user's focus.
export const sequence = [
  [0,'timer'],[420,'wifi',1],[470,'badge',0],[540,'switch',false],[620,'question',1],
  [1130,'member',0],[1270,'count',4],[1490,'member',1],[1690,'wifi',1],[1710,'badge',4],
  [1820,'highlight'],[1850,'member',2],[1890,'switch',true],[1990,'field'],[2100,'levels',[82,68]],
  [2250,'member',3],[2270,'question',0],[2440,'count',5],[2530,'member',4],[2830,'badge',3],
  [3010,'wifi',3],[3130,'member',-1],[3280,'levels',[82,48]],[3410,'switch',false],
  [3550,'blur'],[3590,'count',4],[4060,'levels',[82,26]],[4210,'count',3],
  [4380,'wifi',2],[4560,'switch',true],[4620,'remember'],[4780,'wifi',0],[4900,'tint',71],
  [5220,'photo',1],[5350,'tint',47],[5470,'wifi',0],[5540,'wifi',2],[5770,'tint',30],
  [6140,'levels',[56,68]],[6310,'wifi',3],[6400,'remember'],[6700,'photo',0],
  [8420,'badge',0],[8580,'switch',false],[8960,'count',4],[9700,'count',5],[9790,'switch',true],
  [10080,'badge',4],[10260,'number',4],[10300,'publish'],[11070,'number',6],[11100,'switch',false],
  [11230,'badge',3],[11820,'number',5],
  [13980,'island','open'],[15080,'island','next'],[15760,'island','close'],
  [16170,'island','timer'],[20200,'action',0],[21460,'action',1],[22720,'action',2],
  [23880,'retract'],[26330,'highlight'],[26640,'field'],[27200,'photo',1],[28080,'photo',2],
  [29000,'blur'],[30150,'dock',1],[30970,'dock',3],[31740,'search'],[32000,'type'],
  [34100,'reset'],[35700,'end']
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
