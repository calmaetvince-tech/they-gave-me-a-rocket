export function heat(g,n){g.level=Math.max(g.level,n);g.hidden=0}
export function update(g){
 if(g.report===g.t)heat(g,2)
 if(g.seen)g.hidden=0
 else if(g.level&&++g.hidden>=1800){g.level--;g.hidden=1200;if(!g.level)g.falls=0}
}
