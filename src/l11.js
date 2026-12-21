/* ===== Lecture 11 · Image compression ===== */
(()=>{
function lzw(seq){const D=new Map();for(let i=0;i<256;i++)D.set(String(i),i);let next=256,cur="";const rows=[];
  for(const p of seq){const s=cur?cur+"-"+p:String(p);if(D.has(s)){rows.push([cur,p,"","",""]);cur=s}else{rows.push([cur,p,D.get(cur),next,s]);D.set(s,next++);cur=String(p)}}
  rows.push([cur,"",D.get(cur),"",""]);return rows}
/* ---- step-by-step worked examples (detailed animations) ---- */
const bn=s=>String(s).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const grid=(R,C,v)=>Array.from({length:R},()=>Array(C).fill(v));
/* chapter 2: three 8 × 8 examples, one per redundancy */
const RC=(()=>{const v=[...Array(16).fill(87),...Array(30).fill(128),...Array(16).fill(186),...Array(2).fill(255)],r=rng(21);for(let i=v.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return Array.from({length:8},(_,i)=>v.slice(i*8,i*8+8))})();
const RCODE={87:"01",128:"1",186:"000",255:"001"},RLEV=[87,128,186,255];
const RI=[12,200,87,45,160,3,99,240].map(v=>Array(8).fill(v));
const RP=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>128+[-2,-1,0,1,2,1,0,-1][(i*3+j*5)%8]));
const RPM=RP.flat().reduce((a,b)=>a+b,0)/64;
/* chapter 3: a short pixel sequence coded with code 2 */
const C2={87:"01",128:"1",186:"000",255:"001"},CSEQ=[128,87,128,186,255,128];
/* chapter 4: one row through the encoder and decoder */
const MROW=[120,120,120,121,121,200,200,200];
const runs=a=>{const o=[];a.forEach(v=>{if(o.length&&o[o.length-1][0]===v)o[o.length-1][1]++;else o.push([v,1])});return o};
/* chapter 5: Huffman source reductions, as on the slides */
const HRED=[[[".4","a2"],[".3","a6"],[".1","a1"],[".1","a4"],[".06","a3"],[".04","a5"]],[[".4"],[".3"],[".1"],[".1"],[".1"]],[[".4"],[".3"],[".2"],[".1"]],[[".4"],[".3"],[".3"]],[[".6"],[".4"]]];
const HCODE=[["1","00","011","0100","01010","01011"],["1","00","011","0100","0101"],["1","00","010","011"],["1","00","01"],["0","1"]];
/* which rows were combined (from column k) and where the sum lands (in column k+1) */
const HCOMB=[[[4,5],4],[[3,4],2],[[2,3],2],[[1,2],0]];
const HBITS="010100111100",HTAB={"1":"a2","00":"a6","011":"a1","0100":"a4","01010":"a3","01011":"a5"};
lecture({id:"l11",no:"11",title:{en:"Image Compression",bn:"ইমেজ কমপ্রেশন"},book:{en:"Ch. 8 · Image Compression",bn:"চ্যাপ্টার ৮ · ইমেজ কমপ্রেশন"},
chapters:[
/* 1 */
{id:"basics",slides:"2–8",title:{en:"Data, information and compression ratio",bn:"ডেটা, তথ্য ও কমপ্রেশন অনুপাত"},
svg:`<g data-scene="ll"><g data-s="0">
  <rect class="boxb" x="40" y="80" width="340" height="250" rx="12"/><text class="lg c" x="210" y="120">Lossless</text><text class="c sm" x="210" y="160">information preserving</text><text class="c sm" x="210" y="186">reconstruction = original</text><text class="c sm dim" x="210" y="226">low compression ratios</text>
  <rect class="boxa" x="420" y="80" width="340" height="250" rx="12"/><text class="lg c" x="590" y="120">Lossy</text><text class="c sm" x="590" y="160">not information preserving</text><text class="c sm" x="590" y="186">reconstruction ≈ original</text><text class="c sm dim" x="590" y="226">high compression ratios</text>
  <text class="c am" x="400" y="380">trade-off: information loss vs compression ratio</text></g></g>
<g data-scene="di"><g data-s="0"><g id="cb-s"></g></g></g>
<g data-scene="cr"><g data-s="0"><text id="cr-1" class="mono lg am" x="40" y="100">C = n₁ / n₂</text><text id="cr-2" class="mono lg am" x="40" y="150">R = 1 − 1 / C</text>
  <text class="sm dim" x="40" y="190">n₁, n₂: units that carry the same information</text><g id="cr-g"></g>
  <text id="cr-n1" class="mono" x="40" y="250"></text><text id="cr-n2" class="mono" x="40" y="280"></text><text id="cr-c" class="mono lg" x="40" y="340"></text><text id="cr-r" class="mono lg" x="40" y="376"></text><text id="cr-t" class="sm am" x="40" y="414"></text></g></g>`,
init(svg,_){const g=$$(svg,"#cb-s");const S=["Your wife, Helen, will meet you at Shah Mukhdam Airport in Rajshahi","at 5 minutes past 6:00 pm tomorrow night.","Your wife will meet you at Shah Mukhdam Airport","at 5 minutes past 6:00 pm tomorrow night.","Helen will meet you at Shah Mukhdam","at 6:00 pm tomorrow night."];
  _.box=[[0,1],[2,3],[4,5]].map(([a,b],i)=>{const q=el(g,"g",{style:"transition:opacity .6s"});el(q,"rect",{x:40,y:60+i*110,width:720,height:90,rx:10,class:i===2?"boxa":"box"});txt(q,60,96+i*110,S[a],"sm");txt(q,60,122+i*110,S[b],"sm");
    const n=(S[a]+" "+S[b]).length,t=txt(q,740,140+i*110,"","e xs dim mono");return{q,t,n}});
  _.foot=txt(g,400,410,"same information, less data: the rest was redundant","c am");
  const G=$$(svg,"#cr-g");_.sq=[];for(let i=0;i<100;i++){const r=(i/10)|0,c=i%10;_.sq.push(el(G,"rect",{x:470+c*28,y:60+r*28,width:24,height:24,rx:3,class:"cell",style:"transition:opacity .5s, fill .5s"}))}
  _.crReset=svg=>{_.sq.forEach(q=>{q.style.opacity=0;q.setAttribute("class","cell")});["#cr-n1","#cr-n2","#cr-c","#cr-r","#cr-t"].forEach(q=>$$(svg,q).textContent="")}},
steps:[
 {scene:"ll",k:0,en:"The objective of compression is to reduce the amount of data needed to represent an image, by removing redundant data. Reconstructing the image is decompression. If the reconstruction is identical to the original, the compression is lossless: information preserving, but with low compression ratios. If it is only an approximation, it is lossy, with much higher ratios. There is a trade-off between information loss and compression ratio.",
   bn:"কমপ্রেশনের উদ্দেশ্য হলো অপ্রয়োজনীয় ডেটা সরিয়ে একটি ইমেজ উপস্থাপনের জন্য দরকারি ডেটার পরিমাণ কমানো। ইমেজ আবার তৈরি করাকে বলে ডিকমপ্রেশন। পুনর্গঠিত ইমেজ যদি মূল ইমেজের হুবহু একই হয়, তাহলে কমপ্রেশন লসলেস: তথ্য অক্ষত থাকে, কিন্তু কমপ্রেশন অনুপাত কম। যদি শুধু কাছাকাছি হয়, তাহলে লসি, যার অনুপাত অনেক বেশি। তথ্য হারানো আর কমপ্রেশন অনুপাতের মধ্যে একটি ভারসাম্য আছে।"},
 {scene:"di",k:0,fx:(svg,_)=>{_.box.forEach(b=>{b.q.style.opacity=0;b.t.textContent=""});_.foot.style.opacity=0;const L=[];
   _.box.forEach(b=>{L.push([SPD(900),()=>b.q.style.opacity=1]);for(let s=1;s<=10;s++)L.push([SPD(90),()=>b.t.textContent=`${Math.round(b.n*s/10)} characters`]);L.push([SPD(1500),()=>{}])});
   L.push([SPD(600),()=>_.foot.style.opacity=1]);return anim(L)},
   en:"Data and information are not the same. Data are the means by which information is conveyed. These three sentences carry the same information with different amounts of data: the first one is the longest, and the third one says the same thing in far fewer characters. Representations that contain irrelevant or repeated information contain redundant data.",
   bn:"ডেটা আর তথ্য এক নয়। ডেটা হলো তথ্য পৌঁছানোর মাধ্যম। এই তিনটি বাক্য একই তথ্য বহন করে, কিন্তু ভিন্ন পরিমাণ ডেটা দিয়ে: প্রথমটি সবচেয়ে লম্বা, আর তৃতীয়টি একই কথা অনেক কম অক্ষরে বলে। অপ্রাসঙ্গিক বা পুনরাবৃত্ত তথ্য থাকলে সেই উপস্থাপনে রিডান্ড্যান্ট ডেটা থাকে।"},
 {scene:"cr",k:0,fx:(svg,_)=>{_.crReset(svg);const L=[[SPD(600),()=>{}]];for(let r=0;r<10;r++)L.push([SPD(180),()=>{for(let c=0;c<10;c++)_.sq[r*10+c].style.opacity=1}]);
   L.push([SPD(700),()=>$$(svg,"#cr-n1").textContent="n₁ = 100 units"]);
   L.push([SPD(1400),()=>_.sq.forEach((q,i)=>{if(i%10){q.style.opacity=.18;q.setAttribute("class","cell d")}else q.setAttribute("class","cell a")})]);
   L.push([SPD(900),()=>$$(svg,"#cr-n2").textContent="n₂ = 10 units carry the same information"]);
   L.push([SPD(1300),()=>$$(svg,"#cr-c").textContent="C = 100 / 10 = 10 : 1"]);L.push([SPD(1300),()=>$$(svg,"#cr-r").textContent="R = 1 − 1/10 = 0.9"]);
   L.push([SPD(1100),()=>{$$(svg,"#cr-t").textContent="90 of the 100 units (red) were redundant";_.sq.forEach((q,i)=>{if(i%10)q.style.opacity=.6})}]);return anim(L)},
   en:"If n1 and n2 are the numbers of information carrying units in two datasets that represent the same information, the compression ratio is C equals n1 over n2. Here the first dataset has 100 units, but 10 units carry the same information. So C is 100 over 10, which is 10 to 1. The relative data redundancy is R equals 1 minus 1 over C, here 0.9: ninety percent of the first dataset, the 90 red units, is redundant.",
   bn:"একই তথ্য উপস্থাপনকারী দুটি ডেটাসেটে তথ্য বহনকারী এককের সংখ্যা যদি n1 ও n2 হয়, তাহলে কমপ্রেশন অনুপাত C সমান n1 ভাগ n2। এখানে প্রথম ডেটাসেটে ১০০টি একক, কিন্তু মাত্র ১০টি একক একই তথ্য বহন করে। তাই C হলো ১০০ ভাগ ১০, অর্থাৎ ১০ : ১। আপেক্ষিক ডেটা রিডান্ড্যান্সি R সমান ১ বিয়োগ ১ ভাগ C, এখানে ০.৯: অর্থাৎ প্রথম ডেটাসেটের নব্বই শতাংশ, লাল ৯০টি একক, রিডান্ড্যান্ট।"}
],
points:[{en:"<b>Lossless</b>: information preserving, low ratios. <b>Lossy</b>: approximation, high ratios.",bn:"<b>লসলেস</b>: তথ্য অক্ষত, কম অনুপাত। <b>লসি</b>: আনুমানিক, বেশি অনুপাত।"},{en:"<b>C = n₁/n₂</b>; <b>R = 1 − 1/C</b>. Example 100/10 → 10:1, R = 0.9.",bn:"<b>C = n₁/n₂</b>; <b>R = ১ − ১/C</b>। উদাহরণ ১০০/১০ → ১০:১, R = ০.৯।"}]},
/* 2 */
{id:"redundancy",slides:"9–18",title:{en:"Three types of redundancy",bn:"তিন ধরনের রিডান্ড্যান্সি"},
svg:`<g data-scene="im"><g data-s="0"><g id="rd-i"></g><text id="rd-t" class="lg am" x="40" y="370"></text><text id="rd-t2" class="sm" x="40" y="400"></text><text id="rd-t3" class="sm dim" x="40" y="424"></text></g></g>
<g data-scene="num"><g data-s="0"><text id="rn-h" class="lg am" x="40" y="44"></text><g id="rn-m"></g><g id="rn-k"></g><g id="rn-b"></g><g id="rn-d"></g><text id="rn-1" class="mono" x="400" y="340"></text><text id="rn-2" class="mono" x="400" y="370"></text><text id="rn-3" class="mono am" x="400" y="404"></text><text id="rn-4" class="sm dim" x="40" y="425"></text></g></g>`,
init(svg,_){const g=$$(svg,"#rd-i");const r=rng(6);
  const A=mk(128,128,(x,y)=>{const d=Math.hypot(x-.5,y-.5);return d<.18?.75:d<.3?.5:d<.42?.3:.1});
  const rows=Array.from({length:128},()=>r());const B=mk(128,128,(x,y,c,rr)=>rows[rr]);
  const Cc=mk(128,128,()=>.5+(r()-.5)*.03);
  _.P=[["Coding",A,"few intensities, but stored with 8 bits each"],["Interpixel",B,"each line is constant: neighbours predict each other"],["Psycho-visual",Cc,"looks like uniform gray: the variation is invisible"]].map(([n,im,t],i)=>{const q=img2(g,40+i*250,40,220,220,n);q.show(im);txt(q.g,150+i*250,300,t,"c dim xs");return q});
  _.say=(i,a,b,c)=>{_.P.forEach((q,j)=>q.g.style.opacity=i<0||j===i?1:.25);$$(svg,"#rd-t").textContent=a;$$(svg,"#rd-t2").textContent=b;$$(svg,"#rd-t3").textContent=c};
  _.M=mat($$(svg,"#rn-m"),{x:40,y:80,cs:36,fs:11,data:grid(8,8,"")});_.K=kbox($$(svg,"#rn-k"),_.M,1);_.K.el.style.opacity=0;
  _.H=bars($$(svg,"#rn-b"),{x:420,y:90,w:320,h:190,n:4,labels:RLEV,values:true,title:"how often each value occurs"});
  _.D=mat($$(svg,"#rn-d"),{x:420,y:80,cs:36,fs:11,data:grid(8,8,""),label:"difference from the left neighbour"});
  _.num=(svg,X,head,showH,showD)=>{_.K.el.style.opacity=0;_.M.clear("a","c");for(let r=0;r<8;r++)for(let c=0;c<8;c++){_.M.set(r,c,X[r][c]);_.M.gray(r,c,X[r][c]/255);_.D.set(r,c,"")}_.D.clear("a","c");
    _.H.g.style.display=showH?"":"none";_.D.g.style.display=showD?"":"none";_.H.set([0,0,0,0],30);$$(svg,"#rn-h").textContent=head;["#rn-1","#rn-2","#rn-3","#rn-4"].forEach(q=>$$(svg,q).textContent="")}},
steps:[
 {scene:"im",fx:(s,_)=>_.say(-1,"Coding · interpixel · psycho-visual","Compression is achieved when one or more of these redundancies are reduced or removed.",""),en:"There are three types of redundancy in images: coding redundancy, interpixel redundancy and psycho-visual redundancy. Compression is achieved when one or more of them is reduced or eliminated.",
   bn:"ইমেজে তিন ধরনের রিডান্ড্যান্সি আছে: কোডিং রিডান্ড্যান্সি, ইন্টারপিক্সেল রিডান্ড্যান্সি এবং সাইকো-ভিজুয়াল রিডান্ড্যান্সি। এদের এক বা একাধিক কমালে বা দূর করলে কমপ্রেশন হয়।"},
 {scene:"im",fx:(s,_)=>_.say(0,"Coding redundancy","Natural binary gives every level the same number of bits,","even though some levels are far more probable than others."),en:"Coding redundancy is present when the codes do not take advantage of the probabilities of the intensities. Natural binary code assigns the same number of bits to the most and least probable values. Most histograms are not uniform, so this wastes bits.",
   bn:"কোডিং রিডান্ড্যান্সি থাকে যখন কোডগুলো তীব্রতার সম্ভাবনার সুবিধা নেয় না। ন্যাচারাল বাইনারি কোড সবচেয়ে বেশি ও সবচেয়ে কম সম্ভাব্য মান দুটোকেই সমান বিট দেয়। বেশিরভাগ হিস্টোগ্রাম সুষম নয়, তাই এতে বিট নষ্ট হয়।"},
 {scene:"num",fx:(svg,_)=>{_.num(svg,RC,"Coding redundancy, pixel by pixel",true,false);const cnt=[0,0,0,0];let b8=0,bv=0;const L=[[SPD(800),()=>{_.K.el.style.opacity=1;_.K.at(0,0)}]];
   for(let k=0;k<64;k++){const r=k>>3,c=k&7,v=RC[r][c];L.push([SPD(150),()=>{_.K.at(r,c);cnt[RLEV.indexOf(v)]++;b8+=8;bv+=RCODE[v].length;_.H.set(cnt,30);
     $$(svg,"#rn-1").textContent=`8-bit code: ${k+1} × 8 = ${b8} bits`;$$(svg,"#rn-2").textContent=`variable code (2,1,3,3 bits): ${bv} bits`}])}
   L.push([SPD(1200),()=>{_.K.el.style.opacity=0;$$(svg,"#rn-3").textContent=`${bv} / 64 = ${Math.round(bv/64*100)/100} bits per pixel instead of 8`;$$(svg,"#rn-4").textContent="128 occurs 30 times and gets 1 bit; 255 occurs twice and gets 3 bits"}]);return anim(L)},
   en:"Here is coding redundancy in numbers. This 8 by 8 image uses only four values: 87, 128, 186 and 255. As we scan it pixel by pixel, the histogram fills in: 128 appears 30 times, 87 and 186 16 times each, and 255 only twice. With 8 bits for every pixel, the image takes 512 bits. If the frequent value 128 gets a 1 bit code, 87 gets 2 bits, and the rare values get 3 bits, the same image takes only 116 bits, about 1.81 bits per pixel.",
   bn:"এবার সংখ্যায় কোডিং রিডান্ড্যান্সি দেখি। এই ৮ বাই ৮ ইমেজে মাত্র চারটি মান: ৮৭, ১২৮, ১৮৬ ও ২৫৫। পিক্সেল ধরে ধরে স্ক্যান করলে হিস্টোগ্রাম ভরে ওঠে: ১২৮ আসে ৩০ বার, ৮৭ আর ১৮৬ ১৬ বার করে, আর ২৫৫ মাত্র দুইবার। প্রতিটি পিক্সেলে ৮ বিট দিলে ইমেজটিতে লাগে ৫১২ বিট। বেশি আসা ১২৮-কে ১ বিটের কোড, ৮৭-কে ২ বিট আর বিরল মানগুলোকে ৩ বিট দিলে একই ইমেজে লাগে মাত্র ১১৬ বিট, প্রতি পিক্সেলে প্রায় ১.৮১ বিট।"},
 {scene:"im",fx:(s,_)=>_.say(1,"Interpixel redundancy","Neighbouring pixels are correlated, so a pixel can be predicted from its neighbours.","Here all 256 intensities are equally likely, yet each row is completely predictable."),en:"Interpixel redundancy comes from correlation between neighbouring pixels: a pixel can be predicted from its neighbours. In this image of random constant lines, the histogram is uniform, so coding cannot help. But pixels along each line are identical, so they are maximally correlated horizontally.",
   bn:"ইন্টারপিক্সেল রিডান্ড্যান্সি আসে পাশাপাশি পিক্সেলের পারস্পরিক সম্পর্ক থেকে: একটি পিক্সেল তার প্রতিবেশী দেখে অনুমান করা যায়। এলোমেলো সমান রেখার এই ইমেজে হিস্টোগ্রাম সুষম, তাই কোডিং কোনো সাহায্য করে না। কিন্তু প্রতিটি রেখার পিক্সেল একই, তাই আনুভূমিকভাবে তারা পুরোপুরি সম্পর্কিত।"},
 {scene:"num",fx:(svg,_)=>{_.num(svg,RI,"Interpixel redundancy, row by row",false,true);const L=[[SPD(800),()=>{}]];
   for(let r=0;r<8;r++){L.push([SPD(500),()=>{_.K.el.style.opacity=1;_.K.at(r,0);_.D.set(r,0,RI[r][0]);_.D.clear("a");_.D.cls(r,0,"a");$$(svg,"#rn-1").textContent=`row ${r+1}: first pixel ${RI[r][0]} is kept`}]);
     for(let c=1;c<8;c++)L.push([SPD(170),()=>{_.K.at(r,c);_.D.set(r,c,RI[r][c]-RI[r][c-1]);_.D.cls(r,c,"c")}])}
   L.push([SPD(1200),()=>{_.K.el.style.opacity=0;_.D.clear("a");$$(svg,"#rn-1").textContent="every difference is 0: each pixel is predicted by its left neighbour";$$(svg,"#rn-2").textContent="store each row as (value, run of 8)";$$(svg,"#rn-3").textContent="64 pixels → 8 pairs"}]);return anim(L)},
   en:"Here is interpixel redundancy in numbers. Every row of this image is a single value, but the values themselves are random, so their histogram does not help. Now predict each pixel from its left neighbour and store only the difference. Row by row, the first pixel is kept, and every other difference is 0. So each row can be stored as one value and a run length of 8: 8 pairs instead of 64 pixels.",
   bn:"এবার সংখ্যায় ইন্টারপিক্সেল রিডান্ড্যান্সি দেখি। এই ইমেজের প্রতিটি সারিতে একটাই মান, কিন্তু মানগুলো এলোমেলো, তাই হিস্টোগ্রাম কোনো সাহায্য করে না। এবার প্রতিটি পিক্সেলকে তার বাঁয়ের প্রতিবেশী দেখে অনুমান করো, আর শুধু পার্থক্যটা রাখো। সারি ধরে ধরে প্রথম পিক্সেলটি রাখা হয়, আর বাকি সব পার্থক্য ০। তাই প্রতিটি সারি একটি মান আর ৮ দৈর্ঘ্যের রান হিসেবে রাখা যায়: ৬৪টি পিক্সেলের বদলে ৮টি জোড়া।"},
 {scene:"im",fx:(s,_)=>_.say(2,"Psycho-visual redundancy","Information the eye ignores can be removed.","Store just one average value: 256 × 256 × 8 bits ÷ 8 bits = 65,536 : 1"),en:"Psycho-visual redundancy is information the human visual system ignores. This image looks like a uniform gray field, so it can be represented by its average intensity alone, a single 8-bit value. The compression is 256 times 256 times 8 bits over 8 bits, that is 65,536 to 1, with little or no visible loss.",
   bn:"সাইকো-ভিজুয়াল রিডান্ড্যান্সি হলো এমন তথ্য যা মানুষের চোখ উপেক্ষা করে। এই ইমেজটি একটি সমান ধূসর ক্ষেত্রের মতো দেখায়, তাই শুধু এর গড় তীব্রতা, অর্থাৎ একটি ৮-বিট মান দিয়েই উপস্থাপন করা যায়। কমপ্রেশন হয় ২৫৬ গুণ ২৫৬ গুণ ৮ বিট ভাগ ৮ বিট, অর্থাৎ ৬৫,৫৩৬ : ১, প্রায় কোনো দৃশ্যমান ক্ষতি ছাড়াই।"},
 {scene:"num",fx:(svg,_)=>{_.num(svg,RP,"Psycho-visual redundancy: keep only the average",false,false);let s=0;const L=[[SPD(800),()=>{}]];
   for(let r=0;r<8;r++)L.push([SPD(450),()=>{_.K.el.style.opacity=0;for(let c=0;c<8;c++){s+=RP[r][c];_.M.cls(r,c,"a",false)}_.M.clear("c");for(let c=0;c<8;c++)_.M.cls(r,c,"c");$$(svg,"#rn-1").textContent=`sum of rows 1 to ${r+1} = ${s}`}]);
   L.push([SPD(1300),()=>{_.M.clear("c");$$(svg,"#rn-2").textContent=`mean = ${s} / 64 = ${RPM}`}]);
   for(let r=0;r<8;r++)L.push([SPD(300),()=>{for(let c=0;c<8;c++){_.M.set(r,c,RPM);_.M.gray(r,c,RPM/255)}}]);
   L.push([SPD(1000),()=>{$$(svg,"#rn-3").textContent="64 values → 1 value; it looks the same";$$(svg,"#rn-4").textContent="the values 126 to 130 differ too little for the eye to see"}]);return anim(L)},
   en:"And psycho-visual redundancy in numbers. The pixels of this patch range from 126 to 130, a difference far too small for the eye to see, so the patch looks like flat gray. Add the rows up: the total is 8192, and 8192 over 64 is 128. Replace every pixel by 128. The patch looks the same, but now one value describes all 64 pixels. The small variation was psycho-visually redundant.",
   bn:"এবার সংখ্যায় সাইকো-ভিজুয়াল রিডান্ড্যান্সি। এই অংশের পিক্সেলগুলো ১২৬ থেকে ১৩০, এত ছোট পার্থক্য যা চোখে ধরা পড়ে না, তাই অংশটি সমান ধূসর দেখায়। সারিগুলো যোগ করো: মোট ৮১৯২, আর ৮১৯২ ভাগ ৬৪ হলো ১২৮। প্রতিটি পিক্সেলকে ১২৮ দিয়ে বদলাও। অংশটি একই দেখায়, কিন্তু এখন একটি মানই ৬৪টি পিক্সেল বর্ণনা করে। ছোট পার্থক্যগুলোই ছিল সাইকো-ভিজুয়ালি রিডান্ড্যান্ট।"}
].map(s=>Object.assign({k:0},s)),
points:[{en:"<b>Coding</b>: codes ignore probabilities. <b>Interpixel</b>: neighbours are correlated. <b>Psycho-visual</b>: information the eye ignores.",bn:"<b>কোডিং</b>: কোড সম্ভাবনা উপেক্ষা করে। <b>ইন্টারপিক্সেল</b>: প্রতিবেশীরা সম্পর্কিত। <b>সাইকো-ভিজুয়াল</b>: চোখ যা উপেক্ষা করে।"},{en:"Uniform-looking 256 × 256 image → one 8-bit value: 65,536 : 1.",bn:"সমান দেখানো ২৫৬ × ২৫৬ ইমেজ → একটি ৮-বিট মান: ৬৫,৫৩৬ : ১।"}]},
/* 3 */
{id:"coding",slides:"11–14",title:{en:"Coding redundancy: variable-length codes",bn:"কোডিং রিডান্ড্যান্সি: ভেরিয়েবল-লেংথ কোড"},
svg:`<g id="cd-t"></g><text class="mono am" x="40" y="44">L_avg = Σ l(r_k) · p(r_k)</text><text id="cd-1" class="mono" x="40" y="330"></text><text id="cd-2" class="mono lg am" x="40" y="368"></text><text id="cd-3" class="mono" x="40" y="404"></text>
<g id="cd-x"></g><text id="cd-4" class="mono sm" x="40" y="300"></text><text id="cd-5" class="mono lg am" x="40" y="400"></text><text id="cd-6" class="sm dim" x="40" y="428"></text>`,
init(svg,_){_.tb=table($$(svg,"#cd-t"),{x:40,y:70,cw:[70,80,130,80,110,80],rh:40,fs:14,head:["r_k","p(r_k)","code 1","l₁","code 2","l₂"],rows:[[87,.25,"01010111",8,"01",2],[128,.47,"10000000",8,"1",1],[186,.25,"10111010",8,"000",3],[255,.03,"11111111",8,"001",3]]});
  _.tb.col(4,0);_.tb.col(5,0);_.row={87:0,128:1,186:2,255:3};
  const X=$$(svg,"#cd-x");_.seq=mat(X,{x:620,y:110,cs:40,fs:13,data:CSEQ.map(v=>[v])});_.seqL=txt(X,640,100,"pixels","dim c sm");
  _.bits=mat(X,{x:40,y:330,cs:30,fs:14,data:[Array(11).fill("")]});
  _.clr=svg=>{["#cd-1","#cd-2","#cd-3","#cd-4","#cd-5","#cd-6"].forEach(q=>$$(svg,q).textContent="");_.tb.clear();_.seq.g.style.display="none";_.seqL.style.display="none";_.bits.g.style.display="none";_.seq.clear("a","c");_.bits.clear("a","c")}},
steps:[
 {k:0,fx:(svg,_)=>{_.clr(svg);_.tb.col(4,0);_.tb.col(5,0);$$(svg,"#cd-1").textContent="code 1: L_avg = 8 bits"},
   en:"A code is a list of symbols, and a code word is a sequence of symbols that represents a gray level. Its length is the number of symbols. In this image only four intensities occur, with probabilities 0.25, 0.47, 0.25 and 0.03. Natural 8-bit binary, code 1, uses 8 bits for each.",
   bn:"কোড হলো প্রতীকের একটি তালিকা, আর কোড ওয়ার্ড হলো একটি গ্রে লেভেল বোঝাতে ব্যবহৃত প্রতীকের ক্রম। এর দৈর্ঘ্য হলো প্রতীকের সংখ্যা। এই ইমেজে মাত্র চারটি তীব্রতা আছে, যাদের সম্ভাবনা ০.২৫, ০.৪৭, ০.২৫ ও ০.০৩। ন্যাচারাল ৮-বিট বাইনারি, অর্থাৎ কোড ১, প্রতিটির জন্য ৮ বিট ব্যবহার করে।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.tb.col(4,1);_.tb.col(5,1);const p=[.25,.47,.25,.03],l=[2,1,3,3],T=[];let s=0;const L=[[SPD(700),()=>{}]];
   p.forEach((q,i)=>L.push([SPD(1500),()=>{_.tb.clear();_.tb.hl(i);s+=q*l[i];T.push(`${q}(${l[i]})`);$$(svg,"#cd-1").textContent="code 2: "+T.join(" + ");$$(svg,"#cd-3").textContent=`row ${i+1}: ${q} × ${l[i]} = ${Math.round(q*l[i]*100)/100}`}]));
   L.push([SPD(1400),()=>{_.tb.clear();$$(svg,"#cd-2").textContent="L_avg = 1.81 bits";$$(svg,"#cd-3").textContent=""}]);
   L.push([SPD(1400),()=>$$(svg,"#cd-3").textContent="C = 8 / 1.81 ≈ 4.42     R = 1 − 1/4.42 ≈ 0.774"]);return anim(L)},
   en:"Code 2 is a variable-length code: the most common value gets the shortest code word. Work out the average length row by row: 0.25 times 2 is 0.5, 0.47 times 1 is 0.47, 0.25 times 3 is 0.75, and 0.03 times 3 is 0.09. The total is 1.81 bits. The compression ratio is 8 over 1.81, about 4.42, and the relative redundancy is about 0.774. So 77 percent of the 8-bit data was coding redundancy.",
   bn:"কোড ২ একটি ভেরিয়েবল-লেংথ কোড: সবচেয়ে বেশি আসা মানটি সবচেয়ে ছোট কোড ওয়ার্ড পায়। সারি ধরে গড় দৈর্ঘ্য হিসাব করো: ০.২৫ গুণ ২ হলো ০.৫, ০.৪৭ গুণ ১ হলো ০.৪৭, ০.২৫ গুণ ৩ হলো ০.৭৫, আর ০.০৩ গুণ ৩ হলো ০.০৯। মোট ১.৮১ বিট। কমপ্রেশন অনুপাত ৮ ভাগ ১.৮১, প্রায় ৪.৪২, আর আপেক্ষিক রিডান্ড্যান্সি প্রায় ০.৭৭৪। অর্থাৎ ৮-বিট ডেটার ৭৭ শতাংশই ছিল কোডিং রিডান্ড্যান্সি।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.tb.col(4,1);_.tb.col(5,1);_.seq.g.style.display="";_.seqL.style.display="";let out="";const L=[[SPD(800),()=>$$(svg,"#cd-4").textContent="encode the pixels one at a time with code 2"]];
   CSEQ.forEach((v,i)=>L.push([SPD(1500),()=>{_.tb.clear();_.tb.hl(_.row[v]);_.seq.clear("a");_.seq.cls(i,0,"a");out+=(out?" ":"")+C2[v];$$(svg,"#cd-5").textContent=out;$$(svg,"#cd-6").textContent=`${v} → ${C2[v]}`}]));
   L.push([SPD(1400),()=>{_.tb.clear();_.seq.clear("a");$$(svg,"#cd-6").textContent="11 bits for 6 pixels, instead of 6 × 8 = 48 bits with code 1"}]);return anim(L)},
   en:"Let's encode six pixels with code 2: 128, 87, 128, 186, 255, 128. Look up each value in the table and write its code word. 128 gives 1, 87 gives 0 1, 128 gives 1, 186 gives 0 0 0, 255 gives 0 0 1, and 128 gives 1. The six pixels take only 11 bits, instead of 48 bits with the 8-bit code.",
   bn:"চলো কোড ২ দিয়ে ছয়টি পিক্সেল এনকোড করি: ১২৮, ৮৭, ১২৮, ১৮৬, ২৫৫, ১২৮। টেবিলে প্রতিটি মান খুঁজে তার কোড ওয়ার্ড লেখো। ১২৮ দেয় ১, ৮৭ দেয় ০ ১, ১২৮ দেয় ১, ১৮৬ দেয় ০ ০ ০, ২৫৫ দেয় ০ ০ ১, আর ১২৮ দেয় ১। ছয়টি পিক্সেলে লাগে মাত্র ১১ বিট, ৮-বিট কোডে লাগত ৪৮ বিট।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.tb.col(4,1);_.tb.col(5,1);const B=CSEQ.map(v=>C2[v]).join("");_.bits.g.style.display="";for(let i=0;i<11;i++)_.bits.set(0,i,B[i]);
   const inv={};for(const k in C2)inv[C2[k]]=+k;let buf="",out=[];const L=[[SPD(800),()=>$$(svg,"#cd-4").textContent="decode: read bits until they match a code word"]];
   for(let i=0;i<B.length;i++)L.push([SPD(900),()=>{buf+=B[i];_.bits.cls(0,i,"a");const hit=inv[buf]!=null;$$(svg,"#cd-6").textContent=hit?`"${buf}" is a code word → ${inv[buf]}`:`"${buf}" is not a code word yet: read one more bit`;
     if(hit){out.push(inv[buf]);_.tb.clear();_.tb.hl(_.row[inv[buf]]);$$(svg,"#cd-5").textContent=out.join(" ");for(let j=0;j<=i;j++){_.bits.cls(0,j,"a",false);_.bits.cls(0,j,"c")}buf=""}}]);
   L.push([SPD(1300),()=>{_.tb.clear();$$(svg,"#cd-6").textContent="no code word is the start of another, so decoding is never ambiguous"}]);return anim(L)},
   en:"Decoding reads the bits one at a time. After the first bit, 1, we already have a code word, so the first pixel is 128. Next comes 0, which is not a code word on its own, so we read one more bit: 0 1 is 87. Then 1 gives 128, 0 0 0 gives 186, 0 0 1 gives 255, and 1 gives 128 again. No code word is the beginning of another, so there is only one way to decode the string.",
   bn:"ডিকোড করার সময় বিটগুলো একটা একটা করে পড়া হয়। প্রথম বিট ১ পড়তেই একটি কোড ওয়ার্ড মেলে, তাই প্রথম পিক্সেল ১২৮। এরপর আসে ০, যা একা কোনো কোড ওয়ার্ড নয়, তাই আরও একটি বিট পড়ি: ০ ১ হলো ৮৭। তারপর ১ দেয় ১২৮, ০ ০ ০ দেয় ১৮৬, ০ ০ ১ দেয় ২৫৫, আর ১ আবার দেয় ১২৮। কোনো কোড ওয়ার্ড অন্যটির শুরু নয়, তাই স্ট্রিংটি ডিকোড করার একটাই উপায়।"}
],
points:[{en:"Variable-length code: most probable values get the shortest code words.",bn:"ভেরিয়েবল-লেংথ কোড: বেশি সম্ভাব্য মান সবচেয়ে ছোট কোড ওয়ার্ড পায়।"},{en:"Example: L_avg = 1.81 bits, C ≈ 4.42, R ≈ 0.774.",bn:"উদাহরণ: L_avg = ১.৮১ বিট, C ≈ ৪.৪২, R ≈ ০.৭৭৪।"}]},
/* 4 */
{id:"model",slides:"19–24",title:{en:"The image compression model",bn:"ইমেজ কমপ্রেশন মডেল"},
svg:`<g data-scene="bd"><g data-s="0"><text class="h" x="40" y="44">ENCODER</text><text class="h" x="40" y="264">DECODER</text><g id="md-g"></g><circle id="md-p" r="8" class="spot" cx="0" cy="0"/><text id="md-t" class="c am" x="400" y="420"></text></g></g>
<g data-scene="flow"><g data-s="0"><g id="mf-g"></g></g></g>`,
init(svg,_){const g=$$(svg,"#md-g");const B=[[60,70,"Mapper","reduces spatial redundancy","boxb"],[260,70,"Quantizer","irreversible, removes irrelevant data","boxa"],[460,70,"Symbol coder","fixed or variable-length code","boxb"],[460,290,"Symbol decoder","","boxb"],[260,290,"Inverse mapper","","boxb"]];
  _.B=B.map(([x,y,t,s,c])=>{const q=el(g,"g");el(q,"rect",{x,y,width:170,height:90,rx:10,class:c});txt(q,x+85,y+40,t,"c sm");txt(q,x+85,y+64,s,"c xs dim");return q});
  txt(g,20,118,"f(x,y)","sm");arrow(g,30,130,58,130);arrow(g,232,115,258,115);arrow(g,432,115,458,115);el(g,"path",{d:"M632 115 H720 V335 H632",class:"link","marker-end":"url(#ahw)"});txt(g,728,230,"channel","sm dim");
  arrow(g,458,335,432,335);arrow(g,258,335,200,335);txt(g,140,340,"f̂(x,y)","sm");
  _.path=[[30,130],[145,115],[345,115],[545,115],[720,115],[720,335],[545,335],[345,335],[200,335]];const G=$$(svg,"#mf-g");const st=[["input f",70],["mapper: run-length",130],["quantizer: round to 10s",190],["symbol coder",250],["symbol decoder",310],["inverse mapper: f̂",370]];
  _.ml=st.map(([t,y],i)=>{const q=el(G,"g",{style:"transition:opacity .5s"});el(q,"rect",{x:30,y:y-22,width:230,height:40,rx:8,class:i<4?"boxb":"boxa"});txt(q,145,y+3,t,"c sm");return q});
  _.mi=mat(G,{x:300,y:50,cs:40,fs:13,data:[MROW]});_.mo=mat(G,{x:300,y:350,cs:40,fs:13,data:[Array(8).fill("")]});
  _.mt=[130,190,250,310].map(y=>txt(G,300,y+8,"","mono"));_.mn=txt(G,40,428,"","sm am");
  _.mflow=(svg,lossy)=>{const R=runs(MROW),Q=lossy?R.map(([v,n])=>[Math.round(v/10)*10,n]):R,vals=[...new Set(Q.map(p=>p[0]))],vb=lossy?1:2,vc={},rc={2:"10",3:"11"};vals.forEach((v,i)=>vc[v]=i.toString(2).padStart(vb,"0"));
    const pr=P=>P.map(([v,n])=>`(${v},${n})`).join(" ");_.ml.forEach((q,i)=>q.style.opacity=i===2&&!lossy?.25:.55);_.mi.clear("a");_.mo.clear("a","d","c");for(let i=0;i<8;i++)_.mo.set(0,i,"");_.mt.forEach(t=>t.textContent="");_.mn.textContent="";
    const on=i=>_.ml.forEach((q,j)=>q.style.opacity=j===i?1:j===2&&!lossy?.25:.55);let pos=0;const L=[[SPD(700),()=>on(0)]];
    R.forEach(([v,n],k)=>L.push([SPD(1300),()=>{on(1);_.mi.clear("a");const a=R.slice(0,k).reduce((s,p)=>s+p[1],0);for(let i=a;i<a+n;i++)_.mi.cls(0,i,"a");_.mt[0].textContent=pr(R.slice(0,k+1))}]));
    L.push([SPD(700),()=>_.mi.clear("a")]);
    if(lossy)R.forEach(([v,n],k)=>L.push([SPD(1300),()=>{on(2);_.mt[1].textContent=pr(Q.slice(0,k+1))+(v!==Q[k][0]?`   ← ${v} became ${Q[k][0]}`:"")}]));
    else L.push([SPD(1000),()=>{_.mt[1].textContent="skipped: no quantizer in a lossless encoder"}]);
    let bits=[];Q.forEach(([v,n],k)=>L.push([SPD(1300),()=>{on(3);bits.push(vc[v]+rc[n]);_.mt[2].textContent=bits.join(" ")+`   (${bits.join("").length} bits)`}]));
    L.push([SPD(1200),()=>{on(4);_.mt[3].textContent=pr(Q)}]);
    Q.forEach(([v,n])=>{for(let i=0;i<n;i++){const p=pos++;L.push([SPD(330),()=>{on(5);_.mo.set(0,p,v);_.mo.cls(0,p,v===MROW[p]?"c":"d")}])}});
    L.push([SPD(1300),()=>{_.ml.forEach((q,j)=>q.style.opacity=j===2&&!lossy?.25:1);_.mn.textContent=lossy?`${bits.join("").length} bits instead of 64, but the two 121s came back as 120 (red): lossy`:`${bits.join("").length} bits instead of 64, and f̂ = f exactly: lossless`}]);return L}},
steps:[
 {scene:"bd",k:0,fx:(svg,_)=>{_.B.forEach(b=>b.style.opacity=1);const p=$$(svg,"#md-p");$$(svg,"#md-t").textContent="";return rafLoop(t=>{const u=(t*.45)%(_.path.length-1),i=Math.floor(u),f=u-i;p.setAttribute("cx",_.path[i][0]+(_.path[i+1][0]-_.path[i][0])*f);p.setAttribute("cy",_.path[i][1]+(_.path[i+1][1]-_.path[i][1])*f)})},
   en:"A general compression system has an encoder and a decoder. The encoder removes redundancy in three independent stages. First, the mapper transforms the image into a format, usually not visual, that reduces spatial redundancy. It is generally reversible. Run-length coding is an example.",
   bn:"একটি সাধারণ কমপ্রেশন সিস্টেমে একটি এনকোডার ও একটি ডিকোডার থাকে। এনকোডার তিনটি স্বাধীন ধাপে রিডান্ড্যান্সি দূর করে। প্রথমে ম্যাপার ইমেজকে এমন একটি রূপে নেয়, সাধারণত যা দেখার মতো নয়, যাতে স্পেশাল রিডান্ড্যান্সি কমে। এটি সাধারণত রিভার্সিবল। রান-লেংথ কোডিং এর একটি উদাহরণ।"},
 {scene:"bd",k:0,fx:(svg,_)=>{_.B.forEach((b,i)=>b.style.opacity=i===1?1:.3);$$(svg,"#md-t").textContent="quantizer: irreversible · omitted for error-free compression"},
   en:"Second, the quantizer reduces the accuracy of the mapper output according to a fidelity criterion, keeping irrelevant information out. This step is irreversible, so it must be omitted when error-free, lossless compression is wanted.",
   bn:"দ্বিতীয়ত, কোয়ান্টাইজার একটি ফিডেলিটি মানদণ্ড অনুযায়ী ম্যাপারের আউটপুটের নির্ভুলতা কমায়, যাতে অপ্রাসঙ্গিক তথ্য বাদ পড়ে। এই ধাপটি অপরিবর্তনীয়, তাই নির্ভুল, লসলেস কমপ্রেশন চাইলে এটি বাদ দিতে হয়।"},
 {scene:"bd",k:0,fx:(svg,_)=>{_.B.forEach((b,i)=>b.style.opacity=i===2?1:.3);$$(svg,"#md-t").textContent="shortest code words for the most frequent values"},
   en:"Third, the symbol coder generates a fixed or variable-length code for the quantizer output. With a variable-length code, the shortest code words go to the most frequent values, which minimises coding redundancy. This step is reversible.",
   bn:"তৃতীয়ত, সিম্বল কোডার কোয়ান্টাইজারের আউটপুটের জন্য নির্দিষ্ট বা পরিবর্তনশীল দৈর্ঘ্যের কোড তৈরি করে। পরিবর্তনশীল দৈর্ঘ্যের কোডে সবচেয়ে বেশি আসা মান সবচেয়ে ছোট কোড ওয়ার্ড পায়, এতে কোডিং রিডান্ড্যান্সি সবচেয়ে কম হয়। এই ধাপটি রিভার্সিবল।"},
 {scene:"bd",k:0,fx:(svg,_)=>{_.B.forEach((b,i)=>b.style.opacity=i>=3?1:.3);$$(svg,"#md-t").textContent="lossless: mapper → symbol encoder   ·   lossy: mapper → quantizer → symbol encoder"},
   en:"The decoder has only two parts, a symbol decoder and an inverse mapper, which undo the coder and mapper in reverse order. There is no inverse quantizer, because quantization loses information permanently. So a lossless encoder is mapper plus symbol encoder, and a lossy encoder adds the quantizer.",
   bn:"ডিকোডারে মাত্র দুটি অংশ থাকে, একটি সিম্বল ডিকোডার ও একটি ইনভার্স ম্যাপার, যারা উল্টো ক্রমে কোডার ও ম্যাপারের কাজ ফিরিয়ে আনে। কোনো ইনভার্স কোয়ান্টাইজার নেই, কারণ কোয়ান্টাইজেশনে তথ্য চিরতরে হারিয়ে যায়। তাই লসলেস এনকোডার হলো ম্যাপার যোগ সিম্বল এনকোডার, আর লসি এনকোডারে কোয়ান্টাইজার যোগ হয়।"},
 {scene:"flow",k:0,fx:(svg,_)=>anim(_.mflow(svg,false)),
   en:"Let's follow one row of eight pixels, 120, 120, 120, 121, 121, 200, 200, 200, through a lossless encoder and decoder. The mapper turns it into runs: 120 three times, 121 twice, 200 three times. There is no quantizer. The symbol coder gives each of the three values a 2-bit code and each run length a 2-bit code, so the row takes 12 bits instead of 64. The decoder reads the pairs back, and the inverse mapper expands each run. The reconstruction is exactly the original.",
   bn:"চলো আটটি পিক্সেলের একটি সারি, ১২০, ১২০, ১২০, ১২১, ১২১, ২০০, ২০০, ২০০, একটি লসলেস এনকোডার ও ডিকোডারের মধ্য দিয়ে নিয়ে যাই। ম্যাপার এটিকে রানে পরিণত করে: ১২০ তিনবার, ১২১ দুইবার, ২০০ তিনবার। কোনো কোয়ান্টাইজার নেই। সিম্বল কোডার তিনটি মানের প্রতিটিকে ২-বিটের কোড আর প্রতিটি রানের দৈর্ঘ্যকে ২-বিটের কোড দেয়, তাই সারিটিতে ৬৪-এর বদলে লাগে ১২ বিট। ডিকোডার জোড়াগুলো ফিরে পড়ে, আর ইনভার্স ম্যাপার প্রতিটি রান খুলে দেয়। পুনর্গঠিত সারি হুবহু মূলটির মতো।"},
 {scene:"flow",k:0,fx:(svg,_)=>anim(_.mflow(svg,true)),
   en:"Now the same row through a lossy encoder. After the mapper, the quantizer rounds each value to the nearest 10, so 121 becomes 120. Only two values are left, so the symbol coder needs just 1 bit for the value, and the row takes 9 bits. But when the decoder rebuilds the row, the two 121s come back as 120, shown in red. The quantizer threw that information away, and no decoder can get it back. That is why the decoder has no inverse quantizer.",
   bn:"এবার একই সারি একটি লসি এনকোডারের মধ্য দিয়ে। ম্যাপারের পরে কোয়ান্টাইজার প্রতিটি মানকে কাছের ১০-এর গুণিতকে রাউন্ড করে, তাই ১২১ হয়ে যায় ১২০। মাত্র দুটি মান থাকে, তাই সিম্বল কোডারের মানের জন্য মাত্র ১ বিট লাগে, আর সারিটিতে লাগে ৯ বিট। কিন্তু ডিকোডার যখন সারিটি আবার তৈরি করে, দুটি ১২১ ফিরে আসে ১২০ হয়ে, লাল রঙে। কোয়ান্টাইজার সেই তথ্য ফেলে দিয়েছে, আর কোনো ডিকোডারই তা ফেরত আনতে পারে না। এজন্যই ডিকোডারে কোনো ইনভার্স কোয়ান্টাইজার নেই।"}
],
points:[{en:"Encoder: <b>mapper</b> (reversible) → <b>quantizer</b> (irreversible) → <b>symbol coder</b> (reversible).",bn:"এনকোডার: <b>ম্যাপার</b> (রিভার্সিবল) → <b>কোয়ান্টাইজার</b> (অপরিবর্তনীয়) → <b>সিম্বল কোডার</b> (রিভার্সিবল)।"},{en:"Decoder: symbol decoder → inverse mapper; no inverse quantizer. Lossless omits the quantizer.",bn:"ডিকোডার: সিম্বল ডিকোডার → ইনভার্স ম্যাপার; ইনভার্স কোয়ান্টাইজার নেই। লসলেসে কোয়ান্টাইজার নেই।"}]},
/* 5 */
{id:"huffman",slides:"25–27",title:{en:"Huffman coding",bn:"হাফম্যান কোডিং"},
svg:`<g data-scene="red"><g data-s="0"><g id="hr-g"></g><text id="hr-t" class="mono am" x="50" y="410"></text></g></g>
<g data-scene="tree"><g data-s="0"><g id="hf-g"></g><g id="hf-t"></g><text id="hf-l" class="mono am sm" x="40" y="428"></text></g></g>
<g data-scene="dec"><g data-s="0"><g id="hd-g"></g><text id="hd-b" class="mono" x="60" y="250"></text><text id="hd-o" class="mono lg am" x="60" y="300"></text><text id="hd-n" class="sm dim" x="60" y="340"></text></g></g>`,
init(svg,_){const g=$$(svg,"#hf-g");const N={a2:[60,360,.4],a6:[140,360,.3],a1:[220,360,.1],a4:[300,360,.1],a3:[370,360,.06],a5:[440,360,.04],n1:[405,290,.1],n2:[352,225,.2],n3:[286,160,.3],n4:[213,100,.6],root:[136,44,1]};
  const E=[["n1","a3","0"],["n1","a5","1"],["n2","a4","0"],["n2","n1","1"],["n3","n2","0"],["n3","a1","1"],["n4","a6","0"],["n4","n3","1"],["root","n4","0"],["root","a2","1"]];
  _.E=E.map(([p,c,b])=>{const q=el(g,"g",{style:"opacity:0;transition:opacity .5s"});el(q,"line",{x1:N[p][0],y1:N[p][1],x2:N[c][0],y2:N[c][1],class:"link"});const l=txt(q,(N[p][0]+N[c][0])/2-12,(N[p][1]+N[c][1])/2,b,"am mono sm");l.style.opacity=0;return{q,l,p}});
  _.N={};for(const k in N){const[x,y,p]=N[k];const q=el(g,"g",{style:k[0]==="a"?"":"opacity:0;transition:opacity .5s"});el(q,"circle",{cx:x,cy:y,r:k[0]==="a"?24:20,class:k[0]==="a"?"boxb":"boxa"});txt(q,x,y+(k[0]==="a"?-1:5),k[0]==="a"?k:p.toFixed(1),"c xs mono");if(k[0]==="a")txt(q,x,y+13,String(p),"c xs mono dim");_.N[k]=q}
  _.order=["n1","n2","n3","n4","root"];
  _.tb=table($$(svg,"#hf-t"),{x:520,y:60,cw:[60,70,90,50],rh:38,fs:13,head:["symbol","p","code","l"],rows:[["a2",.4,"1",1],["a6",.3,"00",2],["a1",.1,"011",3],["a4",.1,"0100",4],["a3",.06,"01010",5],["a5",.04,"01011",5]]});_.tb.col(2,0);_.tb.col(3,0);
  _.reset=()=>{_.order.forEach(k=>_.N[k].style.opacity=0);_.E.forEach(e=>{e.q.style.opacity=0;e.l.style.opacity=0})};
  /* source reduction table */
  const R=$$(svg,"#hr-g"),X=[110,250,390,530,670];_.rc=HRED.map((col,k)=>{const q=el(R,"g",{style:"transition:opacity .5s"});txt(q,X[k]+55,80,k?`reduction ${k}`:"original","c xs dim");
    return{q,cells:col.map(([p,s],i)=>{const y=96+i*46,r=el(q,"rect",{x:X[k],y,width:120,height:40,rx:6,class:"cell"});if(s)txt(q,64,y+25,s,"c sm mono");txt(q,X[k]+30,y+26,p,"c mono");const c=txt(q,X[k]+90,y+26,HCODE[k][i],"c sm mono am");c.style.opacity=0;return{r,c}})}});
  _.rr=svg=>{_.rc.forEach((col,k)=>{col.q.style.opacity=k?0:1;col.cells.forEach(x=>{x.r.setAttribute("class","cell");x.c.style.opacity=0})});$$(svg,"#hr-t").textContent=""};
  /* decoding */
  const D=$$(svg,"#hd-g");_.bits=mat(D,{x:60,y:110,cs:44,fs:16,data:[HBITS.split("")],label:"received bits"});
  _.ct=table(D,{x:620,y:110,cw:[70,90],rh:34,fs:13,head:["symbol","code"],rows:Object.entries(HTAB).map(([c,s])=>[s,c])});_.crow=Object.keys(HTAB)},
steps:[
 {scene:"red",k:0,fx:(svg,_)=>{_.rr(svg);const L=[[SPD(900),()=>$$(svg,"#hr-t").textContent="sorted probabilities of the six symbols"]];
   HCOMB.forEach(([[a,b],to],k)=>{const P=HRED[k];L.push([SPD(1700),()=>{_.rc[k].cells.forEach(x=>x.r.setAttribute("class","cell"));_.rc[k].cells[a].r.setAttribute("class","cell d");_.rc[k].cells[b].r.setAttribute("class","cell d");$$(svg,"#hr-t").textContent=`two smallest: ${P[a][0]} + ${P[b][0]} = ${HRED[k+1][to][0]}`}]);
     L.push([SPD(1700),()=>{_.rc[k+1].q.style.opacity=1;_.rc[k+1].cells[to].r.setAttribute("class","cell a");$$(svg,"#hr-t").textContent=`reduction ${k+1}: the sum takes its place in the sorted list`}])});
   L.push([SPD(900),()=>{_.rc.forEach(c=>c.cells.forEach(x=>x.r.setAttribute("class","cell")));$$(svg,"#hr-t").textContent="only two probabilities are left: 0.6 and 0.4"}]);return anim(L)},
   en:"Huffman coding removes coding redundancy and produces a variable-length code close to the theoretical minimum. Step one is source reduction. Sort the probabilities, then combine the two smallest into one, and sort again. Here 0.06 and 0.04 make 0.1. Then two 0.1s make 0.2. Then 0.2 and 0.1 make 0.3. Then 0.3 and 0.3 make 0.6. Now only two probabilities are left, 0.6 and 0.4, so the reduction stops.",
   bn:"হাফম্যান কোডিং কোডিং রিডান্ড্যান্সি দূর করে এবং তাত্ত্বিক সর্বনিম্নের কাছাকাছি একটি পরিবর্তনশীল দৈর্ঘ্যের কোড তৈরি করে। প্রথম ধাপ সোর্স রিডাকশন। সম্ভাবনাগুলো সাজাও, তারপর সবচেয়ে ছোট দুটি যোগ করে একটি বানাও, আর আবার সাজাও। এখানে ০.০৬ ও ০.০৪ মিলে ০.১। তারপর দুটি ০.১ মিলে ০.২। তারপর ০.২ ও ০.১ মিলে ০.৩। তারপর ০.৩ ও ০.৩ মিলে ০.৬। এখন মাত্র দুটি সম্ভাবনা বাকি, ০.৬ ও ০.৪, তাই রিডাকশন থামে।"},
 {scene:"red",k:0,fx:(svg,_)=>{_.rr(svg);_.rc.forEach(c=>c.q.style.opacity=1);const L=[[SPD(900),()=>{_.rc[4].cells.forEach(x=>x.c.style.opacity=1);$$(svg,"#hr-t").textContent="start at the right: 0.6 → 0, 0.4 → 1"}]];
   for(let k=3;k>=0;k--){const [[a,b],to]=HCOMB[k],par=HCODE[k+1][to];L.push([SPD(2200),()=>{_.rc.forEach(c=>c.cells.forEach(x=>x.r.setAttribute("class","cell")));_.rc[k+1].cells[to].r.setAttribute("class","cell a");_.rc[k].cells[a].r.setAttribute("class","cell c");_.rc[k].cells[b].r.setAttribute("class","cell c");
     _.rc[k].cells.forEach(x=>x.c.style.opacity=1);$$(svg,"#hr-t").textContent=`${HRED[k+1][to][0]} (${par}) splits: ${HRED[k][a][0]} → ${par}0,  ${HRED[k][b][0]} → ${par}1; the others keep their codes`}])}
   L.push([SPD(1000),()=>{_.rc.forEach(c=>c.cells.forEach(x=>x.r.setAttribute("class","cell")));$$(svg,"#hr-t").textContent="codes: a2 1, a6 00, a1 011, a4 0100, a3 01010, a5 01011"}]);return anim(L)},
   en:"Step two assigns the codes, working backward from the right. The two last probabilities get 0 and 1. Then, wherever a probability came from combining two others, its code is copied to both of them, with a 0 added to one and a 1 added to the other. 0.6, coded 0, splits into 0 0 and 0 1. The 0.3 coded 0 1 splits into 0 1 0 and 0 1 1. And so on, until the original symbols have their codes: a2 is 1, a6 is 0 0, a1 is 0 1 1, a4 is 0 1 0 0, a3 is 0 1 0 1 0, and a5 is 0 1 0 1 1.",
   bn:"দ্বিতীয় ধাপে কোড বসানো হয়, ডান দিক থেকে উল্টো দিকে। শেষ দুটি সম্ভাবনা পায় ০ ও ১। তারপর যে সম্ভাবনা দুটি যোগ করে তৈরি হয়েছিল, তার কোড দুটিতেই কপি হয়, একটির শেষে ০ আর অন্যটির শেষে ১ যোগ করে। ০.৬, যার কোড ০, ভাগ হয়ে হয় ০ ০ ও ০ ১। যে ০.৩-এর কোড ০ ১, সেটি ভাগ হয়ে হয় ০ ১ ০ ও ০ ১ ১। এভাবে চলতে চলতে মূল প্রতীকগুলো তাদের কোড পায়: a2 হলো ১, a6 হলো ০ ০, a1 হলো ০ ১ ১, a4 হলো ০ ১ ০ ০, a3 হলো ০ ১ ০ ১ ০, আর a5 হলো ০ ১ ০ ১ ১।"},
 {scene:"tree",k:0,fx:(svg,_)=>{_.reset();_.tb.col(2,0);_.tb.col(3,0);$$(svg,"#hf-l").textContent="";const T=["0.06 + 0.04 = 0.1","0.1 + 0.1 = 0.2","0.2 + 0.1 = 0.3","0.3 + 0.3 = 0.6","0.6 + 0.4 = 1"];
   const L=_.order.map((k,i)=>[SPD(1700),()=>{_.N[k].style.opacity=1;_.E.filter(e=>e.p===k).forEach(e=>e.q.style.opacity=1);$$(svg,"#hf-l").textContent=T[i]}]);return anim(L)},
   en:"The same reductions can be drawn as a tree. Each time the two smallest probabilities are combined, they become the two children of a new node. 0.06 and 0.04 make 0.1. Then 0.1 and 0.1 make 0.2. Then 0.2 and 0.1 make 0.3. Then 0.3 and 0.3 make 0.6. Finally 0.6 and 0.4 make the root, 1.",
   bn:"একই রিডাকশনগুলো একটি ট্রি হিসেবেও আঁকা যায়। প্রতিবার সবচেয়ে ছোট দুটি সম্ভাবনা যোগ হলে তারা একটি নতুন নোডের দুটি সন্তান হয়। ০.০৬ ও ০.০৪ মিলে ০.১। তারপর ০.১ ও ০.১ মিলে ০.২। তারপর ০.২ ও ০.১ মিলে ০.৩। তারপর ০.৩ ও ০.৩ মিলে ০.৬। শেষে ০.৬ ও ০.৪ মিলে রুট, ১।"},
 {scene:"tree",k:0,fx:(svg,_)=>{_.order.forEach(k=>_.N[k].style.opacity=1);_.E.forEach(e=>{e.q.style.opacity=1;e.l.style.opacity=0});_.tb.col(2,0);_.tb.col(3,0);$$(svg,"#hf-l").textContent="";const L=[..._.E].reverse().map(e=>[SPD(600),()=>e.l.style.opacity=1]);L.push([SPD(1000),()=>{_.tb.col(2,1);_.tb.col(3,1);$$(svg,"#hf-l").textContent="read the bits from the root down to each symbol"}]);return anim(L)},
   en:"Now work backward from the top, assigning 0 and 1 at each split. Reading the bits from the root down to each symbol gives its code: a2 is 1, a6 is 00, a1 is 011, a4 is 0100, a3 is 01010, and a5 is 01011.",
   bn:"এবার উপর থেকে উল্টো দিকে কাজ করো, প্রতিটি ভাগে ০ ও ১ বসাও। রুট থেকে প্রতিটি প্রতীক পর্যন্ত বিটগুলো পড়লে তার কোড পাওয়া যায়: a2 হলো ১, a6 হলো ০০, a1 হলো ০১১, a4 হলো ০১০০, a3 হলো ০১০১০, আর a5 হলো ০১০১১।"},
 {scene:"tree",k:0,fx:(svg,_)=>{_.order.forEach(k=>_.N[k].style.opacity=1);_.E.forEach(e=>{e.q.style.opacity=1;e.l.style.opacity=1});_.tb.col(2,1);_.tb.col(3,1);$$(svg,"#hf-l").textContent="";const p=[.4,.3,.1,.1,.06,.04],l=[1,2,3,4,5,5],T=[];
   const L=p.map((q,i)=>[SPD(1100),()=>{_.tb.clear();_.tb.hl(i);T.push(`${q}(${l[i]})`);$$(svg,"#hf-l").textContent="L_avg = "+T.join("+")}]);L.push([SPD(1200),()=>{_.tb.clear();$$(svg,"#hf-l").textContent="L_avg = 0.4(1)+0.3(2)+0.1(3)+0.1(4)+0.06(5)+0.04(5) = 2.2 bits"}]);return anim(L)},
   en:"The average length is 0.4 times 1, plus 0.3 times 2, plus 0.1 times 3, plus 0.1 times 4, plus 0.06 times 5, plus 0.04 times 5, which is 2.2 bits per symbol, compared with 3 bits for a fixed-length code for six symbols. Huffman coding is widely used as the symbol coder in many compression methods, but it does not take advantage of interpixel redundancy.",
   bn:"গড় দৈর্ঘ্য হলো ০.৪ গুণ ১, যোগ ০.৩ গুণ ২, যোগ ০.১ গুণ ৩, যোগ ০.১ গুণ ৪, যোগ ০.০৬ গুণ ৫, যোগ ০.০৪ গুণ ৫, অর্থাৎ প্রতি প্রতীকে ২.২ বিট, যেখানে ছয়টি প্রতীকের জন্য নির্দিষ্ট দৈর্ঘ্যের কোডে লাগত ৩ বিট। হাফম্যান কোডিং অনেক কমপ্রেশন পদ্ধতিতে সিম্বল কোডার হিসেবে ব্যাপকভাবে ব্যবহৃত হয়, তবে এটি ইন্টারপিক্সেল রিডান্ড্যান্সির সুবিধা নেয় না।"},
 {scene:"dec",k:0,fx:(svg,_)=>{_.bits.clear("a","c");_.ct.clear();["#hd-b","#hd-o","#hd-n"].forEach(q=>$$(svg,q).textContent="");let buf="",out=[];const L=[[SPD(900),()=>$$(svg,"#hd-n").textContent="read left to right; stop as soon as the bits match a code"]];
   HBITS.split("").forEach((b,i)=>L.push([SPD(800),()=>{buf+=b;_.bits.cls(0,i,"a");const s=HTAB[buf];$$(svg,"#hd-b").textContent=s?`"${buf}" = ${s}`:`"${buf}" … no match yet`;
     if(s){out.push(s);_.ct.clear();_.ct.hl(_.crow.indexOf(buf));$$(svg,"#hd-o").textContent=out.join(" ");for(let j=0;j<=i;j++){_.bits.cls(0,j,"a",false);_.bits.cls(0,j,"c")}buf=""}}]));
   L.push([SPD(1200),()=>{_.ct.clear();$$(svg,"#hd-n").textContent="instantaneous and uniquely decodable: no code is the start of another"}]);return anim(L)},
   en:"Decoding is just as simple, because no Huffman code word is the beginning of another. Read the string 0 1 0 1 0 0 1 1 1 1 0 0 from left to right. 0, then 0 1, then 0 1 0, then 0 1 0 1 match nothing yet, but 0 1 0 1 0 is a3. Next, 0 1 1 is a1. Then 1 is a2, 1 is a2 again, and 0 0 is a6. So the message is a3 a1 a2 a2 a6. The code is instantaneous and uniquely decodable.",
   bn:"ডিকোড করাও সহজ, কারণ কোনো হাফম্যান কোড ওয়ার্ড অন্যটির শুরু নয়। ০ ১ ০ ১ ০ ০ ১ ১ ১ ১ ০ ০ স্ট্রিংটি বাঁ থেকে ডানে পড়ো। ০, তারপর ০ ১, তারপর ০ ১ ০, তারপর ০ ১ ০ ১ এখনো কিছুর সাথে মেলে না, কিন্তু ০ ১ ০ ১ ০ হলো a3। এরপর ০ ১ ১ হলো a1। তারপর ১ হলো a2, আবার ১ হলো a2, আর ০ ০ হলো a6। তাই বার্তাটি a3 a1 a2 a2 a6। কোডটি তাৎক্ষণিক এবং একভাবেই ডিকোড করা যায়।"}
],
points:[{en:"Algorithm: sort probabilities, combine the two smallest, repeat; assign 0/1 working backward.",bn:"অ্যালগরিদম: সম্ভাবনা সাজাও, সবচেয়ে ছোট দুটি যোগ করো, পুনরাবৃত্তি; উল্টো দিকে ০/১ বসাও।"},{en:"Codes: a2 1, a6 00, a1 011, a4 0100, a3 01010, a5 01011; L_avg = 2.2 bits.",bn:"কোড: a2 ১, a6 ০০, a1 ০১১, a4 ০১০০, a3 ০১০১০, a5 ০১০১১; L_avg = ২.২ বিট।"}]},
/* 6 */
{id:"arith",slides:"28–30",title:{en:"Arithmetic coding",bn:"অ্যারিথমেটিক কোডিং"},
svg:`<g id="ac-g"></g><text class="mono am" x="40" y="40">message: a1 a2 a3 a3 a4</text><text id="ac-c" class="mono sm" x="330" y="40"></text><path id="ac-m" d="M0 -16 L0 16" style="stroke:#4CC489;stroke-width:3;display:none"/><text id="ac-t" class="mono lg" x="40" y="425"></text>`,
init(svg,_){const P=[.2,.2,.4,.2],nm=["a1","a2","a3","a4"],msg=[0,1,2,2,3];_.P=P;_.nm=nm;_.msg=msg;const g=$$(svg,"#ac-g");let lo=0,hi=1;_.rows=[];
  for(let s=0;s<=5;s++){const y=70+s*60,q=el(g,"g",{style:"opacity:0;transition:opacity .5s"});el(q,"line",{x1:120,x2:700,y1:y,y2:y,class:"axis",style:"stroke-width:2"});
    let a=lo;const W=hi-lo;const segs=[];P.forEach((p,i)=>{const b=a+p*W,x1=120+(a-lo)/W*580,x2=120+(b-lo)/W*580;const r=el(q,"rect",{x:x1,y:y-12,width:x2-x1,height:24,class:"cell"});if(s<5)txt(q,(x1+x2)/2,y+5,nm[i],"c xs mono");segs.push(r);a=b});
    txt(q,112,y+5,+lo.toFixed(5)+"","e xs mono");txt(q,708,y+5,+hi.toFixed(5)+"","xs mono");_.rows.push({q,segs,lo,hi,y});
    if(s<5){const i=msg[s];const nlo=lo+P.slice(0,i).reduce((x,y)=>x+y,0)*W;hi=nlo+P[i]*W;lo=nlo}}
  _.final=[lo,hi];_.cum=i=>P.slice(0,i).reduce((x,y)=>x+y,0);const r5=v=>+v.toFixed(5);_.r5=r5;
  _.clr=svg=>{_.rows.forEach(r=>r.segs.forEach(s=>s.classList.remove("a","c")));$$(svg,"#ac-m").style.display="none";$$(svg,"#ac-c").textContent=""}},
steps:[
 {k:0,fx:(svg,_)=>{_.clr(svg);_.rows.forEach((r,i)=>r.q.style.opacity=i===0?1:0);$$(svg,"#ac-t").textContent="a1 [0, 0.2)   a2 [0.2, 0.4)   a3 [0.4, 0.8)   a4 [0.8, 1)"},
   en:"Huffman coding encodes symbols one at a time. Arithmetic coding encodes a whole sequence of symbols as a single code word, a fraction between 0 and 1. There is no one-to-one correspondence between symbols and code words. Each symbol gets an interval sized by its probability: a1 from 0 to 0.2, a2 from 0.2 to 0.4, a3 from 0.4 to 0.8, and a4 from 0.8 to 1.",
   bn:"হাফম্যান কোডিং একবারে একটি করে প্রতীক এনকোড করে। অ্যারিথমেটিক কোডিং পুরো প্রতীকের ক্রমকে একটি মাত্র কোড ওয়ার্ড হিসেবে এনকোড করে, যা ০ থেকে ১-এর মধ্যে একটি ভগ্নাংশ। প্রতীক আর কোড ওয়ার্ডের মধ্যে এক-এক সম্পর্ক থাকে না। প্রতিটি প্রতীক তার সম্ভাবনা অনুযায়ী একটি ব্যবধি পায়: a1 ০ থেকে ০.২, a2 ০.২ থেকে ০.৪, a3 ০.৪ থেকে ০.৮, আর a4 ০.৮ থেকে ১।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.rows.forEach((r,i)=>r.q.style.opacity=i===0?1:0);$$(svg,"#ac-t").textContent="[0, 1)";const L=[[SPD(900),()=>{}]];
   _.msg.forEach((m,s)=>{const r=_.rows[s],W=r.hi-r.lo,nl=r.lo+_.cum(m)*W,nh=nl+_.P[m]*W;
     L.push([SPD(1600),()=>{r.segs[m].classList.add("a");$$(svg,"#ac-c").textContent=`${_.nm[m]}: low = ${_.r5(r.lo)} + ${_.r5(W)} × ${_.cum(m).toFixed(1)} = ${_.r5(nl)}`;$$(svg,"#ac-t").textContent=`width ${_.r5(W)} × p(${_.nm[m]}) = ${_.r5(W*_.P[m])}`}]);
     L.push([SPD(1600),()=>{_.rows[s+1].q.style.opacity=1;$$(svg,"#ac-c").textContent=`${_.nm[m]}: high = ${_.r5(nl)} + ${_.r5(W)} × ${_.P[m]} = ${_.r5(nh)}`;$$(svg,"#ac-t").textContent=`[${_.r5(nl)}, ${_.r5(nh)})`}])});
   return anim(L)},
   en:"To encode a1 a2 a3 a3 a4, start with 0 to 1. Each symbol picks its own part of the current interval, and that part becomes the new interval. a1 narrows it to 0 to 0.2. Subdivide that interval in the same proportions: a2 takes the second fifth, 0.04 to 0.08. a3 takes the part from 40 to 80 percent, 0.056 to 0.072. a3 again gives 0.0624 to 0.0688. Finally a4, the top fifth, gives 0.06752 to 0.0688. Each new low is the old low plus the width times where the symbol's interval starts.",
   bn:"a1 a2 a3 a3 a4 এনকোড করতে ০ থেকে ১ দিয়ে শুরু করো। প্রতিটি প্রতীক বর্তমান ব্যবধির নিজের অংশটি বেছে নেয়, আর সেই অংশটিই নতুন ব্যবধি হয়। a1 এটিকে ০ থেকে ০.২-এ সংকুচিত করে। সেই ব্যবধিকে একই অনুপাতে ভাগ করো: a2 নেয় দ্বিতীয় পঞ্চমাংশ, ০.০৪ থেকে ০.০৮। a3 নেয় ৪০ থেকে ৮০ শতাংশের অংশ, ০.০৫৬ থেকে ০.০৭২। আবার a3 দেয় ০.০৬২৪ থেকে ০.০৬৮৮। শেষে a4, উপরের পঞ্চমাংশ, দেয় ০.০৬৭৫২ থেকে ০.০৬৮৮। প্রতিটি নতুন নিম্নসীমা হলো পুরোনো নিম্নসীমা যোগ প্রস্থ গুণ প্রতীকের ব্যবধি যেখানে শুরু।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.rows.forEach(r=>r.q.style.opacity=1);_.msg.forEach((m,s)=>_.rows[s].segs[m].classList.add("a"));$$(svg,"#ac-t").textContent="any number in [0.06752, 0.0688), e.g. 0.068, represents the message"},
   en:"Any number inside the final interval, for example 0.068, represents the whole five-symbol message. Arithmetic coding is slower than Huffman coding, but it can achieve better compression.",
   bn:"শেষ ব্যবধির ভেতরের যেকোনো সংখ্যা, যেমন ০.০৬৮, পুরো পাঁচ প্রতীকের বার্তাটি উপস্থাপন করে। অ্যারিথমেটিক কোডিং হাফম্যান কোডিংয়ের চেয়ে ধীর, তবে আরও ভালো কমপ্রেশন দিতে পারে।"},
 {k:0,fx:(svg,_)=>{_.clr(svg);_.rows.forEach(r=>r.q.style.opacity=1);const v=.068,M=$$(svg,"#ac-m"),got=[];const L=[[SPD(900),()=>$$(svg,"#ac-t").textContent="decode the number 0.068"]];
   for(let s=0;s<5;s++){const r=_.rows[s],W=r.hi-r.lo;let i=0;while(i<3&&v>=r.lo+_.cum(i+1)*W)i++;
     L.push([SPD(1900),()=>{M.style.display="";M.setAttribute("transform",`translate(${120+(v-r.lo)/W*580},${r.y})`);r.segs[i].classList.add("c");got.push(_.nm[i]);
       $$(svg,"#ac-c").textContent=`0.068 is in ${_.nm[i]}: [${_.r5(r.lo+_.cum(i)*W)}, ${_.r5(r.lo+_.cum(i+1)*W)})`;$$(svg,"#ac-t").textContent="decoded: "+got.join(" ")}])}
   L.push([SPD(1000),()=>{M.style.display="none";$$(svg,"#ac-c").textContent="the decoder must know the message length, or use an end symbol"}]);return anim(L)},
   en:"The decoder reverses the process. It receives 0.068 and the same probabilities. 0.068 lies between 0 and 0.2, so the first symbol is a1. Inside 0 to 0.2, it lies in the a2 part, from 0.04 to 0.08. Inside that, it lies in the a3 part, then in the a3 part again, and finally in the a4 part. So the message is a1 a2 a3 a3 a4. The decoder must also know when to stop, from the message length or a special end-of-message symbol.",
   bn:"ডিকোডার প্রক্রিয়াটি উল্টো দিকে করে। এটি পায় ০.০৬৮ আর একই সম্ভাবনাগুলো। ০.০৬৮ আছে ০ থেকে ০.২-এর মধ্যে, তাই প্রথম প্রতীক a1। ০ থেকে ০.২-এর ভেতরে এটি a2 অংশে, ০.০৪ থেকে ০.০৮। তার ভেতরে এটি a3 অংশে, তারপর আবার a3 অংশে, আর শেষে a4 অংশে। তাই বার্তাটি a1 a2 a3 a3 a4। ডিকোডারকে কখন থামতে হবে তাও জানতে হয়, বার্তার দৈর্ঘ্য থেকে বা একটি বিশেষ শেষ-প্রতীক থেকে।"}
],
points:[{en:"A whole message → one fraction in [0, 1); each symbol narrows the interval by its probability.",bn:"পুরো বার্তা → [০, ১)-এ একটি ভগ্নাংশ; প্রতিটি প্রতীক তার সম্ভাবনা অনুযায়ী ব্যবধি সংকুচিত করে।"},{en:"a1 a2 a3 a3 a4 → [0.06752, 0.0688), e.g. 0.068. Slower than Huffman, better compression.",bn:"a1 a2 a3 a3 a4 → [০.০৬৭৫২, ০.০৬৮৮), যেমন ০.০৬৮। হাফম্যানের চেয়ে ধীর, ভালো কমপ্রেশন।"}]},
/* 7 */
{id:"lzw",slides:"31–35",title:{en:"LZW (dictionary-based) coding",bn:"LZW (ডিকশনারি-ভিত্তিক) কোডিং"},
svg:`<g id="lz-i"></g><g id="lz-t"></g><text id="lz-1" class="mono xs" x="30" y="300"></text><text id="lz-2" class="mono xs" x="30" y="324"></text><text id="lz-3" class="mono xs am" x="30" y="348"></text><text id="lz-o" class="mono am sm" x="40" y="425"></text>`,
init(svg,_){const I=[[39,39,126,126],[39,39,126,126],[39,39,126,126],[39,39,126,126]];_.seq=I.flat();_.M=mat($$(svg,"#lz-i"),{x:30,y:80,cs:46,fs:13,data:I,label:"4 × 4, 8-bit"});
  _.rows=lzw(_.seq);_.tb=table($$(svg,"#lz-t"),{x:240,y:20,cw:[150,70,70,70,170],rh:22,fs:11,head:["recognized","pixel","output","code","entry"],rows:_.rows.map(r=>r.map(String))});
  _.tb.cells.forEach(row=>row.forEach(c=>c.t.style.opacity=0));
  _.show=(svg,n)=>{_.tb.clear();_.M.clear("a");["#lz-1","#lz-2","#lz-3"].forEach(q=>$$(svg,q).textContent="");_.tb.cells.forEach((row,i)=>row.forEach(c=>c.t.style.opacity=i<n?1:0));$$(svg,"#lz-o").textContent=n?"output so far: "+_.rows.slice(0,n).map(x=>x[2]).filter(x=>x!=="").join(" "):""};
  _.walk=(svg,a,b)=>{const L=[[SPD(700),()=>{}]];for(let i=a;i<b;i++){const [cur,p,out,code,entry]=_.rows[i],s=p===""?cur:cur?cur+"-"+p:String(p);
    L.push([SPD(2100),()=>{_.tb.clear();_.tb.hl(i);_.tb.cells[i].forEach(c=>c.t.style.opacity=1);_.M.clear("a");if(i<16)_.M.cls(i>>2,i&3,"a");
      $$(svg,"#lz-1").textContent=p===""?`end of image: "${cur}" left`:`"${cur||"–"}" + next pixel ${p}`;
      $$(svg,"#lz-2").textContent=p===""?"":out===""?`"${s}" is in the dictionary`:`"${s}" is not in the dictionary`;
      $$(svg,"#lz-3").textContent=p===""?`output its code: ${out}`:out===""?`keep going: recognized = "${s}"`:`output ${out}, add ${code} = "${entry}"`;
      $$(svg,"#lz-o").textContent="output so far: "+_.rows.slice(0,i+1).map(x=>x[2]).filter(x=>x!=="").join(" ")}])}
    L.push([SPD(900),()=>{_.tb.clear();_.M.clear("a")}]);return L}},
steps:[
 {k:0,fx:(svg,_)=>{_.show(svg,0);$$(svg,"#lz-o").textContent="dictionary: 0–255 = gray levels, 256–511 empty"},
   en:"LZW, or Lempel-Ziv-Welch, coding attacks interpixel redundancy. It assigns fixed-length code words to variable-length sequences of pixels, and needs no prior knowledge of probabilities. A dictionary is built as we go. Initially, entries 0 to 255 are the gray levels themselves, for 8 bits per pixel.",
   bn:"LZW, অর্থাৎ লেমপেল-জিভ-ওয়েলচ কোডিং ইন্টারপিক্সেল রিডান্ড্যান্সি কমায়। এটি পিক্সেলের পরিবর্তনশীল দৈর্ঘ্যের ক্রমকে নির্দিষ্ট দৈর্ঘ্যের কোড ওয়ার্ড দেয়, এবং আগে থেকে সম্ভাবনা জানার দরকার হয় না। কাজ চলতে চলতে একটি ডিকশনারি তৈরি হয়। শুরুতে ৮ বিট প্রতি পিক্সেলের জন্য ০ থেকে ২৫৫ এন্ট্রিগুলো গ্রে লেভেল নিজেই।"},
 {k:0,fx:(svg,_)=>{_.show(svg,0);return anim(_.walk(svg,0,8))},
   en:"Read the pixels in order, keeping a currently recognised sequence. If the sequence plus the next pixel is already in the dictionary, extend it. If not, output the code for the current sequence, add the new sequence to the dictionary, and start again from the new pixel. Watch the first two rows of the image. 39 is a gray level, so we keep going. 39 39 is new, so we output 39 and add 39 39 as entry 256. Then 39 126 becomes 257, 126 126 becomes 258, and 126 39 becomes 259. At the start of the second row, 39 39 is already entry 256, so the sequence grows to 39 39 126, which becomes 260.",
   bn:"পিক্সেলগুলো ক্রমানুসারে পড়ো, আর একটি বর্তমান চেনা ক্রম মনে রাখো। ক্রম যোগ পরের পিক্সেল যদি আগে থেকেই ডিকশনারিতে থাকে, তাহলে ক্রমটি বাড়াও। না থাকলে বর্তমান ক্রমের কোড আউটপুট দাও, নতুন ক্রমটি ডিকশনারিতে যোগ করো, এবং নতুন পিক্সেল থেকে আবার শুরু করো। ইমেজের প্রথম দুই সারি লক্ষ করো। ৩৯ একটি গ্রে লেভেল, তাই এগিয়ে যাই। ৩৯ ৩৯ নতুন, তাই ৩৯ আউটপুট দিয়ে ৩৯ ৩৯-কে এন্ট্রি ২৫৬ হিসেবে যোগ করি। তারপর ৩৯ ১২৬ হয় ২৫৭, ১২৬ ১২৬ হয় ২৫৮, আর ১২৬ ৩৯ হয় ২৫৯। দ্বিতীয় সারির শুরুতে ৩৯ ৩৯ আগেই এন্ট্রি ২৫৬, তাই ক্রমটি বেড়ে হয় ৩৯ ৩৯ ১২৬, যা হয় ২৬০।"},
 {k:0,fx:(svg,_)=>{_.show(svg,8);return anim(_.walk(svg,8,_.rows.length))},
   en:"The second half reuses longer and longer entries. 126 126 is already 258, so we output 258 and add 126 126 39 as 261. 39 39 126 is already 260, so we output 260 and add 39 39 126 126 as 262. Then 126 39 is 259, and so on. At the end of the image, the last recognised sequence, 126, is sent. Repeated patterns are now sent as single codes like 256 and 260.",
   bn:"দ্বিতীয় অর্ধেকে আরও লম্বা লম্বা এন্ট্রি আবার ব্যবহার হয়। ১২৬ ১২৬ আগেই ২৫৮, তাই ২৫৮ আউটপুট দিয়ে ১২৬ ১২৬ ৩৯-কে ২৬১ হিসেবে যোগ করি। ৩৯ ৩৯ ১২৬ আগেই ২৬০, তাই ২৬০ আউটপুট দিয়ে ৩৯ ৩৯ ১২৬ ১২৬-কে ২৬২ হিসেবে যোগ করি। তারপর ১২৬ ৩৯ হলো ২৫৯, এভাবে চলে। ইমেজের শেষে শেষ চেনা ক্রম, ১২৬, পাঠানো হয়। পুনরাবৃত্ত প্যাটার্নগুলো এখন ২৫৬ ও ২৬০-এর মতো একটি কোডে পাঠানো হয়।"},
 {k:0,fx:(svg,_)=>{_.show(svg,_.rows.length);$$(svg,"#lz-o").textContent="encoded: "+_.rows.map(x=>x[2]).filter(x=>x!=="").join(" ")+"  (10 codes for 16 pixels)"},
   en:"The 16 pixels are sent as 10 codes. The decoder rebuilds the same dictionary while decoding, so the dictionary itself never needs to be transmitted.",
   bn:"১৬টি পিক্সেল পাঠানো হয় ১০টি কোডে। ডিকোডার ডিকোড করার সময় একই ডিকশনারি নিজেই তৈরি করে নেয়, তাই ডিকশনারি পাঠানোর দরকার হয় না।"}
],
points:[{en:"LZW: fixed-length codes for variable-length sequences; reduces <b>interpixel</b> redundancy; no probabilities needed.",bn:"LZW: পরিবর্তনশীল দৈর্ঘ্যের ক্রমের জন্য নির্দিষ্ট দৈর্ঘ্যের কোড; <b>ইন্টারপিক্সেল</b> রিডান্ড্যান্সি কমায়; সম্ভাবনা লাগে না।"},{en:"Example output: 39 39 126 126 256 258 260 259 257 126.",bn:"উদাহরণের আউটপুট: ৩৯ ৩৯ ১২৬ ১২৬ ২৫৬ ২৫৮ ২৬০ ২৫৯ ২৫৭ ১২৬।"}]},
/* 8 */
{id:"rle",slides:"36–38",title:{en:"Run-length coding",bn:"রান-লেংথ কোডিং"},
svg:`<g data-scene="s"><g data-s="0"><g id="rl-s"></g><text id="rl-st" class="mono sm" x="110" y="90"></text></g></g><g data-scene="b"><g data-s="0"><g id="rl-b"></g></g></g><g data-scene="g"><g data-s="0"><g id="rl-g"></g></g></g>`,
init(svg,_){const s=$$(svg,"#rl-s");const str="111110000001";_.S=mat(s,{x:110,y:110,cs:48,data:[str.split("")]});_.sr=[[0,5,"(1,5)"],[5,6,"(0,6)"],[11,1,"(1,1)"]].map(([a,n,t],i)=>{const q=el(s,"g",{style:"transition:opacity .5s"});el(q,"rect",{x:110+a*48,y:170,width:n*48,height:8,rx:4,class:i%2?"hbar":"hbar2"});txt(q,110+(a+n/2)*48,206,t,"c mono am");return{q,a,n}});
  _.s1=txt(s,110,290,"aaabbbbbbcc  →  (a,3) (b,6) (c,2)","mono lg");_.s2=txt(s,110,340,"encodes each run as (symbol, count)","dim sm");
  const B=[[0,0,0,0,0],[0,0,0,1,1],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1]];_.B=B;const m=mat($$(svg,"#rl-b"),{x:60,y:80,cs:52,data:B});B.forEach((r,i)=>r.forEach((v,j)=>v&&m.cls(i,j,"w")));_.BM=m;
  _.bt=["(0,5)","(0,3), (1,2)","(1,5)","(1,5)","(1,5)"].map((t,i)=>txt($$(svg,"#rl-b"),360,112+i*52,`row ${i+1}: ${t}`,"mono"));_.b1=txt($$(svg,"#rl-b"),60,400,"6 vectors × (3 bits for length + 1 bit for pixel) = 24 bits","mono am");_.b2=txt($$(svg,"#rl-b"),60,426,"uncompressed: 25 pixels × 1 bit = 25 bits","sm dim");
  const G=[[1,1,1,1],[1,2,2,2],[2,4,4,4],[5,6,7,7]];_.G=G;_.GM=mat($$(svg,"#rl-g"),{x:60,y:80,cs:56,data:G});const q=$$(svg,"#rl-g");
  _.g0=txt(q,340,120,"","mono");_.g1=txt(q,340,170,"binary: (001,101) (010,100) (100,011)","mono sm");_.g2=txt(q,340,196,"(101,001) (110,001) (111,010)","mono sm");
  _.g3=txt(q,340,260,"6 pairs × (3 + 3) bits = 36 bits","mono am lg");_.g4=txt(q,340,296,"original: 16 pixels × 3 bits = 48 bits","mono dim");_.gc=txt(q,340,360,"","sm")},
steps:[
 {scene:"s",k:0,fx:(svg,_)=>{const str="111110000001";_.S.clear("a");_.sr.forEach(r=>r.q.style.opacity=0);_.s1.style.opacity=0;_.s2.style.opacity=0;$$(svg,"#rl-st").textContent="";let run=0;const L=[[SPD(800),()=>{}]];
   for(let i=0;i<12;i++)L.push([SPD(650),()=>{run=i&&str[i]===str[i-1]?run+1:1;_.S.cls(0,i,"a");$$(svg,"#rl-st").textContent=`symbol ${str[i]}, count ${run}`;const r=_.sr.find(x=>x.a+x.n-1===i);if(r){r.q.style.opacity=1;for(let j=r.a;j<=i;j++)_.S.cls(0,j,"a",false)}}]);
   L.push([SPD(1200),()=>{$$(svg,"#rl-st").textContent="";_.s1.style.opacity=1}]);L.push([SPD(900),()=>_.s2.style.opacity=1]);return anim(L)},
   en:"Run-length coding reduces the size of a repeating string of symbols. Each run is encoded as a pair: the symbol and its count. Scan the string and count: 1 five times, then the symbol changes, so we write 1 five. Then 0 six times, giving 0 six, and finally a single 1, giving 1 one. In the same way, a a a b b b b b b c c becomes a three, b six, c two. It can compress any type of data, but cannot reach the high ratios of other methods.",
   bn:"রান-লেংথ কোডিং পুনরাবৃত্ত প্রতীকের স্ট্রিংয়ের আকার কমায়। প্রতিটি রান একটি জোড়া হিসেবে এনকোড হয়: প্রতীক ও তার সংখ্যা। স্ট্রিংটি পড়ো আর গুনতে থাকো: ১ পাঁচবার, তারপর প্রতীক বদলায়, তাই লিখি ১ পাঁচটি। তারপর ০ ছয়বার, অর্থাৎ ০ ছয়টি, আর শেষে একটি ১, অর্থাৎ ১ একটি। একইভাবে a a a b b b b b b c c হয়ে যায় a তিনটি, b ছয়টি, c দুটি। এটি যেকোনো ধরনের ডেটা কমপ্রেস করতে পারে, তবে অন্য পদ্ধতির মতো বেশি অনুপাত পায় না।"},
 {scene:"b",k:0,fx:(svg,_)=>{_.BM.clear("a");_.bt.forEach(t=>t.style.opacity=0);_.b1.style.opacity=0;_.b2.style.opacity=0;const L=[[SPD(700),()=>{}]];
   for(let r=0;r<5;r++){for(let c=0;c<5;c++)L.push([SPD(220),()=>{_.BM.clear("a");for(let j=0;j<=c;j++)_.BM.cls(r,j,"a")}]);L.push([SPD(900),()=>{_.bt[r].style.opacity=1}])}
   L.push([SPD(700),()=>{_.BM.clear("a");_.B.forEach((row,i)=>row.forEach((v,j)=>v&&_.BM.cls(i,j,"w")))}]);L.push([SPD(1200),()=>_.b1.style.opacity=1]);L.push([SPD(900),()=>_.b2.style.opacity=1]);return anim(L)},
   en:"Run-length coding reduces interpixel redundancy and works well for binary images. Scan this 5 by 5 image row by row. Row 1 is five 0s. Row 2 is three 0s then two 1s. Rows 3, 4 and 5 are five 1s each. That gives six run vectors. With 3 bits for the length and 1 bit for the pixel value, that is 24 bits.",
   bn:"রান-লেংথ কোডিং ইন্টারপিক্সেল রিডান্ড্যান্সি কমায় এবং বাইনারি ইমেজে ভালো কাজ করে। এই ৫ বাই ৫ ইমেজটি সারি ধরে পড়ো। সারি ১-এ পাঁচটি ০। সারি ২-এ তিনটি ০, তারপর দুটি ১। সারি ৩, ৪ ও ৫-এ পাঁচটি করে ১। মোট ছয়টি রান ভেক্টর। দৈর্ঘ্যের জন্য ৩ বিট আর পিক্সেলের মানের জন্য ১ বিট নিলে মোট ২৪ বিট।"},
 {scene:"g",k:0,fx:(svg,_)=>{_.GM.clear("a","c");[_.g1,_.g2,_.g3,_.g4].forEach(t=>t.style.opacity=0);_.g0.textContent="RLC = ";_.gc.textContent="";const F=_.G.flat(),P=[];let run=0;const L=[[SPD(800),()=>{}]];
   F.forEach((v,i)=>L.push([SPD(520),()=>{run=i&&v===F[i-1]?run+1:1;_.GM.cls(i>>2,i&3,"a");_.gc.textContent=`value ${v}, count ${run}`;if(i===F.length-1||F[i+1]!==v){P.push(`(${v},${run})`);_.g0.textContent="RLC = "+P.join(" ");for(let j=i-run+1;j<=i;j++){_.GM.cls(j>>2,j&3,"a",false);_.GM.cls(j>>2,j&3,"c")}}}]));
   L.push([SPD(1000),()=>{_.gc.textContent="";_.GM.clear("c");_.g1.style.opacity=1;_.g2.style.opacity=1}]);L.push([SPD(1300),()=>_.g3.style.opacity=1]);L.push([SPD(1000),()=>_.g4.style.opacity=1]);return anim(L)},
   en:"For a gray image, scan the pixels in order, row after row, and count each run: five 1s, four 2s, three 4s, one 5, one 6 and two 7s. That is six pairs. With 3 bits for each value and 3 bits for each count, the total is 36 bits, compared with 48 bits for the original 16 pixels at 3 bits each.",
   bn:"গ্রে ইমেজে পিক্সেলগুলো সারির পর সারি ক্রমানুসারে পড়ো, আর প্রতিটি রান গোনো: পাঁচটি ১, চারটি ২, তিনটি ৪, একটি ৫, একটি ৬ এবং দুটি ৭। অর্থাৎ ছয়টি জোড়া। প্রতিটি মানের জন্য ৩ বিট ও প্রতিটি সংখ্যার জন্য ৩ বিট নিলে মোট ৩৬ বিট, যেখানে মূল ১৬টি পিক্সেলে প্রতিটি ৩ বিট করে লাগত ৪৮ বিট।"}
],
points:[{en:"Each run → (symbol, count). Good for binary images; reduces interpixel redundancy.",bn:"প্রতিটি রান → (প্রতীক, সংখ্যা)। বাইনারি ইমেজে ভালো; ইন্টারপিক্সেল রিডান্ড্যান্সি কমায়।"},{en:"Gray example: (1,5)(2,4)(4,3)(5,1)(6,1)(7,2) = 36 bits vs 48.",bn:"গ্রে উদাহরণ: (১,৫)(২,৪)(৪,৩)(৫,১)(৬,১)(৭,২) = ৩৬ বিট বনাম ৪৮।"}]}
],
quiz:[
 {q:{en:"Compression ratio for n₁ = 100, n₂ = 10?",bn:"n₁ = ১০০, n₂ = ১০ হলে কমপ্রেশন অনুপাত?"},o:[{en:"0.1",bn:"০.১"},{en:"10 : 1",bn:"১০ : ১"},{en:"90 : 1",bn:"৯০ : ১"},{en:"1 : 10",bn:"১ : ১০"}],a:1,w:{en:"C = n₁/n₂ = 10.",bn:"C = n₁/n₂ = ১০।"}},
 {q:{en:"Which encoder stage is irreversible?",bn:"এনকোডারের কোন ধাপ অপরিবর্তনীয়?"},o:[{en:"Mapper",bn:"ম্যাপার"},{en:"Quantizer",bn:"কোয়ান্টাইজার"},{en:"Symbol coder",bn:"সিম্বল কোডার"},{en:"Symbol decoder",bn:"সিম্বল ডিকোডার"}],a:1,w:{en:"It is omitted for lossless compression.",bn:"লসলেস কমপ্রেশনে এটি বাদ দেওয়া হয়।"}},
 {q:{en:"Huffman coding mainly reduces…",bn:"হাফম্যান কোডিং মূলত কমায়…"},o:[{en:"coding redundancy",bn:"কোডিং রিডান্ড্যান্সি"},{en:"interpixel redundancy",bn:"ইন্টারপিক্সেল রিডান্ড্যান্সি"},{en:"psycho-visual redundancy",bn:"সাইকো-ভিজুয়াল রিডান্ড্যান্সি"},{en:"image size in pixels",bn:"পিক্সেলে ইমেজের সাইজ"}],a:0,w:{en:"It does not use interpixel redundancy.",bn:"এটি ইন্টারপিক্সেল রিডান্ড্যান্সি ব্যবহার করে না।"}},
 {q:{en:"Average Huffman code length in the slide example?",bn:"স্লাইডের উদাহরণে হাফম্যানের গড় কোড দৈর্ঘ্য?"},o:[{en:"1.81 bits",bn:"১.৮১ বিট"},{en:"2.2 bits",bn:"২.২ বিট"},{en:"3 bits",bn:"৩ বিট"},{en:"8 bits",bn:"৮ বিট"}],a:1,w:{en:"0.4(1)+0.3(2)+0.1(3)+0.1(4)+0.06(5)+0.04(5) = 2.2.",bn:"০.৪(১)+০.৩(২)+০.১(৩)+০.১(৪)+০.০৬(৫)+০.০৪(৫) = ২.২।"}},
 {q:{en:"Arithmetic coding of a1 a2 a3 a3 a4 ends in…",bn:"a1 a2 a3 a3 a4-এর অ্যারিথমেটিক কোডিং শেষ হয়…"},o:[{en:"[0.04, 0.08)",bn:"[০.০৪, ০.০৮)"},{en:"[0.06752, 0.0688)",bn:"[০.০৬৭৫২, ০.০৬৮৮)"},{en:"[0.8, 1.0)",bn:"[০.৮, ১.০)"},{en:"[0, 0.2)",bn:"[০, ০.২)"}],a:1,w:{en:"Any value inside, e.g. 0.068, represents the message.",bn:"ভেতরের যেকোনো মান, যেমন ০.০৬৮, বার্তাটি বোঝায়।"}},
 {q:{en:"LZW initially assigns entries 0–255 to…",bn:"LZW শুরুতে ০–২৫৫ এন্ট্রি দেয়…"},o:[{en:"the gray levels",bn:"গ্রে লেভেলগুলোকে"},{en:"pairs of pixels",bn:"পিক্সেলের জোড়াকে"},{en:"run lengths",bn:"রান লেংথকে"},{en:"Huffman codes",bn:"হাফম্যান কোডকে"}],a:0,w:{en:"New sequences start at 256.",bn:"নতুন ক্রম শুরু হয় ২৫৬ থেকে।"}},
 {q:{en:"Run-length coding of 111110000001 is…",bn:"১১১১১০০০০০০১-এর রান-লেংথ কোডিং…"},o:[{en:"(1,5)(0,6)(1,1)",bn:"(১,৫)(০,৬)(১,১)"},{en:"(5,1)(6,0)(1,1)",bn:"(৫,১)(৬,০)(১,১)"},{en:"(1,6)(0,5)(1,1)",bn:"(১,৬)(০,৫)(১,১)"},{en:"(1,12)",bn:"(১,১২)"}],a:0,w:{en:"Pairs of (symbol, count).",bn:"(প্রতীক, সংখ্যা) জোড়া।"}}
]});
})();
