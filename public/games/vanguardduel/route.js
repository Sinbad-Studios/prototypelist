// Each route contains exactly ten encounters. At the junction the two
// alternatives are both visible; the ridge is mirrored to follow the pick.
export const HEIGHT = 2200;
export const forkStage = stage => stage >= 4 && stage <= 8;
export const branchName = path => path === 'ambush' ? 'LEFT_AMBUSH' : path === 'fortified' ? 'RIGHT_FORTIFIED' : 'MAIN';
export const nodeId = (ch, n, path) => `ch${ch}_node_${n}${n === 4 ? path === 'ambush' ? 'a' : 'b' : n === 10 ? '_boss' : ''}`;
export const nextIds = (ch, n, path) => n === 3 ? ['ambush','fortified'].map(r => nodeId(ch,4,r))
  : [n === 10 ? nodeId(ch + 1, 1) : nodeId(ch, n + 1, path)];
const points = [[0,0],[233,1980],[384,1755],[302,1550],[150,1350],[212,1141],[155,942],[302,760],[151,555],[320,349],[320,157]];
export function position(n, path) {
  const [x,y] = points[n];
  return [forkStage(n) && path === 'fortified' ? 640 - x : x, y];
}
export function trails(choice) {
  const right = choice === 'fortified';
  const roads = [
    ['2','M233 1980C134 1944 190 1886 292 1876S496 1811 384 1755'],
    ['3','M384 1755C293 1688 190 1702 203 1625Q211 1576 302 1550'],
    ['4-ambush','M302 1550C234 1516 135 1453 150 1350'],
    ['4-fortified','M302 1550C419 1495 538 1474 490 1350'],
    ['5-ambush',`M150 1350C120 1235 ${right ? '362' : '336'} 1240 ${right ? 428 : 212} 1141`],
    ['5-fortified',`M490 1350C501 1240 ${right ? '316' : '252'} 1239 ${right ? 428 : 212} 1141`],
    ['6',right ? 'M428 1141C542 1062 388 1010 485 942' : 'M212 1141C98 1062 252 1010 155 942'],
    ['7',right ? 'M485 942C614 848 422 834 338 760' : 'M155 942C26 848 218 834 302 760'],
    ['8',right ? 'M338 760C430 701 569 728 489 555' : 'M302 760C210 701 71 728 151 555'],
    ['9',right ? 'M489 555C446 459 578 432 320 349' : 'M151 555C194 459 62 432 320 349'],
    ['10','M320 349C185 291 344 269 320 157'],
  ];
  return roads;
}
