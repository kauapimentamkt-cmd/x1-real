import { makeDetector } from './det.js';
let det;
onmessage=async e=>{const m=e.data;
  // The first detection runs here too: some phones load the model in a worker but cannot read images there.
  if(m.init){try{det=await makeDetector(m.init);det(new ImageData(64,64));postMessage({ready:1});}catch(x){postMessage({fail:String(x)});}return;}
  try{postMessage({id:m.id,boxes:det(m.img)});}catch(x){postMessage({id:m.id,boxes:[],err:String(x)});}
};
