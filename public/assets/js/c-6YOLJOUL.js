async function R(o,r,a){let n=await new Promise(e=>o.toBlob(e,"image/jpeg",.93)),d=new Uint8Array(await n.arrayBuffer()),m=new TextEncoder,g=[],p=[],c=0,t=e=>{let s=typeof e=="string"?m.encode(e):e;g.push(s),c+=s.length},i=(e,s)=>{p[e]=c,t(`${e} 0 obj
${s}
endobj
`)};t(`%PDF-1.4
`),i(1,"<</Type/Catalog/Pages 2 0 R>>"),i(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>"),i(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${r} ${a}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`),p[4]=c,t(`4 0 obj
<</Type/XObject/Subtype/Image/Width ${o.width}/Height ${o.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.length}>>
stream
`),t(d),t(`
endstream
endobj
`);let b=`q ${r} 0 0 ${a} 0 0 cm /I Do Q`;i(5,`<</Length ${b.length}>>
stream
${b}
endstream`);let l=c;return t(`xref
0 6
0000000000 65535 f 
${[1,2,3,4,5].map(e=>String(p[e]).padStart(10,"0")+` 00000 n 
`).join("")}trailer
<</Size 6/Root 1 0 R>>
startxref
${l}
%%EOF`),new Blob(g,{type:"application/pdf"})}function $(o,r){let a=URL.createObjectURL(o),n=document.createElement("a");n.href=a,n.download=r,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(a),4e3)}export{R as a,$ as b};
