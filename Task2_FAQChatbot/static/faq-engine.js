/* Browser mirror of Orbit's word/character TF-IDF FAQ retrieval.
   Source questions, aliases, and answers match faqs.json. The Python service stays authoritative when available. */
(() => {
'use strict';
const FAQS=[{"question":"What are the library opening hours?","aliases":["When does the library open?","What time does the library close?","opening hours","library timing"],"answer":"Orbit Library is open Monday–Friday from 8 AM to 8 PM and Saturday from 9 AM to 5 PM. It is closed on Sundays."},{"question":"How do I become a member?","aliases":["How to register for membership","How can I join the library?","get library card"],"answer":"Bring your student ID to the membership desk and complete the registration form. Membership is free for students."},{"question":"How many books can I borrow?","aliases":["book borrowing limit","maximum books allowed","number of books checkout"],"answer":"Student members may borrow up to five books at a time."},{"question":"How long can I keep borrowed books?","aliases":["loan period","book due date","how many days can I borrow books"],"answer":"The standard loan period is 14 days from the checkout date."},{"question":"How can I renew a book?","aliases":["extend book loan","renew borrowed books online","renewal process"],"answer":"Use the member portal or visit the circulation desk before the due date. Books can be renewed twice if there are no waiting reservations."},{"question":"What happens if I return books late?","aliases":["late fee","overdue fine","penalty for overdue book"],"answer":"An overdue fee of ₹2 per book per day applies in this demonstration library policy. Return the item at the circulation desk."},{"question":"How do I reserve an unavailable book?","aliases":["reserve book","place hold on checked out book","book waiting list"],"answer":"Search the catalog and choose Reserve. The member portal will notify you once the book becomes available."},{"question":"Can I book a study room?","aliases":["reserve group room","study room booking","book quiet room"],"answer":"Study rooms can be booked for two-hour slots through the member portal, subject to availability."},{"question":"Is Wi-Fi available?","aliases":["internet access","wifi password","wireless network"],"answer":"Free Wi-Fi is available throughout the demonstration library. Ask the help desk for guest access instructions."},{"question":"Are e-books available?","aliases":["digital books","online ebooks","electronic resources"],"answer":"Members can access the digital collection through the member portal, including e-books and selected journals."},{"question":"What if I lose my library card?","aliases":["lost card","replace membership card","missing library ID"],"answer":"Report the lost card at the membership desk. Staff will deactivate the old card and issue a replacement."},{"question":"How do I contact library staff?","aliases":["help desk contact","speak to librarian","contact support"],"answer":"Visit the library help desk during opening hours for assistance with accounts, borrowing, and reservations."},{"question":"Can I print or scan documents?","aliases":["printing facility","scanner","photocopy documents"],"answer":"A shared printer and scanner are available near the help desk. Ask staff about operating instructions."},{"question":"Can visitors enter the library?","aliases":["guest access","non student visitor","visitor pass"],"answer":"Visitors may request a day pass at reception and use reading areas. Borrowing privileges require membership."},{"question":"How do I search for a book?","aliases":["find books","search library catalog","locate a title"],"answer":"Use the catalog to search by title, author, subject or ISBN. Check the shelf location and availability before visiting."}];
const STOP=new Set(["a","about","above","across","after","afterwards","again","against","all","almost","alone","along","already","also","although","always","am","among","amongst","amoungst","amount","an","and","another","any","anyhow","anyone","anything","anyway","anywhere","are","around","as","at","back","be","became","because","become","becomes","becoming","been","before","beforehand","behind","being","below","beside","besides","between","beyond","bill","both","bottom","but","by","call","can","cannot","cant","co","con","could","couldnt","cry","de","describe","detail","do","done","down","due","during","each","eg","eight","either","eleven","else","elsewhere","empty","enough","etc","even","ever","every","everyone","everything","everywhere","except","few","fifteen","fifty","fill","find","fire","first","five","for","former","formerly","forty","found","four","from","front","full","further","get","give","go","had","has","hasnt","have","he","hence","her","here","hereafter","hereby","herein","hereupon","hers","herself","him","himself","his","how","however","hundred","i","ie","if","in","inc","indeed","interest","into","is","it","its","itself","keep","last","latter","latterly","least","less","ltd","made","many","may","me","meanwhile","might","mill","mine","more","moreover","most","mostly","move","much","must","my","myself","name","namely","neither","never","nevertheless","next","nine","no","nobody","none","noone","nor","not","nothing","now","nowhere","of","off","often","on","once","one","only","onto","or","other","others","otherwise","our","ours","ourselves","out","over","own","part","per","perhaps","please","put","rather","re","same","see","seem","seemed","seeming","seems","serious","several","she","should","show","side","since","sincere","six","sixty","so","some","somehow","someone","something","sometime","sometimes","somewhere","still","such","system","take","ten","than","that","the","their","them","themselves","then","thence","there","thereafter","thereby","therefore","therein","thereupon","these","they","thick","thin","third","this","those","though","three","through","throughout","thru","thus","to","together","too","top","toward","towards","twelve","twenty","two","un","under","until","up","upon","us","very","via","was","we","well","were","what","whatever","when","whence","whenever","where","whereafter","whereas","whereby","wherein","whereupon","wherever","whether","which","while","whither","who","whoever","whole","whom","whose","why","will","with","within","without","would","yet","you","your","yours","yourself","yourselves"]);
function norm(s){return (s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}_]+/gu)||[]).join(' ');}
function words(s){
 const w=(s.match(/[\p{L}\p{N}_]{2,}/gu)||[]).filter(t=>!STOP.has(t));
 return [...w,...w.slice(0,-1).map((t,i)=>t+' '+w[i+1])];
}
function chars(s){
 const out=[];
 for(const word of s.split(' ').filter(Boolean)){
   const a=Array.from(' '+word+' ');
   for(let n=3;n<=5;n++){
     for(let i=0;i<=Math.max(0,a.length-n);i++)out.push(a.slice(i,i+n).join(''));
     if(a.length<=n)break;
   }
 }
 return out;
}
const corpus=FAQS.flatMap((f,index)=>[f.question,...f.aliases].map(q=>({index,q:norm(q)})));
function build(analyze){
 const df=new Map();
 for(const row of corpus)for(const t of new Set(analyze(row.q)))df.set(t,(df.get(t)||0)+1);
 const idf=new Map([...df].map(([t,f])=>[t,Math.log((1+corpus.length)/(1+f))+1]));
 function vector(s){
   const counts=new Map();for(const t of analyze(s))if(idf.has(t))counts.set(t,(counts.get(t)||0)+1);
   let sum=0;for(const [t,c] of counts){const w=(1+Math.log(c))*idf.get(t);counts.set(t,w);sum+=w*w;}
   if(sum){const n=Math.sqrt(sum);for(const [t,v] of counts)counts.set(t,v/n);}
   return counts;
 }
 const rows=corpus.map(row=>vector(row.q));
 return q=>{const v=vector(q);return rows.map(row=>{let s=0;for(const [t,w]of v)s+=w*(row.get(t)||0);return s;});};
}
const wordScore=build(words),charScore=build(chars);
function answer(q){
 if(typeof q!=='string'||!q.trim()||q.length>500||!norm(q))throw Error('Enter a question of 1–500 characters.');
 const text=norm(q),word=wordScore(text),char=charScore(text);
 let best=0,score=-1;
 for(let i=0;i<corpus.length;i++){const s=.7*word[i]+.3*char[i];if(s>score){score=s;best=i;}}
 const result=Math.round(Math.max(0,Math.min(1,score))*1000)/1000;
 if(score<.24)return {answer:"I couldn't find a reliable match. Try asking about membership, borrowing, renewals, hours or study rooms.",question:null,score:result,matched:false};
 const faq=FAQS[corpus[best].index];return {answer:faq.answer,question:faq.question,score:result,matched:true};
}
globalThis.OrbitFAQ={questions:FAQS.map(f=>f.question),answer};
})();
