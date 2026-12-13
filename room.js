// All scenery is drawn on the same integer grid. Never resample the type or the video.
(() => {
  const canvas=document.querySelector('#scenery');
  const c=canvas.getContext('2d');
  const ink='#140f21', ivory='#ffedb4';
  let seed=1066;
  const rand=n=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return Math.floor(n*seed/4294967296) };
  function rect(x,y,w,h,color){
    c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function dot(x,y,color){rect(x,y,1,1,color)}
  function oval(x,y,w,h,color){
    for(let i=-h;i<=h;i++){
      const half=Math.round(w*Math.sqrt(1-(i/(h+.25))**2));
      rect(x-half,y+i,half*2+1,1,color);
    }
  }
  function block(x,y,w,h,r,color){
    rect(x,y+r,w,h-2*r,color);
    for(let i=0;i<r;i++){
      const inset=r-Math.floor(Math.sqrt(r*r-(r-i-.32)**2));
      rect(x+inset,y+i,w-inset*2,1,color);
      rect(x+inset,y+h-i-1,w-inset*2,1,color);
    }
  }
  function line(x,y,u,v,width,color){
    const steps=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=steps;i++) rect(x+(u-x)*i/steps,y+(v-y)*i/steps,width,width,color);
  }
  function plus(x,y,r,s,color){
    rect(x-r,y-s,r*2+1,s*2+1,color);rect(x-s,y-r,s*2+1,r*2+1,color);
  }
  function wall(){
    const blues=['#11172d','#151e36','#19253e','#1c2c48','#203652','#254160'];
    for(let y=0;y<150;y++) for(let x=0;x<384;x++){
      const d=Math.hypot((x-175)*.72,y-78);
      const band=Math.min(5,Math.max(0,Math.floor((172-d+(x%2===y%2?1:-1))/22)));
      dot(x,y,blues[band]);
    }
    // Taped space print.
    rect(303,21,55,78,'#101124');
    rect(301,18,55,78,'#9f604c');rect(302,19,53,76,'#d49261');
    rect(304,21,49,72,'#26223f');
    for(let i=0;i<46;i++) dot(306+rand(45),23+rand(67),['#af7164','#8e7393','#f4c487'][rand(3)]);
    oval(340,38,10,10,'#b15650');oval(338,36,8,8,'#e48750');
    rect(327,37,24,1,'#432641');rect(330,41,21,1,'#653043');
    for(let i=0;i<5;i++) line(323+i,45,351,31+i,1,i===2?'#f8ce80':'#6f3852');
    plus(312,31,2,0,ivory);plus(344,56,1,0,ivory);
    for(let x=304;x<=352;x++){
      const y=83+Math.round(3*Math.sin(x*.37)+2*Math.sin(x*.73));
      rect(x,y,1,93-y,'#924553');rect(x,y+4,1,89-y,'#402242');
    }
    // Little ship with a single-pixel rim.
    for(let i=0;i<18;i++){
      const w=Math.floor(i/5)+(i>10?i-10:0);
      rect(324-w,50+i,w*2+1,1,'#ba6256');rect(324-w,50+i,w+1,1,'#ffdaa0');
    }
    oval(324,59,2,3,'#323454');dot(323,58,ivory);
    rect(321,67,7,2,'#14132d');rect(322,69,5,6,'#da5645');rect(323,69,3,10,'#f7a940');rect(324,69,1,14,ivory);
    for(const [x,dir] of [[299,1],[350,-1]]){
      line(x,21+dir*3,x+8,21-dir*4,4,'#aa7859');
      line(x,91-dir*3,x+8,91+dir*4,4,'#955b4c');
    }
  }
  function desk(){
    const tones=['#743035','#8e3e31','#a64f30','#bb5d30','#d97b3e','#f19b4d'];
    for(let y=148;y<216;y++){
      const band=Math.min(3,Math.floor((y-148)/14));
      rect(0,y,384,1,tones[band]);
      for(let i=0;i<18;i++){
        const x=rand(390), n=Math.min(5,Math.max(0,band+rand(3)-1+(x<85?1:0)));
        rect(x,y,3+rand(31),1,tones[n]);
      }
    }
    for(const y of [158,175,194,210]){
      rect(0,y,384,1,'#6f302c');rect(0,y+1,384,1,'#cb6334');
    }
    rect(0,210,384,1,'#e48a50');rect(0,211,384,5,'#54232a');
    for(let i=0;i<45;i++)rect(rand(383),212+rand(4),rand(22)+1,1,'#70302d');
    oval(175,151,64,4,'#5a292a');
    oval(250,193,59,7,'#672b28');
    oval(253,194,49,4,'#40202b');
  }
  function monitor(){
    // Stand, bezel, display recess.
    rect(157,121,38,21,ink);rect(159,123,34,18,'#955044');rect(161,131,30,9,'#c8865d');
    block(140,138,67,16,4,ink);block(141,139,64,13,3,'#aa674d');
    block(142,139,62,10,3,'#e8a76b');block(144,139,58,5,2,ivory);
    rect(156,139,40,2,'#c27850');
    const layers=[
      [78,14,192,116,10,ink],[79,15,189,113,9,'#935847'],
      [79,15,188,111,9,'#d89464'],[80,15,186,109,9,ivory],
      [81,17,184,106,8,'#f3c289'],[88,23,172,96,7,'#ffdfa0'],
      [88,22,172,95,7,'#ae694d'],[89,24,170,93,6,'#53323a'],
      [90,25,168,91,5,'#101329']
    ];
    for(const args of layers)block(...args);
    rect(87,15,171,1,'#fff2c7');rect(83,125,178,1,'#c08055');
    for(let i=0;i<8;i++)rect(97+i*3,120,2,2,'#af6c4f');
    block(243,120,9,4,1,'#4f3634');rect(245,121,5,2,'#abe35d');
    rect(245,121,4,1,'#f3ffa4');
  }
  function joystick(left){
    c.save();
    c.translate(left,30);
    oval(23,165,25,5,'#6c2d28');
    oval(22,165,22,3,'#502329');
    block(0,148,44,19,4,ink);block(1,149,42,15,3,'#432532');
    block(2,149,39,9,3,'#865045');rect(4,158,35,1,'#b56d45');
    oval(13,154,7,2,ink);rect(11,141,5,13,ink);rect(12,142,2,11,'#b87552');
    oval(13,141,6,6,ink);oval(13,140,5,5,'#a92921');oval(12,139,4,3,'#ed5026');
    rect(10,137,3,2,ivory);
    for(const x of [25,34]){
      oval(x,154,4,2,ink);
      oval(x,153,3,1,x===25?'#ffba46':'#ff5533');
    }
    c.restore();
  }
  function deck(){
    for(const x of [195,267])rect(x,193,10,6,ink);
    for(let i=0;i<17;i++){
      const dx=Math.floor(i*.56);
      rect(200-dx,155+i,71+dx*2,1,ink);
      if(i>0)rect(201-dx,155+i,69+dx*2,1,i===1?ivory:'#edb97b');
    }
    for(let j=0;j<4;j++){
      rect(207-j,158+j*2,54+j*2,1,'#995343');
      rect(207-j,159+j*2,54+j*2,1,'#ffe0a3');
    }
    block(190,170,92,26,3,ink);block(191,171,89,23,2,'#aa634a');
    block(192,171,87,21,2,'#d89460');block(192,171,85,19,2,'#f3bb7a');
    rect(193,171,84,2,ivory);rect(192,173,1,16,'#ffda91');
    rect(195,177,62,12,'#ffd893');rect(195,176,62,12,'#8d4b3e');
    rect(196,177,60,11,ink);
    block(260,178,11,9,2,ink);rect(261,179,9,7,'#9d2f24');rect(261,179,8,5,'#ed552a');
    rect(265,180,1,1,ivory);rect(264,181,3,1,ivory);rect(263,182,5,1,ivory);rect(263,184,5,1,ivory);
    oval(275,182,2,2,'#56332a');rect(274,181,3,3,'#89cb4f');dot(274,181,ivory);
  }
  function gamepad(){
    // Cable on the desk behind the pad and the player.
    const cord=[[162,182],[162,176],[157,172],[151,170],[148,167],[148,164],
      [152,161],[159,160],[167,161],[179,165],[188,166],[201,164]];
    for(const [dy,color] of [[1,'#77322b'],[0,ink]]){
      for(let i=1;i<cord.length;i++){
        const [x,y]=cord[i-1], [tx,ty]=cord[i];
        line(x,y+dy,tx,ty+dy,2,color);
      }
    }
    rect(152,161,5,1,'#81544a');rect(176,164,4,1,'#81544a');
    oval(163,198,25,5,'#762d27');oval(163,197,22,4,'#3d1b26');
    block(160,177,6,6,1,ink);rect(161,178,2,3,'#594452');
    // Twin rounded grips, a recessed middle and a thin front lip.
    for(const [dy,inset,col] of [[4,0,ink],[3,1,'#3d293e'],[1,0,ink],[0,1,'#988399'],[0,2,'#635369']]){
      rect(151,180+dy+inset,24,15-2*inset,col);
      for(const x of [151,175])oval(x,189+dy,11-inset,9-inset,col);
    }
    rect(151,181,23,1,'#c6a5a0');
    // A single raised rocker, foreshortened like the face of the pad.
    oval(151,189,7,6,'#8a7382');
    oval(151,188,7,6,'#372c43');
    rect(149,183,5,11,ink);rect(146,185,11,7,ink);
    for(const [y,color] of [[189,'#765666'],[188,'#af8f88'],[187,'#ebd6bb']]){
      rect(150,y-3,3,7,color);
      rect(147,y-1,9,3,color);
    }
    for(const [x,y,col] of [[175,184,'#9fc84b'],[180,188,'#fa5235'],[170,188,'#ffb638'],[175,192,'#5eafcc']]){
      oval(x,y,3,2,ink);oval(x,y-1,2,1,col);rect(x-1,y-2,2,1,ivory);
    }
    for(const x of [159,164]){rect(x,191,3,2,ink);rect(x,191,3,1,'#d19a85')}
  }
  const narrow = matchMedia('(max-aspect-ratio: 11/10)');
  const wood=document.querySelector('#wood');
  function drawRoom(){
    seed=1066;
    wall();
    desk();
    wood.getContext('2d').drawImage(canvas,4,151,74,58,0,0,74,58);
    monitor();
    gamepad();
    deck();
    joystick(narrow.matches ? 83 : 309);
  }
  drawRoom();
  narrow.addEventListener('change',drawRoom);
})();
