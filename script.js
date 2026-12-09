// STREET SESSION - Canvas, movimiento, límites e interacción.
const canvas = document.getElementById('park');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height, suelo = 357;
// Personaliza estos valores para darle tu propio estilo.
const colorInicial = '#A855F7';
const velocidadMaxima = 7;
const jugador = {x:270, y:suelo, vx:2.8, vy:0, giro:0, rueda:0, color:colorInicial, truco:'', direccion:1};
let puntos=0, trucos=0, pausado=false, tiempo=0, ultimo=0, mensaje=0;
const teclas = {};
let estrellas=[], particulas=[];
const edificios = Array.from({length:15},(_,i)=>({x:i*76-20,w:55+(i*17)%52,h:65+(i*47)%130}));
function crearEstrellas(){estrellas=Array.from({length:6},(_,i)=>({x:115+i*155,y:245-(i%2)*36,vx:i%2?-.6:.6,vy:i%2?.3:-.3,fase:i,activa:true,espera:0}));}
crearEstrellas();
function textoEstado(t){document.getElementById('status').textContent=t;mensaje=100;}
function actualizarMarcador(){document.getElementById('score').textContent=String(puntos).padStart(4,'0');document.getElementById('tricks').textContent=String(trucos).padStart(2,'0');}
function salto(tipo){if(pausado||jugador.y<suelo-1)return;jugador.vy=tipo==='KICKFLIP'?-13.8:-11.8;jugador.truco=tipo;textoEstado(tipo+' !');}
function chispa(x,y,color){for(let i=0;i<12;i++){let ang=i*Math.PI/6;particulas.push({x,y,vx:Math.cos(ang)*3,vy:Math.sin(ang)*3,vida:32,color});}}
function actualizar(dt){tiempo+=dt;let j=jugador;
 if(teclas.ArrowLeft||teclas.a)j.vx-=.35*dt;
 if(teclas.ArrowRight||teclas.d)j.vx+=.35*dt;
 j.vx=Math.max(-velocidadMaxima,Math.min(velocidadMaxima,j.vx));
 j.x+=j.vx*dt;
 // Condicionales: el personaje rebota al llegar a los bordes.
 if(j.x<45){j.x=45;j.vx=Math.abs(j.vx)||2;}if(j.x>W-45){j.x=W-45;j.vx=-Math.abs(j.vx)||-2;}
 if(j.vx!==0)j.direccion=Math.sign(j.vx);j.rueda+=j.vx*.13*dt;
 if(j.y<suelo||j.vy<0){j.vy+=.46*dt;j.y+=j.vy*dt;j.giro=j.truco==='KICKFLIP'?j.giro+.23*dt:Math.max(-.28,Math.min(.28,j.vy*.025));
 if(j.y>=suelo){j.y=suelo;j.vy=0;j.giro=0;if(j.truco){puntos+=j.truco==='KICKFLIP'?150:75;trucos++;chispa(j.x,suelo,j.color);textoEstado('ATERRIZAJE +'+(j.truco==='KICKFLIP'?150:75));j.truco='';actualizarMarcador();}}}
 // Cada estrella se mueve en X/Y y cambia de tamaño y color.
 for(const e of estrellas){if(!e.activa){e.espera-=dt;if(e.espera<=0)e.activa=true;continue;}e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.x<28||e.x>W-28){e.x=Math.max(28,Math.min(W-28,e.x));e.vx*=-1;}if(e.y<160||e.y>275){e.y=Math.max(160,Math.min(275,e.y));e.vy*=-1;}if(Math.hypot(e.x-j.x,e.y-(j.y-43))<34){e.activa=false;e.espera=220;puntos+=100;chispa(e.x,e.y,'#f8e68f');textoEstado('ESTRELLA +100');actualizarMarcador();}}
 for(const p of particulas){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.09*dt;p.vida-=dt;}particulas=particulas.filter(p=>p.vida>0);
 if(mensaje>0){mensaje-=dt;if(mensaje<=0)document.getElementById('status').textContent='FREE SKATE / SIGUE RODANDO';}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function linea(x,y,X,Y,c,g=2){ctx.strokeStyle=c;ctx.lineWidth=g;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();}
function circulo(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function fondo(){let gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#81748c');gr.addColorStop(.55,'#d2a18b');gr.addColorStop(1,'#f3c58b');rect(0,0,W,H,gr);circulo(760,115,66,'#f9d79b');
 for(let i=0;i<7;i++)rect(690,78+i*14,140,3,'rgba(130,100,110,.19)');
 edificios.forEach((b,i)=>{rect(b.x,300-b.h,b.w,b.h,'#5f5967');for(let x=b.x+10;x<b.x+b.w-8;x+=16)for(let y=312-b.h;y<285;y+=21)if((Math.floor(x+y)+i)%3!==0)rect(x,y,5,9,'#9c8990');});
 rect(0,278,W,77,'#77736d');for(let x=0;x<W;x+=72){linea(x,278,x,355,'#66635f',1);for(let y=290;y<355;y+=18)linea(x,y,x+72,y,'#686662',1);}
 ctx.save();ctx.translate(95,327);ctx.rotate(-.055);ctx.font='italic 900 42px Arial';ctx.fillStyle='#3b3b37';ctx.fillText('NO RULES.',2,3);ctx.fillStyle='#c9fb50';ctx.fillText('NO RULES.',0,0);ctx.restore();
 // Barandilla y rampas como decoración del skatepark.
 linea(600,338,600,303,'#393a35',5);linea(735,338,735,303,'#393a35',5);linea(585,303,750,303,'#d6d1b7',6);
 ctx.fillStyle='#51534d';ctx.beginPath();ctx.moveTo(0,355);ctx.lineTo(0,302);ctx.quadraticCurveTo(55,354,115,355);ctx.fill();ctx.beginPath();ctx.moveTo(W,355);ctx.lineTo(W,302);ctx.quadraticCurveTo(945,354,885,355);ctx.fill();
 rect(0,355,W,95,'#343630');rect(0,355,W,5,'#d8d0b2');for(let i=0;i<15;i++)rect(i*80,410,45,3,'#858478');
 ctx.fillStyle='#a8a99c';ctx.font='bold 11px Arial';ctx.fillText('DOWNTOWN / SPOT 01',22,434);ctx.textAlign='right';ctx.fillText('STREET SESSION © 2026',978,434);ctx.textAlign='left';
 // Nubes de polvo en movimiento.
 for(let i=0;i<3;i++){let x=((tiempo*.24+i*340)%1100)-50;ctx.globalAlpha=.15;circulo(x,55+i*14,24,'#fff4d3');circulo(x+26,55+i*14,16,'#fff4d3');ctx.globalAlpha=1;}}
function dibujarEstrella(e){if(!e.activa)return;let r=11+Math.sin(tiempo*.08+e.fase)*3;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(tiempo*.025+e.fase);ctx.shadowColor='#ffeaa0';ctx.shadowBlur=13;ctx.fillStyle=`hsl(${48+Math.sin(tiempo*.05+e.fase)*15},95%,70%)`;ctx.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2;let s=i%2?r*.43:r;let x=Math.cos(a)*s,y=Math.sin(a)*s;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.restore();}
function skater(){let j=jugador;ctx.save();ctx.globalAlpha=.28;ctx.scale(1,.22);circulo(j.x,(suelo+7)/.22,35-(suelo-j.y)*.09,'#111');ctx.restore();ctx.save();ctx.translate(j.x,j.y);ctx.scale(j.direccion,1);
 // Cuerpo estilo ilustración urbana, con piernas articuladas.
 const agachado=j.y<suelo?7:Math.sin(tiempo*.12)*2;
 linea(-5,-51,7,-34+agachado,'#292b27',17);linea(7,-34+agachado,-13,-8,'#242823',10);linea(7,-34+agachado,21,-8,'#242823',10);linea(-19,-8,-6,-8,'#f1e7ce',6);linea(16,-8,29,-8,'#f1e7ce',6);
 linea(-5,-52,12,-40+agachado,'#e2ad86',7);linea(12,-40+agachado,27,-49,'#e2ad86',6);linea(-5,-51,-24,-40,'#d6a17c',6);linea(-24,-40,-35,-47,'#d6a17c',6);
 linea(-5,-51,2,-33+agachado,'#c4c9a9',18);rect(-10,-48,12,5,'#3b4537');circulo(-6,-66,11,'#dba47c');rect(-19,-77,23,7,'#292b27');rect(-2,-72,16,4,'#292b27');circulo(0,-65,1.5,'#23231f');
 ctx.rotate(j.giro);linea(-30,-3,30,-3,j.color,5);linea(-30,-3,-37,-8,j.color,4);linea(30,-3,37,-8,j.color,4);
 for(const x of [-22,22]){circulo(x,2,5,'#e9e0c4');circulo(x,2,2,'#3c4037');linea(x,2,x+Math.cos(j.rueda)*4,2+Math.sin(j.rueda)*4,'#44473f',1);}
 ctx.restore();}
function dibujar(){fondo();estrellas.forEach(dibujarEstrella);skater();for(const p of particulas){ctx.globalAlpha=p.vida/32;circulo(p.x,p.y,2.5,p.color);}ctx.globalAlpha=1;if(pausado){rect(0,0,W,H,'rgba(20,23,20,.55)');ctx.fillStyle='#c9fb50';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillText('PAUSA',W/2,H/2);ctx.textAlign='left';}}
function animar(ms){let dt=ultimo?Math.min((ms-ultimo)/16.67,2):1;ultimo=ms;if(!pausado)actualizar(dt);dibujar();requestAnimationFrame(animar);}
function pausa(){pausado=!pausado;document.getElementById('pause').textContent=pausado?'Continuar':'Pausa';}
function reiniciar(){Object.assign(jugador,{x:270,y:suelo,vx:2.8,vy:0,giro:0,rueda:0,truco:'',direccion:1});puntos=trucos=tiempo=0;particulas=[];crearEstrellas();pausado=false;document.getElementById('pause').textContent='Pausa';actualizarMarcador();textoEstado('LISTO PARA RODAR');}
window.addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k))e.preventDefault();teclas[k]=true;if(!e.repeat){if(k===' '||k==='ArrowUp')salto('OLLIE');if(k==='f')salto('KICKFLIP');if(k==='p')pausa();}});
window.addEventListener('keyup',e=>{teclas[e.key.length===1?e.key.toLowerCase():e.key]=false;});window.addEventListener('blur',()=>{for(const k in teclas)teclas[k]=false;});
for(const [id,k] of [['left','ArrowLeft'],['right','ArrowRight']]){const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);teclas[k]=true;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>teclas[k]=false);}
document.getElementById('jump').onclick=()=>salto('OLLIE');document.getElementById('flip').onclick=()=>salto('KICKFLIP');document.getElementById('pause').onclick=pausa;document.getElementById('reset').onclick=reiniciar;canvas.addEventListener('pointerdown',()=>salto('OLLIE'));document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{jugador.color=b.dataset.color;textoEstado('NUEVO ESTILO');});requestAnimationFrame(animar);
