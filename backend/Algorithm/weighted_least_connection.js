class WeightedLeastConnectionLoadBalaner{
    constructor(servers){
        this.servers=servers;
    }
    acquire(){
        const healthyServers=this.servers.filter((server)=>server.healthy && Number.isFinite(server.weight) && server.weight>0);
        if(healthyServers.length===0){
            throw new Error("No healthy server avaibale");
        }
        let selectedServer=healthyServers[0];
        let selectedScore=selectedServer.activeConnections/selectedServer.weight;
        for(const server of healthyServers){
            const currScore=server.activeConnections/server.weight;
            if(currScore<selectedScore){
                selectedServer=server;
                selectedScore=currScore;
            }
        }
        selectedServer.activeConnections++;
        let isReleased=false;

        return{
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
const servers=[
    {id:"A",activeConnections:50,weight:5,port :3001,healthy:true},
    {id:"B",activeConnections:30,weight:2,port :3002,healthy:true},
    {id:"C",activeConnections:20,weight:8,port :3003,healthy:true}
];
const balancer=new WeightedLeastConnectionLoadBalaner(servers);

// console.log(balancer.acquire(servers).id);
for(let i=0;i<5;i++){
    const lease=balancer.acquire();
    console.log("selected:",lease.server.id);
    console.log("Active:",lease.server.activeConnections);
    lease.release();
    console.log("After completion:",lease.server.activeConnections);
    console.log("---");
     
}