import { makeDetector } from './det.js';
let det;
onmessage=async e=>{const m=e.data;
  if(m.init){try{det=await makeDetector(m.init);postMessage({ready:1});}catch(x){postMessage({fail:String(x)});}return;}
  try{postMessage({id:m.id,boxes:det(m.img)});}catch(x){postMessage({id:m.id,boxes:[],err:String(x)});}
};
