class RoundRobinBalancer{
    constructor(servers){
        this.servers=servers;
        this.currIndex=0;
    }
    getNextServer(){
        const healthyServers=this.servers.filter(server=>server.healthy);
        if(healthyServers.length===0){
            throw new Error("No healthy server available at this time ,please try again after some times");
        }
        const server=healthyServers[this.currIndex % healthyServers.length];
        this.currIndex=(this.currIndex+1)%healthyServers.length;
        return server;
    }
}
const servers=[
    {id:"A",port :3001,healthy:true},
    {id:"B",port :3002,healthy:false},
    {id:"C",port :3003,healthy:true}
];
const balancer=new RoundRobinBalancer(servers);
for(let i=0;i<6;i++){
    console.log(balancer.getNextServer().id);
    
}