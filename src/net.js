import mqtt from 'mqtt';
const local=/^(localhost|127\.)/.test(location.hostname);
const URLS=local?['ws://localhost:9001']:['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
// The same message goes through every relay; receivers drop repeats.
export class Net{
  constructor(room,me,onMsg,onStatus){
    this.topic='x1real-7c2f9a/'+room; this.me=me; this.n=0; this.seen=new Set(); this.tag=Math.random().toString(36).slice(2,8);
    this.cs=URLS.map(u=>{const c=mqtt.connect(u,{clientId:'x1r_'+Math.random().toString(36).slice(2,12),reconnectPeriod:1500,connectTimeout:8000,keepalive:20});
      c.on('connect',()=>{c.subscribe(this.topic,{qos:1});onStatus(this.up());});
      c.on('close',()=>onStatus(this.up())); c.on('error',()=>{});
      c.on('message',(t,p)=>{let m;try{m=JSON.parse(p.toString());}catch{return;}
        if(!m||typeof m!=='object'||m.from===me||typeof m.from!=='string'||this.seen.has(m.k))return;
        this.seen.add(m.k); if(this.seen.size>600)this.seen=new Set([...this.seen].slice(-200)); onMsg(m);});
      return c;});
  }
  info(){return this.cs.map((c,i)=>URLS[i].split('/')[2]+'='+(c.connected?'ok':'nao')).join(' ');}
  up(){return this.cs.some(c=>c.connected);}
  send(type,d={},sure=false){const s=JSON.stringify({...d,t:type,from:this.me,k:this.tag+(this.n++)});
    for(const c of this.cs)if(c.connected||sure)c.publish(this.topic,s,{qos:sure?1:0});}
  close(){this.cs.forEach(c=>c.end(true));}
}
