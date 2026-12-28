import http from "http";

class IpHashLoadBalancer{
    constructor(servers){
        this.servers=servers;
    }
    #hashIp(ip){
        let hash=2166136261;
        for(let i=0;i<ip.length;i++){
            hash ^=ip.charCodeAt(i);
            hash=Math.imul(hash,16777619);
        }
        return hash >>> 0;
    }
    acquire(clinetIp){
        if(!clinetIp || typeof clinetIp!=="string"){
            throw new Error("valid clinet Ip is required");
        }
        const healthyServers=this.servers.filter((server)=>server.healthy);
        if(healthyServers.length===0){
            throw new Error("No healthy server avaibale");
        }
        const hash=this.#hashIp(clinetIp);
        const index=hash % healthyServers.length;
        const selectedServer=healthyServers[index];
        selectedServer.activeConnections++;
        let isReleased=false;
        return {
            server:selectedServer,
            release:()=>{
                if(!isReleased){
                    selectedServer.activeConnections--;
                    isReleased=true;
                }
            },
        };
    }
    
}
function getClientIp(req) {
    const forwarded = req.headers["x-forwarded-for"];
    if (forwarded) {
        return forwarded.split(",")[0].trim();
    }
    if (req.headers["cf-connecting-ip"]) {
        return req.headers["cf-connecting-ip"];
    }
    if (req.headers["x-real-ip"]) {
        return req.headers["x-real-ip"];
    }

    const remoteIp = req.socket?.remoteAddress || "127.0.0.1";
    return remoteIp.replace(/^::ffff:/, "");
}

const servers = [
  { id: "A", activeConnections: 0, port: 3001, healthy: true },
  { id: "B", activeConnections: 0, port: 3002, healthy: true },
  { id: "C", activeConnections: 0, port: 3003, healthy: true },
];
//const balancer=new IpHashLoadBalancer(servers);
const server=http.createServer((req,res)=>{
    if(req.url==="/favicon.ico"){
        res.writeHead(204);
        return res.end();
    }
    try{
        const clientIp=getClientIp(req);
        const lease=balancer.acquire(clientIp);
        res.on("finish",()=>{lease.release()});
        res.on("close",()=>{lease.release()});

        console.log(`Incoming IP: ${clientIp} -> Routed to: ${lease.server.id}`);
        res.writeHead(200,{"Content-Type": "text/plain"});
        res.end(`Request handled by Server: ${lease.server.id}\n`);
    }catch(err){
        res.writeHead(503, { "Content-Type": "text/plain" });
        res.end(`Service Unavailable: ${err.message}\n`);
    }
});
server.listen(8080,()=>{
    console.log("Load Balancer runnnning on http://localhost:8080");
    
});
export const balancer=new IpHashLoadBalancer(servers);
// const incomingIps = [
//   "192.168.1.10",
//   "192.168.1.10", // Same IP -> Same server par jayega
//   "10.0.0.5",
//   "172.16.0.1",
//   "192.168.1.10", // Phir se wahi server
// ];

// for(const ip of incomingIps){
//     const lease=balancer.acquire(ip);
//     console.log(`Client Ip : ${ip}->selcted :${lease.server.id}`);
//     console.log("Active :",lease.server.activeConnections);
//     lease.release();
//     console.log("After completion :",lease.server.activeConnections);
//     console.log("----");
    
// }