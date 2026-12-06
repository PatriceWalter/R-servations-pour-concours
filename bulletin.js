const euros = cents => (cents/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
function bulletinRows(ev,d,amount){
 return [['title','Coupon à joindre au chèque'],['sub',ev.title+' · '+ev.date],['head','Référence '+d.id],['body',d.people.map(p=>p.prenom+' '+p.nom).join(' et ')],['head','Montant du chèque : '+euros(amount)],['body','Ordre : AAPPMA Gundershoffen'],['head','Adresse d’envoi'],['body','AAPPMA Gundershoffen'],['body','Allée Frédéric Goetz'],['body','67110 Gundershoffen']];
}
// Le dessin sur toile conserve aussi les noms que les polices PDF standard ne représentent pas.
async function makeBulletin(ev,d,amount){
  const doc=await PDFLib.PDFDocument.create();doc.setTitle('Coupon chèque · '+ev.title);
  const W=1240,H=1754,left=94,right=W-left,limit=H-105;
  let canvas,ctx,y,pageNumber=0;
  function start(){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#123d34';ctx.fillRect(0,0,W,110);ctx.fillStyle='#fff';ctx.font='bold 34px Georgia';ctx.fillText('AAPPMA Gundershoffen',left,70);y=162;pageNumber++}
  async function end(){ctx.fillStyle='#52665a';ctx.font='22px Arial';ctx.fillText('Coupon chèque  ·  '+d.id+'  ·  '+pageNumber,left,H-48);const img=await doc.embedPng(canvas.toDataURL('image/png'));doc.addPage([595.28,841.89]).drawImage(img,{x:0,y:0,width:595.28,height:841.89})}
  start();
  for(const [kind,value] of bulletinRows(ev,d,amount)){
    if(kind==='space'){y+=60;continue}
    const size={title:48,sub:30,body:26,head:32}[kind];
    const font=(kind==='head'||kind==='title'?'bold ':'')+size+'px '+(kind==='title'?'Georgia':'Arial');
    if(kind==='head')y+=16;ctx.font=font;
    const lines=[];let line='';
    for(const word of value.split(/\s+/u)){const next=line?line+' '+word:word;if(ctx.measureText(next).width<=right-left){line=next;continue}if(line)lines.push(line);line='';for(const ch of word){if(ctx.measureText(line+ch).width>right-left){lines.push(line);line=''}line+=ch}}
    if(line)lines.push(line);
    if(y+lines.length*(size+9)+(kind==='head'?65:0)>limit){await end();start()}
    ctx.font=font;ctx.fillStyle='#173b31';for(const l of lines){ctx.fillText(l,left,y);y+=size+9}y+=7;
  }
  await end();return new Blob([await doc.save()],{type:'application/pdf'});
}
