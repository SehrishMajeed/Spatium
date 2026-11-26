import type { RoomLabel } from "@/types/floor-plan";

// A local concept for simple room lists. Free-form briefs still go to inference.
export function roomListConcept(brief: string) {
  const counts: Record<RoomLabel, number> = { B: 0, K: 0, L: 0, T: 0 };
  const names: Record<string, RoomLabel> = { bedroom:"B", room:"B", kitchen:"K", "living room":"L", bathroom:"T" };
  const numbers: Record<string, number> = {a:1, an:1, one:1, two:2, three:3, four:4};
  const remainder = brief.toLowerCase().replace(/\b(?:(a|an|one|two|three|four|\d+)\s+)?(living room|bedroom|bathroom|kitchen|room)s?\b/g,
    (_, n: string | undefined, name: string) => {
      counts[names[name]] += n ? (numbers[n] ?? Number(n)) : 1;
      return "";
    }).replace(/\b(make|build|design|please|me|my|a|an|home|house|with|and|i|want|create|floor|plan|apartment)\b/g,"").replace(/[\s.,!\\]/g,"");
  const total = Object.values(counts).reduce((a,b)=>a+b,0);
  if (remainder || total < 1 || total > 4) return null;
  const rooms = Object.entries(counts).flatMap(([label,count])=>Array<string>(count).fill(label));
  const grid = Array.from({length:9},()=>Array<string>(15).fill(" "));
  for(let i=0;i<rooms.length;i++){
    const left=Math.round(i*14/total), right=Math.round((i+1)*14/total);
    for(let x=left+1;x<right;x++) grid[0][x]=grid[8][x]="─";
    grid[0][left]=left===0?"┌":"┬"; grid[0][right]=right===14?"┐":"┬";
    grid[8][left]=left===0?"└":"┴"; grid[8][right]=right===14?"┘":"┴";
    for(let y=1;y<8;y++) grid[y][left]=grid[y][right]="│";
    grid[3][Math.floor((left+right)/2)]=rooms[i];
    if(i>0) grid[5][left]="D";
    if(i===0) grid[8][Math.floor((left+right)/2)]="D";
  }
  return {grid:grid.map(row=>row.join("")).join("\n"), counts};
}
