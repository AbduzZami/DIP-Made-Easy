/* ===== Lecture 10 · Spatial filtering ===== */
(()=>{
const SC=()=>gen("scene",128);
const sl=(id,lab,min,max,step,val)=>`<label>${lab} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}o"></output></label>`;
const pad=(A)=>{const R=A.length,C=A[0].length;return Array.from({length:R+2},(_,r)=>Array.from({length:C+2},(_,c)=>A[Math.min(R-1,Math.max(0,r-1))][Math.min(C-1,Math.max(0,c-1))]))};
const apply3=(P,K,r,c)=>{let s=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)s+=K[i][j]*P[r+i][c+j];return s};
const sharp=(I,K,c)=>{const L=conv(I,K.flat());return mapI(I,(v,i)=>Math.max(0,Math.min(1,v+c*L.a[i])))};
/* ---- step-by-step worked examples (detailed animations) ---- */
const bn=s=>String(s).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const sE=v=>v<0?`minus ${-v}`:String(v),sB=v=>v<0?`বিয়োগ ${bn(-v)}`:bn(v);
const f1=v=>(Math.round(v*10)/10).toFixed(1),f2=v=>String(Math.round(v*100)/100);
const win=(A,r,c,n=3)=>{const o=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push(A[r+i][c+j]);return o};
const wsum=(A,K,r,c)=>{let s=0;for(let i=0;i<K.length;i++)for(let j=0;j<K[0].length;j++)s+=K[i][j]*A[r+i][c+j];return s};
const grid=(R,C,v)=>Array.from({length:R},()=>Array(C).fill(v));
const ONES=[[1,1,1],[1,1,1],[1,1,1]],WAVG=[[1,2,1],[2,4,2],[1,2,1]],LAP=[[0,-1,0],[-1,4,-1],[0,-1,0]];
const SBX=[[-1,-2,-1],[0,0,0],[1,2,1]],SBY=[[-1,0,1],[-2,0,2],[-1,0,1]];
/* chapter 1: a fixed 6 × 6 image so the narration can quote the numbers */
const MC=[[3,4,4,5,6,6],[2,3,5,6,7,6],[2,2,4,6,8,7],[1,2,3,5,7,8],[1,1,2,4,6,7],[0,1,2,3,5,6]];
const MCS=grid(4,4,0).map((r,i)=>r.map((_,j)=>wsum(MC,ONES,i,j)));
/* chapter 3: flat 2s, an edge to 8s and one noisy pixel */
const SW=[[2,2,2,2,8,8],[2,2,2,2,8,8],[2,2,9,2,8,8],[2,2,2,2,8,8],[2,2,2,2,8,8],[2,2,2,2,8,8]];
const SWO=grid(4,4,0).map((r,i)=>r.map((_,j)=>wsum(SW,ONES,i,j)/9));
/* chapter 4: salt and pepper on an edge */
const NL=[[3,3,3,7,7,7],[3,9,3,7,7,7],[3,3,3,7,0,7],[3,3,3,7,7,7],[3,0,3,7,9,7],[3,3,3,7,7,7]];
const med=v=>v.slice().sort((a,b)=>a-b)[4];
const NLM=grid(4,4,0).map((r,i)=>r.map((_,j)=>med(win(NL,i,j)))),NLA=grid(4,4,0).map((r,i)=>r.map((_,j)=>wsum(NL,ONES,i,j)/9));
/* chapter 5: the scan line */
const DF=[5,5,4,3,2,1,0,0,0,6,0,0,0,0,1,3,1,0,0,0,0,7,7,7,7];
const D1=DF.map((v,i)=>i<DF.length-1?DF[i+1]-v:null),D2=DF.map((v,i)=>i>0&&i<DF.length-1?DF[i+1]+DF[i-1]-2*v:null);
/* chapter 6: blurred edge, replicated border */
const LF=[[50,60,90,100],[50,60,90,100],[50,60,90,100],[50,60,90,100]];
/* chapter 8: Sobel example */
const GA=[[10,10,10,200,200,200],[10,10,10,200,200,200],[10,10,10,200,200,200],[100,100,100,20,20,20],[100,100,100,20,20,20],[100,100,100,20,20,20]];
const GX=grid(4,4,0).map((r,i)=>r.map((_,j)=>wsum(GA,SBX,i,j))),GY=grid(4,4,0).map((r,i)=>r.map((_,j)=>wsum(GA,SBY,i,j)));
/* write "a·b" products, dropping zero weights */
const prod=(K,v)=>K.flat().map((k,n)=>k?[k<0,(Math.abs(k)===1?"":Math.abs(k)+"·")+v[n]]:null).filter(Boolean).map(([neg,t],i)=>(i?(neg?" − ":" + "):(neg?"−":""))+t).join("");
lecture({id:"l10",no:"10",title:{en:"Spatial Filtering: Smoothing and Sharpening",bn:"স্পেশাল ফিল্টারিং: স্মুথিং ও শার্পেনিং"},book:{en:"Ch. 3 · Spatial Filtering",bn:"চ্যাপ্টার ৩ · স্পেশাল ফিল্টারিং"},
chapters:[
/* 1 */
{id:"mechanics",slides:"2–8",title:{en:"Mechanics of linear spatial filtering",bn:"লিনিয়ার স্পেশাল ফিল্টারিংয়ের কৌশল"},
svg:`<g id="mc-a"></g><g id="mc-w"></g><g id="mc-o"></g><g id="mc-k"></g><text id="mc-f" class="mono sm" x="40" y="396"></text><text id="mc-f2" class="mono am" x="40" y="424"></text>
<text class="mono xs dim" x="40" y="44">g(x,y) = w(−1,−1)f(x−1,y−1) + w(−1,0)f(x−1,y) + … + w(0,0)f(x,y) + … + w(1,1)f(x+1,y+1)</text>`,
init(svg,_){_.M=mat($$(svg,"#mc-a"),{x:40,y:80,cs:46,data:MC,label:"image f"});_.F=kframe($$(svg,"#mc-k"),_.M,grid(3,3,"1/9"));
  const L=[["w(−1,−1)","w(−1,0)","w(−1,1)"],["w(0,−1)","w(0,0)","w(0,1)"],["w(1,−1)","w(1,0)","w(1,1)"]];_.W=mat($$(svg,"#mc-w"),{x:360,y:80,cs:58,fs:10,data:L,label:"kernel w (1/9 each)"});_.W.cls(1,1,"a");
  _.O=mat($$(svg,"#mc-o"),{x:580,y:120,cs:46,data:grid(4,4,""),label:"output g"});
  _.reset=(svg,n)=>{_.F.hide();_.M.clear("a","c");_.W.clear("a");_.W.cls(1,1,"a");_.O.clear("a");for(let k=0;k<16;k++)_.O.set(k>>2,k&3,k<n?f1(MCS[k>>2][k&3]/9):"");$$(svg,"#mc-f").textContent="";$$(svg,"#mc-f2").textContent=""};
  _.show=(svg,r,c)=>{const v=win(MC,r,c),s=MCS[r][c];_.F.at(r,c);$$(svg,"#mc-f").textContent=`(${v.join(" + ")}) / 9`;$$(svg,"#mc-f2").textContent=`= ${s} / 9 = ${f2(s/9)}   →   g(${r+1},${c+1})`;_.O.clear("a");_.O.set(r,c,f1(s/9));_.O.cls(r,c,"a")}},
steps:[
 {k:0,fx:(svg,_)=>_.reset(svg,0),en:"In spatial filtering we do not work on a single pixel. We take a neighbourhood around it, combine the neighbours, and put the result at the centre pixel. The name filter comes from the frequency domain, where filters pass or reject frequency components. A low-pass filter, for example, smooths by blurring, and the same can be done directly on the image with a spatial filter, also called a mask or kernel.",
   bn:"স্পেশাল ফিল্টারিংয়ে আমরা একটি পিক্সেল নিয়ে কাজ করি না। এর চারপাশের একটি নেইবারহুড নিয়ে প্রতিবেশীদের একত্র করে ফলাফল মাঝের পিক্সেলে বসাই। ফিল্টার নামটি এসেছে ফ্রিকোয়েন্সি ডোমেইন থেকে, যেখানে ফিল্টার কিছু ফ্রিকোয়েন্সি পার হতে দেয় বা আটকায়। যেমন লো-পাস ফিল্টার ঝাপসা করে মসৃণ করে, আর একই কাজ সরাসরি ইমেজে স্পেশাল ফিল্টার দিয়ে করা যায়, যাকে মাস্ক বা কার্নেলও বলে।"},
 {k:0,fx:(svg,_)=>{_.reset(svg,0);const v=win(MC,0,0),s=MCS[0][0],T=[];const L=[[SPD(700),()=>{_.F.at(0,0);$$(svg,"#mc-f2").textContent="kernel centre w(0,0) on f(2,2)"}]];
   for(let n=0;n<9;n++){const i=(n/3)|0,j=n%3;L.push([SPD(750),()=>{_.F.mark(i,j);_.W.clear("a");_.W.cls(i,j,"a");_.M.clear("a");_.M.cls(i,j,"a");T.push(`1/9·${v[n]}`);$$(svg,"#mc-f").textContent=T.join(" + ")}])}
   L.push([SPD(1200),()=>{_.F.mark(-1,-1);_.M.clear("a");_.W.clear("a");_.W.cls(1,1,"a");$$(svg,"#mc-f2").textContent=`= ${s} / 9 = ${f2(s/9)}   →   g(2,2)`;_.O.set(0,0,f1(s/9));_.O.cls(0,0,"a")}]);return anim(L)},
   en:`A linear spatial filter computes a sum of products. Place the kernel so that its centre coefficient, w of 0, 0, sits on the pixel at x, y. Then each coefficient, here one ninth, is multiplied by the pixel under it, one at a time. The nine products are added: ${win(MC,0,0).join(", ")} add up to ${MCS[0][0]}, and ${MCS[0][0]} over 9 is ${f2(MCS[0][0]/9)}. This sum becomes g of x y, the first output pixel.`,
   bn:`লিনিয়ার স্পেশাল ফিল্টার গুণফলের যোগফল হিসাব করে। কার্নেলটি এমনভাবে বসাও যাতে মাঝের সহগ w(০, ০) থাকে x, y পিক্সেলের উপর। তারপর প্রতিটি সহগ, এখানে নয় ভাগের এক, তার নিচের পিক্সেলের সাথে একে একে গুণ হয়। নয়টি গুণফল যোগ হয়: ${bn(win(MC,0,0).join(", "))} মিলে ${bn(MCS[0][0])}, আর ${bn(MCS[0][0])} ভাগ ৯ হলো ${bn(f2(MCS[0][0]/9))}। এই যোগফলই g(x, y), প্রথম আউটপুট পিক্সেল।`},
 {k:0,fx:(svg,_)=>{_.reset(svg,1);return anim([[SPD(500),()=>{_.F.at(0,0)}],[SPD(1300),()=>{_.F.at(0,1);[0,1,2].forEach(i=>_.M.cls(i,3,"c"));$$(svg,"#mc-f2").textContent="the column on the right is new"}],[SPD(1500),()=>_.show(svg,0,1)]])},
   en:`Next, the kernel moves one pixel to the right. The three pixels on the right, shown in green, are new, and the left column drops out. Now the kernel covers ${win(MC,0,1).join(", ")}. Their sum is ${MCS[0][1]}, and ${MCS[0][1]} over 9 is ${f2(MCS[0][1]/9)}, the second output pixel.`,
   bn:`এরপর কার্নেল এক পিক্সেল ডানে সরে। ডানের তিনটি পিক্সেল, সবুজ রঙে, নতুন, আর বাঁয়ের কলামটি বাদ পড়ে। এখন কার্নেলের নিচে আছে ${bn(win(MC,0,1).join(", "))}। এদের যোগফল ${bn(MCS[0][1])}, আর ${bn(MCS[0][1])} ভাগ ৯ হলো ${bn(f2(MCS[0][1]/9))}, দ্বিতীয় আউটপুট পিক্সেল।`},
 {k:0,fx:(svg,_)=>{_.reset(svg,2);const L=[[SPD(400),()=>{}]];for(let k=2;k<16;k++)L.push([SPD(1100),()=>_.show(svg,k>>2,k&3)]);L.push([SPD(900),()=>{_.F.hide();_.O.clear("a");$$(svg,"#mc-f").textContent="";$$(svg,"#mc-f2").textContent="every position covered: a 4 × 4 output"}]);return anim(L)},
   en:"The kernel keeps sliding to the end of the row, then moves down one row, until it has visited every position. Each time, the sum of products divided by 9 goes into the output at the kernel's centre. Because a 3 by 3 kernel must stay inside the 6 by 6 image, the output here is 4 by 4. To keep the full size, the border of the image is padded first, for example with zeros or by repeating the edge pixels.",
   bn:"কার্নেল সারির শেষ পর্যন্ত সরতে থাকে, তারপর এক সারি নিচে নামে, যতক্ষণ না প্রতিটি অবস্থানে যাওয়া হয়। প্রতিবার গুণফলের যোগফল ভাগ ৯ আউটপুটে কার্নেলের কেন্দ্রের জায়গায় বসে। ৩ বাই ৩ কার্নেলকে ৬ বাই ৬ ইমেজের ভেতরে থাকতে হয়, তাই এখানে আউটপুট ৪ বাই ৪। পুরো মাপ রাখতে আগে ইমেজের কিনারা প্যাড করা হয়, যেমন শূন্য দিয়ে বা কিনারার পিক্সেল পুনরাবৃত্তি করে।"}
],
points:[{en:"Kernel (mask, filter) centre w(0,0) aligned with f(x,y); output = <b>sum of products</b>; then move to the next pixel.",bn:"কার্নেলের (মাস্ক, ফিল্টার) কেন্দ্র w(০,০) f(x,y)-এর উপর; আউটপুট = <b>গুণফলের যোগফল</b>; তারপর পরের পিক্সেলে।"},{en:"If the operation on the neighbourhood is linear → linear spatial filtering.",bn:"নেইবারহুডের অপারেশন রৈখিক হলে → লিনিয়ার স্পেশাল ফিল্টারিং।"}]},
/* 2 */
{id:"corrconv",slides:"9–15",title:{en:"Correlation and convolution",bn:"কোরিলেশন ও কনভোলিউশন"},
svg:`<g data-scene="d1"><g data-s="0"><text class="h" x="40" y="50">1-D EXAMPLE · f IS AN IMPULSE</text><g id="cc-f"></g><g id="cc-w"></g><g id="cc-o"></g><text id="cc-t" class="lg am" x="40" y="96"></text><text id="cc-n" class="sm dim" x="40" y="126"></text><text id="cc-p" class="mono am" x="40" y="425"></text></g></g>
<g data-scene="d2"><g data-s="0"><text class="h" x="40" y="50">2-D EXAMPLE · f IS AN IMPULSE</text><g id="c2-f"></g><g id="c2-w"></g><g id="c2-o"></g><g id="c2-k"></g><text id="c2-t" class="lg am" x="330" y="96"></text><text id="c2-p" class="mono" x="330" y="330"></text><text id="c2-n" class="sm dim" x="330" y="360"></text></g></g>`,
init(svg,_){const f=[0,0,0,0,1,0,0,0,0],w=[1,2,4,2,8];_.f=f;_.w=w;_.F=mat($$(svg,"#cc-f"),{x:130,y:180,cs:52,data:[f],label:"f (zero padded)"});
  _.Wg=el($$(svg,"#cc-w"),"g",{style:"transition:transform .5s ease"});_.Wm=mat(_.Wg,{x:130,y:260,cs:52,data:[w]});_.O=mat($$(svg,"#cc-o"),{x:234,y:350,cs:52,data:[Array(5).fill("")],label:"output"});
  _.reset1=(svg,ker,name,note)=>{for(let i=0;i<5;i++){_.Wm.set(0,i,ker[i]);_.O.set(0,i,"")}_.O.clear("a");_.F.clear("on","a");_.Wm.clear("a");_.Wg.style.transform="";$$(svg,"#cc-t").textContent=name;$$(svg,"#cc-n").textContent=note;$$(svg,"#cc-p").textContent=""};
  _.sweep1=(svg,ker,L,end)=>{for(let s=0;s<5;s++)L.push([SPD(1700),()=>{_.Wg.style.transform=`translate(${s*52}px,0)`;_.F.clear("on","a");let v=0;for(let i=0;i<5;i++){v+=ker[i]*f[s+i];_.F.cls(0,s+i,f[s+i]?"a":"on")}
      $$(svg,"#cc-p").textContent=ker.map((k,i)=>`${k}·${f[s+i]}`).join(" + ")+` = ${v}`;_.O.set(0,s,v);_.O.clear("a");_.O.cls(0,s,"a")}]);
    L.push([SPD(900),()=>{_.F.clear("on","a");$$(svg,"#cc-p").textContent=end}]);return L};
  const P=grid(7,7,0);P[3][3]=1;_.P=P;_.M2=mat($$(svg,"#c2-f"),{x:40,y:90,cs:36,fs:13,data:P,label:"f, padded with zeros"});
  for(let r=0;r<7;r++)for(let c=0;c<7;c++)if(r<1||c<1||r>5||c>5)_.M2.cls(r,c,"on");_.M2.cls(3,3,"a");
  _.K2=[[1,2,3],[4,5,6],[7,8,9]];_.Wd=mat($$(svg,"#c2-w"),{x:330,y:130,cs:40,data:_.K2,label:"w"});_.O2=mat($$(svg,"#c2-o"),{x:520,y:90,cs:40,data:grid(5,5,""),label:"output"});
  _.F2=kframe($$(svg,"#c2-k"),_.M2,_.K2);
  _.run2=(svg,K,name)=>{_.F2.set(K);for(let i=0;i<3;i++)for(let j=0;j<3;j++)_.Wd.set(i,j,K[i][j]);_.O2.clear("a");for(let k=0;k<25;k++)_.O2.set((k/5)|0,k%5,"");$$(svg,"#c2-t").textContent=name;$$(svg,"#c2-p").textContent="";
    const L=[[SPD(800),()=>_.F2.at(0,0)]];for(let k=0;k<25;k++){const r=(k/5)|0,c=k%5;L.push([SPD(650),()=>{_.F2.at(r,c);const v=wsum(_.P,K,r,c);_.O2.set(r,c,v);_.O2.clear("a");_.O2.cls(r,c,"a");
      const i=3-r,j=3-c;_.F2.mark(i,j);$$(svg,"#c2-p").textContent=v?`only w = ${v} sits on the 1 → ${v}`:"every product is 0 → 0"}])}
    L.push([SPD(900),()=>{_.F2.hide();_.O2.clear("a");for(let r=1;r<4;r++)for(let c=1;c<4;c++)_.O2.cls(r,c,"c");$$(svg,"#c2-p").textContent=""}]);return L}},
steps:[
 {scene:"d1",k:0,fx:(svg,_)=>{_.reset1(svg,_.w,"Correlation","slide w along f; at each stop, multiply and add");return anim(_.sweep1(svg,_.w,[[SPD(700),()=>{}]],"result: w reversed (8 2 4 2 1)"))},
   en:"Correlation moves the kernel over the image and computes the sum of products at each location. Watch the five stops. At the first, only the last coefficient, 8, lies on the impulse, so the output is 8. Then 2, then 4, then 2, then 1. When f is a single impulse, correlation gives a copy of the kernel, but reversed: 8, 2, 4, 2, 1.",
   bn:"কোরিলেশনে কার্নেলকে ইমেজের উপর সরিয়ে প্রতিটি জায়গায় গুণফলের যোগফল হিসাব করা হয়। পাঁচটি অবস্থান লক্ষ করো। প্রথমটিতে শুধু শেষ সহগ ৮ ইমপালসের উপর পড়ে, তাই আউটপুট ৮। তারপর ২, তারপর ৪, তারপর ২, তারপর ১। f যখন একটি মাত্র ইমপালস, কোরিলেশন কার্নেলের একটি কপি দেয়, কিন্তু উল্টো: ৮, ২, ৪, ২, ১।"},
 {scene:"d1",k:0,fx:(svg,_)=>{_.reset1(svg,_.w,"Convolution: rotate w by 180° first","");const r=_.w.slice().reverse();
   const L=[[SPD(900),()=>_.Wm.clear("a")],[SPD(1400),()=>{for(let i=0;i<5;i++){_.Wm.set(0,i,r[i]);_.Wm.cls(0,i,"a")}$$(svg,"#cc-n").textContent="w rotated: 8 2 4 2 1"}],[SPD(700),()=>_.Wm.clear("a")]];
   return anim(_.sweep1(svg,r,L,"result: an exact copy of w (1 2 4 2 8)"))},
   en:"Convolution is the same process, except the kernel is first rotated by 180 degrees, so 1, 2, 4, 2, 8 becomes 8, 2, 4, 2, 1. Sliding it over the impulse now gives 1, 2, 4, 2, 8: an exact copy of the kernel. In two dimensions, rotating by 180 degrees means flipping the kernel both horizontally and vertically. For symmetric kernels, correlation and convolution give the same result.",
   bn:"কনভোলিউশনও একই প্রক্রিয়া, শুধু আগে কার্নেলকে ১৮০ ডিগ্রি ঘুরিয়ে নেওয়া হয়, ফলে ১, ২, ৪, ২, ৮ হয়ে যায় ৮, ২, ৪, ২, ১। এবার ইমপালসের উপর সরালে পাওয়া যায় ১, ২, ৪, ২, ৮: কার্নেলের হুবহু কপি। দ্বিমাত্রায় ১৮০ ডিগ্রি ঘোরানো মানে কার্নেলকে আনুভূমিক ও উল্লম্ব দুই দিকেই উল্টানো। প্রতিসম কার্নেলে কোরিলেশন ও কনভোলিউশন একই ফল দেয়।"},
 {scene:"d2",k:0,fx:(svg,_)=>anim(_.run2(svg,_.K2,"2-D correlation")),
   en:"In two dimensions it works the same way. Here f is a 5 by 5 image with a single 1 in the middle, padded with zeros, and w holds the numbers 1 to 9. The kernel visits all 25 positions. Most of the time every product is zero. Only when one coefficient lands on the 1 does the output take that coefficient's value. The result is 9, 8, 7, then 6, 5, 4, then 3, 2, 1: the kernel rotated by 180 degrees.",
   bn:"দ্বিমাত্রায়ও একইভাবে কাজ হয়। এখানে f একটি ৫ বাই ৫ ইমেজ, মাঝে একটি মাত্র ১, চারপাশে শূন্য দিয়ে প্যাড করা, আর w-তে আছে ১ থেকে ৯। কার্নেল ২৫টি অবস্থানেই যায়। বেশিরভাগ সময় সব গুণফল শূন্য। শুধু যখন কোনো সহগ ১-এর উপর পড়ে, তখন আউটপুট সেই সহগের মান পায়। ফলাফল ৯, ৮, ৭, তারপর ৬, ৫, ৪, তারপর ৩, ২, ১: অর্থাৎ ১৮০ ডিগ্রি ঘোরানো কার্নেল।"},
 {scene:"d2",k:0,fx:(svg,_)=>anim(_.run2(svg,_.K2.map(r=>r.slice().reverse()).reverse(),"2-D convolution: w rotated 180°")),
   en:"For 2-D convolution, first rotate w by 180 degrees, so the 9 moves to the top left and the 1 to the bottom right. Sliding this rotated kernel over the impulse gives 1, 2, 3, then 4, 5, 6, then 7, 8, 9: an exact copy of w. This is why convolving with an impulse reproduces the kernel.",
   bn:"দ্বিমাত্রিক কনভোলিউশনে আগে w-কে ১৮০ ডিগ্রি ঘোরাও, ফলে ৯ চলে যায় উপরে বাঁয়ে আর ১ নিচে ডানে। এই ঘোরানো কার্নেল ইমপালসের উপর সরালে পাওয়া যায় ১, ২, ৩, তারপর ৪, ৫, ৬, তারপর ৭, ৮, ৯: w-এর হুবহু কপি। এজন্যই ইমপালসের সাথে কনভোলিউশন করলে কার্নেলটাই ফিরে আসে।"}
],
points:[{en:"<b>Correlation</b>: slide the kernel, sum of products. <b>Convolution</b>: same, after rotating the kernel by 180°.",bn:"<b>কোরিলেশন</b>: কার্নেল সরাও, গুণফলের যোগফল। <b>কনভোলিউশন</b>: একই, কার্নেল ১৮০° ঘুরিয়ে।"},{en:"Impulse in → correlation gives w reversed; convolution gives w.",bn:"ইমপালস ইনপুট → কোরিলেশন দেয় উল্টো w; কনভোলিউশন দেয় w।"}]},
/* 3 */
{id:"smoothing",slides:"16–26",title:{en:"Linear smoothing filters",bn:"লিনিয়ার স্মুথিং ফিল্টার"},
svg:`<g data-scene="tree"><g data-s="0" id="sf-t"></g></g>
<g data-scene="box"><g data-s="0"><g id="sb-k"></g><g id="sb-k2"></g><g id="sb-e"></g><text class="mono am" x="470" y="380">1/9 (1+5+7+2+4+8+3+6+9) = 45/9 = 5</text></g></g>
<g data-scene="calc"><g data-s="0"><g id="sc-i"></g><g id="sc-p"></g><g id="sc-k"></g><text id="sc-t" class="lg am" x="40" y="60"></text><text id="sc-s" class="mono" x="560" y="150"></text><text id="sc-s2" class="mono sm dim" x="560" y="180"></text><text id="sc-r" class="mono lg am" x="560" y="250"></text><text id="sc-n" class="sm" x="40" y="410"></text></g></g>
<g data-scene="sweep"><g data-s="0"><g id="sw-i"></g><g id="sw-o"></g><g id="sw-k"></g><text id="sw-f" class="mono sm" x="400" y="370"></text><text id="sw-f2" class="mono am" x="400" y="400"></text></g></g>
<g data-scene="demo"><g data-s="0"><g id="sd-i"></g></g></g>
<g data-scene="hub"><g data-s="0"><g id="sh-i"></g></g></g>`,
init(svg,_){const t=$$(svg,"#sf-t");const N=(x,y,s,c)=>{el(t,"rect",{x:x-80,y:y-22,width:160,height:44,rx:10,class:c||"box"});txt(t,x,y+5,s,"c sm")};
  [[220,150],[580,150]].forEach(([x,y])=>el(t,"line",{x1:400,y1:72,x2:x,y2:y-22,class:"link"}));[[120,260,220],[320,260,220],[480,260,580],[680,260,580]].forEach(([x,y,p])=>el(t,"line",{x1:p,y1:172,x2:x,y2:y-22,class:"link"}));
  N(400,50,"Spatial filter","boxa");N(220,150,"Smoothing","boxb");N(580,150,"Sharpening","boxb");N(120,260,"Linear");N(320,260,"Non-linear");N(480,260,"2nd derivative");N(680,260,"1st derivative");
  txt(t,120,310,"box, weighted average","c dim xs");txt(t,320,310,"median, min, max","c dim xs");txt(t,480,310,"Laplacian, unsharp","c dim xs");txt(t,680,310,"gradient (Sobel)","c dim xs");
  mat($$(svg,"#sb-k"),{x:60,y:110,cs:52,data:[[1,1,1],[1,1,1],[1,1,1]],label:"box: 1/9 ×"});mat($$(svg,"#sb-k2"),{x:260,y:110,cs:52,data:[[1,2,1],[2,4,2],[1,2,1]],label:"weighted: 1/16 ×"});
  const e=mat($$(svg,"#sb-e"),{x:520,y:110,cs:52,data:[[1,5,7],[2,4,8],[3,6,9]],label:"image"});e.cls(1,1,"d");
  txt($$(svg,"#sb-e"),60,320,"weighted average: bigger weight near the centre → less blurring","sm dim");
  _.E=[[1,5,7],[2,4,8],[3,6,9]];_.CI=mat($$(svg,"#sc-i"),{x:40,y:110,cs:70,data:_.E,label:"image (centre 4)"});_.CP=mat($$(svg,"#sc-p"),{x:300,y:110,cs:70,data:grid(3,3,""),label:"products w · f"});
  _.CF=kframe($$(svg,"#sc-k"),_.CI,ONES);
  _.calc=(svg,K,div,name,note)=>{_.CF.set(K);_.CF.hide();_.CI.clear("a");_.CP.clear("a");for(let k=0;k<9;k++)_.CP.set((k/3)|0,k%3,"");["#sc-s","#sc-s2","#sc-r"].forEach(q=>$$(svg,q).textContent="");$$(svg,"#sc-t").textContent=name;$$(svg,"#sc-n").textContent=note;
    const L=[[SPD(800),()=>_.CF.at(0,0)]];let s=0;const run=[];
    for(let k=0;k<9;k++){const i=(k/3)|0,j=k%3,p=K[i][j]*_.E[i][j];L.push([SPD(900),()=>{_.CF.mark(i,j);_.CI.clear("a");_.CI.cls(i,j,"a");_.CP.set(i,j,p);_.CP.clear("a");_.CP.cls(i,j,"a");s+=p;run.push(s);
      $$(svg,"#sc-s").textContent=`${K[i][j]} × ${_.E[i][j]} = ${p}`;$$(svg,"#sc-s2").textContent="running sum: "+run.join(", ")}])}
    L.push([SPD(1400),()=>{_.CF.mark(-1,-1);_.CI.clear("a");_.CP.clear("a");$$(svg,"#sc-s").textContent=`sum = ${s}`;$$(svg,"#sc-r").textContent=`${s} / ${div} = ${f2(s/div)}`}]);return L};
  _.SI=mat($$(svg,"#sw-i"),{x:40,y:80,cs:48,data:SW,label:"image with an edge and one noisy pixel"});_.SI.cls(2,2,"d");_.SO=mat($$(svg,"#sw-o"),{x:430,y:110,cs:56,data:grid(4,4,""),label:"3 × 3 box output"});
  _.SF=kframe($$(svg,"#sw-k"),_.SI,ONES,{nolab:1});
  const I=SC();[[3,"3 × 3"],[11,"11 × 11"],[21,"21 × 21"]].forEach(([n,l],i)=>img2($$(svg,"#sd-i"),30+(i+1)*190,90,170,170,l).show(boxBlur(I,n)));img2($$(svg,"#sd-i"),30,90,170,170,"original").show(I);
  const r=rng(4);const H=mk(128,128,(x,y)=>{let v=.03;[[.3,.35,.08],[.7,.6,.11],[.45,.75,.06]].forEach(([a,b,s])=>v+=.9*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s)));return v});for(let i=0;i<260;i++){const x=r()*128|0,y=r()*128|0;H.a[y*128+x]=.6+r()*.4}
  const Hb=boxBlur(H,9);img2($$(svg,"#sh-i"),30,90,220,220,"image with many small stars").show(H);img2($$(svg,"#sh-i"),290,90,220,220,"averaged (large mask)").show(Hb);img2($$(svg,"#sh-i"),550,90,220,220,"thresholded").show(mapI(Hb,v=>v>.3?1:0))},
steps:[
 {scene:"tree",k:0,en:"Spatial filters fall into two groups: smoothing and sharpening. Smoothing filters can be linear, like the box and weighted average filters, or non-linear, like median, min and max. Sharpening uses derivatives.",
   bn:"স্পেশাল ফিল্টার দুই দলে ভাগ: স্মুথিং ও শার্পেনিং। স্মুথিং ফিল্টার লিনিয়ার হতে পারে, যেমন বক্স ও ওয়েটেড অ্যাভারেজ ফিল্টার, অথবা নন-লিনিয়ার, যেমন মিডিয়ান, মিন ও ম্যাক্স। শার্পেনিংয়ে ডেরিভেটিভ ব্যবহৃত হয়।"},
 {scene:"box",k:0,en:"Smoothing, or averaging, filters reduce sharp transitions in intensity. Since random noise consists of sharp transitions, the main use is noise reduction. They are also called low-pass filters. The standard average, or box, filter replaces each pixel by the average of its 3 by 3 neighbours. For this example, the sum is 45, and 45 over 9 is 5. The weighted average filter gives more weight to the centre to reduce blurring.",
   bn:"স্মুথিং বা অ্যাভারেজিং ফিল্টার তীব্রতার আকস্মিক পরিবর্তন কমায়। এলোমেলো নয়েজ যেহেতু আকস্মিক পরিবর্তন দিয়ে তৈরি, তাই এর প্রধান ব্যবহার নয়েজ কমানো। এদের লো-পাস ফিল্টারও বলে। স্ট্যান্ডার্ড অ্যাভারেজ বা বক্স ফিল্টার প্রতিটি পিক্সেলকে তার ৩ বাই ৩ প্রতিবেশীর গড় দিয়ে বদলায়। এই উদাহরণে যোগফল ৪৫, আর ৪৫ ভাগ ৯ হলো ৫। ওয়েটেড অ্যাভারেজ ফিল্টার ঝাপসা কমাতে মাঝের পিক্সেলকে বেশি ওজন দেয়।"},
 {scene:"calc",k:0,fx:(svg,_)=>anim(_.calc(svg,ONES,9,"Box filter, one product at a time","every weight is 1, and the sum is divided by 9")),
   en:"Let's work the box filter out cell by cell. The kernel is placed on the 3 by 3 image with 4 at the centre. Every weight is 1, so each product is just the pixel value: 1, 5, 7, 2, 4, 8, 3, 6 and 9. The running sum grows to 45. Dividing by 9 gives 5, which replaces the centre pixel 4.",
   bn:"চলো বক্স ফিল্টারটি ঘর ধরে ধরে হিসাব করি। কার্নেলটি ৩ বাই ৩ ইমেজের উপর বসানো, যার মাঝে ৪। প্রতিটি ওজন ১, তাই প্রতিটি গুণফল শুধু পিক্সেলের মান: ১, ৫, ৭, ২, ৪, ৮, ৩, ৬ ও ৯। চলমান যোগফল বেড়ে ৪৫ হয়। ৯ দিয়ে ভাগ করলে ৫, যা মাঝের পিক্সেল ৪-এর জায়গায় বসে।"},
 {scene:"calc",k:0,fx:(svg,_)=>anim(_.calc(svg,WAVG,16,"Weighted average, one product at a time","weights 1 2 1 / 2 4 2 / 1 2 1, divided by their sum, 16")),
   en:"Now the weighted average. The weights are 1, 2, 1, then 2, 4, 2, then 1, 2, 1, and they add up to 16. The products are 1, 10, 7, 4, 16, 16, 3, 12 and 9, and their sum is 78. Dividing by 16 gives about 4.88, which rounds to 5. The centre pixel counts four times as much as a corner, so the result stays closer to the original pixel and blurs less.",
   bn:"এবার ওয়েটেড অ্যাভারেজ। ওজনগুলো ১, ২, ১, তারপর ২, ৪, ২, তারপর ১, ২, ১, আর এদের যোগফল ১৬। গুণফলগুলো ১, ১০, ৭, ৪, ১৬, ১৬, ৩, ১২ ও ৯, আর এদের যোগফল ৭৮। ১৬ দিয়ে ভাগ করলে প্রায় ৪.৮৮, রাউন্ড করে ৫। মাঝের পিক্সেল কোণের চেয়ে চার গুণ গুরুত্ব পায়, তাই ফল মূল পিক্সেলের কাছাকাছি থাকে আর ঝাপসা কম হয়।"},
 {scene:"sweep",k:0,fx:(svg,_)=>{_.SF.hide();_.SO.clear("a","d");for(let k=0;k<16;k++)_.SO.set(k>>2,k&3,"");$$(svg,"#sw-f").textContent="";$$(svg,"#sw-f2").textContent="";const L=[[SPD(700),()=>_.SF.at(0,0)]];
   for(let k=0;k<16;k++){const r=k>>2,c=k&3;L.push([SPD(1200),()=>{_.SF.at(r,c);const v=win(SW,r,c);$$(svg,"#sw-f").textContent=`(${v.join("+")}) / 9`;$$(svg,"#sw-f2").textContent=`= ${wsum(SW,ONES,r,c)} / 9 = ${f1(SWO[r][c])}`;_.SO.set(r,c,f1(SWO[r][c]));_.SO.clear("a");_.SO.cls(r,c,"a")}])}
   L.push([SPD(1000),()=>{_.SF.hide();_.SO.clear("a");for(let c=0;c<4;c++)_.SO.cls(3,c,"a");$$(svg,"#sw-f").textContent="noise spread out; the edge 2 → 8 became 2, 4, 6";$$(svg,"#sw-f2").textContent=""}]);return anim(L)},
   en:`Now let the box filter slide over a whole image. On the left, a flat region of 2s meets a region of 8s, and one noisy pixel has the value 9. At each stop, the nine values under the kernel are averaged. The noisy 9 is spread out: where the kernel covers it in the flat region, the output is only about ${f1(SWO[0][0])}. But the sharp edge is spread out too: in the bottom row of the output, the jump from 2 to 8 has become 2, 4, 6. Smoothing reduces noise, but it also blurs edges.`,
   bn:`এবার বক্স ফিল্টারটিকে পুরো ইমেজের উপর সরাই। বাঁয়ে ২-এর একটি সমান অঞ্চল ৮-এর অঞ্চলের সাথে মিলেছে, আর একটি নয়েজ পিক্সেলের মান ৯। প্রতিটি অবস্থানে কার্নেলের নিচের নয়টি মানের গড় নেওয়া হয়। নয়েজের ৯ ছড়িয়ে পড়ে: সমান অঞ্চলে কার্নেল যেখানে একে ঢাকে, সেখানে আউটপুট মাত্র প্রায় ${bn(f1(SWO[0][0]))}। কিন্তু তীক্ষ্ণ কিনারাও ছড়িয়ে যায়: আউটপুটের নিচের সারিতে ২ থেকে ৮-এর লাফ হয়ে গেছে ২, ৪, ৬। স্মুথিং নয়েজ কমায়, কিন্তু কিনারাও ঝাপসা করে।`},
 {scene:"demo",k:0,en:"The drawback of averaging is that it blurs edges. Larger kernels, like 11 by 11 and 21 by 21, blur more and more.",
   bn:"অ্যাভারেজিংয়ের অসুবিধা হলো এটি কিনারা ঝাপসা করে। বড় কার্নেল, যেমন ১১ বাই ১১ ও ২১ বাই ২১, আরও বেশি ঝাপসা করে।"},
 {scene:"hub",k:0,en:"Blurring can be useful. To extract large objects, average with a large mask so small objects blend into the background, then threshold. This is how the brightest large objects are picked out of a Hubble telescope image. Smoothing also removes small objects and bridges small gaps in lines and curves.",
   bn:"ঝাপসা করাও কাজে লাগতে পারে। বড় বস্তু আলাদা করতে বড় মাস্ক দিয়ে গড় নিলে ছোট বস্তুগুলো ব্যাকগ্রাউন্ডে মিশে যায়, তারপর থ্রেশহোল্ড করা হয়। এভাবেই হাবল টেলিস্কোপের ছবি থেকে সবচেয়ে উজ্জ্বল বড় বস্তুগুলো আলাদা করা হয়। স্মুথিং ছোট বস্তু দূর করে এবং রেখা ও বক্ররেখার ছোট ফাঁকও জোড়া লাগায়।"}
],
points:[{en:"Smoothing (averaging, low-pass): noise reduction, blurring, removing small objects, bridging gaps.",bn:"স্মুথিং (অ্যাভারেজিং, লো-পাস): নয়েজ কমানো, ঝাপসা করা, ছোট বস্তু সরানো, ফাঁক জোড়া।"},{en:"Box filter: 1/9 of all ones; example average = 45/9 = 5. Weighted average: the standard 3 × 3 kernel is 1/16 [1 2 1; 2 4 2; 1 2 1].",bn:"বক্স ফিল্টার: সব ১, ভাগ ৯; উদাহরণের গড় = ৪৫/৯ = ৫। ওয়েটেড অ্যাভারেজ: আদর্শ ৩ × ৩ কার্নেল ১/১৬ [১ ২ ১; ২ ৪ ২; ১ ২ ১]।"}]},
/* 4 */
{id:"nonlinear",slides:"27–29",title:{en:"Non-linear filters: median, min, max",bn:"নন-লিনিয়ার ফিল্টার: মিডিয়ান, মিন, ম্যাক্স"},
svg:`<g data-scene="sp"><g data-s="0"><g id="nl-i"></g></g></g>
<g data-scene="ex"><g data-s="0"><g id="nl-m"></g><g id="nl-k"></g><g id="nl-s"></g><text id="nl-r" class="mono" x="430" y="270"></text><text id="nl-r2" class="mono" x="430" y="300"></text><text id="nl-r3" class="mono am" x="430" y="330"></text><text id="nl-r4" class="mono" x="430" y="360"></text><text id="nl-r0" class="sm dim" x="430" y="220"></text></g></g>
<g data-scene="sw"><g data-s="0"><g id="nw-i"></g><g id="nw-k"></g><g id="nw-s"></g><g id="nw-o"></g><g id="nw-a"></g><text id="nw-t" class="sm" x="40" y="415"></text></g></g>`,
init(svg,_){const B=gen("board",128),N=noiseSP(B,.2);const g=$$(svg,"#nl-i");img2(g,30,90,220,220,"salt and pepper noise").show(N);img2(g,290,90,220,220,"3 × 3 average").show(boxBlur(N,3));img2(g,550,90,220,220,"3 × 3 median").show(rankF(N,1,"med"));
  const D=[[1,8,8,0,7],[4,7,9,5,7],[5,4,6,8,6],[4,2,0,1,5],[0,1,0,2,0]];_.D=D;_.M=mat($$(svg,"#nl-m"),{x:40,y:90,cs:56,data:D,label:"centre pixel: 6"});_.M.cls(2,2,"d");
  _.F=kframe($$(svg,"#nl-k"),_.M,grid(3,3,""),{nolab:1});_.S=mat($$(svg,"#nl-s"),{x:430,y:120,cs:36,data:[Array(9).fill("")],label:"neighbourhood values"});
  _.NI=mat($$(svg,"#nw-i"),{x:40,y:80,cs:46,data:NL,label:"edge with salt (9) and pepper (0)"});[[1,1],[2,4],[4,1],[4,4]].forEach(([r,c])=>_.NI.cls(r,c,"d"));_.NF=kframe($$(svg,"#nw-k"),_.NI,grid(3,3,""),{nolab:1});
  _.NS=mat($$(svg,"#nw-s"),{x:400,y:100,cs:38,data:[Array(9).fill("")],label:"sorted"});_.NO=mat($$(svg,"#nw-o"),{x:400,y:200,cs:40,data:grid(4,4,""),label:"3 × 3 median"});_.NA=mat($$(svg,"#nw-a"),{x:600,y:200,cs:40,fs:12,data:grid(4,4,""),label:"3 × 3 mean"})},
steps:[
 {scene:"sp",k:0,en:"Non-linear smoothing filters are based on ordering the pixels in the neighbourhood. They are mainly used for impulse, or salt and pepper, noise. The median filter replaces each pixel by the median of its neighbours. Averaging smears the noise dots, but the median removes them almost completely.",
   bn:"নন-লিনিয়ার স্মুথিং ফিল্টার নেইবারহুডের পিক্সেলগুলো সাজানোর উপর ভিত্তি করে কাজ করে। এগুলো প্রধানত ইমপালস বা সল্ট অ্যান্ড পেপার নয়েজের জন্য ব্যবহৃত হয়। মিডিয়ান ফিল্টার প্রতিটি পিক্সেলকে তার প্রতিবেশীদের মিডিয়ান দিয়ে বদলায়। অ্যাভারেজিং নয়েজের বিন্দুগুলো ছড়িয়ে দেয়, কিন্তু মিডিয়ান এগুলো প্রায় পুরোপুরি দূর করে।"},
 {scene:"ex",k:0,fx:(svg,_)=>{const v=[];for(let r=1;r<4;r++)for(let c=1;c<4;c++)v.push(_.D[r][c]);const s=v.slice().sort((a,b)=>a-b);const W=WAVG;let ws=0;for(let r=0;r<3;r++)for(let c=0;c<3;c++)ws+=W[r][c]*_.D[r+1][c+1];const sum=v.reduce((a,b)=>a+b,0);
   _.F.hide();_.M.clear("a");_.S.clear("a","c","d");for(let i=0;i<9;i++)_.S.set(0,i,"");["#nl-r","#nl-r2","#nl-r3","#nl-r4","#nl-r0"].forEach(q=>$$(svg,q).textContent="");
   const L=[[SPD(700),()=>_.F.at(1,1)]];v.forEach((x,i)=>L.push([SPD(600),()=>{const r=1+((i/3)|0),c=1+i%3;_.F.mark(r-1,c-1);_.M.clear("a");_.M.cls(r,c,"a");_.S.set(0,i,x);_.S.clear("a");_.S.cls(0,i,"a");$$(svg,"#nl-r0").textContent=`copy row by row: ${i+1} of 9`}]));
   L.push([SPD(1400),()=>{_.F.mark(-1,-1);_.M.clear("a");_.S.clear("a");s.forEach((x,i)=>_.S.set(0,i,x));$$(svg,"#nl-r0").textContent="sorted from smallest to largest"}]);
   L.push([SPD(1300),()=>$$(svg,"#nl-r").textContent=`mean = ${sum}/9 = ${f2(sum/9)} ≈ ${Math.round(sum/9)}`]);
   L.push([SPD(1300),()=>$$(svg,"#nl-r2").textContent=`weighted (1/16) = ${ws}/16 = ${f2(ws/16)} ≈ ${Math.round(ws/16)}`]);
   L.push([SPD(1300),()=>{_.S.cls(0,4,"a");$$(svg,"#nl-r3").textContent=`median = 5th of 9 = ${s[4]}`}]);
   L.push([SPD(1300),()=>{_.S.cls(0,8,"c");_.S.cls(0,0,"d");$$(svg,"#nl-r4").textContent=`max = ${s[8]}   min = ${s[0]}`}]);return anim(L)},
   en:"Let's compute all five for the centre pixel, 6. The 3 by 3 window is copied row by row: 7, 9, 5, 4, 6, 8, 2, 0 and 1. The mean is 42 over 9, about 4.67, which rounds to 5. The weighted average is 81 over 16, about 5. Sorting the values gives 0, 1, 2, 4, 5, 6, 7, 8, 9, and the middle one, the fifth of nine, is the median: 5. The last value is the max, 9, and the first is the min, 0. Max filters find the brightest points, and min filters find the darkest.",
   bn:"চলো মাঝের পিক্সেল ৬-এর জন্য পাঁচটিই হিসাব করি। ৩ বাই ৩ জানালাটি সারি ধরে কপি করা হলো: ৭, ৯, ৫, ৪, ৬, ৮, ২, ০ ও ১। গড় হলো ৪২ ভাগ ৯, প্রায় ৪.৬৭, রাউন্ড করে ৫। ওয়েটেড অ্যাভারেজ ৮১ ভাগ ১৬, প্রায় ৫। মানগুলো সাজালে পাই ০, ১, ২, ৪, ৫, ৬, ৭, ৮, ৯, আর মাঝেরটি, নয়টির মধ্যে পঞ্চমটি, হলো মিডিয়ান: ৫। শেষ মানটি ম্যাক্স, ৯, আর প্রথমটি মিন, ০। ম্যাক্স ফিল্টার সবচেয়ে উজ্জ্বল বিন্দু খোঁজে, আর মিন ফিল্টার সবচেয়ে অন্ধকার।"},
 {scene:"sw",k:0,fx:(svg,_)=>{_.NF.hide();_.NO.clear("a");_.NA.clear("a");_.NS.clear("a");for(let k=0;k<16;k++){_.NO.set(k>>2,k&3,"");_.NA.set(k>>2,k&3,"")}for(let i=0;i<9;i++)_.NS.set(0,i,"");$$(svg,"#nw-t").textContent="";
   const L=[[SPD(700),()=>_.NF.at(0,0)]];for(let k=0;k<16;k++){const r=k>>2,c=k&3,s=win(NL,r,c).sort((a,b)=>a-b);L.push([SPD(1300),()=>{_.NF.at(r,c);s.forEach((x,i)=>_.NS.set(0,i,x));_.NS.clear("a");_.NS.cls(0,4,"a");_.NO.set(r,c,s[4]);_.NO.clear("a");_.NO.cls(r,c,"a");
     $$(svg,"#nw-t").textContent=`window at row ${r+2}, column ${c+2}: median of the 9 sorted values = ${s[4]}`}])}
   L.push([SPD(1000),()=>{_.NF.hide();_.NO.clear("a");$$(svg,"#nw-t").textContent="all four noise pixels are gone, and the edge 3 | 7 is still sharp"}]);return anim(L)},
   en:"Now slide a 3 by 3 median filter over a whole image. It has a sharp edge from 3 to 7, two salt pixels of 9 and two pepper pixels of 0. At each stop, the nine values are sorted and the middle one is kept. A single 9 or 0 always ends up at one end of the sorted list, so it never becomes the median. The output has no noise at all, and the edge stays perfectly sharp: 3, 3, then 7, 7.",
   bn:"এবার একটি ৩ বাই ৩ মিডিয়ান ফিল্টার পুরো ইমেজের উপর সরাই। এতে ৩ থেকে ৭-এ একটি তীক্ষ্ণ কিনারা, ৯ মানের দুটি সল্ট পিক্সেল আর ০ মানের দুটি পেপার পিক্সেল আছে। প্রতিটি অবস্থানে নয়টি মান সাজিয়ে মাঝেরটি রাখা হয়। একটি একক ৯ বা ০ সবসময় সাজানো তালিকার এক প্রান্তে চলে যায়, তাই কখনো মিডিয়ান হয় না। আউটপুটে কোনো নয়েজ নেই, আর কিনারাটি পুরোপুরি তীক্ষ্ণ থাকে: ৩, ৩, তারপর ৭, ৭।"},
 {scene:"sw",k:0,fx:(svg,_)=>{_.NF.hide();_.NS.clear("a");for(let i=0;i<9;i++)_.NS.set(0,i,"");for(let k=0;k<16;k++){_.NO.set(k>>2,k&3,NLM[k>>2][k&3]);_.NA.set(k>>2,k&3,"")}_.NO.clear("a");_.NA.clear("a");$$(svg,"#nw-t").textContent="";
   const L=[[SPD(600),()=>{}]];for(let k=0;k<16;k++){const r=k>>2,c=k&3;L.push([SPD(650),()=>{_.NF.at(r,c);_.NA.set(r,c,f1(NLA[r][c]));_.NA.clear("a");_.NA.cls(r,c,"a")}])}
   L.push([SPD(1000),()=>{_.NF.hide();_.NA.clear("a");$$(svg,"#nw-t").textContent="the mean smears the noise and blurs the edge"}]);return anim(L)},
   en:`For comparison, here is the 3 by 3 mean of the same image. The noise does not disappear. It leaks into its neighbours, so the output shows values like ${f1(NLA[0][0])} where the image should be 3, and ${f1(NLA[3][2])} where it should be 7. The edge also turns into a soft ramp. This is why the median filter is the best choice for salt and pepper noise.`,
   bn:`তুলনার জন্য, একই ইমেজের ৩ বাই ৩ গড় দেখো। নয়েজ দূর হয় না। এটি প্রতিবেশীদের মধ্যে ছড়িয়ে পড়ে, তাই যেখানে মান ৩ হওয়ার কথা সেখানে ${bn(f1(NLA[0][0]))}, আর যেখানে ৭ হওয়ার কথা সেখানে ${bn(f1(NLA[3][2]))}-এর মতো মান আসে। কিনারাটিও একটি নরম ঢালে পরিণত হয়। এজন্যই সল্ট অ্যান্ড পেপার নয়েজে মিডিয়ান ফিল্টার সবচেয়ে ভালো।`}
],
points:[{en:"Median, min, max: order-statistic filters; median is best for <b>salt and pepper</b> noise.",bn:"মিডিয়ান, মিন, ম্যাক্স: অর্ডার-স্ট্যাটিস্টিক ফিল্টার; <b>সল্ট অ্যান্ড পেপার</b> নয়েজে মিডিয়ান সেরা।"},{en:"Example (centre 6): mean ≈ 5, weighted ≈ 5, median = 5, max = 9, min = 0.",bn:"উদাহরণ (কেন্দ্র ৬): গড় ≈ ৫, ওয়েটেড ≈ ৫, মিডিয়ান = ৫, ম্যাক্স = ৯, মিন = ০।"}]},
/* 5 */
{id:"derivatives",slides:"30–36",title:{en:"Sharpening foundations: first and second derivatives",bn:"শার্পেনিংয়ের ভিত্তি: প্রথম ও দ্বিতীয় ডেরিভেটিভ"},
svg:`<g id="dv-g"></g><rect id="dv-w" class="wbox" x="110" y="52" width="58" height="124" style="display:none"/><rect id="dv-h" x="0" y="44" width="10" height="396" rx="6" style="fill:#F2A93B;fill-opacity:.12;stroke:#F2A93B;stroke-width:2;display:none"/><text id="dv-f" class="mono am sm" x="110" y="204"></text>`,
init(svg,_){const f=DF,n=f.length,cw=29;_.cw=cw;
  const g=$$(svg,"#dv-g");const row=(arr,y,cls,name,sc)=>{const q=el(g,"g");txt(q,20,y+4,name,"sm mono");el(q,"line",{x1:110,x2:110+n*cw,y1:y,y2:y,class:"axis"});
    const items=arr.map((v,i)=>{if(v==null)return null;const hh=v*sc,b=el(q,"g",{style:"transition:opacity .35s"});el(b,"rect",{x:110+i*cw+5,y:hh>0?y-hh:y,width:cw-10,height:Math.abs(hh)||1.5,class:cls});txt(b,110+i*cw+cw/2,y+(v>=0?16:-Math.abs(hh)-6),String(v),"c xs mono");return b});return{q,items}};
  _.r0=row(f,150,"hbar","f(x)",12);_.r1=row(D1,268,"hbar2","∂f/∂x",6);_.r2=row(D2,388,"hbar","∂²f/∂x²",4);
  _.show=(R,on)=>R.items.forEach(b=>b&&(b.style.opacity=on?1:0));
  _.reg=[["ramp",2,5],["point",9,9],["line",14,16],["step",20,22]];_.reg.forEach(([t,a,b])=>{el(g,"rect",{x:110+a*cw,y:16,width:(b-a+1)*cw,height:20,rx:4,style:"fill:none;stroke:#7D8FA6;stroke-dasharray:3 3"});txt(g,110+(a+b+1)/2*cw,31,t,"c xs")});
  _.W=$$(svg,"#dv-w");_.H=$$(svg,"#dv-h");
  _.win=(x,w)=>{_.W.setAttribute("width",w*cw-2);const t=`translate(${x*cw+1}px,0)`;if(_.W.style.display==="none"){_.W.style.transition="none";_.W.style.display="";_.W.style.transform=t;_.W.getBoundingClientRect();_.W.style.transition=""}else _.W.style.transform=t};
  _.clear=svg=>{_.W.style.display="none";_.H.style.display="none";$$(svg,"#dv-f").textContent=""}},
steps:[
 {k:0,fx:(svg,_)=>{_.clear(svg);_.show(_.r1,0);_.show(_.r2,0)},en:"Smoothing averages pixels, which is like integration. So sharpening can be done by differentiation. A derivative responds strongly to intensity discontinuities, such as edges and noise, and weakly to slowly varying areas. Here is a scan line containing a ramp, an isolated point, a thin line and a step.",
   bn:"স্মুথিং পিক্সেলের গড় নেয়, যা ইন্টিগ্রেশনের মতো। তাই শার্পেনিং করা যায় ডিফারেনশিয়েশন দিয়ে। ডেরিভেটিভ তীব্রতার আকস্মিক পরিবর্তনে, যেমন কিনারা ও নয়েজে জোরালো সাড়া দেয়, আর ধীরে বদলানো অঞ্চলে দুর্বল সাড়া দেয়। এখানে একটি স্ক্যান লাইন আছে, যাতে একটি র‍্যাম্প, একটি একক বিন্দু, একটি সরু রেখা ও একটি ধাপ রয়েছে।"},
 {k:0,fx:(svg,_)=>{_.clear(svg);_.show(_.r1,0);_.show(_.r2,0);const L=[[SPD(600),()=>_.win(0,2)]];
   for(let x=0;x<DF.length-1;x++)L.push([SPD(420),()=>{_.win(x,2);_.r1.items[x].style.opacity=1;$$(svg,"#dv-f").textContent=`x = ${x}: f(x+1) − f(x) = ${DF[x+1]} − ${DF[x]} = ${D1[x]}`}]);
   L.push([SPD(800),()=>{_.W.style.display="none";$$(svg,"#dv-f").textContent="zero where f is flat · −1 all along the ramp · ±6 at the point · +7 at the step"}]);return anim(L)},
   en:"The first derivative uses a look-ahead difference: f of x plus 1 minus f of x. A window two pixels wide slides along the line and each difference is drawn below. It is zero in constant areas, nonzero at the onset of a step or ramp, and nonzero along ramps. Notice the long run of minus ones along the ramp, the pair 6 and minus 6 at the isolated point, and the single 7 at the step.",
   bn:"প্রথম ডেরিভেটিভ সামনের পার্থক্য ব্যবহার করে: f(x যোগ ১) বিয়োগ f(x)। দুই পিক্সেল চওড়া একটি জানালা রেখা বরাবর সরে, আর প্রতিটি পার্থক্য নিচে আঁকা হয়। সমান অঞ্চলে এটি শূন্য, ধাপ বা র‍্যাম্পের শুরুতে অশূন্য, এবং র‍্যাম্প বরাবর অশূন্য। দেখো, র‍্যাম্প বরাবর একটানা বিয়োগ এক, একক বিন্দুতে ৬ ও বিয়োগ ৬-এর জোড়া, আর ধাপে একটি ৭।"},
 {k:0,fx:(svg,_)=>{_.clear(svg);_.show(_.r1,1);_.show(_.r2,0);const L=[[SPD(600),()=>_.win(0,3)]];
   for(let x=1;x<DF.length-1;x++)L.push([SPD(420),()=>{_.win(x-1,3);_.r2.items[x].style.opacity=1;$$(svg,"#dv-f").textContent=`x = ${x}: f(x+1) + f(x−1) − 2f(x) = ${DF[x+1]} + ${DF[x-1]} − ${2*DF[x]} = ${D2[x]}`}]);
   L.push([SPD(800),()=>{_.W.style.display="none";$$(svg,"#dv-f").textContent="zero along the ramp · +7 then −7 at the step: a zero crossing"}]);return anim(L)},
   en:"The second derivative is f of x plus 1, plus f of x minus 1, minus 2 f of x. Now the window is three pixels wide. It is zero in constant areas, nonzero at the onset and end of steps and ramps, and zero along ramps. At the step it gives a positive and a negative value, 7 and minus 7: the line joining them crosses zero midway, a zero crossing, useful for locating edges. Because edges are usually ramps, the second derivative enhances fine detail much better than the first.",
   bn:"দ্বিতীয় ডেরিভেটিভ হলো f(x যোগ ১) যোগ f(x বিয়োগ ১) বিয়োগ ২ f(x)। এবার জানালাটি তিন পিক্সেল চওড়া। সমান অঞ্চলে এটি শূন্য, ধাপ ও র‍্যাম্পের শুরু ও শেষে অশূন্য, আর র‍্যাম্প বরাবর শূন্য। ধাপে এটি একটি ধনাত্মক ও একটি ঋণাত্মক মান দেয়, ৭ ও বিয়োগ ৭: এদের সংযোগকারী রেখা মাঝখানে শূন্য ছেদ করে, একে বলে জিরো ক্রসিং, যা কিনারা খুঁজতে কাজে লাগে। কিনারা সাধারণত র‍্যাম্পের মতো হয়, তাই দ্বিতীয় ডেরিভেটিভ সূক্ষ্ম খুঁটিনাটি প্রথমটির চেয়ে অনেক ভালোভাবে স্পষ্ট করে।"},
 {k:0,fx:(svg,_)=>{_.clear(svg);_.show(_.r1,1);_.show(_.r2,1);const T=["ramp: 1st = −1 all along it, 2nd = 0 inside (−1 at the start, +1 at the end)","isolated point: 2nd gives 6, −12, 6, a much stronger response than the 1st","thin line: 2nd gives −4 at its centre with 1s around it, again stronger than the 1st","step: 1st = 7 once, 2nd = +7 then −7, a zero crossing"];
   const L=[[SPD(500),()=>{}]];_.reg.forEach(([t,a,b],i)=>L.push([SPD(3200),()=>{const x0=Math.max(0,a-1);_.H.style.display="";_.H.setAttribute("x",110+x0*_.cw);_.H.setAttribute("width",(b-x0+2)*_.cw);$$(svg,"#dv-f").textContent=T[i]}]));
   L.push([SPD(600),()=>{_.H.style.display="none"}]);return anim(L)},
   en:"Let's compare the two, feature by feature. Along the ramp, the first derivative stays at minus 1 the whole way, which gives thick edges, while the second derivative is zero inside the ramp. At the isolated point, the second derivative gives 6, minus 12 and 6, a much stronger response than the first. At the thin line it gives minus 4 at the centre, with 1s around it. At the step, the second derivative gives plus 7 and minus 7, a double edge with a zero crossing between them.",
   bn:"চলো দুটিকে বৈশিষ্ট্য ধরে ধরে তুলনা করি। র‍্যাম্প বরাবর প্রথম ডেরিভেটিভ পুরো পথ বিয়োগ ১ থাকে, ফলে কিনারা মোটা হয়, আর দ্বিতীয় ডেরিভেটিভ র‍্যাম্পের ভেতরে শূন্য। একক বিন্দুতে দ্বিতীয় ডেরিভেটিভ দেয় ৬, বিয়োগ ১২ ও ৬, প্রথমটির চেয়ে অনেক জোরালো সাড়া। সরু রেখায় মাঝে দেয় বিয়োগ ৪, তার চারপাশে ১। ধাপে দ্বিতীয় ডেরিভেটিভ দেয় যোগ ৭ ও বিয়োগ ৭, একটি দ্বৈত কিনারা, যার মাঝে জিরো ক্রসিং।"}
],
points:[{en:"∂f/∂x = f(x+1) − f(x): zero in flat areas, nonzero at onset of steps/ramps and <b>along ramps</b>.",bn:"∂f/∂x = f(x+১) − f(x): সমান অঞ্চলে শূন্য, ধাপ/র‍্যাম্পের শুরুতে ও <b>র‍্যাম্প বরাবর</b> অশূন্য।"},{en:"∂²f/∂x² = f(x+1) + f(x−1) − 2f(x): zero along ramps; <b>zero crossing</b> at steps; better for fine detail.",bn:"∂²f/∂x² = f(x+১) + f(x−১) − ২f(x): র‍্যাম্প বরাবর শূন্য; ধাপে <b>জিরো ক্রসিং</b>; সূক্ষ্ম খুঁটিনাটিতে ভালো।"}]},
/* 6 */
{id:"laplacian",slides:"37–45",title:{en:"The Laplacian",bn:"ল্যাপ্লাসিয়ান"},
svg:`<g data-scene="mk"><g data-s="0"><text class="mono am" x="40" y="50">∇²f = f(x+1,y) + f(x−1,y) + f(x,y+1) + f(x,y−1) − 4f(x,y)</text><g id="lp-k"></g>
  <text class="mono sm" x="40" y="400">g(x,y) = f(x,y) + c·∇²f(x,y)    c = −1 if the centre is negative, +1 if positive</text></g></g>
<g data-scene="ex"><g data-s="0"><g id="lp-p"></g><g id="lp-l"></g><g id="lp-g"></g><g id="lp-b"></g><text id="lp-f0" class="mono sm" x="40" y="392"></text><text id="lp-f" class="mono am sm" x="40" y="420"></text></g></g>
<g data-scene="im"><g data-s="0"><g id="lp-i"></g></g></g>`,
init(svg,_){const K=[[[0,1,0],[1,-4,1],[0,1,0]],[[0,-1,0],[-1,4,-1],[0,-1,0]],[[1,1,1],[1,-8,1],[1,1,1]],[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]]];
  K.forEach((k,i)=>mat($$(svg,"#lp-k"),{x:40+i*190,y:110,cs:50,data:k,label:i<2?"4-neighbour":"with diagonals"}));txt($$(svg,"#lp-k"),400,320,"coefficients of every Laplacian mask sum to 0","c dim");
  _.P=pad(LF);_.Pm=mat($$(svg,"#lp-p"),{x:30,y:70,cs:40,fs:12,data:_.P,label:"pixel replication"});_.F=kframe($$(svg,"#lp-b"),_.Pm,LAP);
  _.L=mat($$(svg,"#lp-l"),{x:330,y:110,cs:44,fs:13,data:LF.map(r=>r.map(()=>"")),label:"Laplacian (centre +4)"});_.G=mat($$(svg,"#lp-g"),{x:560,y:110,cs:44,fs:13,data:LF.map(r=>r.map(()=>"")),label:"sharpened f + ∇²"});
  _.lap=(r,c)=>wsum(_.P,LAP,r,c);_.border=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(r===0||c===0||r===5||c===5)_.border.push([r,c]);
  _.reset=(svg,n,showPad)=>{_.F.hide();_.Pm.clear("a","on");_.border.forEach(([r,c])=>{_.Pm.hide(r,c,!showPad);if(showPad)_.Pm.cls(r,c,"on")});_.L.clear("a");_.G.clear("a");
    for(let k=0;k<16;k++){const r=k>>2,c=k&3,l=_.lap(r,c);_.L.set(r,c,k<n?l:"");_.G.set(r,c,k<n?_.P[r+1][c+1]+l:"")}$$(svg,"#lp-f0").textContent="";$$(svg,"#lp-f").textContent=""};
  _.show=(svg,r,c)=>{_.F.at(r,c);const l=_.lap(r,c),p=_.P;$$(svg,"#lp-f0").textContent=`∇² = 4·${p[r+1][c+1]} − (${p[r][c+1]} + ${p[r+2][c+1]} + ${p[r+1][c]} + ${p[r+1][c+2]}) = ${l}`;$$(svg,"#lp-f").textContent=`g = ${p[r+1][c+1]} + (${l}) = ${p[r+1][c+1]+l}`;
    _.L.set(r,c,l);_.G.set(r,c,p[r+1][c+1]+l);_.L.clear("a");_.G.clear("a");_.L.cls(r,c,"a");_.G.cls(r,c,"a")};
  const I=boxBlur(SC(),3);img2($$(svg,"#lp-i"),30,90,220,220,"slightly blurred").show(I);img2($$(svg,"#lp-i"),290,90,220,220,"sharpened, 4-neighbour").show(sharp(I,[[0,-1,0],[-1,4,-1],[0,-1,0]],1));img2($$(svg,"#lp-i"),550,90,220,220,"sharpened, with diagonals").show(sharp(I,[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]],1))},
steps:[
 {scene:"mk",k:0,en:"The Laplacian is the simplest isotropic second derivative operator. In discrete form it adds the four neighbours and subtracts 4 times the centre. Masks can include the diagonals too, with minus 8 at the centre, and the signs can be reversed. The coefficients of every Laplacian mask sum to zero. To sharpen, add the Laplacian image to the original, with c equal to minus 1 when the centre coefficient is negative.",
   bn:"ল্যাপ্লাসিয়ান হলো সবচেয়ে সরল আইসোট্রপিক দ্বিতীয় ডেরিভেটিভ অপারেটর। বিচ্ছিন্ন রূপে এটি চারটি প্রতিবেশী যোগ করে মাঝের পিক্সেলের ৪ গুণ বিয়োগ করে। মাস্কে কোণাকুণি প্রতিবেশীও থাকতে পারে, তখন মাঝে বিয়োগ ৮, এবং চিহ্নগুলো উল্টেও নেওয়া যায়। প্রতিটি ল্যাপ্লাসিয়ান মাস্কের সহগের যোগফল শূন্য। শার্পেন করতে ল্যাপ্লাসিয়ান ইমেজ মূল ইমেজের সাথে যোগ করা হয়, মাঝের সহগ ঋণাত্মক হলে c সমান বিয়োগ ১।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,0,false);const L=[[SPD(1000),()=>$$(svg,"#lp-f0").textContent="the 4 × 4 image: every row is 50 60 90 100"]];
   _.border.forEach(([r,c])=>L.push([SPD(260),()=>{const sr=Math.min(4,Math.max(1,r)),sc=Math.min(4,Math.max(1,c));_.Pm.clear("a");_.Pm.cls(sr,sc,"a");_.Pm.hide(r,c,false);_.Pm.cls(r,c,"on");$$(svg,"#lp-f").textContent=`this border cell copies its nearest image pixel: ${_.P[r][c]}`}]));
   L.push([SPD(900),()=>{_.Pm.clear("a");$$(svg,"#lp-f0").textContent="padded to 6 × 6 by pixel replication";$$(svg,"#lp-f").textContent="left border 50 · right border 100"}]);return anim(L)},
   en:"Worked example. The image is 4 by 4, and every row is 50, 60, 90, 100: a blurred edge. A 3 by 3 mask needs a neighbour on every side, so first the image is padded by pixel replication. Each border cell copies the nearest image pixel. The left border becomes 50, the right border becomes 100, and the top and bottom rows repeat the first and last rows.",
   bn:"উদাহরণ। ইমেজটি ৪ বাই ৪, আর প্রতিটি সারি ৫০, ৬০, ৯০, ১০০: একটি ঝাপসা কিনারা। ৩ বাই ৩ মাস্কের প্রতিটি দিকে প্রতিবেশী লাগে, তাই আগে পিক্সেল রেপ্লিকেশন দিয়ে ইমেজটি প্যাড করা হয়। কিনারার প্রতিটি ঘর সবচেয়ে কাছের ইমেজ পিক্সেলটি কপি করে। বাঁয়ের কিনারা হয় ৫০, ডানের কিনারা ১০০, আর উপর ও নিচের সারি প্রথম ও শেষ সারির পুনরাবৃত্তি।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,0,true);const p=_.P,order=[[1,1],[0,1],[2,1],[1,0],[1,2]],T=[];const L=[[SPD(800),()=>{_.F.at(0,0);$$(svg,"#lp-f0").textContent="mask centre on the first pixel, 50"}]];
   order.forEach(([i,j],n)=>L.push([SPD(1000),()=>{_.F.mark(i,j);_.Pm.clear("a");_.Pm.cls(i,j,"a");T.push(n===0?`4·${p[i][j]}`:`− ${p[i][j]}`);$$(svg,"#lp-f").textContent=T.join(" ")}]));
   L.push([SPD(1400),()=>{_.F.mark(-1,-1);_.Pm.clear("a");_.show(svg,0,0)}]);return anim(L)},
   en:"Now place the mask with plus 4 at the centre on the first pixel, 50. The centre gives 4 times 50, which is 200. The four neighbours above, below, left and right are 50, 50, 50 and 60, and each is subtracted. So the Laplacian is 200 minus 210, which is minus 10. The centre coefficient is positive, so c is plus 1, and the sharpened pixel is 50 plus minus 10, which is 40.",
   bn:"এবার মাঝে যোগ ৪ থাকা মাস্কটি প্রথম পিক্সেল ৫০-এর উপর বসাও। মাঝ থেকে আসে ৪ গুণ ৫০, অর্থাৎ ২০০। উপরে, নিচে, বাঁয়ে ও ডানের চারটি প্রতিবেশী ৫০, ৫০, ৫০ ও ৬০, আর প্রতিটি বিয়োগ হয়। তাই ল্যাপ্লাসিয়ান ২০০ বিয়োগ ২১০, অর্থাৎ বিয়োগ ১০। মাঝের সহগ ধনাত্মক, তাই c যোগ ১, আর শার্প পিক্সেল ৫০ যোগ বিয়োগ ১০, অর্থাৎ ৪০।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,1,true);const L=[[SPD(500),()=>_.F.at(0,0)]];for(let k=1;k<16;k++)L.push([SPD(1000),()=>_.show(svg,k>>2,k&3)]);
   L.push([SPD(1000),()=>{_.F.hide();_.G.clear("a");$$(svg,"#lp-f0").textContent="every row: 50 60 90 100 → 40 40 110 110";$$(svg,"#lp-f").textContent="contrast 100 − 50 = 50  →  110 − 40 = 70"}]);return anim(L)},
   en:"The mask then visits every other pixel in the same way. The Laplacian of each row is minus 10, minus 20, 20 and 10. Adding it to the original gives 40, 40, 110, 110. The contrast rises from 100 minus 50, which is 50, to 110 minus 40, which is 70. The edge is sharper.",
   bn:"এরপর মাস্কটি একইভাবে বাকি প্রতিটি পিক্সেলে যায়। প্রতিটি সারির ল্যাপ্লাসিয়ান বিয়োগ ১০, বিয়োগ ২০, ২০ ও ১০। মূল ইমেজের সাথে যোগ করলে পাওয়া যায় ৪০, ৪০, ১১০, ১১০। কনট্রাস্ট ১০০ বিয়োগ ৫০, অর্থাৎ ৫০ থেকে বেড়ে ১১০ বিয়োগ ৪০, অর্থাৎ ৭০ হয়। কিনারা আরও তীক্ষ্ণ হয়েছে।"},
 {scene:"im",k:0,en:"On a real image, the Laplacian highlights edges and fine detail. The mask that also uses the diagonal directions gives a noticeably sharper result, because it adds differentiation in those directions too.",
   bn:"বাস্তব ইমেজে ল্যাপ্লাসিয়ান কিনারা ও সূক্ষ্ম খুঁটিনাটি স্পষ্ট করে। যে মাস্ক কোণাকুণি দিকও ব্যবহার করে তা লক্ষণীয়ভাবে বেশি তীক্ষ্ণ ফল দেয়, কারণ সেই দিকেও ডিফারেনশিয়েশন যোগ হয়।"}
],
points:[{en:"Laplacian masks: [0 1 0; 1 −4 1; 0 1 0], with diagonals −8; signs may be reversed; coefficients sum to 0.",bn:"ল্যাপ্লাসিয়ান মাস্ক: [০ ১ ০; ১ −৪ ১; ০ ১ ০], কোণাকুণিসহ −৮; চিহ্ন উল্টানো যায়; যোগফল ০।"},{en:"Example: 50 60 90 100 → Laplacian −10 −20 20 10 → sharpened 40 40 110 110; contrast 50 → 70.",bn:"উদাহরণ: ৫০ ৬০ ৯০ ১০০ → ল্যাপ্লাসিয়ান −১০ −২০ ২০ ১০ → শার্প ৪০ ৪০ ১১০ ১১০; কনট্রাস্ট ৫০ → ৭০।"}]},
/* 7 */
{id:"unsharp",slides:"46–49",title:{en:"Unsharp masking and high-boost filtering",bn:"আনশার্প মাস্কিং ও হাই-বুস্ট ফিল্টারিং"},
svg:`<g data-scene="st"><g data-s="0"><text class="h" x="40" y="50">THREE STEPS</text><text class="mono lg" x="40" y="110">1 · blur:          f̄(x,y)</text><text class="mono lg" x="40" y="160">2 · mask:   g_mask = f − f̄</text><text class="mono lg am" x="40" y="210">3 · add:    g = f + k · g_mask</text>
  <text class="sm" x="40" y="280">k = 1 → unsharp masking</text><text class="sm" x="40" y="310">k &gt; 1 → high-boost filtering</text><g id="us-row"></g></g></g>
<g data-scene="ex"><g data-s="0"><g id="ue-p"></g><g id="ue-k"></g><g id="ue-m"></g><g id="ue-pl"></g><text id="ue-f0" class="mono sm" x="24" y="400"></text><text id="ue-f" class="mono am sm" x="24" y="428"></text></g></g>
<g data-scene="im"><g data-s="0"><g id="us-i"></g></g></g>`,
init(svg,_){const f=LF[0],P=pad(LF),Bl=LF.map((r,i)=>r.map((v,j)=>Math.round(wsum(P,ONES,i,j)/9))),Mk=LF.map((r,i)=>r.map((v,j)=>v-Bl[i][j])),b=Bl[0],m=Mk[0];
  _.Pd=P;_.Bl=Bl;_.Mk=Mk;const g=$$(svg,"#us-row");
  [["f (every row)",f],["f̄ (1/9 box)",b],["mask",m],["k = 1",f.map((v,i)=>v+m[i])],["k = 3",f.map((v,i)=>v+3*m[i])]].forEach(([n,a],r)=>{txt(g,430,95+r*56,n,"mono sm");mat(g,{x:560,y:72+r*56,cs:44,fs:13,data:[a]})});
  _.Pm=mat($$(svg,"#ue-p"),{x:24,y:90,cs:36,fs:12,data:P,label:"f, padded by pixel replication"});_.KF=kframe($$(svg,"#ue-k"),_.Pm,grid(3,3,"1/9"));
  const q=$$(svg,"#ue-m"),E=()=>grid(4,4,""),o={y:138,cs:30,fs:11};
  _.Mb=mat(q,Object.assign({x:262,data:E(),label:"f̄ = blurred"},o));_.Mm=mat(q,Object.assign({x:394,data:E(),label:"mask = f − f̄"},o));
  _.M1=mat(q,Object.assign({x:526,data:E(),label:"g, k = 1"},o));_.M3=mat(q,Object.assign({x:658,data:E(),label:"g, k = 3"},o));
  _.Ms=[_.Mb,_.Mm,_.M1,_.M3];_.border=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(r===0||c===0||r===5||c===5)_.border.push([r,c]);
  _.Pl=plot($$(svg,"#ue-pl"),{x:300,y:290,w:200,h:72,xmax:3,ymax:120,xt:[0,1,2,3],yt:[0,60,120],grid:1,xl:"x",yl:"one row"});
  _.lf=_.Pl.line(f.map((v,i)=>[i,v]),"curve2");_.l1=_.Pl.line(f.map((v,i)=>[i,v+m[i]]),"curve");_.l3=_.Pl.line(f.map((v,i)=>[i,v+3*m[i]]),"curve3");
  const lg=$$(svg,"#ue-pl");txt(lg,540,308,"blue: f","xs dim");txt(lg,540,330,"amber: k = 1","xs dim");txt(lg,540,352,"green: k = 3","xs dim");
  /* stage: 0 image only · 1 padded · 2 blurred · 3 mask · 4 results */
  _.reset=(svg,stage)=>{_.KF.hide();_.Pm.clear("a","on");_.border.forEach(([r,c])=>{_.Pm.hide(r,c,stage<1);if(stage>=1)_.Pm.cls(r,c,"on")});
    for(let k=0;k<16;k++){const r=k>>2,c=k&3,v=LF[r][c];_.Mb.set(r,c,stage>=2?Bl[r][c]:"");_.Mm.set(r,c,stage>=3?Mk[r][c]:"");_.M1.set(r,c,stage>=4?v+Mk[r][c]:"");_.M3.set(r,c,stage>=4?v+3*Mk[r][c]:"")}
    _.Ms.forEach(M=>M.clear("a"));_.l1.style.opacity=stage>=4?1:0;_.l3.style.opacity=stage>=4?1:0;$$(svg,"#ue-f0").textContent="";$$(svg,"#ue-f").textContent=""};
  _.blur=(svg,r,c)=>{const v=win(P,r,c),s=v.reduce((a,x)=>a+x,0);_.KF.at(r,c);_.Pm.clear("a");$$(svg,"#ue-f0").textContent=`(${v.join(" + ")}) / 9`;$$(svg,"#ue-f").textContent=`= ${s} / 9 = ${f2(s/9)} ≈ ${Bl[r][c]}   →   f̄(${r+1},${c+1})`;_.Mb.clear("a");_.Mb.set(r,c,Bl[r][c]);_.Mb.cls(r,c,"a")};
  _.hl=(r,c,A)=>{_.Pm.clear("a");_.Ms.forEach(M=>M.clear("a"));_.Pm.cls(r+1,c+1,"a");A.forEach(M=>M.cls(r,c,"a"))};
  const I=boxBlur(SC(),3),B=boxBlur(I,5);_.I=I;_.B=B;const qi=$$(svg,"#us-i");img2(qi,30,90,220,220,"original (soft)").show(I);img2(qi,290,90,220,220,"mask f − f̄ (scaled)").show({w:128,h:128,a:I.a.map((v,i)=>v-B.a[i])},1);_.o=img2(qi,550,90,220,220,"k = 1");_.o.show(mapI(I,(v,i)=>v+(v-B.a[i])))},
steps:[
 {scene:"st",k:0,en:"Unsharp masking, a technique long used in printing, sharpens in three steps. Blur the original. Subtract the blurred image from the original to get the mask. Then add the mask back, multiplied by k. With k equal to 1 it is unsharp masking. With k greater than 1 it is high-boost filtering. In the slide's example, a 4 by 4 image whose rows are all 50, 60, 90, 100, every blurred row is 53, 67, 83, 97, the mask is minus 3, minus 7, 7, 3, and k equal to 1 gives 47, 53, 97, 103.",
   bn:"আনশার্প মাস্কিং, যা ছাপাখানায় বহুদিন ধরে ব্যবহৃত, তিন ধাপে শার্পেন করে। মূল ইমেজকে ঝাপসা করো। মূল ইমেজ থেকে ঝাপসা ইমেজ বিয়োগ করে মাস্ক পাও। তারপর মাস্ককে k দিয়ে গুণ করে আবার যোগ করো। k সমান ১ হলে আনশার্প মাস্কিং। k ১-এর বেশি হলে হাই-বুস্ট ফিল্টারিং। স্লাইডের উদাহরণে একটি ৪ বাই ৪ ইমেজ, যার প্রতিটি সারি ৫০, ৬০, ৯০, ১০০। ঝাপসা ইমেজের প্রতিটি সারি ৫৩, ৬৭, ৮৩, ৯৭, মাস্ক বিয়োগ ৩, বিয়োগ ৭, ৭, ৩, আর k সমান ১ দিলে পাওয়া যায় ৪৭, ৫৩, ৯৭, ১০৩।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,0);const L=[[SPD(1200),()=>{$$(svg,"#ue-f0").textContent="f(x,y) is 4 × 4: every row is 50 60 90 100";$$(svg,"#ue-f").textContent="mask: 3 × 3 box filter, 1/9 × all ones"}]];
   _.border.forEach(([r,c])=>L.push([SPD(240),()=>{const sr=Math.min(4,Math.max(1,r)),sc=Math.min(4,Math.max(1,c));_.Pm.clear("a");_.Pm.cls(sr,sc,"a");_.Pm.hide(r,c,false);_.Pm.cls(r,c,"on");$$(svg,"#ue-f").textContent=`this border cell copies its nearest image pixel: ${_.Pd[r][c]}`}]));
   L.push([SPD(900),()=>{_.Pm.clear("a");$$(svg,"#ue-f0").textContent="padded to 6 × 6 by pixel replication";$$(svg,"#ue-f").textContent="every padded row: 50 50 60 90 100 100"}]);return anim(L)},
   en:"Now the slide's worked example, on the full 2D image. The image f is 4 by 4, and every row is 50, 60, 90, 100: a blurred edge. The mask is a 3 by 3 box filter, all ones times one ninth. A 3 by 3 mask needs a neighbour on every side, so first the image is padded to 6 by 6 by pixel replication. Each border cell copies its nearest image pixel, so every padded row becomes 50, 50, 60, 90, 100, 100.",
   bn:"এবার স্লাইডের উদাহরণ, পুরো ২D ইমেজে। ইমেজ f হলো ৪ বাই ৪, আর প্রতিটি সারি ৫০, ৬০, ৯০, ১০০: একটি ঝাপসা কিনারা। মাস্কটি ৩ বাই ৩ বক্স ফিল্টার, সবগুলো ১, নয় ভাগের এক দিয়ে গুণ। ৩ বাই ৩ মাস্কের প্রতিটি দিকে প্রতিবেশী লাগে, তাই আগে পিক্সেল রেপ্লিকেশন দিয়ে ইমেজটিকে ৬ বাই ৬ করে প্যাড করা হয়। কিনারার প্রতিটি ঘর সবচেয়ে কাছের ইমেজ পিক্সেলটি কপি করে, তাই প্যাড করা প্রতিটি সারি হয় ৫০, ৫০, ৬০, ৯০, ১০০, ১০০।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,1);const v=win(_.Pd,0,0),T=[];const L=[[SPD(800),()=>{_.KF.at(0,0);$$(svg,"#ue-f").textContent="mask centre on the first pixel, 50"}]];
   for(let n=0;n<9;n++){const i=(n/3)|0,j=n%3;L.push([SPD(650),()=>{_.KF.mark(i,j);_.Pm.clear("a");_.Pm.cls(i,j,"a");T.push(v[n]);$$(svg,"#ue-f0").textContent=`(${T.join(" + ")}${T.length<9?" + …":""}) / 9`}])}
   L.push([SPD(1400),()=>{_.KF.mark(-1,-1);_.blur(svg,0,0)}]);return anim(L)},
   en:"Step one, blur. Place the 3 by 3 box filter with its centre on the first pixel, 50. The nine pixels under it are 50, 50 and 60 in each of the three rows. Their sum is 480, and 480 over 9 is 53.33, which rounds to 53. That is the first pixel of the blurred image.",
   bn:"প্রথম ধাপ, ঝাপসা করা। ৩ বাই ৩ বক্স ফিল্টারের মাঝটি প্রথম পিক্সেল ৫০-এর উপর বসাও। এর নিচের নয়টি পিক্সেল তিনটি সারির প্রতিটিতে ৫০, ৫০ ও ৬০। এদের যোগফল ৪৮০, আর ৪৮০ ভাগ ৯ হলো ৫৩.৩৩, যা পূর্ণসংখ্যায় ৫৩। এটিই ঝাপসা ইমেজের প্রথম পিক্সেল।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,1);_.Mb.set(0,0,_.Bl[0][0]);const L=[[SPD(500),()=>_.KF.at(0,0)]];
   for(let k=1;k<16;k++)L.push([SPD(k<4?1500:420),()=>_.blur(svg,k>>2,k&3)]);
   L.push([SPD(1000),()=>{_.KF.hide();_.Mb.clear("a");$$(svg,"#ue-f0").textContent="every row of f̄: 53 67 83 97";$$(svg,"#ue-f").textContent="the edge is now spread out: the blurred version"}]);return anim(L)},
   en:"The filter then slides over every other pixel. Next, 50, 60 and 90 in each of the three rows add up to 600, and 600 over 9 is about 67. Then 60, 90 and 100 give 750 over 9, about 83. And 90, 100 and 100 give 870 over 9, about 97. All four rows are the same, so every row of the blurred image is 53, 67, 83, 97.",
   bn:"এরপর ফিল্টারটি বাকি প্রতিটি পিক্সেলের উপর দিয়ে সরে। পরেরটিতে তিনটি সারির প্রতিটিতে ৫০, ৬০ ও ৯০, যোগফল ৬০০, আর ৬০০ ভাগ ৯ প্রায় ৬৭। তারপর ৬০, ৯০ ও ১০০ দেয় ৭৫০ ভাগ ৯, প্রায় ৮৩। আর ৯০, ১০০ ও ১০০ দেয় ৮৭০ ভাগ ৯, প্রায় ৯৭। চারটি সারিই একই, তাই ঝাপসা ইমেজের প্রতিটি সারি ৫৩, ৬৭, ৮৩, ৯৭।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,2);const L=[[SPD(600),()=>{}]];
   for(let k=0;k<16;k++){const r=k>>2,c=k&3;L.push([SPD(k<4?1500:300),()=>{_.Mm.set(r,c,_.Mk[r][c]);_.hl(r,c,[_.Mb,_.Mm]);$$(svg,"#ue-f").textContent=`g_mask(${r+1},${c+1}) = ${LF[r][c]} − ${_.Bl[r][c]} = ${_.Mk[r][c]}`}])}
   L.push([SPD(900),()=>{_.Pm.clear("a");_.Ms.forEach(M=>M.clear("a"));$$(svg,"#ue-f0").textContent="every row of the mask: −3 −7 7 3";$$(svg,"#ue-f").textContent="negative on the dark side, positive on the bright side"}]);return anim(L)},
   en:"Step two, the mask: subtract the blurred image from the original, pixel by pixel. 50 minus 53 is minus 3. 60 minus 67 is minus 7. 90 minus 83 is 7. And 100 minus 97 is 3. Every row of the mask is minus 3, minus 7, 7, 3. It is negative on the dark side of the edge and positive on the bright side, so it holds only the edge information.",
   bn:"দ্বিতীয় ধাপ, মাস্ক: পিক্সেল ধরে ধরে মূল ইমেজ থেকে ঝাপসা ইমেজ বিয়োগ করো। ৫০ বিয়োগ ৫৩ হলো বিয়োগ ৩। ৬০ বিয়োগ ৬৭ হলো বিয়োগ ৭। ৯০ বিয়োগ ৮৩ হলো ৭। আর ১০০ বিয়োগ ৯৭ হলো ৩। মাস্কের প্রতিটি সারি বিয়োগ ৩, বিয়োগ ৭, ৭, ৩। কিনারার অন্ধকার পাশে এটি ঋণাত্মক আর উজ্জ্বল পাশে ধনাত্মক, তাই এতে শুধু কিনারার তথ্য থাকে।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,3);const L=[[SPD(600),()=>{}]];
   [[1,_.M1],[3,_.M3]].forEach(([K,M],n)=>{for(let k=0;k<16;k++){const r=k>>2,c=k&3,v=LF[r][c],mk=_.Mk[r][c];L.push([SPD(k<4?1400:260),()=>{M.set(r,c,v+K*mk);_.hl(r,c,[_.Mm,M]);$$(svg,"#ue-f").textContent=K===1?`k = 1:  ${v} + (${mk}) = ${v+mk}`:`k = 3:  ${v} + 3 × (${mk}) = ${v+3*mk}`}])}
     L.push([SPD(900),()=>{_.Pm.clear("a");_.Ms.forEach(X=>X.clear("a"));(n?_.l3:_.l1).style.opacity=1;$$(svg,"#ue-f0").textContent=n?"k = 3 (high boost): every row 41 39 111 109":"k = 1 (unsharp masking): every row 47 53 97 103"}])});
   L.push([SPD(900),()=>{$$(svg,"#ue-f").textContent="undershoot on the dark side, overshoot on the bright side"}]);return anim(L)},
   en:"Step three: add k times the mask back to the original. With k equal to 1, unsharp masking, 50 plus minus 3 is 47, and every row becomes 47, 53, 97, 103. With k equal to 3, high-boost filtering, 50 plus 3 times minus 3 is 41, and every row becomes 41, 39, 111, 109. The plot of one row shows why this sharpens: the dark side of the edge dips lower and the bright side rises higher. This undershoot and overshoot make the edge look crisper, and a larger k makes it stronger.",
   bn:"তৃতীয় ধাপ: মাস্কের k গুণ মূল ইমেজের সাথে যোগ করো। k সমান ১ হলে, অর্থাৎ আনশার্প মাস্কিংয়ে, ৫০ যোগ বিয়োগ ৩ হয় ৪৭, আর প্রতিটি সারি হয় ৪৭, ৫৩, ৯৭, ১০৩। k সমান ৩ হলে, অর্থাৎ হাই-বুস্ট ফিল্টারিংয়ে, ৫০ যোগ ৩ গুণ বিয়োগ ৩ হয় ৪১, আর প্রতিটি সারি হয় ৪১, ৩৯, ১১১, ১০৯। একটি সারির গ্রাফে দেখা যায় কেন এতে শার্প হয়: কিনারার অন্ধকার পাশ আরও নিচে নামে আর উজ্জ্বল পাশ আরও উপরে ওঠে। এই আন্ডারশুট ও ওভারশুট কিনারাকে আরও স্পষ্ট দেখায়, আর k বড় হলে প্রভাবও বাড়ে।"},
 {scene:"im",k:0,fx:(svg,_)=>{const K=[1,2,3];let i=0;return every(1500,()=>{const k=K[i%3];_.o.show(mapI(_.I,(v,j)=>v+k*(v-_.B.a[j])));_.o.lb.textContent=k===1?"k = 1 · unsharp masking":`k = ${k} · high-boost`;i++})},
   en:"On a soft image, the mask holds the edges. Adding it back with k equal to 1, 2 and 3 makes the image progressively sharper. With k equal to 3, the example row becomes 41, 39, 111, 109. Too large a k exaggerates edges and noise. Try it with the slider below.",
   bn:"নরম একটি ইমেজে মাস্কের মধ্যে কিনারাগুলো থাকে। k সমান ১, ২ ও ৩ দিয়ে এটি আবার যোগ করলে ইমেজ ক্রমশ আরও তীক্ষ্ণ হয়। k সমান ৩ হলে উদাহরণের সারি হয় ৪১, ৩৯, ১১১, ১০৯। k খুব বড় হলে কিনারা ও নয়েজ অতিরিক্ত হয়ে যায়। নিচের স্লাইডারে চেষ্টা করো।"}
],
panel:()=>`<h3>${tr({en:"Try it: k",bn:"নিজে করো: k"})}</h3><div class="prow">${sl("uk","k",0,5,.1,1)}</div><img id="uim" alt="" width="256" height="256" style="border-radius:6px;max-width:100%">`,
bind(root){const I=boxBlur(SC(),3),B=boxBlur(I,5);const f=()=>{const k=+root.querySelector("#uk").value;root.querySelector("#uko").textContent=k.toFixed(1);root.querySelector("#uim").src=toURL(mapI(I,(v,j)=>v+k*(v-B.a[j])))};root.querySelector("#uk").oninput=f;f()},
points:[{en:"g_mask = f − f̄; <b>g = f + k·g_mask</b>. k = 1 unsharp masking; k &gt; 1 high-boost.",bn:"g_mask = f − f̄; <b>g = f + k·g_mask</b>। k = ১ আনশার্প মাস্কিং; k &gt; ১ হাই-বুস্ট।"},{en:"Example (4 × 4, every row 50 60 90 100, padded by replication, 3 × 3 box 1/9): f̄ = 53 67 83 97, mask = −3 −7 7 3 → k=1: 47 53 97 103; k=3: 41 39 111 109.",bn:"উদাহরণ (৪ × ৪, প্রতিটি সারি ৫০ ৬০ ৯০ ১০০, রেপ্লিকেশন দিয়ে প্যাড, ৩ × ৩ বক্স ১/৯): f̄ = ৫৩ ৬৭ ৮৩ ৯৭, মাস্ক = −৩ −৭ ৭ ৩ → k=১: ৪৭ ৫৩ ৯৭ ১০৩; k=৩: ৪১ ৩৯ ১১১ ১০৯।"}]},
/* 8 */
{id:"gradient",slides:"50–60",title:{en:"The gradient: Roberts and Sobel",bn:"গ্রেডিয়েন্ট: রবার্টস ও সোবেল"},
svg:`<g data-scene="def"><g data-s="0"><text class="mono am lg" x="40" y="60">∇f = [g_x, g_y],   M(x,y) = √(g_x² + g_y²) ≈ |g_x| + |g_y|</text>
  <g id="gd-k"></g></g></g>
<g data-scene="ex"><g data-s="0"><g id="gd-a"></g><g id="gd-o"></g><g id="gd-b"></g><text id="gd-t" class="sm dim" x="400" y="296"></text><text id="gd-f" class="mono sm" x="400" y="326"></text><text id="gd-f2" class="mono sm" x="400" y="356"></text><text id="gd-f3" class="mono am" x="400" y="392"></text></g></g>
<g data-scene="im"><g data-s="0"><g id="gd-i"></g></g></g>`,
init(svg,_){const k=$$(svg,"#gd-k");mat(k,{x:40,y:130,cs:50,data:[[-1,0],[0,1]],label:"Roberts g_x"});mat(k,{x:170,y:130,cs:50,data:[[0,-1],[1,0]],label:"Roberts g_y"});
  mat(k,{x:330,y:130,cs:50,data:SBX,label:"Sobel g_x"});mat(k,{x:530,y:130,cs:50,data:SBY,label:"Sobel g_y"});
  txt(k,40,340,"first derivative, non-linear because of the magnitude","dim sm");txt(k,40,366,"Sobel weights the centre row and column by 2 for some smoothing","dim sm");
  _.M=mat($$(svg,"#gd-a"),{x:40,y:80,cs:52,fs:13,data:GA});_.pts=[["p1",1,1],["p2",1,2],["p3",2,1],["p4",2,2]];_.pts.forEach(([n,r,c])=>{_.M.cls(r,c,"on");txt(_.M.g,40+c*52+4,80+r*52+12,n,"xs am")});
  _.F=kframe($$(svg,"#gd-b"),_.M,SBX);_.O=mat($$(svg,"#gd-o"),{x:600,y:100,cs:40,fs:12,data:grid(4,4,""),label:"|g_x| + |g_y|"});
  _.mag=(r,c)=>Math.abs(GX[r][c])+Math.abs(GY[r][c]);
  _.reset=(svg,done)=>{_.F.hide();_.M.clear("a");_.pts.forEach(([n,r,c])=>_.M.cls(r,c,"on"));_.O.clear("a","c");for(let r=0;r<4;r++)for(let c=0;c<4;c++)_.O.set(r,c,done.some(([a,b])=>a===r&&b===c)?_.mag(r,c):"");["#gd-t","#gd-f","#gd-f2","#gd-f3"].forEach(q=>$$(svg,q).textContent="")};
  /* one point, worked out product by product: g_x, then g_y, then the magnitude */
  _.point=(svg,name,r,c)=>{const v=win(GA,r-1,c-1),L=[[SPD(900),()=>{_.F.set(SBX);_.F.at(r-1,c-1);$$(svg,"#gd-t").textContent=`${name}: Sobel centred on ${GA[r][c]} at row ${r+1}, column ${c+1}`}]];
    [[SBX,"g_x","#gd-f"],[SBY,"g_y","#gd-f2"]].forEach(([K,nm,id],kk)=>{const nz=[];K.flat().forEach((w,n)=>{if(w)nz.push(n)});
      L.push([SPD(900),()=>{_.F.set(K);_.F.mark(-1,-1);$$(svg,"#gd-t").textContent=`${name}: ${nm} mask`}]);
      nz.forEach((n,m)=>L.push([SPD(650),()=>{const i=(n/3)|0,j=n%3;_.F.mark(i,j);_.M.clear("a");_.M.cls(r-1+i,c-1+j,"a");const part=K.map((row,a)=>row.map((w,b)=>nz.indexOf(a*3+b)<=m?w:0));$$(svg,id).textContent=`${nm} = ${prod(part,v)}`}]));
      L.push([SPD(1100),()=>{_.F.mark(-1,-1);_.M.clear("a");$$(svg,id).textContent=`${nm} = ${prod(K,v)} = ${kk?GY[r-1][c-1]:GX[r-1][c-1]}`}])});
    L.push([SPD(1400),()=>{const gx=GX[r-1][c-1],gy=GY[r-1][c-1];$$(svg,"#gd-f3").textContent=`|${gx}| + |${gy}| = ${_.mag(r-1,c-1)}`;_.O.set(r-1,c-1,_.mag(r-1,c-1));_.O.clear("a");_.O.cls(r-1,c-1,"a")}]);return L};
  const I=SC();img2($$(svg,"#gd-i"),110,90,250,250,"image").show(I);img2($$(svg,"#gd-i"),440,90,250,250,"Sobel magnitude |g_x| + |g_y|").show(sobel(I),1)},
steps:[
 {scene:"def",k:0,en:"First derivatives in image processing are implemented with the magnitude of the gradient. The gradient is the vector of partial derivatives g x and g y, and its magnitude is the square root of g x squared plus g y squared, often approximated by the sum of absolute values. Roberts cross masks use 2 by 2 differences on the diagonals. Sobel masks are 3 by 3 and give the centre row or column a weight of 2.",
   bn:"ইমেজ প্রসেসিংয়ে প্রথম ডেরিভেটিভ প্রয়োগ করা হয় গ্রেডিয়েন্টের মান দিয়ে। গ্রেডিয়েন্ট হলো আংশিক ডেরিভেটিভ g x ও g y-এর ভেক্টর, আর এর মান হলো g x-এর বর্গ যোগ g y-এর বর্গের বর্গমূল, যা প্রায়ই পরম মানের যোগফল দিয়ে আনুমানিক ধরা হয়। রবার্টস ক্রস মাস্ক কোণাকুণি ২ বাই ২ পার্থক্য ব্যবহার করে। সোবেল মাস্ক ৩ বাই ৩, এবং মাঝের সারি বা কলামকে ২ ওজন দেয়।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,[]);return anim(_.point(svg,"p1",1,1))},
   en:"Let's apply the Sobel masks to the shaded pixels, one product at a time. Start with p1. First the g x mask: its bottom row, 1, 2, 1, adds the three pixels below, and its top row, minus 1, minus 2, minus 1, subtracts the three above. Everything under the mask is 10, so g x is 40 minus 40, which is 0. The g y mask does the same with the right and left columns, and g y is also 0. The magnitude is 0: p1 is in a flat region.",
   bn:"চলো চিহ্নিত পিক্সেলগুলোতে সোবেল মাস্ক প্রয়োগ করি, একটি করে গুণফল। p1 দিয়ে শুরু। প্রথমে g x মাস্ক: এর নিচের সারি, ১, ২, ১, নিচের তিনটি পিক্সেল যোগ করে, আর উপরের সারি, বিয়োগ ১, বিয়োগ ২, বিয়োগ ১, উপরের তিনটি বিয়োগ করে। মাস্কের নিচে সবই ১০, তাই g x হলো ৪০ বিয়োগ ৪০, অর্থাৎ ০। g y মাস্ক ডান ও বাঁ কলাম নিয়ে একই কাজ করে, আর g y-ও ০। মান ০: p1 একটি সমান অঞ্চলে।"},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,[[0,0]]);return anim(_.point(svg,"p2",1,2))},
   en:`Now p2, where the mask straddles the vertical edge between 10 and 200. The rows above and below are the same, so g x is ${GX[0][1]}. But the right column is 200 and the left column is 10, so g y is 190 plus 2 times 190 plus 190, which is ${GY[0][1]}. The magnitude is ${Math.abs(GX[0][1])+Math.abs(GY[0][1])}: a strong edge.`,
   bn:`এবার p2, যেখানে মাস্ক ১০ আর ২০০-এর মাঝের উল্লম্ব কিনারার দুই পাশে পড়ে। উপর আর নিচের সারি একই, তাই g x হলো ${bn(GX[0][1])}। কিন্তু ডান কলাম ২০০ আর বাঁ কলাম ১০, তাই g y হলো ১৯০ যোগ ২ গুণ ১৯০ যোগ ১৯০, অর্থাৎ ${bn(GY[0][1])}। মান ${bn(Math.abs(GX[0][1])+Math.abs(GY[0][1]))}: একটি জোরালো কিনারা।`},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,[[0,0],[0,1]]);return anim(_.point(svg,"p3",2,1))},
   en:`Next, p3, where the mask straddles the horizontal edge between 10 and 100. Now the bottom row is 100 and the top row is 10, so g x is 400 minus 40, which is ${GX[1][0]}. The left and right columns are the same, so g y is ${GY[1][0]}. The magnitude is ${Math.abs(GX[1][0])+Math.abs(GY[1][0])}.`,
   bn:`এরপর p3, যেখানে মাস্ক ১০ আর ১০০-এর মাঝের আনুভূমিক কিনারার দুই পাশে পড়ে। এবার নিচের সারি ১০০ আর উপরের সারি ১০, তাই g x হলো ৪০০ বিয়োগ ৪০, অর্থাৎ ${bn(GX[1][0])}। বাঁ ও ডান কলাম একই, তাই g y হলো ${bn(GY[1][0])}। মান ${bn(Math.abs(GX[1][0])+Math.abs(GY[1][0]))}।`},
 {scene:"ex",k:0,fx:(svg,_)=>{_.reset(svg,[[0,0],[0,1],[1,0]]);return anim(_.point(svg,"p4",2,2))},
   en:`Finally p4, near the corner where all three regions meet. Here both masks respond: g x is ${GX[1][1]} and g y is ${GY[1][1]}, so the magnitude is ${Math.abs(GX[1][1])+Math.abs(GY[1][1])}. The magnitude is large exactly at edges, whatever their direction.`,
   bn:`শেষে p4, কোণের কাছে যেখানে তিনটি অঞ্চল মিলেছে। এখানে দুটি মাস্কই সাড়া দেয়: g x হলো ${bn(GX[1][1])} আর g y হলো ${bn(GY[1][1])}, তাই মান ${bn(Math.abs(GX[1][1])+Math.abs(GY[1][1]))}। কিনারা যে দিকেই হোক, ঠিক কিনারাতেই মান বড় হয়।`},
 {scene:"ex",k:0,fx:(svg,_)=>{const done=[[0,0],[0,1],[1,0],[1,1]];_.reset(svg,done);const L=[[SPD(500),()=>$$(svg,"#gd-t").textContent="the mask visits the other 12 positions"]];
   for(let k=0;k<16;k++){const r=k>>2,c=k&3;if(done.some(([a,b])=>a===r&&b===c))continue;L.push([SPD(1000),()=>{_.F.set(SBX);_.F.at(r,c);$$(svg,"#gd-f").textContent=`g_x = ${GX[r][c]}`;$$(svg,"#gd-f2").textContent=`g_y = ${GY[r][c]}`;$$(svg,"#gd-f3").textContent=`|g_x| + |g_y| = ${_.mag(r,c)}`;_.O.set(r,c,_.mag(r,c));_.O.clear("a");_.O.cls(r,c,"a")}])}
   L.push([SPD(1000),()=>{_.F.hide();_.O.clear("a");for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(_.mag(r,c)>=300)_.O.cls(r,c,"c");["#gd-f","#gd-f2","#gd-f3"].forEach(q=>$$(svg,q).textContent="");$$(svg,"#gd-t").textContent="large values (green) trace the edges; flat areas give 0"}]);return anim(L)},
   en:"The mask then visits every other interior position. The output grid is the gradient magnitude. The large values, shown in green, line up along the vertical edge and the horizontal edge, while the flat corners of each region give 0. This grid is an edge map.",
   bn:"এরপর মাস্কটি বাকি প্রতিটি ভেতরের অবস্থানে যায়। আউটপুট গ্রিডটিই গ্রেডিয়েন্টের মান। বড় মানগুলো, সবুজ রঙে, উল্লম্ব ও আনুভূমিক কিনারা বরাবর সাজানো, আর প্রতিটি অঞ্চলের সমান কোণগুলো ০ দেয়। এই গ্রিডটি একটি কিনারার ম্যাপ।"},
 {scene:"im",k:0,en:"On a full image, the Sobel gradient magnitude lights up the edges and leaves flat regions dark. It is widely used for edge enhancement, for example in industrial inspection.",
   bn:"পুরো ইমেজে সোবেল গ্রেডিয়েন্টের মান কিনারাগুলোকে উজ্জ্বল করে আর সমান অঞ্চল অন্ধকার রাখে। কিনারা স্পষ্ট করতে এটি ব্যাপকভাবে ব্যবহৃত হয়, যেমন শিল্প পরিদর্শনে।"}
],
points:[{en:"M(x,y) = √(g_x² + g_y²) ≈ |g_x| + |g_y|.",bn:"M(x,y) = √(g_x² + g_y²) ≈ |g_x| + |g_y|।"},{en:"Roberts: 2 × 2 diagonal differences. Sobel: [−1 −2 −1; 0 0 0; 1 2 1] and [−1 0 1; −2 0 2; −1 0 1].",bn:"রবার্টস: ২ × ২ কোণাকুণি পার্থক্য। সোবেল: [−১ −২ −১; ০ ০ ০; ১ ২ ১] ও [−১ ০ ১; −২ ০ ২; −১ ০ ১]।"}]}
],
quiz:[
 {q:{en:"Convolution differs from correlation because the kernel is…",bn:"কনভোলিউশন কোরিলেশন থেকে আলাদা কারণ কার্নেল…"},o:[{en:"normalised",bn:"নর্মালাইজ করা হয়"},{en:"rotated by 180°",bn:"১৮০° ঘোরানো হয়"},{en:"squared",bn:"বর্গ করা হয়"},{en:"made larger",bn:"বড় করা হয়"}],a:1,w:{en:"Flip both horizontally and vertically.",bn:"আনুভূমিক ও উল্লম্ব দুই দিকে উল্টানো।"}},
 {q:{en:"Box filter output for [1 5 7; 2 4 8; 3 6 9] is…",bn:"[১ ৫ ৭; ২ ৪ ৮; ৩ ৬ ৯]-এ বক্স ফিল্টারের আউটপুট…"},o:[{en:"4",bn:"৪"},{en:"5",bn:"৫"},{en:"6",bn:"৬"},{en:"45",bn:"৪৫"}],a:1,w:{en:"45 / 9 = 5.",bn:"৪৫ / ৯ = ৫।"}},
 {q:{en:"Best filter for salt and pepper noise?",bn:"সল্ট অ্যান্ড পেপার নয়েজের জন্য সেরা ফিল্টার?"},o:[{en:"Box",bn:"বক্স"},{en:"Median",bn:"মিডিয়ান"},{en:"Laplacian",bn:"ল্যাপ্লাসিয়ান"},{en:"Sobel",bn:"সোবেল"}],a:1,w:{en:"The median ignores extreme values.",bn:"মিডিয়ান চরম মান উপেক্ষা করে।"}},
 {q:{en:"Along an intensity ramp, the second derivative is…",bn:"তীব্রতার র‍্যাম্প বরাবর দ্বিতীয় ডেরিভেটিভ…"},o:[{en:"zero",bn:"শূন্য"},{en:"constant nonzero",bn:"অশূন্য ধ্রুবক"},{en:"maximum",bn:"সর্বোচ্চ"},{en:"undefined",bn:"অসংজ্ঞায়িত"}],a:0,w:{en:"Nonzero only at the onset and end.",bn:"শুধু শুরু ও শেষে অশূন্য।"}},
 {q:{en:"Sum of the coefficients of a Laplacian mask is…",bn:"ল্যাপ্লাসিয়ান মাস্কের সহগের যোগফল…"},o:[{en:"0",bn:"০"},{en:"1",bn:"১"},{en:"9",bn:"৯"},{en:"−4",bn:"−৪"}],a:0,w:{en:"So flat regions give zero response.",bn:"তাই সমান অঞ্চলে সাড়া শূন্য।"}},
 {q:{en:"High-boost filtering uses g = f + k·g_mask with…",bn:"হাই-বুস্ট ফিল্টারিংয়ে g = f + k·g_mask যেখানে…"},o:[{en:"k = 0",bn:"k = ০"},{en:"k = 1",bn:"k = ১"},{en:"k > 1",bn:"k > ১"},{en:"k < 0",bn:"k < ০"}],a:2,w:{en:"k = 1 is unsharp masking.",bn:"k = ১ হলো আনশার্প মাস্কিং।"}},
 {q:{en:"The gradient magnitude is often approximated by…",bn:"গ্রেডিয়েন্টের মান প্রায়ই আনুমানিক ধরা হয়…"},o:[{en:"g_x · g_y",bn:"g_x · g_y"},{en:"|g_x| + |g_y|",bn:"|g_x| + |g_y|"},{en:"g_x − g_y",bn:"g_x − g_y"},{en:"max(g_x, 0)",bn:"max(g_x, ০)"}],a:1,w:{en:"Cheaper than the square root.",bn:"বর্গমূলের চেয়ে সহজ।"}}
]});
})();
