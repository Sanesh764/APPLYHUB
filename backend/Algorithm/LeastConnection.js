class LeastConnectionLoadBalaner{
    constructor(servers){
        this.servers=servers;
    }
    acquire(){
        const healthyServers=this.servers.filter(server=>server.healthy);
        if(healthyServers.length===0){
            throw new Error("No healthy server avaibale");
        }
        const minConnections=Math.min(...healthyServers.map(
            server=>server.activeConnections
        ));
        const condidates=healthyServers.filter(server=>server.activeConnections===minConnections);
        //tie hone pr
        const selectedServer=condidates[Math.floor(Math.random()*condidates.length)];
        //req ko reverse karne ke liye counter incrmnt
        selectedServer.activeConnections++;
        let isReleased =false;
        return{
            server:selectedServer,
            release:()=>{
                //same req sa double dec nhi hona chhaiye
                if(isReleased ) return;
                isReleased =true;
                selectedServer.activeConnections--;
            }
        }
    }
}
const servers=[
    {id:"A",activeConnections:50,port :3001,healthy:true},
    {id:"B",activeConnections:30,port :3002,healthy:true},
    {id:"C",activeConnections:20,port :3003,healthy:true}
];
const balancer=new LeastConnectionLoadBalaner(servers);

for(let i=0;i<5;i++){
    const lease=balancer.acquire();
    console.log("selected:",lease.server.id);
    console.log("Active:",lease.server.activeConnections);
    lease.release();
    console.log("After completion:",lease.server.activeConnections);
    console.log("---");
    
    
}