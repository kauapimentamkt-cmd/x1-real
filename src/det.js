import { FilesetResolver, ObjectDetector } from '@mediapipe/tasks-vision';
const MODEL='https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite';
export async function makeDetector(base){
  const fs=await FilesetResolver.forVisionTasks(base+'wasm');
  const d=await ObjectDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL,delegate:'CPU'},
    runningMode:'IMAGE',scoreThreshold:.33,maxResults:5,categoryAllowlist:['person']});
  return img=>d.detect(img).detections.map(x=>{const b=x.boundingBox;
    return {x:b.originX/img.width,y:b.originY/img.height,w:b.width/img.width,h:b.height/img.height,s:x.categories[0].score};});
}
