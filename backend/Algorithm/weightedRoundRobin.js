class weightedRoundRobinBalancer{
    constructor(servers){
        this.servers=servers;
        this.index=0;
        this.weighedPool=this.buildPool();
    }
    buildPool(){
        const pool=[];
        for(const server of this.servers){
            if(server.healthy){
                for(let i=0;i<server.weight;i++){
                    pool.push(server);
                }
            }
        }
        return pool;
    }
    getServer(){
        if(this.weighedPool.length===0){
            throw new Error("No healthy server avaibale");
        }
        const server=this.weighedPool[this.index];
        this.index=(this.index+1) % this.weighedPool.length;
        return server;
    }
}
const servers=[
    {id:"A",weight:1,port :3001,healthy:true},
    {id:"B",weight:2,port :3002,healthy:false},
    {id:"C",weight:3,port :3003,healthy:true}
];
const balancer=new weightedRoundRobinBalancer(servers);
for(let i=0;i<12;i++){
    console.log(balancer.getServer().id);
    
}