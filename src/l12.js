/* ===== Lecture 12 · Morphological image processing ===== */
(()=>{
const parse=s=>s.trim().split("\n").map(r=>r.trim().split(/\s+/).map(Number));
const showBin=(M,A,cls="w")=>{for(let r=0;r<M.R;r++)for(let c=0;c<M.C;c++)M.cls(r,c,cls,!!A[r][c])};
const SQ=[[1,1,1],[1,1,1],[1,1,1]],CR=[[0,1,0],[1,1,1],[0,1,0]];
const AND=(A,B)=>A.map((r,i)=>r.map((v,j)=>v&&B[i][j]?1:0)),NOT=A=>A.map(r=>r.map(v=>v?0:1)),MINUS=(A,B)=>A.map((r,i)=>r.map((v,j)=>v&&!B[i][j]?1:0)),OR=(A,B)=>A.map((r,i)=>r.map((v,j)=>v||B[i][j]?1:0));
const same=(A,B)=>A.every((r,i)=>r.every((v,j)=>v===B[i][j]));
const seImg=n=>new Array(n*n).fill(1);
function hitTemplate(A,T){const R=A.length,C=A[0].length,g=(r,c)=>A[Math.min(R-1,Math.max(0,r))][Math.min(C-1,Math.max(0,c))];
  return A.map((row,r)=>row.map((_,c)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++){const t=T[i][j];if(t==="X")continue;if(+t!==g(r+i-1,c+j-1))return 0}return 1}))}
/* ---- step-by-step iteration helpers (chapters 7–9) ---- */
const bnD=s=>String(s).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const sub=n=>String(n).replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);
const SPD=ms=>ms/(S.rate||1);
const ones=X=>{const o=[];X.forEach((r,i)=>r.forEach((v,j)=>{if(v)o.push([i,j])}));return o};
const cnt=X=>X.flat().filter(Boolean).length;
const pl=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
/* run a timed list once; the narration waits until the animation has finished */
function anim(list){let t=0;list.forEach(x=>t+=x[0]);S.hold=Date.now()+t+700;return seq(list,false)}
/* a 3×3 structuring element drawn over a matrix and moved from pixel to pixel */
function seFrame(p,M,B,lab){const cs=M.cs,x0=M.cells[0][0].x,y0=M.cells[0][0].y,g=el(p,"g",{class:"sef"+(lab?" lab":""),style:"display:none"}),T=[];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(!lab&&B[i][j]!==1)continue;el(g,"rect",{x:(j-1)*cs+3,y:(i-1)*cs+3,width:cs-6,height:cs-6,rx:3,class:"i"});
    if(lab)T.push(txt(g,(j-1)*cs+cs-5,(i-1)*cs+13,String(B[i][j]),"e"))}
  if(lab)el(g,"rect",{x:-cs-2,y:-cs-2,width:3*cs+4,height:3*cs+4,rx:5,class:"o"});
  return{g,at(r,c){if(g.style.display==="none"){g.style.transition="none";g.style.display="";g.style.transform=`translate(${x0+c*cs}px,${y0+r*cs}px)`;g.getBoundingClientRect();g.style.transition=""}
      else g.style.transform=`translate(${x0+c*cs}px,${y0+r*cs}px)`},
    hide(){g.style.display="none";g.classList.remove("hit")},hit(on){g.classList.toggle("hit",on)},
    set(B){if(lab)T.forEach((t,n)=>t.textContent=String(B[(n/3)|0][n%3]))}}}
function legend(p,x,y,items){items.forEach(([k,l],i)=>{el(p,"rect",{x,y:y+i*28,width:18,height:18,class:"cell "+k});txt(p,x+28,y+i*28+14,l,"sm")})}

/* ---- hole filling (slides 40–43): an irregular closed boundary, 4-connected cross ---- */
const HF_A=["............","...######...","..#......#..",".#........#.",".#........#.",".#.....####.",".#.....#....","..#....#....","...#####....","............"].map(r=>[...r].map(c=>c==="#"?1:0));
const CROSS=[[0,0],[-1,0],[1,0],[0,-1],[0,1]];
const HF=(()=>{const R=HF_A.length,C=HF_A[0].length;let X=HF_A.map(r=>r.map(()=>0));X[4][4]=1;const out=[{X}];
  for(;;){const N=X.map(r=>r.slice());let add=0,blk=0;
    for(let i=0;i<R;i++)for(let j=0;j<C;j++){if(X[i][j])continue;if(!CROSS.some(([a,b])=>X[i+a]&&X[i+a][j+b]))continue;if(HF_A[i][j])blk++;else{N[i][j]=1;add++}}
    out.push({prev:X,X:add?N:X,add,blk});if(!add)break;X=N}
  return out})();
function paintHF(M,X,prev,union){for(let r=0;r<M.R;r++)for(let c=0;c<M.C;c++){["on","a","c","d","w"].forEach(k=>M.cls(r,c,k,false));const a=HF_A[r][c],x=X[r][c];
  if(union&&(a||x))M.cls(r,c,"w");else if(a)M.cls(r,c,"on");else if(x)M.cls(r,c,prev&&!prev[r][c]?"a":"c")}}
function hfSweep(_,X,prev){const M=_.HM,P=ones(prev),ms=SPD(Math.max(150,Math.min(700,6000/P.length)));const L=[[SPD(600),()=>{}]];
  P.forEach(([r,c])=>L.push([ms,()=>{_.F.at(r,c);CROSS.forEach(([a,b])=>{const i=r+a,j=c+b;if(i<0||j<0||i>=M.R||j>=M.C)return;
    if(HF_A[i][j]){M.cls(i,j,"on",false);M.cls(i,j,"d")}else if(!prev[i][j])M.cls(i,j,"a")})}]));
  L.push([SPD(900),()=>{_.F.hide();paintHF(M,X,prev)}]);return L}
function hfStep(s,k){const last=k===HF.length-1,K=bnD(k),K1=bnD(k-1);
  if(k===0)return{scene:"hf",k:0,fx:(svg,_)=>{_.F.hide();paintHF(_.HM,s.X,HF_A.map(r=>r.map(()=>0)));$$(svg,"#hf-t").textContent="k = 0: X₀";$$(svg,"#hf-t2").textContent="one seed point inside the hole (row 5, column 5)"},
    en:"Hole filling, step zero. We start with an array X zero of the same size as A, with every cell set to 0. Only one seed point inside the hole is set to 1, shown in yellow. The blue cells are the boundary A.",
    bn:"হোল ফিলিং, ধাপ ০। A-এর সমান মাপের একটা অ্যারে X শূন্য নিই, সব ঘর 0। শুধু হোলের ভেতরের একটা বীজ পয়েন্টে 1 বসানো হলো, হলুদ রঙে। নীল ঘরগুলো সীমানা A।"};
  return{scene:"hf",k:0,fx:(svg,_)=>{_.F.hide();paintHF(_.HM,s.prev,null);$$(svg,"#hf-t").textContent=`k = ${k}: X${sub(k)} = (X${sub(k-1)} ⊕ B) ∩ Aᶜ`;
      $$(svg,"#hf-t2").textContent="placing B on every filled cell of X"+sub(k-1)+" …";
      const L=hfSweep(_,s.X,s.prev);L.push([SPD(200),()=>{$$(svg,"#hf-t2").textContent=last?`no new cell: X${sub(k)} = X${sub(k-1)} → stop`:`+${pl(s.add,"new cell")} · ${s.blk} cut by ∩ Aᶜ`}]);return anim(L)},
    en:last?`Step ${k}. B is placed on every filled cell again, but every cell it reaches is either already filled or on the boundary, so ${s.blk} cells are cut away and no new cell is filled. X ${k} equals X ${k-1}, so the algorithm stops. The green region is the filled hole.`
      :`Step ${k}. First, dilation: the cross-shaped B is placed on every filled cell of X ${k-1}, one by one, so the filled region spreads one cell up, down, left and right. Then, intersection with A complement: `+(s.blk?`${s.blk} cell${s.blk>1?"s":""} that land on the boundary are cut away, shown in red. `:"no cell lands on the boundary yet, so nothing is cut away. ")+(s.add===1?"1 new cell is filled, shown in yellow.":`${s.add} new cells are filled, shown in yellow.`),
    bn:last?`ধাপ ${K}। আবার প্রতিটা ভরা ঘরে B বসানো হলো, কিন্তু যেখানে পৌঁছায় সেটা হয় আগেই ভরা, নয়তো সীমানা, তাই ${bnD(s.blk)} টি ঘর কেটে বাদ গেল আর কোনো নতুন ঘর ভরল না। X ${K} আর X ${K1} সমান, তাই অ্যালগরিদম শেষ। সবুজ অংশটাই ভরা হোল।`
      :`ধাপ ${K}। প্রথমে ডাইলেশন: ক্রস আকারের B-কে X ${K1}-এর প্রতিটা ভরা ঘরে একে একে বসানো হয়, ফলে ভরা অংশ উপরে, নিচে, ডানে, বামে এক ঘর ছড়ায়। তারপর A কমপ্লিমেন্টের সাথে ইন্টারসেকশন: `+(s.blk?`সীমানার উপর পড়া ${bnD(s.blk)} টি ঘর কেটে বাদ দেওয়া হলো, লাল রঙে। `:"এখনো কোনো ঘর সীমানায় পড়েনি, তাই কিছু বাদ যায়নি। ")+`নতুন ${bnD(s.add)} টি ঘর ভরল, হলুদ রঙে।`}}

/* ---- connected components (slides 45–50): the lecture's 8×8 input, seed at row 5, column 3 ---- */
const CC_A=[[0,0,0,0,0,0,1,1],[0,0,0,0,0,0,1,1],[0,1,1,1,1,0,0,0],[0,1,1,1,0,1,1,0],[0,1,1,1,1,1,0,0],[0,1,1,0,1,1,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]];
const CC=(()=>{let X=CC_A.map(r=>r.map(()=>0));X[4][2]=1;const out=[{X}];
  for(;;){const D=gDilate(X,SQ),N=AND(D,CC_A),add=cnt(N)-cnt(X);out.push({prev:X,D,X:N,add,dc:cnt(D),out:cnt(MINUS(D,CC_A))});if(!add)break;X=N}
  return out})();
function gridCC(M,X,cls){M.clear("on","a","c","c2","d","w","b");for(let r=0;r<8;r++)for(let c=0;c<8;c++){M.set(r,c,X[r][c]);const k=cls(r,c);if(k)k.split(" ").forEach(q=>M.cls(r,c,q))}}
function ccReset(svg,_,k){_.K.el.style.opacity=0;_.AM.clear("b");$$(svg,"#cc-ld").textContent=k?`X${sub(k-1)} ⊕ B`:"X_{k−1} ⊕ B";$$(svg,"#cc-lx").textContent=`X${sub(k?k-1:0)}`}
function ccSteps(s,k){const K=bnD(k),K1=bnD(k-1);
  if(k===0)return[{k:0,fx:(svg,_)=>{ccReset(svg,_,0);gridCC(_.DM,s.X.map(r=>r.map(()=>0)),()=>"");gridCC(_.XM,s.X,(r,c)=>s.X[r][c]?"c c2":"");
      $$(svg,"#cc-t").textContent="k = 0: X₀";$$(svg,"#cc-t2").textContent="seed 1 at row 5, column 3 (slide 46)"},
    en:"Start. We take an eight by eight array of zeros, the same size as A. Only row five, column three gets the seed value 1, a point we know lies in the component. The structuring element B is a three by three square of ones.",
    bn:"শুরু। A-এর সমান মাপের একটা আট বাই আট অ্যারে নিই, সব ঘর শূন্য। শুধু সারি পাঁচ, কলাম তিনে বীজ হিসেবে 1 বসানো হলো, যেটা আমরা জানি কম্পোনেন্টের ভেতরে আছে। B হলো তিন বাই তিন, সব 1।"}];
  const last=!s.add,P=ones(s.prev);
  const a={k:0,fx:(svg,_)=>{ccReset(svg,_,k);gridCC(_.XM,s.prev,(r,c)=>s.prev[r][c]?"c":"");gridCC(_.DM,s.prev,(r,c)=>s.prev[r][c]?"c":"");
      $$(svg,"#cc-t").textContent=`k = ${k}a: dilation X${sub(k-1)} ⊕ B`;$$(svg,"#cc-t2").textContent="";
      const ms=SPD(Math.max(250,Math.min(900,5000/P.length)));const L=[[SPD(500),()=>{}]];
      P.forEach(([r,c],n)=>L.push([ms,()=>{_.K.el.style.opacity=1;_.K.at(r-1,c-1);$$(svg,"#cc-t2").textContent=`B centred on the 1 at row ${r+1}, column ${c+1} (${n+1} of ${P.length})`;
        for(let i=r-1;i<=r+1;i++)for(let j=c-1;j<=c+1;j++){if(i<0||j<0||i>7||j>7||s.prev[i][j])continue;_.DM.set(i,j,1);_.DM.cls(i,j,"a")}}]));
      L.push([SPD(900),()=>{_.K.el.style.opacity=0;$$(svg,"#cc-t2").textContent=`${s.dc} cells are 1 after dilation · 0 in A: ${s.out}`}]);return anim(L)},
    en:`Step ${k}, part one: dilation. We place the three by three B on every 1 in X ${k-1}, one at a time. Every cell it covers becomes 1, ${s.dc} cells in total, shown in yellow. `+(s.out===1?"1 of these cells is 0 in A, so it will be removed in the next part.":s.out?`${s.out} of these cells are 0 in A, so they will be removed in the next part.`:"All of them are 1 in A."),
    bn:`ধাপ ${K}, প্রথম ভাগ, ডাইলেশন। X ${K1}-এর প্রতিটা 1-এর উপর তিন বাই তিন B একে একে বসানো হয়। যে ঘরগুলো ঢাকা পড়ে, সব 1 হলো, মোট ${bnD(s.dc)} টি, হলুদ রঙে। `+(s.out?`এর মধ্যে ${bnD(s.out)} টি ঘর A-তে শূন্য, পরের ভাগে এগুলো বাদ যাবে।`:"এগুলোর সবই A-তে 1।")};
  const b={k:0,fx:(svg,_)=>{ccReset(svg,_,k);gridCC(_.DM,s.D,(r,c)=>s.D[r][c]?"a":"");gridCC(_.XM,s.prev,(r,c)=>s.prev[r][c]?"c":"");
      $$(svg,"#cc-t").textContent=`k = ${k}b: X${sub(k)} = (X${sub(k-1)} ⊕ B) ∩ A`;$$(svg,"#cc-t2").textContent="";
      return anim([[SPD(900),()=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(s.D[r][c]&&!CC_A[r][c]){_.DM.cls(r,c,"a",false);_.DM.cls(r,c,"d")}$$(svg,"#cc-t2").textContent=`red: 0 in A, removed (${s.out})`}],
        [SPD(1300),()=>{$$(svg,"#cc-lx").textContent=`X${sub(k)}`;gridCC(_.XM,s.X,(r,c)=>s.X[r][c]?(s.prev[r][c]?"c":"c c2"):"");
          $$(svg,"#cc-t2").textContent=last?`no new cells: X${sub(k)} = X${sub(k-1)} → stop`:`+${pl(s.add,"new cell")} (bright) · X${sub(k)} ≠ X${sub(k-1)} → continue`;
          if(last)[[0,6],[0,7],[1,6],[1,7]].forEach(([r,c])=>_.AM.cls(r,c,"b"))}]])},
    en:last?`Step ${k}, part two. Keeping only the cells that are 1 in both the yellow region and A adds no new cells. X ${k} equals X ${k-1}, so the algorithm stops. The green region is the connected component that contains the seed. The two by two block at the top right, shown in blue, is also 1 in A, but it is a separate component, so it is not captured.`
      :`Step ${k}, part two: intersection with A. We keep a 1 only where both the yellow region and A are 1, so the red cells are dropped. ${s.add===1?"1 new cell is":s.add+" new cells are"} added in this step, shown in bright green. X ${k} is not equal to X ${k-1}, so we continue.`,
    bn:last?`ধাপ ${K}, দ্বিতীয় ভাগ। হলুদ অংশ আর A দুটোতেই যেখানে 1, শুধু সেগুলো রাখলে নতুন কোনো ঘর যোগ হয় না। X ${K} আর X ${K1} সমান, তাই অ্যালগরিদম থামলো। সবুজ অংশটাই বীজের কানেক্টেড কম্পোনেন্ট। উপরে ডানের দুই বাই দুই অংশটা, নীল রঙে, A-তে 1 হলেও আলাদা কম্পোনেন্ট, তাই ধরা পড়েনি।`
      :`ধাপ ${K}, দ্বিতীয় ভাগ, ইন্টারসেকশন। হলুদ অংশ আর A, দুটোতেই যেখানে 1, শুধু সেখানে 1 রাখা হলো, তাই লাল ঘরগুলো বাদ গেল। এই ধাপে ${bnD(s.add)} টি নতুন ঘর যোগ হলো, উজ্জ্বল সবুজ রঙে। X ${K} আর X ${K1} এক নয়, তাই চলবে।`};
  return[a,b]}

/* ---- thinning and thickening (slides 54–64): the slide 55 image, each SE repeated until it changes nothing ---- */
const TSTR=["0 0 0 X 1 X 1 1 1","0 X 1 0 1 1 0 X 1","1 1 X 1 1 0 X 0 0","1 1 1 X 1 X 0 0 0","X 1 1 0 1 1 0 0 X","X 0 0 1 1 0 1 1 X","1 X 0 1 1 0 1 X 0","0 0 X 0 1 1 X 1 1"].map(s=>{const v=s.split(" ");return[v.slice(0,3),v.slice(3,6),v.slice(6,9)]});
const TH=TSTR.map(t=>t.map(r=>r.map(v=>v==="X"?"X":+v)));
const TK=TH.map(t=>t.map((r,i)=>r.map((v,j)=>i===1&&j===1?0:v)));
const TA=[[0,0,0,0,0,0,1,1],[1,0,0,0,0,0,1,1],[1,1,1,1,1,0,0,0],[1,1,1,1,0,1,1,0],[1,1,1,1,1,1,0,0],[1,1,1,0,1,1,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]];
function ttRun(SE,val){let img=TA.map(r=>r.slice()),total=0;const out=[];
  for(let s=0;s<8;s++)for(let pass=1;;pass++){const h=hitTemplate(img,SE[s]),M=ones(h).filter(([i,j])=>img[i][j]!==val);const after=img.map(r=>r.slice());M.forEach(([i,j])=>after[i][j]=val);total+=M.length;
    out.push({s,pass,before:img,after,M,total});img=after;if(!M.length)break}
  out[out.length-1].last=true;return out}
const TT={thin:ttRun(TH,0),thick:ttRun(TK,1)};
function paintT(M,img,mark){for(let r=0;r<8;r++)for(let c=0;c<8;c++){M.set(r,c,img[r][c]);["w","a","c","d"].forEach(k=>M.cls(r,c,k,false));const k=mark&&mark[r*8+c];if(k)M.cls(r,c,k);else if(img[r][c])M.cls(r,c,"w")}}
function ttPanel(svg,_,mode,s,done){const SE=mode==="thin"?TH:TK,B=SE[Math.min(s,7)];for(let a=0;a<3;a++)for(let b=0;b<3;b++){_.cur.set(a,b,B[a][b]);_.cur.cls(a,b,"b",B[a][b]===1);_.cur.cls(a,b,"k",B[a][b]===0)}
  _.F.set(B);$$(svg,"#th-lb").textContent=`B${Math.min(s,7)+1} (${mode==="thin"?"thinning":"thickening"})`;
  _.strip.forEach((t,n)=>{t.classList.toggle("am",n===s&&!done);t.classList.toggle("dim",n<s||done)})}
function ttStart(mode){const thin=mode==="thin";return{scene:"run",k:0,fx:(svg,_)=>{_.F.hide();paintT(_.M,TA);ttPanel(svg,_,mode,0,false);
    $$(svg,"#th-t").textContent=thin?"Thinning: start":"Thickening: start";$$(svg,"#th-pos").textContent="input A (slide 55), 8 × 8";$$(svg,"#th-n").textContent=""},
  en:thin?"Thinning, step by step. The input A is the eight by eight image from the slides. Each structuring element, B1 to B8, is placed over every pixel of the image, shown by the yellow frame. X means don't care. Where an element matches completely, the centre pixel becomes 0. Each element is applied again and again until it changes nothing, and then we move on to the next one."
    :"Thickening, step by step, on the same image A. In B1 to B8 the centre cell is now 0, and where an element matches completely, the centre pixel becomes 1. Everything else works the same way as thinning: each element scans every pixel, and is repeated until it changes nothing.",
  bn:thin?"থিনিং, ধাপে ধাপে। ইনপুট A হলো স্লাইডের আট বাই আট ইমেজ। প্রতিটা SE, B1 থেকে B8, ইমেজের প্রতিটা পিক্সেলের উপর বসিয়ে দেখা হবে, হলুদ ফ্রেমে। X মানে যেকোনো মান। পুরোপুরি মিললে মাঝের পিক্সেল 0 হবে। একটা SE বারবার লাগানো হয় যতক্ষণ না আর কিছু বদলায়, তারপর পরের SE।"
    :"থিকেনিং, ধাপে ধাপে, একই ইমেজ A-তে। এবার B1 থেকে B8-এর মাঝের ঘর 0, আর পুরোপুরি মিললে মাঝের পিক্সেল 1 হয়। বাকি নিয়ম থিনিংয়ের মতো: প্রতিটা SE প্রতিটা পিক্সেল স্ক্যান করে, আর বারবার লাগে যতক্ষণ না আর কিছু বদলায়।"}}
function ttStep(o,mode){const thin=mode==="thin",n=o.s+1,m=o.M.length,p=o.pass,first=n===1&&p===1,v=thin?0:1,hit=new Set(o.M.map(([i,j])=>i*8+j));
  const endEn=o.last?` All eight elements have been applied, and ${o.total} pixels were changed to ${v} in total. This is the ${thin?"thinned":"thickened"} image.`:` Move on to B${n+1}.`;
  const endBn=o.last?` আটটা SE-ই লাগানো হলো, মোট ${bnD(o.total)} টি পিক্সেল ${v} হয়েছে। এটাই ${thin?"থিন করা":"থিক করা"} ইমেজ।`:` এবার B${n+1}।`;
  const col=thin?{en:"red",bn:"লাল"}:{en:"green",bn:"সবুজ"};
  return{scene:"run",k:0,fx:(svg,_)=>{_.F.hide();paintT(_.M,o.before);ttPanel(svg,_,mode,o.s,false);
      $$(svg,"#th-t").textContent=`${thin?"Thinning":"Thickening"} · B${n} · pass ${p}`;$$(svg,"#th-pos").textContent="";$$(svg,"#th-n").textContent=`pixels changed so far: ${o.total-m}`;
      const mark={},L=[[SPD(500),()=>{}]],ms=SPD(85);
      for(let r=0;r<8;r++)for(let c=0;c<8;c++){const h=hit.has(r*8+c);L.push([ms,()=>{_.F.at(r,c);_.F.hit(h);$$(svg,"#th-pos").textContent=`row ${r+1}, column ${c+1}`+(h?": complete match!":"");if(h){mark[r*8+c]="a";paintT(_.M,o.before,mark)}}]);if(h)L.push([SPD(650),()=>{}])}
      L.push([SPD(500),()=>{_.F.hide();$$(svg,"#th-pos").textContent=m?`${m} complete match${m>1?"es":""} (yellow)`:"no complete match: no change"}]);
      if(m)L.push([SPD(1000),()=>{const mk={};o.M.forEach(([i,j])=>mk[i*8+j]=thin?"d":"c");paintT(_.M,o.after,mk);$$(svg,"#th-pos").textContent=`centre pixels set to ${v} (${col.en})`;$$(svg,"#th-n").textContent=`pixels changed so far: ${o.total}`}]);
      if(o.last)L.push([SPD(600),()=>ttPanel(svg,_,mode,8,true)]);
      return anim(L)},
    en:m?(first?`B${n}, pass ${p}. The yellow frame places B${n} on every pixel, row by row, using pixel replication at the borders. It finds ${m} complete match${m>1?"es":""}, marked in yellow. The centre pixel of each match becomes ${v}, shown in ${col.en}. Then B${n} is applied again to the new image.`
        :`B${n}, pass ${p}. The scan finds ${m} complete match${m>1?"es":""}. ${m>1?"Their centre pixels become":"Its centre pixel becomes"} ${v}, shown in ${col.en}, so B${n} is applied again.`)
      :(p===1?`B${n}. The scan finds no complete match anywhere, so nothing changes.`:`B${n}, pass ${p}. No more matches, so B${n} changes nothing now and is finished.`)+endEn,
    bn:m?(first?`B${n}, পাস ${bnD(p)}। হলুদ ফ্রেম B${n}-কে বাঁ উপর থেকে সারি ধরে প্রতিটা পিক্সেলের উপর বসায়, কিনারায় পিক্সেল রেপ্লিকেশন। মোট ${bnD(m)} টি জায়গায় পুরোপুরি মিলেছে, হলুদ রঙে। প্রতিটার মাঝের পিক্সেল ${v} হলো, ${col.bn} রঙে। তারপর নতুন ইমেজে B${n} আবার লাগানো হবে।`
        :`B${n}, পাস ${bnD(p)}। স্ক্যানে ${bnD(m)} টি পুরো মিল পাওয়া গেল। মাঝের পিক্সেল ${v} হলো, ${col.bn} রঙে, তাই B${n} আবার লাগানো হবে।`)
      :(p===1?`B${n}। ইমেজের কোথাও পুরো মিল নেই, তাই কিছু বদলালো না।`:`B${n}, পাস ${bnD(p)}। আর কোনো মিল নেই, তাই B${n} শেষ।`)+endBn}}
/* ---- chapters 1–6: the SE placed pixel by pixel (detailed animations) ---- */
const under=(A,B,r,c)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(B[i][j]===1){const rr=r+i-1,cc=c+j-1;o.push([rr,cc,rr>=0&&cc>=0&&rr<A.length&&cc<A[0].length?A[rr][cc]:0])}return o};
const fitAt=(A,B,r,c)=>under(A,B,r,c).every(x=>x[2]===1),hitAt=(A,B,r,c)=>under(A,B,r,c).some(x=>x[2]===1);
/* check one position cell by cell: green where the SE lands on a 1, red where it lands on a 0 */
function checkAt(L,M,A,F,B,r,c,say,mode){const U=under(A,B,r,c),n=U.filter(x=>x[2]).length,ok=mode==="erode"?n===U.length:n>0;
  L.push([SPD(1000),()=>{M.clear("c","d");F.hit(false);F.at(r,c);say(`SE centred on row ${r+1}, column ${c+1}: check each of its ${U.length} cells`)}]);
  U.forEach(([rr,cc,v])=>L.push([SPD(520),()=>{if(rr>=0&&cc>=0&&rr<M.R&&cc<M.C)M.cls(rr,cc,v?"c":"d")}]));
  L.push([SPD(1700),()=>{F.hit(ok);say(mode==="erode"?(ok?`all ${U.length} cells are 1: B fits → output 1`:`${U.length-n} of ${U.length} cells are 0: B does not fit → output 0`):(ok?`${n} cell${n>1?"s":""} of B land on A: B touches A → output 1`:"no cell of B lands on A → output 0"))}]);return ok}
/* slide the SE over every position (or a box of positions) and write the result into O */
function sweep(L,M,O,A,B,F,mode,say,ms,box){const R=A.length,C=A[0].length,[r0,r1,c0,c1]=box||[0,R-1,0,C-1];
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)L.push([SPD(ms),()=>{M.clear("c","d");const v=mode==="erode"?fitAt(A,B,r,c):hitAt(A,B,r,c);F.at(r,c);F.hit(v);if(v)O.cls(r,c,"w");
    if(say)say(`row ${r+1}, column ${c+1}: `+(mode==="erode"?(v?"B fits → 1":"B does not fit → 0"):(v?"B touches A → 1":"no overlap → 0")))}]);
  L.push([SPD(800),()=>{F.hide();M.clear("c","d");if(say)say(mode==="erode"?"done: the white pixels are where B fits inside A":"done: the white pixels are where B touches A")}]);return L}
/* chapter 4: duality on numbers */
const DU_A=parse(`0 0 0 0 0 0 0
0 1 1 1 1 0 0
0 1 1 1 1 1 0
0 1 1 1 1 1 0
0 1 1 1 0 0 0
0 0 1 1 0 0 0
0 0 0 0 0 0 0`);
/* chapter 5: opening removes the bridge, the spur and the lone pixel; closing fills the hole and the gap */
const OP_A=parse(`0 0 0 0 0 0 0 0 0 0
0 1 1 1 1 0 0 0 0 0
0 1 1 1 1 0 0 0 1 0
0 1 1 1 1 1 1 1 1 0
0 1 1 1 1 0 0 0 0 0
0 0 0 0 0 0 0 0 0 0
0 1 0 0 0 1 1 1 0 0
0 0 0 0 0 1 1 1 0 0
0 0 0 0 0 1 1 1 0 0`);
const CL_A=parse(`0 0 0 0 0 0 0 0 0 0
0 1 1 1 1 0 1 1 1 0
0 1 0 1 1 0 1 1 1 0
0 1 1 1 1 0 1 1 1 0
0 1 1 1 1 0 1 1 1 0
0 1 1 1 1 0 1 1 1 0
0 0 0 0 0 0 0 0 0 0`);
/* chapter 6: hit-or-miss template for an isolated point */
const HM_T=[[0,0,0],[0,1,0],[0,0,0]];
lecture({id:"l12",no:"12",title:{en:"Morphological Image Processing",bn:"মরফোলজিক্যাল ইমেজ প্রসেসিং"},book:{en:"Ch. 9 · Morphological Image Processing",bn:"চ্যাপ্টার ৯ · মরফোলজিক্যাল ইমেজ প্রসেসিং"},
chapters:[
/* 1 */
{id:"intro",slides:"2–9",title:{en:"Sets, reflection, translation and structuring elements",bn:"সেট, রিফ্লেকশন, ট্রান্সলেশন ও স্ট্রাকচারিং এলিমেন্ট"},
svg:`<g data-scene="set"><g data-s="0"><g id="in-a"></g><text class="sm" x="430" y="140">Morphology: the study of form and structure.</text><text class="sm" x="430" y="170">Here it extracts components that describe shape:</text><text class="sm" x="430" y="196">boundaries, skeletons, the convex hull.</text>
  <text class="sm am" x="430" y="250">The set of white pixels is a complete</text><text class="sm am" x="430" y="276">morphological description of the object.</text></g></g>
<g data-scene="rt"><g data-s="0"><line class="axis" x1="400" y1="40" x2="400" y2="420"/><line class="axis" x1="60" y1="230" x2="740" y2="230"/><circle cx="400" cy="230" r="5" class="node"/><text class="xs dim" x="408" y="250">origin</text>
  <g id="rt-b"></g><text id="rt-t" class="mono lg am" x="60" y="70"></text><text id="rt-t2" class="sm dim" x="60" y="98"></text><text id="rt-t3" class="mono sm" x="60" y="410"></text></g></g>
<g data-scene="se"><g data-s="0"><g id="se-g"></g><text class="c dim sm" x="400" y="400">SEs are padded with background (gray) to form rectangular arrays · dot = origin</text></g></g>
<g data-scene="pl"><g data-s="0"><g id="pl-a"></g><g id="pl-f"></g><g id="pl-b"></g><text class="mono am" x="430" y="100">probe A with B: place B's origin on a pixel</text><text id="pl-t" class="sm" x="430" y="330"></text><text id="pl-t2" class="sm am" x="430" y="360"></text></g></g>`,
init(svg,_){const A=parse(`0 0 0 0 0 0 0 0 0 0
0 0 1 1 1 0 0 0 0 0
0 1 1 1 1 1 0 0 0 0
0 1 1 1 1 1 1 1 0 0
0 0 1 1 1 1 1 1 0 0
0 0 0 1 1 1 1 0 0 0
0 0 0 0 1 1 0 0 0 0
0 0 0 0 0 0 0 0 0 0`);const m=mat($$(svg,"#in-a"),{x:40,y:80,cs:36,data:A,notext:1});showBin(m,A);_.IA=A;
  _.rtg=$$(svg,"#rt-b");_.pB=[[0,0],[1,0],[1,1],[2,1]];_.z=[-5,-3];
  _.X=x=>400+x*40;_.Y=y=>230-y*40;_.m=v=>String(v||0).replace("-","−");
  _.dot=(x,y,col,lab)=>{const q=el(_.rtg,"g",{style:"transition:opacity .5s"});el(q,"circle",{cx:_.X(x),cy:_.Y(y),r:9,style:`fill:${col}`});txt(q,_.X(x)+12,_.Y(y)-12,lab,"xs mono");return q};
  _.rtReset=svg=>{_.rtg.innerHTML="";["#rt-t","#rt-t2","#rt-t3"].forEach(q=>$$(svg,q).textContent="");_.pB.forEach(([x,y])=>_.dot(x,y,"#7FA8FF",`(${x}, ${y})`))};
  const g=$$(svg,"#se-g");const E=[[[0,1,0],[1,1,1],[0,1,0]],[[1,1,1],[1,1,1],[1,1,1]],[[1,1,1,1,1]],[[0,0,1],[0,1,0],[1,0,0]]];let x=60;
  E.forEach(e=>{const M=mat(g,{x,y:140,cs:38,data:e,notext:1});e.forEach((r,i)=>r.forEach((v,j)=>M.cls(i,j,v?"b":"on")));const R=e.length,C=e[0].length;el(g,"circle",{cx:x+(C>>1)*38+19,cy:140+(R>>1)*38+19,r:5,class:"node",style:"fill:#0B1420"});x+=C*38+50});
  _.PM=mat($$(svg,"#pl-a"),{x:40,y:80,cs:36,data:A,notext:1,label:"image A"});showBin(_.PM,A,"on");_.PF=seFrame($$(svg,"#pl-f"),_.PM,CR,false);
  const b=mat($$(svg,"#pl-b"),{x:430,y:150,cs:34,data:CR,notext:1});CR.forEach((r,i)=>r.forEach((v,j)=>b.cls(i,j,v?"b":"k")));el($$(svg,"#pl-b"),"circle",{cx:430+51,cy:150+51,r:5,class:"node",style:"fill:#0B1420"});txt($$(svg,"#pl-b"),550,205,"B: 3 × 3 cross, origin at the centre","sm dim")},
steps:[
 {scene:"set",k:0,en:"Morphology is a branch of biology dealing with form and structure. In image processing, mathematical morphology extracts image components useful for describing region shape, such as boundaries, skeletons and the convex hull. It is also used for pre- and post-processing, especially in segmentation. It uses set theory: the set of white pixels in a binary image fully describes the object.",
   bn:"মরফোলজি জীববিজ্ঞানের একটি শাখা যা গঠন ও আকৃতি নিয়ে কাজ করে। ইমেজ প্রসেসিংয়ে গাণিতিক মরফোলজি এমন অংশ বের করে যা অঞ্চলের আকৃতি বর্ণনায় কাজে লাগে, যেমন বাউন্ডারি, স্কেলেটন ও কনভেক্স হাল। প্রিপ্রসেসিং ও পোস্টপ্রসেসিংয়েও এটি ব্যবহৃত হয়, বিশেষ করে সেগমেন্টেশনে। এটি সেট তত্ত্ব ব্যবহার করে: বাইনারি ইমেজের সাদা পিক্সেলের সেট বস্তুটিকে পুরোপুরি বর্ণনা করে।"},
 {scene:"rt",k:0,fx:(svg,_)=>{_.rtReset(svg);$$(svg,"#rt-t").textContent="B̂ = { w | w = −b, b ∈ B }";$$(svg,"#rt-t2").textContent="reflection: every point mirrored through the origin";const L=[[SPD(1000),()=>$$(svg,"#rt-t3").textContent="B = {(0, 0), (1, 0), (1, 1), (2, 1)}"]];
   _.pB.forEach(([x,y])=>L.push([SPD(1600),()=>{el(_.rtg,"line",{x1:_.X(x),y1:_.Y(y),x2:_.X(-x),y2:_.Y(-y),style:"stroke:#F2A93B;stroke-width:1.5;stroke-dasharray:5 4"});_.dot(-x,-y,"#F2A93B",`(${_.m(-x)}, ${_.m(-y)})`);$$(svg,"#rt-t3").textContent=`b = (${x}, ${y})  →  −b = (${_.m(-x)}, ${_.m(-y)})`}]));
   L.push([SPD(900),()=>$$(svg,"#rt-t3").textContent="B̂ = {(0, 0), (−1, 0), (−1, −1), (−2, −1)}"]);return anim(L)},
   en:"Two basic set operations are used. The reflection of a set B, written B hat, replaces every point b by minus b, so the set is mirrored through its origin. Here B has four points: 0 0, 1 0, 1 1 and 2 1. Watch each one cross the origin: 1 0 goes to minus 1 0, 1 1 goes to minus 1 minus 1, and 2 1 goes to minus 2 minus 1. The origin itself stays where it is.",
   bn:"দুটি মৌলিক সেট অপারেশন ব্যবহৃত হয়। সেট B-এর রিফ্লেকশন, যা B হ্যাট লেখা হয়, প্রতিটি বিন্দু b-কে বিয়োগ b দিয়ে বদলায়, ফলে সেটটি তার মূলবিন্দুর সাপেক্ষে প্রতিফলিত হয়। এখানে B-তে চারটি বিন্দু: ০ ০, ১ ০, ১ ১ এবং ২ ১। প্রতিটি বিন্দু মূলবিন্দু পেরিয়ে যায়: ১ ০ যায় বিয়োগ ১ ০-তে, ১ ১ যায় বিয়োগ ১ বিয়োগ ১-এ, আর ২ ১ যায় বিয়োগ ২ বিয়োগ ১-এ। মূলবিন্দু নিজে যেখানে ছিল সেখানেই থাকে।"},
 {scene:"rt",k:0,fx:(svg,_)=>{_.rtReset(svg);const [zx,zy]=_.z;$$(svg,"#rt-t").textContent="(B)z = { c | c = b + z, b ∈ B }";$$(svg,"#rt-t2").textContent=`translation: every point shifted by z = (${_.m(zx)}, ${_.m(zy)})`;const L=[[SPD(1000),()=>{}]];
   _.pB.forEach(([x,y])=>L.push([SPD(1600),()=>{arrow(_.rtg,_.X(x),_.Y(y),_.X(x+zx)+8,_.Y(y+zy)-6,"arrw");_.dot(x+zx,y+zy,"#4CC489",`(${_.m(x+zx)}, ${_.m(y+zy)})`);$$(svg,"#rt-t3").textContent=`(${x}, ${y}) + (${_.m(zx)}, ${_.m(zy)}) = (${_.m(x+zx)}, ${_.m(y+zy)})`}]));
   L.push([SPD(900),()=>$$(svg,"#rt-t3").textContent="same shape, new place"]);return anim(L)},
   en:"The translation of B by a point z, written B sub z, adds z to every point, so the whole set shifts. Here z is minus 5, minus 3. So 0 0 moves to minus 5 minus 3, 1 0 moves to minus 4 minus 3, 1 1 to minus 4 minus 2, and 2 1 to minus 3 minus 2. The shape does not change, only its position.",
   bn:"একটি বিন্দু z দিয়ে B-এর ট্রান্সলেশন, যা B সাব z লেখা হয়, প্রতিটি বিন্দুর সাথে z যোগ করে, ফলে পুরো সেটটি সরে যায়। এখানে z হলো বিয়োগ ৫, বিয়োগ ৩। তাই ০ ০ সরে যায় বিয়োগ ৫ বিয়োগ ৩-এ, ১ ০ যায় বিয়োগ ৪ বিয়োগ ৩-এ, ১ ১ যায় বিয়োগ ৪ বিয়োগ ২-এ, আর ২ ১ যায় বিয়োগ ৩ বিয়োগ ২-এ। আকৃতি বদলায় না, শুধু অবস্থান বদলায়।"},
 {scene:"se",k:0,en:"Reflection and translation are used with structuring elements, or SEs: small sets used to probe an image for properties of interest, similar to spatial filter masks. Each SE has an origin, shown by the dot. For images, SEs must be rectangular arrays, so they are padded with the smallest number of background elements.",
   bn:"রিফ্লেকশন ও ট্রান্সলেশন ব্যবহৃত হয় স্ট্রাকচারিং এলিমেন্ট বা SE-এর সাথে: ছোট সেট, যা দিয়ে ইমেজে আগ্রহের বৈশিষ্ট্য খোঁজা হয়, অনেকটা স্পেশাল ফিল্টার মাস্কের মতো। প্রতিটি SE-এর একটি মূলবিন্দু থাকে, যা বিন্দু দিয়ে দেখানো। ইমেজের জন্য SE অবশ্যই আয়তাকার অ্যারে হতে হয়, তাই সবচেয়ে কম সংখ্যক ব্যাকগ্রাউন্ড এলিমেন্ট দিয়ে প্যাড করা হয়।"},
 {scene:"pl",k:0,fx:(svg,_)=>{_.PF.hide();_.PM.clear("c","d");$$(svg,"#pl-t").textContent="";$$(svg,"#pl-t2").textContent="";const L=[[SPD(700),()=>{}]];
   [[4,4,"inside the object"],[2,6,"on the edge"],[6,8,"outside the object"]].forEach(([r,c,where])=>{const U=under(_.IA,CR,r,c),n=U.filter(x=>x[2]).length;
     L.push([SPD(1300),()=>{_.PM.clear("c","d");_.PF.hit(false);_.PF.at(r,c);$$(svg,"#pl-t").textContent=`origin on row ${r+1}, column ${c+1}, ${where}`;$$(svg,"#pl-t2").textContent=""}]);
     U.forEach(([rr,cc,v])=>L.push([SPD(450),()=>_.PM.cls(rr,cc,v?"c":"d")]));
     L.push([SPD(1800),()=>{_.PF.hit(n===U.length);$$(svg,"#pl-t2").textContent=n===U.length?`all ${U.length} cells on A: B fits inside A`:n?`${n} of ${U.length} cells on A: B touches A but does not fit`:"no cell on A: B misses A completely"}])});
   L.push([SPD(800),()=>{_.PF.hide();_.PM.clear("c","d")}]);return anim(L)},
   en:"To use an SE, we place its origin on a pixel of the image and look at the pixels under it. Here B is a 3 by 3 cross. Inside the object, at row 5, column 5, all five cells of B land on the object: B fits inside A. On the edge, at row 3, column 7, only two of the five cells land on the object: B touches A but does not fit. Outside, at row 7, column 9, B misses A completely. Erosion asks whether B fits, and dilation asks whether B touches.",
   bn:"SE ব্যবহার করতে এর মূলবিন্দু ইমেজের একটি পিক্সেলের উপর বসিয়ে নিচের পিক্সেলগুলো দেখা হয়। এখানে B একটি ৩ বাই ৩ ক্রস। বস্তুর ভেতরে, সারি ৫, কলাম ৫-এ, B-এর পাঁচটি ঘরই বস্তুর উপর পড়ে: B পুরোপুরি A-এর ভেতরে এঁটে যায়। কিনারায়, সারি ৩, কলাম ৭-এ, পাঁচটির মধ্যে মাত্র দুটি ঘর বস্তুর উপর পড়ে: B A-কে ছোঁয়, কিন্তু এঁটে যায় না। বাইরে, সারি ৭, কলাম ৯-এ, B A-কে একদমই ছোঁয় না। ইরোশন জানতে চায় B এঁটে যায় কিনা, আর ডাইলেশন জানতে চায় B ছোঁয় কিনা।"}
],
points:[{en:"Reflection <b>B̂ = {w | w = −b}</b>; translation <b>(B)z = {b + z}</b>.",bn:"রিফ্লেকশন <b>B̂ = {w | w = −b}</b>; ট্রান্সলেশন <b>(B)z = {b + z}</b>।"},{en:"Structuring elements: small probe sets with an origin, padded to rectangular arrays.",bn:"স্ট্রাকচারিং এলিমেন্ট: মূলবিন্দুসহ ছোট সেট, আয়তাকার অ্যারেতে প্যাড করা।"}]},
/* 2 */
{id:"erosion",slides:"10–16",title:{en:"Erosion",bn:"ইরোশন"},
svg:`<g data-scene="g"><g data-s="0"><text class="mono am lg" x="40" y="44">A ⊖ B = { z | (B)z ⊆ A }</text><g id="er-a"></g><g id="er-o"></g><g id="er-k"></g><text id="er-t" class="sm" x="40" y="420"></text></g></g>
<g data-scene="im"><g data-s="0"><g id="er-i"></g></g></g>`,
init(svg,_){const A=parse(`0 0 0 0 0 0 0 0 0 0
0 1 1 1 1 0 0 0 0 0
0 1 1 1 1 0 0 1 0 0
0 1 1 1 1 1 1 1 1 0
0 1 1 1 1 0 0 1 0 0
0 0 0 0 0 0 0 0 0 0
0 0 1 1 1 0 1 1 0 0
0 0 1 1 1 0 1 1 0 0
0 0 1 1 1 0 0 0 0 0`);_.A=A;_.E=gErode(A,SQ);_.M=mat($$(svg,"#er-a"),{x:40,y:70,cs:34,data:A,notext:1,label:"A"});showBin(_.M,A,"on");_.F=seFrame($$(svg,"#er-k"),_.M,SQ,false);
  _.O=mat($$(svg,"#er-o"),{x:430,y:70,cs:34,data:A,notext:1,label:"A ⊖ B (B = 3 × 3 square)"});_.say=t=>$$(svg,"#er-t").textContent=t;
  const W=mk(128,128,(x,y)=>{if(Math.abs(x-.5)<.14&&Math.abs(y-.5)<.14)return 1;const pads=[[.12,.12],[.88,.12],[.12,.88],[.88,.88],[.5,.08],[.08,.5]];for(const[a,b]of pads)if(Math.abs(x-a)<.06&&Math.abs(y-b)<.06)return 1;
    for(const[a,b]of pads){const t=Math.max(0,Math.min(1,((x-a)*(.5-a)+(y-b)*(.5-b))/((.5-a)**2+(.5-b)**2)));if(Math.hypot(x-a-t*(.5-a),y-b-t*(.5-b))<.012)return 1}return 0});
  const g=$$(svg,"#er-i");[[0,"wire-bond mask"],[3,"3 × 3"],[9,"9 × 9"],[23,"23 × 23"]].forEach(([n,l],i)=>imgEl(g,30+i*190,90,170,170,l).show(n?morph(W,"erode",seImg(n)):W));
  txt(g,400,330,"thin lines vanish first, then the pads, then only the large centre remains","c dim sm")},
steps:[
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");_.O.clear("w");const L=[[SPD(600),()=>{}]];if(checkAt(L,_.M,_.A,_.F,SQ,2,2,_.say,"erode"))L.push([SPD(500),()=>_.O.cls(2,2,"w")]);checkAt(L,_.M,_.A,_.F,SQ,3,6,_.say,"erode");L.push([SPD(900),()=>{_.F.hide();_.M.clear("c","d")}]);return anim(L)},
   en:"Let's place the 3 by 3 square B on two pixels and check it cell by cell. At row 3, column 3, all nine cells under B are 1, shown in green. B fits inside A, so the output pixel is 1. At row 4, column 7, on the thin line, several cells under B are 0, shown in red. B does not fit, so the output pixel is 0.",
   bn:"চলো ৩ বাই ৩ বর্গ B-কে দুটি পিক্সেলে বসিয়ে ঘর ধরে ধরে দেখি। সারি ৩, কলাম ৩-এ B-এর নিচের নয়টি ঘরই 1, সবুজ রঙে। B A-এর ভেতরে এঁটে যায়, তাই আউটপুট পিক্সেল 1। সারি ৪, কলাম ৭-এ, সরু রেখার উপর, B-এর নিচের কয়েকটি ঘর 0, লাল রঙে। B এঁটে যায় না, তাই আউটপুট পিক্সেল 0।"},
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");_.O.clear("w");return anim(sweep([[SPD(600),()=>{}]],_.M,_.O,_.A,SQ,_.F,"erode",_.say,330,[1,7,1,8]))},
   en:"Erosion of A by B is the set of all points z such that B, translated by z, is contained in A. In other words, place the structuring element at every pixel. If it fits completely inside the object, the pixel is kept. Otherwise it is removed. Watch B visit every pixel: the frame turns green where it fits, and that pixel becomes white in the output.",
   bn:"B দিয়ে A-এর ইরোশন হলো এমন সব বিন্দু z-এর সেট, যেখানে z দিয়ে সরানো B পুরোপুরি A-এর ভেতরে থাকে। অর্থাৎ স্ট্রাকচারিং এলিমেন্টকে প্রতিটি পিক্সেলে বসাও। যদি এটি পুরোপুরি বস্তুর ভেতরে এঁটে যায়, পিক্সেলটি থাকে। না হলে বাদ যায়। দেখো, B প্রতিটি পিক্সেলে যায়: যেখানে এঁটে যায় সেখানে ফ্রেম সবুজ হয়, আর আউটপুটে সেই পিক্সেল সাদা হয়।"},
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");showBin(_.O,_.E);_.say("thin parts and small objects disappear; the object shrinks")},
   en:"Erosion shrinks, or thins, objects. Details smaller than the structuring element, like the thin line and the small blocks here, are removed completely. It acts as a morphological filter.",
   bn:"ইরোশন বস্তুকে ছোট বা সরু করে। স্ট্রাকচারিং এলিমেন্টের চেয়ে ছোট খুঁটিনাটি, যেমন এখানে সরু রেখা ও ছোট ব্লকগুলো, পুরোপুরি মুছে যায়। এটি একটি মরফোলজিক্যাল ফিল্টার হিসেবে কাজ করে।"},
 {scene:"im",k:0,en:"Erosion can remove unwanted components. In this wire-bond mask, we want to remove the lines connecting the centre to the pads. A small square removes the thin lines. A bigger one also removes the pads. A very large one leaves only the centre region. The slides use 11, 15 and 45 pixel squares on a 486 by 486 image.",
   bn:"ইরোশন দিয়ে অনাকাঙ্ক্ষিত অংশ সরানো যায়। এই ওয়্যার-বন্ড মাস্কে আমরা মাঝখান থেকে প্যাড পর্যন্ত সংযোগকারী রেখাগুলো সরাতে চাই। ছোট বর্গ সরু রেখাগুলো সরিয়ে দেয়। বড় বর্গ প্যাডগুলোও সরায়। খুব বড় বর্গ শুধু মাঝের অঞ্চলটি রেখে দেয়। স্লাইডে ৪৮৬ বাই ৪৮৬ ইমেজে ১১, ১৫ ও ৪৫ পিক্সেলের বর্গ ব্যবহার করা হয়েছে।"}
],
points:[{en:"<b>A ⊖ B = {z | (B)z ⊆ A}</b>: keep z where the SE fits inside A.",bn:"<b>A ⊖ B = {z | (B)z ⊆ A}</b>: যেখানে SE A-এর ভেতরে এঁটে যায় সেখানে z রাখো।"},{en:"Shrinks or thins objects; removes details smaller than the SE.",bn:"বস্তুকে ছোট বা সরু করে; SE-এর চেয়ে ছোট খুঁটিনাটি সরায়।"}]},
/* 3 */
{id:"dilation",slides:"17–23",title:{en:"Dilation",bn:"ডাইলেশন"},
svg:`<g data-scene="g"><g data-s="0"><text class="mono am lg" x="40" y="44">A ⊕ B = { z | (B̂)z ∩ A ≠ ∅ }</text><g id="dl-a"></g><g id="dl-o"></g><g id="dl-k"></g><text id="dl-t" class="sm" x="40" y="420"></text></g></g>
<g data-scene="im"><g data-s="0"><g id="dl-i"></g></g></g>`,
init(svg,_){const A=parse(`0 0 0 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0 0 0
0 0 1 1 1 0 0 0 0 0
0 0 1 1 1 0 0 1 0 0
0 0 1 1 1 0 0 1 0 0
0 0 0 0 0 0 0 1 0 0
0 0 0 0 1 0 0 0 0 0
0 0 0 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0 0 0`);_.A=A;_.D=gDilate(A,CR);_.M=mat($$(svg,"#dl-a"),{x:40,y:70,cs:34,data:A,notext:1,label:"A"});showBin(_.M,A,"on");_.F=seFrame($$(svg,"#dl-k"),_.M,CR,false);
  _.O=mat($$(svg,"#dl-o"),{x:430,y:70,cs:34,data:A,notext:1,label:"A ⊕ B (B = 3 × 3 cross)"});_.say=t=>$$(svg,"#dl-t").textContent=t;
  const T=gen("text",160);const g=$$(svg,"#dl-i");imgEl(g,60,80,300,300,"broken characters").show(T);imgEl(g,440,80,300,300,"dilated with a 3 × 3 cross").show(morph(T,"dilate",[0,1,0,1,1,1,0,1,0]))},
steps:[
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");_.O.clear("w");const L=[[SPD(600),()=>{}]];if(checkAt(L,_.M,_.A,_.F,CR,5,4,_.say,"dilate"))L.push([SPD(500),()=>_.O.cls(5,4,"w")]);checkAt(L,_.M,_.A,_.F,CR,6,6,_.say,"dilate");L.push([SPD(900),()=>{_.F.hide();_.M.clear("c","d")}]);return anim(L)},
   en:"Let's place the cross-shaped B on two background pixels and check it cell by cell. The cross is symmetric, so its reflection B hat is the same cross. At row 6, column 5, the pixel itself is 0, but two cells of B, above and below, land on the object, shown in green. B touches A, so the output pixel becomes 1. At row 7, column 7, every cell of B lands on the background, shown in red, so the output pixel stays 0.",
   bn:"চলো ক্রস আকারের B-কে দুটি ব্যাকগ্রাউন্ড পিক্সেলে বসিয়ে ঘর ধরে ধরে দেখি। ক্রসটি প্রতিসম, তাই এর রিফ্লেকশন B হ্যাট একই ক্রস। সারি ৬, কলাম ৫-এ পিক্সেলটি নিজে 0, কিন্তু B-এর দুটি ঘর, উপরে ও নিচে, বস্তুর উপর পড়ে, সবুজ রঙে। B A-কে ছোঁয়, তাই আউটপুট পিক্সেল 1 হয়। সারি ৭, কলাম ৭-এ B-এর প্রতিটি ঘর ব্যাকগ্রাউন্ডে পড়ে, লাল রঙে, তাই আউটপুট পিক্সেল 0 থাকে।"},
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");_.O.clear("w");return anim(sweep([[SPD(600),()=>{}]],_.M,_.O,_.A,CR,_.F,"dilate",_.say,260))},
   en:"Dilation of A by B is the set of all points z such that the reflected B, translated by z, overlaps A in at least one element. Place the reflected structuring element at every pixel. If it touches the object anywhere, the pixel becomes part of the output. Watch B visit every pixel: the frame turns green wherever it touches the object, and that pixel becomes white in the output.",
   bn:"B দিয়ে A-এর ডাইলেশন হলো এমন সব বিন্দু z-এর সেট, যেখানে প্রতিফলিত B-কে z দিয়ে সরালে A-এর সাথে অন্তত একটি এলিমেন্টে মিলে যায়। প্রতিফলিত স্ট্রাকচারিং এলিমেন্টকে প্রতিটি পিক্সেলে বসাও। এটি যদি বস্তুর কোথাও স্পর্শ করে, পিক্সেলটি আউটপুটের অংশ হয়। দেখো, B প্রতিটি পিক্সেলে যায়: যেখানেই বস্তুকে ছোঁয় সেখানে ফ্রেম সবুজ হয়, আর আউটপুটে সেই পিক্সেল সাদা হয়।"},
 {scene:"g",k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");showBin(_.O,_.D);_.say("objects grow or thicken by the shape of B")},
   en:"Dilation grows, or thickens, objects. How much, and in what shape, is controlled by the structuring element.",
   bn:"ডাইলেশন বস্তুকে বড় বা মোটা করে। কতটা এবং কোন আকারে, তা নিয়ন্ত্রণ করে স্ট্রাকচারিং এলিমেন্ট।"},
 {scene:"im",k:0,en:"One of the simplest uses of dilation is bridging gaps. Poor resolution text has broken characters. Dilating with a small 3 by 3 cross joins the broken segments.",
   bn:"ডাইলেশনের সবচেয়ে সহজ ব্যবহারগুলোর একটি হলো ফাঁক জোড়া লাগানো। কম রেজোলিউশনের লেখায় অক্ষরগুলো ভাঙা থাকে। ছোট একটি ৩ বাই ৩ ক্রস দিয়ে ডাইলেট করলে ভাঙা অংশগুলো জোড়া লেগে যায়।"}
],
points:[{en:"<b>A ⊕ B = {z | (B̂)z ∩ A ≠ ∅}</b>: set z where the reflected SE touches A.",bn:"<b>A ⊕ B = {z | (B̂)z ∩ A ≠ ∅}</b>: যেখানে প্রতিফলিত SE A-কে ছোঁয় সেখানে z।"},{en:"Grows or thickens objects; bridges gaps in broken characters.",bn:"বস্তুকে বড় বা মোটা করে; ভাঙা অক্ষরের ফাঁক জোড়ে।"}]},
/* 4 */
{id:"duality",slides:"24–25",title:{en:"Duality of erosion and dilation",bn:"ইরোশন ও ডাইলেশনের দ্বৈততা"},
svg:`<text class="mono am lg c" x="400" y="50">(A ⊖ B)ᶜ = Aᶜ ⊕ B̂        (A ⊕ B)ᶜ = Aᶜ ⊖ B̂</text><g data-scene="img"><g data-s="0"><g id="du-i"></g></g></g>
<g data-scene="num"><g data-s="0"><g id="du-m"></g><g id="du-f"></g><text id="du-t" class="sm" x="40" y="380"></text><text id="du-t2" class="sm am" x="40" y="410"></text></g></g>`,
init(svg,_){const A=gen("text",128),S=seImg(5);const g=$$(svg,"#du-i");const L=[["A",A],["(A ⊖ B)ᶜ",mapI(morph(A,"erode",S),v=>1-v)],["Aᶜ",mapI(A,v=>1-v)],["Aᶜ ⊕ B̂",morph(mapI(A,v=>1-v),"dilate",S)]];
  L.forEach(([t,im],i)=>imgEl(g,30+i*190,100,170,170,t).show(im));txt(g,400,330,"the second and fourth images are identical","c am");txt(g,400,356,"(B is symmetric here, so B̂ = B)","c dim sm");
  const G=$$(svg,"#du-m"),Z=DU_A.map(r=>r.map(()=>0));_.DA=mat(G,{x:30,y:120,cs:24,data:Z,notext:1,label:"A"});_.DL=mat(G,{x:225,y:120,cs:24,data:Z,notext:1,label:"(A ⊖ B)ᶜ"});_.DC=mat(G,{x:420,y:120,cs:24,data:Z,notext:1,label:"Aᶜ"});_.DR=mat(G,{x:615,y:120,cs:24,data:Z,notext:1,label:"Aᶜ ⊕ B̂"});
  showBin(_.DA,DU_A,"on");_.FA=seFrame($$(svg,"#du-f"),_.DA,SQ,false);_.FC=seFrame($$(svg,"#du-f"),_.DC,SQ,false);_.NA=NOT(DU_A);_.EL=NOT(gErode(DU_A,SQ));_.ER=gDilate(_.NA,SQ);
  _.say=(a,b)=>{$$(svg,"#du-t").textContent=a;$$(svg,"#du-t2").textContent=b||""};
  _.du=(stage)=>{_.FA.hide();_.FC.hide();[_.DL,_.DC,_.DR].forEach(M=>M.clear("w","on","c","d","a"));_.DA.clear("c","d");if(stage>0){showBin(_.DL,_.EL);showBin(_.DC,_.NA,"on")}if(stage>1)showBin(_.DR,_.ER)}},
steps:[
 {scene:"img",k:0,en:"Erosion and dilation are duals of each other with respect to set complement and reflection. The complement of A eroded by B equals the complement of A dilated by B hat. So eroding the object is the same as dilating the background. This means we can compute either operation using the other.",
   bn:"সেট কমপ্লিমেন্ট ও রিফ্লেকশনের সাপেক্ষে ইরোশন ও ডাইলেশন একে অপরের দ্বৈত। B দিয়ে A-এর ইরোশনের কমপ্লিমেন্ট সমান A-এর কমপ্লিমেন্টকে B হ্যাট দিয়ে ডাইলেশন। অর্থাৎ বস্তুকে ইরোড করা আর ব্যাকগ্রাউন্ডকে ডাইলেট করা একই। তাই একটি অপারেশন দিয়ে অন্যটিও হিসাব করা যায়।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.du(0);_.say("left side: erode A with the 3 × 3 square, then take the complement");const E=gErode(DU_A,SQ),L=[[SPD(900),()=>{}]];
   for(let r=0;r<7;r++)for(let c=0;c<7;c++)L.push([SPD(230),()=>{_.FA.at(r,c);const v=E[r][c];_.FA.hit(!!v);_.DL.cls(r,c,"a",!!v)}]);
   L.push([SPD(1000),()=>{_.FA.hide();_.say("A ⊖ B (yellow): only the pixels where B fits","now complement it: every 0 becomes 1 and every 1 becomes 0")}]);
   for(let r=0;r<7;r++)L.push([SPD(450),()=>{for(let c=0;c<7;c++){_.DL.cls(r,c,"a",false);_.DL.cls(r,c,"w",!!_.EL[r][c])}}]);
   L.push([SPD(900),()=>_.say("(A ⊖ B)ᶜ done: white = 1","")]);return anim(L)},
   en:"Let's check the first identity on numbers. A is a small binary image and B is a 3 by 3 square. On the left side, we erode A: B visits every pixel, and only the positions where it fits stay, shown in yellow. Then we take the complement, row by row: every 0 becomes 1 and every 1 becomes 0. The white cells are the complement of A eroded by B.",
   bn:"চলো প্রথম অভেদটি সংখ্যায় যাচাই করি। A একটি ছোট বাইনারি ইমেজ, আর B একটি ৩ বাই ৩ বর্গ। বাঁ পাশে আমরা A-কে ইরোড করি: B প্রতিটি পিক্সেলে যায়, আর শুধু যেখানে এঁটে যায় সেই অবস্থানগুলো থাকে, হলুদ রঙে। তারপর সারি ধরে ধরে কমপ্লিমেন্ট নিই: প্রতিটি 0 হয় 1, আর প্রতিটি 1 হয় 0। সাদা ঘরগুলোই B দিয়ে A-এর ইরোশনের কমপ্লিমেন্ট।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.du(1);[_.DC,_.DR].forEach(M=>M.clear("w","on"));_.say("right side: complement A first, then dilate it with B̂ = B");const L=[[SPD(900),()=>{}]];
   for(let r=0;r<7;r++)L.push([SPD(450),()=>{for(let c=0;c<7;c++)_.DC.cls(r,c,"on",!!_.NA[r][c])}]);
   L.push([SPD(900),()=>_.say("Aᶜ (blue): the background of A","now dilate Aᶜ: B touches the background → 1")]);
   for(let r=0;r<7;r++)for(let c=0;c<7;c++)L.push([SPD(230),()=>{_.FC.at(r,c);const v=_.ER[r][c];_.FC.hit(!!v);_.DR.cls(r,c,"w",!!v)}]);
   L.push([SPD(900),()=>{_.FC.hide();_.say("Aᶜ ⊕ B̂ done: white = 1","")}]);return anim(L)},
   en:"On the right side, we start from the complement of A, its background, shown in blue. Then we dilate that background with B hat. Since the square is symmetric, B hat is the same square. B visits every pixel, and wherever it touches the background, the output is 1.",
   bn:"ডান পাশে শুরু করি A-এর কমপ্লিমেন্ট, অর্থাৎ এর ব্যাকগ্রাউন্ড থেকে, নীল রঙে। তারপর সেই ব্যাকগ্রাউন্ডকে B হ্যাট দিয়ে ডাইলেট করি। বর্গটি প্রতিসম, তাই B হ্যাট একই বর্গ। B প্রতিটি পিক্সেলে যায়, আর যেখানেই ব্যাকগ্রাউন্ডকে ছোঁয়, আউটপুট 1।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.du(2);_.say("compare the two results cell by cell");const L=[[SPD(900),()=>{}]];let n=0;
   for(let r=0;r<7;r++)L.push([SPD(600),()=>{for(let c=0;c<7;c++){const ok=_.EL[r][c]===_.ER[r][c];if(ok)n++;[_.DL,_.DR].forEach(M=>M.cls(r,c,ok?"c":"d"))}_.say(`rows 1 to ${r+1}: ${n} of ${(r+1)*7} cells agree`)}]);
   L.push([SPD(1200),()=>{[_.DL,_.DR].forEach(M=>M.clear("c","d"));_.say("all 49 cells agree","(A ⊖ B)ᶜ = Aᶜ ⊕ B̂: eroding the object = dilating the background")}]);return anim(L)},
   en:"Now compare the two results cell by cell, row by row. All 49 cells agree. Eroding the object and taking the complement gives exactly the same image as dilating the background. This is the duality of erosion and dilation.",
   bn:"এবার দুটি ফলাফল সারি ধরে, ঘর ধরে মেলাও। ৪৯টি ঘরই মিলে যায়। বস্তুকে ইরোড করে কমপ্লিমেন্ট নেওয়া আর ব্যাকগ্রাউন্ডকে ডাইলেট করা হুবহু একই ইমেজ দেয়। এটাই ইরোশন ও ডাইলেশনের দ্বৈততা।"}
],
points:[{en:"<b>(A ⊖ B)ᶜ = Aᶜ ⊕ B̂</b> and <b>(A ⊕ B)ᶜ = Aᶜ ⊖ B̂</b>.",bn:"<b>(A ⊖ B)ᶜ = Aᶜ ⊕ B̂</b> এবং <b>(A ⊕ B)ᶜ = Aᶜ ⊖ B̂</b>।"}]},
/* 5 */
{id:"openclose",slides:"26–31",title:{en:"Opening and closing",bn:"ওপেনিং ও ক্লোজিং"},
svg:`<g data-scene="ball"><g data-s="0"><text id="oc-t" class="mono am lg" x="40" y="50"></text><path id="oc-s" d="M120 330 L120 140 Q120 110 150 110 L330 110 L345 160 L360 110 L520 110 L520 200 L610 200 L610 330 Z" style="fill:#3A5578;stroke:#DDE6F0;stroke-width:2"/>
  <circle id="oc-b" r="26" style="fill:none;stroke:#F2A93B;stroke-width:3"/><path id="oc-r" style="fill:#4CC489;fill-opacity:.35"/><text id="oc-n" class="sm dim" x="40" y="400"></text></g></g>
<g data-scene="num"><g data-s="0"><text id="on-h" class="mono am lg" x="40" y="50"></text><g id="on-m"></g><g id="on-f"></g><text id="on-t" class="sm" x="40" y="390"></text><text id="on-t2" class="sm am" x="40" y="418"></text></g></g>
<g data-scene="fp"><g data-s="0"><g id="oc-i"></g></g></g>`,
init(svg,_){const F=gen("fingerprint",128),S=seImg(3);const e=morph(F,"erode",S),o=morph(e,"dilate",S),d=morph(o,"dilate",S),c=morph(d,"erode",S);const g=$$(svg,"#oc-i");
  [["noisy A",F],["A ⊖ B",e],["opening A ∘ B",o],["(A ∘ B) ⊕ B",d],["closing of the opening",c]].forEach(([t,im],i)=>imgEl(g,15+i*157,110,145,145,t).show(im));
  txt(g,400,330,"opening removes the noise specks · closing fills the small breaks","c am");
  const G=$$(svg,"#on-m"),grid0=r=>Array.from({length:r},()=>Array(10).fill(0));_.N=[0,1,2].map(i=>mat(G,{x:30+i*260,y:110,cs:22,data:grid0(9),notext:1}));_.NL=[0,1,2].map(i=>txt(G,30+i*260+110,100,"","dim c sm"));
  _.NF=[0,1].map(i=>seFrame($$(svg,"#on-f"),_.N[i],SQ,false));
  _.say=(a,b)=>{$$(svg,"#on-t").textContent=a;$$(svg,"#on-t2").textContent=b||""};
  /* run one stage: SE over matrix i (holding X), result written into matrix i+1 */
  _.stage=(L,i,X,mode)=>{const Y=mode==="erode"?gErode(X,SQ):gDilate(X,SQ),R=X.length;L.push([SPD(700),()=>{}]);
    for(let r=0;r<R;r++)for(let c=0;c<10;c++)L.push([SPD(190),()=>{const v=Y[r][c];_.NF[i].at(r,c);_.NF[i].hit(!!v);_.N[i+1].cls(r,c,"w",!!v)}]);L.push([SPD(800),()=>_.NF[i].hide()]);return Y};
  _.setup=(svg,X,labels,stage,head)=>{_.NF.forEach(f=>f.hide());$$(svg,"#on-h").textContent=head;_.N.forEach((M,i)=>{for(let r=0;r<9;r++)for(let c=0;c<10;c++){["w","on","c","d"].forEach(k=>M.cls(r,c,k,false));M.hide(r,c,r>=X.length)}_.NL[i].textContent=labels[i]});
    showBin(_.N[0],X.concat(Array(9-X.length).fill(Array(10).fill(0))),"on");_.say("","")}},
steps:[
 {scene:"ball",k:0,fx:svg=>{$$(svg,"#oc-t").textContent="A ∘ B = (A ⊖ B) ⊕ B";$$(svg,"#oc-n").textContent="union of all positions where B fits inside A: the narrow notch and sharp corners are lost";const b=$$(svg,"#oc-b");
   const P=[[146,304],[146,136],[310,136],[310,136],[380,136],[494,136],[494,226],[584,226],[584,304],[146,304]];return rafLoop(t=>{const u=(t*.25)%(P.length-1),i=Math.floor(u),f=u-i;b.setAttribute("cx",P[i][0]+(P[i+1][0]-P[i][0])*f);b.setAttribute("cy",P[i][1]+(P[i+1][1]-P[i][1])*f)})},
   en:"Opening is erosion followed by dilation with the same structuring element. Picture the structuring element as a ball rolling inside the boundary of the object. The opening is everything the ball can reach. It smooths the contour, breaks narrow joins, and removes small objects and thin protrusions, while keeping the shape and size of larger objects.",
   bn:"ওপেনিং হলো একই স্ট্রাকচারিং এলিমেন্ট দিয়ে প্রথমে ইরোশন, তারপর ডাইলেশন। স্ট্রাকচারিং এলিমেন্টকে একটি বল ভাবো, যা বস্তুর বাউন্ডারির ভেতর দিয়ে গড়িয়ে চলে। বলটি যতদূর পৌঁছাতে পারে, সবটাই ওপেনিং। এটি কনট্যুর মসৃণ করে, সরু সংযোগ ভেঙে দেয়, ছোট বস্তু ও সরু উঁচু অংশ সরায়, কিন্তু বড় বস্তুর আকৃতি ও আকার বজায় রাখে।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.setup(svg,OP_A,["A","A ⊖ B","A ∘ B = (A ⊖ B) ⊕ B"],0,"Opening, step 1: erosion");const L=[];const E=_.stage(L,0,OP_A,"erode");
   L.push([SPD(1000),()=>_.say("only the centres of the two squares survive","the bridge, the spur and the single pixel are gone")]);_.E=E;return anim(L)},
   en:"Let's open a small image step by step with a 3 by 3 square. A has a 4 by 4 block joined by a thin bridge to a spur, a 3 by 3 block, and a single stray pixel. First, erosion: B visits every pixel and keeps only the places where it fits. The bridge, the spur and the stray pixel are too thin for B, so they vanish. Only a 2 by 2 core of the big block and the centre pixel of the small block remain.",
   bn:"চলো ৩ বাই ৩ বর্গ দিয়ে একটি ছোট ইমেজের ওপেনিং ধাপে ধাপে করি। A-তে আছে একটি ৪ বাই ৪ ব্লক, যা একটি সরু সেতু দিয়ে একটি সরু শাখার সাথে যুক্ত, একটি ৩ বাই ৩ ব্লক, আর একটি বিচ্ছিন্ন পিক্সেল। প্রথমে ইরোশন: B প্রতিটি পিক্সেলে যায়, আর শুধু যেখানে এঁটে যায় সেগুলো রাখে। সেতু, শাখা আর বিচ্ছিন্ন পিক্সেল B-এর জন্য খুব সরু, তাই মুছে যায়। বড় ব্লকের ২ বাই ২ মাঝখান আর ছোট ব্লকের মাঝের পিক্সেলটিই শুধু থাকে।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.setup(svg,OP_A,["A","A ⊖ B","A ∘ B = (A ⊖ B) ⊕ B"],1,"Opening, step 2: dilation of the eroded image");const E=gErode(OP_A,SQ);showBin(_.N[1],E);const L=[];
   const O=_.stage(L,1,E,"dilate");L.push([SPD(1100),()=>_.say("both squares are back at full size","the thin parts and the stray pixel do not come back")]);return anim(L)},
   en:"Second, dilation of the eroded image with the same B. Wherever B touches what survived, the output is 1. The two blocks grow back to exactly their original size, 4 by 4 and 3 by 3. But the bridge, the spur and the stray pixel do not come back, because nothing of them survived the erosion. That is opening: small objects and thin parts are removed, while large shapes keep their size.",
   bn:"দ্বিতীয়ত, একই B দিয়ে ইরোড করা ইমেজের ডাইলেশন। যা টিকে আছে, B যেখানেই তাকে ছোঁয়, আউটপুট 1। দুটি ব্লক ঠিক আগের মাপে ফিরে আসে, ৪ বাই ৪ আর ৩ বাই ৩। কিন্তু সেতু, শাখা আর বিচ্ছিন্ন পিক্সেল ফেরে না, কারণ ইরোশনের পর এদের কিছুই টেকেনি। এটাই ওপেনিং: ছোট বস্তু আর সরু অংশ সরে যায়, কিন্তু বড় আকৃতির মাপ ঠিক থাকে।"},
 {scene:"ball",k:0,fx:svg=>{$$(svg,"#oc-t").textContent="A • B = (A ⊕ B) ⊖ B";$$(svg,"#oc-n").textContent="the ball rolls outside: narrow breaks, gulfs and small holes are filled";const b=$$(svg,"#oc-b");
   const P=[[94,356],[94,84],[330,84],[345,104],[360,84],[546,84],[546,174],[636,174],[636,356],[94,356]];return rafLoop(t=>{const u=(t*.25)%(P.length-1),i=Math.floor(u),f=u-i;b.setAttribute("cx",P[i][0]+(P[i+1][0]-P[i][0])*f);b.setAttribute("cy",P[i][1]+(P[i+1][1]-P[i][1])*f)})},
   en:"Closing is dilation followed by erosion. Now the ball rolls on the outside of the boundary. Closing also smooths the contour, but it fuses narrow breaks, fills long thin gulfs, and removes small holes.",
   bn:"ক্লোজিং হলো প্রথমে ডাইলেশন, তারপর ইরোশন। এবার বলটি বাউন্ডারির বাইরে দিয়ে গড়ায়। ক্লোজিংও কনট্যুর মসৃণ করে, তবে এটি সরু ফাটল জোড়া দেয়, লম্বা সরু খাঁজ ভরিয়ে দেয় এবং ছোট গর্ত দূর করে।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.setup(svg,CL_A,["A","A ⊕ B","A • B = (A ⊕ B) ⊖ B"],0,"Closing, step 1: dilation");const L=[];_.stage(L,0,CL_A,"dilate");
   L.push([SPD(1000),()=>_.say("the hole and the one-pixel gap are filled","but the object has also grown by one pixel all round")]);return anim(L)},
   en:"Now closing, on a different image: two blocks separated by a gap one pixel wide, and a one-pixel hole in the left block. First, dilation: wherever B touches the object, the output is 1. The hole and the gap are filled, but the whole object has also grown by one pixel on every side.",
   bn:"এবার ক্লোজিং, অন্য একটি ইমেজে: এক পিক্সেল চওড়া ফাঁক দিয়ে আলাদা দুটি ব্লক, আর বাঁয়ের ব্লকে এক পিক্সেলের একটি গর্ত। প্রথমে ডাইলেশন: B যেখানেই বস্তুকে ছোঁয়, আউটপুট 1। গর্ত আর ফাঁক ভরে যায়, কিন্তু পুরো বস্তুটিও প্রতিটি পাশে এক পিক্সেল বেড়ে যায়।"},
 {scene:"num",k:0,fx:(svg,_)=>{_.setup(svg,CL_A,["A","A ⊕ B","A • B = (A ⊕ B) ⊖ B"],1,"Closing, step 2: erosion of the dilated image");const D=gDilate(CL_A,SQ);showBin(_.N[1],D.concat(Array(9-D.length).fill(Array(10).fill(0))));const L=[];
   _.stage(L,1,D,"erode");L.push([SPD(1100),()=>_.say("the outline is back to its original size","the hole and the gap stay filled: one solid block")]);return anim(L)},
   en:"Second, erosion of the dilated image with the same B. The extra pixel all round is eroded away, so the outline returns to its original size. But the hole and the gap stay filled, because B fits there now. The two blocks have fused into one solid block. That is closing: narrow breaks are fused and small holes are filled.",
   bn:"দ্বিতীয়ত, একই B দিয়ে ডাইলেট করা ইমেজের ইরোশন। চারপাশের বাড়তি পিক্সেল ক্ষয়ে যায়, তাই বাইরের রেখা আগের মাপে ফিরে আসে। কিন্তু গর্ত আর ফাঁক ভরাই থাকে, কারণ এখন সেখানে B এঁটে যায়। দুটি ব্লক জুড়ে একটি নিরেট ব্লক হয়েছে। এটাই ক্লোজিং: সরু ফাটল জোড়া লাগে আর ছোট গর্ত ভরে যায়।"},
 {scene:"fp",k:0,en:"Together they make a good noise filter. Opening a noisy fingerprint removes the background specks. Closing the result then fills the small breaks in the ridges. Applying opening or closing a second time has no further effect: both are idempotent.",
   bn:"দুটি মিলে একটি ভালো নয়েজ ফিল্টার হয়। নয়েজযুক্ত ফিঙ্গারপ্রিন্টে ওপেনিং করলে ব্যাকগ্রাউন্ডের দাগগুলো চলে যায়। তারপর ফলাফলে ক্লোজিং করলে রেখার ছোট ফাঁকগুলো ভরে যায়। ওপেনিং বা ক্লোজিং দ্বিতীয়বার করলে আর কোনো পরিবর্তন হয় না: দুটোই আইডেমপোটেন্ট।"}
],
points:[{en:"<b>Opening A ∘ B = (A ⊖ B) ⊕ B</b>: removes small objects, thin lines, internal noise.",bn:"<b>ওপেনিং A ∘ B = (A ⊖ B) ⊕ B</b>: ছোট বস্তু, সরু রেখা, ভেতরের নয়েজ সরায়।"},{en:"<b>Closing A • B = (A ⊕ B) ⊖ B</b>: fuses narrow breaks, fills small holes. Both are idempotent; (A • B)ᶜ = Aᶜ ∘ B̂.",bn:"<b>ক্লোজিং A • B = (A ⊕ B) ⊖ B</b>: সরু ফাটল জোড়ে, ছোট গর্ত ভরে। দুটোই আইডেমপোটেন্ট; (A • B)ᶜ = Aᶜ ∘ B̂।"}]},
/* 6 */
{id:"hitmiss",slides:"32–37",title:{en:"Hit-or-miss transform",bn:"হিট-অর-মিস ট্রান্সফর্ম"},
svg:`<text class="mono am lg" x="40" y="44">A ⊛ B = (A ⊖ B₁) ∩ (Aᶜ ⊖ B₂)</text><g id="hm-a"></g><g id="hm-k"></g><g id="hm-b1"></g><g id="hm-b2"></g><text id="hm-t" class="sm" x="430" y="350"></text><text id="hm-t2" class="sm am" x="430" y="320"></text><text class="sm dim" x="430" y="380">B₁ probes the foreground, B₂ the background</text>`,
init(svg,_){const A=parse(`0 0 0 0 0 0 0 0 0 0
0 1 0 0 0 1 1 1 0 0
0 0 0 0 0 1 1 1 0 0
0 0 0 1 0 1 1 1 0 0
0 1 0 0 0 0 0 0 0 0
0 1 1 0 0 0 1 0 0 0
0 0 0 0 0 0 0 0 1 0
0 0 1 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0 0 0`);_.A=A;_.M=mat($$(svg,"#hm-a"),{x:40,y:70,cs:34,data:A,notext:1});showBin(_.M,A,"on");_.F=seFrame($$(svg,"#hm-k"),_.M,HM_T,true);
  const b1=mat($$(svg,"#hm-b1"),{x:440,y:110,cs:40,data:[[0,0,0],[0,1,0],[0,0,0]],label:"B₁ (foreground)"});b1.cls(1,1,"b");const b2=mat($$(svg,"#hm-b2"),{x:620,y:110,cs:40,data:[[1,1,1],[1,0,1],[1,1,1]],label:"B₂ (background)"});[[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2]].forEach(([r,c])=>b2.cls(r,c,"a"));
  _.H=AND(gErode(A,[[0,0,0],[0,1,0],[0,0,0]]),gErode(NOT(A),[[1,1,1],[1,0,1],[1,1,1]]));
  _.cmp=(r,c)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const rr=r+i-1,cc=c+j-1,v=rr>=0&&cc>=0&&rr<9&&cc<10?A[rr][cc]:0;o.push([rr,cc,v===HM_T[i][j]])}return o};
  _.say=(a,b)=>{$$(svg,"#hm-t").textContent=a;$$(svg,"#hm-t2").textContent=b||""}},
steps:[
 {k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");_.say("pattern: a single isolated pixel")},en:"The hit-or-miss transform looks for a particular pattern of foreground and background pixels, so it is a basic tool for shape detection. It uses two structuring elements: B1 must fit in the foreground, and B2 must fit in the background. Here B1 is a single pixel and B2 is the ring around it, so the pattern is an isolated point.",
   bn:"হিট-অর-মিস ট্রান্সফর্ম ফোরগ্রাউন্ড ও ব্যাকগ্রাউন্ড পিক্সেলের একটি নির্দিষ্ট প্যাটার্ন খোঁজে, তাই এটি আকৃতি শনাক্তের একটি মৌলিক টুল। এতে দুটি স্ট্রাকচারিং এলিমেন্ট লাগে: B1 ফোরগ্রাউন্ডে এঁটে যেতে হবে, আর B2 ব্যাকগ্রাউন্ডে। এখানে B1 একটি পিক্সেল আর B2 তার চারপাশের বলয়, তাই প্যাটার্নটি হলো একটি একক বিচ্ছিন্ন বিন্দু।"},
 {k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");const L=[[SPD(600),()=>{}]];
   [[1,1],[2,6]].forEach(([r,c])=>{const U=_.cmp(r,c),ok=U.every(x=>x[2]);L.push([SPD(1200),()=>{_.M.clear("c","d");_.F.hit(false);_.F.at(r,c);_.say(`template on row ${r+1}, column ${c+1}`,"")}]);
     U.forEach(([rr,cc,m])=>L.push([SPD(480),()=>_.M.cls(rr,cc,m?"c":"d")]));
     L.push([SPD(1800),()=>{_.F.hit(ok);_.say(`template on row ${r+1}, column ${c+1}`,ok?"all 9 cells agree: B₁ fits A and B₂ fits Aᶜ → match":`${U.filter(x=>!x[2]).length} of 9 cells disagree → no match`)}])});
   L.push([SPD(800),()=>{_.F.hide();_.M.clear("c","d")}]);return anim(L)},
   en:"Let's check the template at two pixels, cell by cell. The centre must be 1, for B1, and the eight cells around it must be 0, for B2. At row 2, column 2, the centre is 1 and all eight neighbours are 0, so all nine cells agree, shown in green. That is a match. At row 3, column 7, inside the block, the centre is 1 but eight neighbours are 1 instead of 0, shown in red. That is not a match.",
   bn:"চলো দুটি পিক্সেলে টেমপ্লেটটি ঘর ধরে ধরে যাচাই করি। B1-এর জন্য মাঝের ঘরটি 1 হতে হবে, আর B2-এর জন্য চারপাশের আটটি ঘর 0 হতে হবে। সারি ২, কলাম ২-এ মাঝেরটি 1 আর আটটি প্রতিবেশীই 0, তাই নয়টি ঘরই মেলে, সবুজ রঙে। এটি একটি মিল। সারি ৩, কলাম ৭-এ, ব্লকের ভেতরে, মাঝেরটি 1 কিন্তু আটটি প্রতিবেশী 0-এর বদলে 1, লাল রঙে। এটি মিল নয়।"},
 {k:0,fx:(svg,_)=>{_.F.hide();_.M.clear("c","d");let n=0;const L=[[SPD(600),()=>_.say("","")]];
   for(let r=1;r<8;r++)for(let c=1;c<9;c++)L.push([SPD(300),()=>{const h=!!_.H[r][c];_.F.at(r,c);_.F.hit(h);if(h){n++;_.M.cls(r,c,"c");_.say(`match at row ${r+1}, column ${c+1}`,`${n} isolated pixel${n>1?"s":""} found`)}}]);
   L.push([SPD(900),()=>{_.F.hide();_.say("",`${n} isolated pixels found; pixels in larger shapes are rejected`)}]);return anim(L)},
   en:"The output is the intersection of A eroded by B1 and the complement of A eroded by B2. A pixel is marked only when both conditions hold. The isolated points are found, while pixels that belong to larger shapes are rejected, because their neighbourhood is not all background. The template visits every pixel, and the frame turns green at each of the five isolated pixels.",
   bn:"আউটপুট হলো B1 দিয়ে A-এর ইরোশন এবং B2 দিয়ে A-এর কমপ্লিমেন্টের ইরোশনের ইন্টারসেকশন। দুটি শর্তই পূরণ হলে তবেই একটি পিক্সেল চিহ্নিত হয়। বিচ্ছিন্ন বিন্দুগুলো খুঁজে পাওয়া যায়, আর বড় আকৃতির অংশ যে পিক্সেলগুলো, সেগুলো বাদ পড়ে, কারণ তাদের চারপাশ পুরোপুরি ব্যাকগ্রাউন্ড নয়। টেমপ্লেটটি প্রতিটি পিক্সেলে যায়, আর পাঁচটি বিচ্ছিন্ন পিক্সেলের প্রতিটিতে ফ্রেম সবুজ হয়।"}
],
points:[{en:"<b>A ⊛ B = (A ⊖ B₁) ∩ (Aᶜ ⊖ B₂)</b>; B₁ for foreground, B₂ for background.",bn:"<b>A ⊛ B = (A ⊖ B₁) ∩ (Aᶜ ⊖ B₂)</b>; B₁ ফোরগ্রাউন্ডের জন্য, B₂ ব্যাকগ্রাউন্ডের জন্য।"},{en:"A basic tool for shape (pattern) detection.",bn:"আকৃতি (প্যাটার্ন) শনাক্তের একটি মৌলিক টুল।"}]},
/* 7 */
{id:"boundary",slides:"38–43",title:{en:"Boundary extraction and hole filling",bn:"বাউন্ডারি এক্সট্র্যাকশন ও হোল ফিলিং"},
svg:`<g data-scene="bd"><g data-s="0"><text class="mono am lg" x="40" y="44">β(A) = A − (A ⊖ B)</text><g id="bd-a"></g><g id="bd-e"></g><g id="bd-b"></g></g></g>
<g data-scene="hf"><g data-s="0"><text class="mono am lg" x="40" y="44">X_k = (X_{k−1} ⊕ B) ∩ Aᶜ</text><g id="hf-a"></g><g id="hf-f"></g>
  <text id="hf-t" class="mono am lg" x="440" y="100"></text><text id="hf-t2" class="sm" x="440" y="130"></text><g id="hf-l"></g><g id="hf-b"></g>
  <text class="sm dim" x="440" y="410">stop when X_k = X_{k−1}; result = X_k ∪ A</text></g></g>`,
init(svg,_){const A=parse(`0 0 0 0 0 0 0 0
0 1 1 1 1 1 0 0
0 1 1 1 1 1 1 0
0 1 1 1 1 1 1 0
0 1 1 1 1 1 1 0
0 0 1 1 1 1 1 0
0 0 0 1 1 1 0 0
0 0 0 0 0 0 0 0`);const E=gErode(A,SQ),B=MINUS(A,E);
  [["A",A,"#bd-a",30],["A ⊖ B",E,"#bd-e",290],["boundary",B,"#bd-b",550]].forEach(([l,X,id,x])=>{const m=mat($$(svg,id),{x,y:110,cs:28,data:X,notext:1,label:l});showBin(m,X,l==="boundary"?"a":"w")});
  _.HM=mat($$(svg,"#hf-a"),{x:40,y:80,cs:30,data:HF_A,notext:1});_.F=seFrame($$(svg,"#hf-f"),_.HM,CR,false);
  legend($$(svg,"#hf-l"),440,170,[["on","A (the boundary)"],["c","filled in earlier steps"],["a","new in this step"],["d","cut away by ∩ Aᶜ"]]);
  const b=mat($$(svg,"#hf-b"),{x:440,y:320,cs:22,fs:11,data:CR,label:""});CR.forEach((r,i)=>r.forEach((v,j)=>b.cls(i,j,v?"b":"k")));txt($$(svg,"#hf-b"),520,348,"B: 3 × 3 cross","sm dim")},
steps:[
 {scene:"bd",k:0,en:"The boundary of a set A is obtained by eroding A with a structuring element B, then subtracting the result from A. With a 3 by 3 square of 1s, the boundary is one pixel thick.",
   bn:"একটি সেট A-এর বাউন্ডারি পাওয়া যায় স্ট্রাকচারিং এলিমেন্ট B দিয়ে A-কে ইরোড করে, তারপর ফলাফলটি A থেকে বিয়োগ করে। ১ দিয়ে ভরা ৩ বাই ৩ বর্গ ব্যবহার করলে বাউন্ডারি এক পিক্সেল মোটা হয়।"},
 ...HF.map((s,k)=>hfStep(s,k)),
 {scene:"hf",k:0,fx:(svg,_)=>{_.F.hide();const X=HF[HF.length-1].X;paintHF(_.HM,X,null,true);$$(svg,"#hf-t").textContent="result = X_k ∪ A";$$(svg,"#hf-t2").textContent="the filled hole and its boundary"},
   en:"The final answer is the union of X and A. The filled hole and its boundary together make one solid region, shown in white.",
   bn:"শেষ ফলাফল হলো X আর A-এর ইউনিয়ন। ভরা হোল আর তার সীমানা মিলে একটা নিরেট অঞ্চল তৈরি হলো, সাদা রঙে দেখানো।"}
],
points:[{en:"<b>β(A) = A − (A ⊖ B)</b>.",bn:"<b>β(A) = A − (A ⊖ B)</b>।"},{en:"Hole filling: <b>X_k = (X_{k−1} ⊕ B) ∩ Aᶜ</b> until stable; result X_k ∪ A.",bn:"হোল ফিলিং: স্থির না হওয়া পর্যন্ত <b>X_k = (X_{k−1} ⊕ B) ∩ Aᶜ</b>; ফলাফল X_k ∪ A।"},{en:"Dilating with the cross spreads the filled region one cell up, down, left and right; intersecting with Aᶜ stops it at the boundary.",bn:"ক্রস দিয়ে ডাইলেশন ভরা অংশকে উপরে, নিচে, ডানে, বামে এক ঘর ছড়ায়; Aᶜ-এর সাথে ইন্টারসেকশন সীমানায় থামিয়ে দেয়।"}]},
/* 8 */
{id:"components",slides:"44–51",title:{en:"Extraction of connected components",bn:"কানেক্টেড কম্পোনেন্ট এক্সট্র্যাকশন"},
svg:`<text class="mono am lg" x="30" y="44">X_k = (X_{k−1} ⊕ B) ∩ A</text><g id="cc-a"></g><g id="cc-d"></g><g id="cc-x"></g><g id="cc-k"></g>
<text id="cc-ld" class="dim c sm" x="402" y="90"></text><text id="cc-lx" class="dim c sm" x="662" y="90"></text><g id="cc-b"></g>
<text id="cc-t" class="mono am" x="300" y="372"></text><text id="cc-t2" class="sm" x="300" y="402"></text>`,
init(svg,_){const Z=CC_A.map(r=>r.map(()=>0));
  const a=mat($$(svg,"#cc-a"),{x:30,y:100,cs:28,fs:12,data:CC_A,label:"input A"});showBin(a,CC_A,"on");_.AM=a;
  _.DM=mat($$(svg,"#cc-d"),{x:290,y:100,cs:28,fs:12,data:Z});_.XM=mat($$(svg,"#cc-x"),{x:550,y:100,cs:28,fs:12,data:Z});
  _.K=kbox($$(svg,"#cc-k"),_.DM,3);_.K.el.style.opacity=0;
  const b=mat($$(svg,"#cc-b"),{x:40,y:360,cs:20,fs:10,data:SQ,label:"B (3 × 3)"});SQ.forEach((r,i)=>r.forEach((v,j)=>b.cls(i,j,"b")))},
steps:CC.flatMap((s,k)=>ccSteps(s,k)),
points:[{en:"<b>X_k = (X_{k−1} ⊕ B) ∩ A</b>, starting from a point in the component; stop when X_k = X_{k−1}.",bn:"<b>X_k = (X_{k−1} ⊕ B) ∩ A</b>, কম্পোনেন্টের একটি বিন্দু থেকে শুরু; X_k = X_{k−1} হলে থামো।"},{en:"Dilation places the 3 × 3 square on every 1 of X_{k−1}; the intersection keeps only cells that are 1 in A.",bn:"ডাইলেশনে X_{k−1}-এর প্রতিটা 1-এর উপর ৩ × ৩ বর্গ বসানো হয়; ইন্টারসেকশন শুধু A-তে 1 থাকা ঘরগুলো রাখে।"}]},
/* 9 */
{id:"thinning",slides:"52–64",title:{en:"Thinning and thickening",bn:"থিনিং ও থিকেনিং"},
svg:`<g data-scene="se"><g data-s="0"><text class="mono am lg" x="40" y="44">A ⊗ B = A − (A ⊛ B)</text><g id="th-s"></g><text class="sm dim" x="40" y="400">X = don't care · if the template matches completely, the centre pixel becomes 0</text></g></g>
<g data-scene="run"><g data-s="0"><g id="th-a"></g><g id="th-f"></g><text id="th-t" class="mono am lg" x="460" y="64"></text><text id="th-t2" class="sm dim" x="460" y="92">borders: pixel replication · X = don't care</text>
  <g id="th-st"></g><g id="th-cur"></g><text id="th-lb" class="dim c sm" x="580" y="176"></text><text id="th-pos" class="sm" x="460" y="340"></text><text id="th-n" class="sm dim" x="460" y="370"></text></g></g>
<g data-scene="thick"><g data-s="0"><text class="mono am lg" x="40" y="44">A ⊙ B = A ∪ (A ⊛ B)</text><g id="tk-s"></g>
  <text class="sm" x="40" y="330">Thickening is the morphological dual of thinning: a complete match sets the centre to 1.</text><text class="sm dim" x="40" y="360">It grows selected foreground regions, like dilation or closing, e.g. to approximate the convex hull.</text></g></g>`,
init(svg,_){const sh=(g,list,thick)=>list.forEach((t,i)=>{const x=40+(i%4)*186,y=90+Math.floor(i/4)*150;const m=mat(g,{x,y,cs:34,fs:13,data:thick?t.map((r,a)=>r.map((v,b)=>a===1&&b===1?"0":v)):t,label:`B${i+1}`});t.forEach((r,a)=>r.forEach((v,b)=>{if(v==="1"&&!(thick&&a===1&&b===1))m.cls(a,b,"b");if(v==="0"||(thick&&a===1&&b===1))m.cls(a,b,"k")}))});
  sh($$(svg,"#th-s"),TSTR,0);sh($$(svg,"#tk-s"),TSTR.slice(0,4),1);
  _.M=mat($$(svg,"#th-a"),{x:60,y:70,cs:40,data:TA,label:"A"});_.F=seFrame($$(svg,"#th-f"),_.M,TH[0],true);
  _.cur=mat($$(svg,"#th-cur"),{x:520,y:190,cs:40,fs:14,data:TH[0]});
  _.strip=[];for(let n=0;n<8;n++)_.strip.push(txt($$(svg,"#th-st"),460+n*40,132,"B"+(n+1),"mono sm"))},
steps:[
 {scene:"se",k:0,en:"Thinning removes selected foreground pixels from a binary image, somewhat like erosion or opening. It is especially useful for skeletonization, and for tidying up edge detector output by reducing lines to single-pixel thickness. Thinning A by B is A minus the hit-or-miss transform of A by B. A sequence of eight structuring elements is used, B1 to B8, where X means don't care.",
   bn:"থিনিং বাইনারি ইমেজ থেকে বাছাই করা ফোরগ্রাউন্ড পিক্সেল সরায়, অনেকটা ইরোশন বা ওপেনিংয়ের মতো। এটি বিশেষ করে স্কেলেটনাইজেশনে কাজে লাগে, আর এজ ডিটেক্টরের আউটপুটে রেখাগুলোকে এক পিক্সেল মোটা করে পরিষ্কার করতে। B দিয়ে A-এর থিনিং হলো A বিয়োগ B দিয়ে A-এর হিট-অর-মিস ট্রান্সফর্ম। আটটি স্ট্রাকচারিং এলিমেন্টের একটি ক্রম ব্যবহার হয়, B1 থেকে B8, যেখানে X মানে যেকোনো মান।"},
 ttStart("thin"),
 ...TT.thin.map(s=>ttStep(s,"thin")),
 {scene:"thick",k:0,en:"Thickening is the dual of thinning. Thickening A by B is A union the hit-or-miss transform of A by B: when a template matches completely, the centre pixel becomes 1. It grows selected foreground regions, somewhat like dilation or closing, and can be used to find an approximate convex hull. Like thinning, it is applied to binary images and produces a binary image.",
   bn:"থিকেনিং হলো থিনিংয়ের দ্বৈত। B দিয়ে A-এর থিকেনিং হলো A ইউনিয়ন B দিয়ে A-এর হিট-অর-মিস ট্রান্সফর্ম: টেমপ্লেট পুরোপুরি মিললে মাঝের পিক্সেল ১ হয়। এটি বাছাই করা ফোরগ্রাউন্ড অঞ্চলকে বড় করে, অনেকটা ডাইলেশন বা ক্লোজিংয়ের মতো, এবং আনুমানিক কনভেক্স হাল খুঁজতে ব্যবহার করা যায়। থিনিংয়ের মতোই এটি বাইনারি ইমেজে প্রয়োগ হয় এবং বাইনারি ইমেজ দেয়।"},
 ttStart("thick"),
 ...TT.thick.map(s=>ttStep(s,"thick"))
],
points:[{en:"<b>Thinning A ⊗ B = A − (A ⊛ B)</b>, applied with B1…B8 in turn, each one repeated until it changes nothing; used for skeletons.",bn:"<b>থিনিং A ⊗ B = A − (A ⊛ B)</b>, B1…B8 পরপর প্রয়োগ, প্রতিটা বারবার যতক্ষণ না আর কিছু বদলায়; স্কেলেটনে ব্যবহৃত।"},{en:"<b>Thickening A ⊙ B = A ∪ (A ⊛ B)</b>: the dual; grows regions (approximate convex hull).",bn:"<b>থিকেনিং A ⊙ B = A ∪ (A ⊛ B)</b>: দ্বৈত; অঞ্চল বড় করে (আনুমানিক কনভেক্স হাল)।"}]}
],
quiz:[
 {q:{en:"Erosion A ⊖ B keeps the points z where…",bn:"ইরোশন A ⊖ B সেই বিন্দু z রাখে যেখানে…"},o:[{en:"(B)z touches A",bn:"(B)z A-কে ছোঁয়"},{en:"(B)z is contained in A",bn:"(B)z পুরোপুরি A-এর ভেতরে"},{en:"(B)z is outside A",bn:"(B)z A-এর বাইরে"},{en:"B is reflected",bn:"B প্রতিফলিত"}],a:1,w:{en:"The SE must fit completely inside the object.",bn:"SE পুরোপুরি বস্তুর ভেতরে এঁটে যেতে হবে।"}},
 {q:{en:"Which operation bridges gaps in broken characters?",bn:"কোন অপারেশন ভাঙা অক্ষরের ফাঁক জোড়ে?"},o:[{en:"Erosion",bn:"ইরোশন"},{en:"Dilation",bn:"ডাইলেশন"},{en:"Thinning",bn:"থিনিং"},{en:"Boundary extraction",bn:"বাউন্ডারি এক্সট্র্যাকশন"}],a:1,w:{en:"Dilation grows objects and joins nearby pieces.",bn:"ডাইলেশন বস্তু বড় করে কাছের অংশ জোড়ে।"}},
 {q:{en:"Opening is…",bn:"ওপেনিং হলো…"},o:[{en:"dilation then erosion",bn:"ডাইলেশন তারপর ইরোশন"},{en:"erosion then dilation",bn:"ইরোশন তারপর ডাইলেশন"},{en:"two erosions",bn:"দুটি ইরোশন"},{en:"A − (A ⊖ B)",bn:"A − (A ⊖ B)"}],a:1,w:{en:"A ∘ B = (A ⊖ B) ⊕ B.",bn:"A ∘ B = (A ⊖ B) ⊕ B।"}},
 {q:{en:"Closing is mainly used to…",bn:"ক্লোজিং মূলত ব্যবহৃত হয়…"},o:[{en:"remove small objects",bn:"ছোট বস্তু সরাতে"},{en:"fill small holes and narrow breaks",bn:"ছোট গর্ত ও সরু ফাটল ভরাতে"},{en:"detect isolated points",bn:"বিচ্ছিন্ন বিন্দু খুঁজতে"},{en:"compress images",bn:"ইমেজ কমপ্রেস করতে"}],a:1,w:{en:"The SE rolls outside the boundary.",bn:"SE বাউন্ডারির বাইরে গড়ায়।"}},
 {q:{en:"The boundary of A is…",bn:"A-এর বাউন্ডারি হলো…"},o:[{en:"A ⊕ B",bn:"A ⊕ B"},{en:"A − (A ⊖ B)",bn:"A − (A ⊖ B)"},{en:"Aᶜ ∩ B",bn:"Aᶜ ∩ B"},{en:"(A ⊕ B) ⊖ B",bn:"(A ⊕ B) ⊖ B"}],a:1,w:{en:"Subtract the eroded set from A.",bn:"A থেকে ইরোড করা সেট বিয়োগ।"}},
 {q:{en:"Hit-or-miss uses B₂ to probe the…",bn:"হিট-অর-মিসে B₂ পরীক্ষা করে…"},o:[{en:"foreground",bn:"ফোরগ্রাউন্ড"},{en:"background",bn:"ব্যাকগ্রাউন্ড"},{en:"histogram",bn:"হিস্টোগ্রাম"},{en:"boundary only",bn:"শুধু বাউন্ডারি"}],a:1,w:{en:"A ⊛ B = (A ⊖ B₁) ∩ (Aᶜ ⊖ B₂).",bn:"A ⊛ B = (A ⊖ B₁) ∩ (Aᶜ ⊖ B₂)।"}},
 {q:{en:"Connected component extraction iterates…",bn:"কানেক্টেড কম্পোনেন্ট এক্সট্র্যাকশনে পুনরাবৃত্তি হয়…"},o:[{en:"X_k = (X_{k−1} ⊕ B) ∩ A",bn:"X_k = (X_{k−1} ⊕ B) ∩ A"},{en:"X_k = (X_{k−1} ⊕ B) ∩ Aᶜ",bn:"X_k = (X_{k−1} ⊕ B) ∩ Aᶜ"},{en:"X_k = X_{k−1} ⊖ B",bn:"X_k = X_{k−1} ⊖ B"},{en:"X_k = A − X_{k−1}",bn:"X_k = A − X_{k−1}"}],a:0,w:{en:"Intersecting with Aᶜ is hole filling instead.",bn:"Aᶜ-এর সাথে ইন্টারসেকশন হলো হোল ফিলিং।"}}
]});
})();
