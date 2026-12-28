
// function randomBalancer(servers){
//     const healthyServers=servers.filter(server=>server.healthy);
//     if(healthyServers.lenght===0){
//         throw new Error("ne Healty server availabe");
//     }
//     const randomIndex=Math.floor(Math.random()*healthyServers.length);
//     return healthyServers[randomIndex];
// }

class RandomLoadBalancer {
  constructor(servers) {
    this.servers = servers;
  }

  acquire() {
    const healthyServers = this.servers.filter((server) => server.healthy);

    if (healthyServers.length === 0) {
      throw new Error("No healthy server available");
    }

    const randomIndex = Math.floor(Math.random() * healthyServers.length);
    const selectedServer = healthyServers[randomIndex];

    selectedServer.activeConnections++;
    let isReleased = false;

    return {
      server: selectedServer,
      release: () => {
        if (!isReleased) {
          selectedServer.activeConnections--;
          isReleased = true;
        }
      },
    };
  }
}

const servers = [
  { id: "A", activeConnections: 0, port: 3001, healthy: true },
  { id: "B", activeConnections: 0, port: 3002, healthy: true },
  { id: "C", activeConnections: 0, port: 3003, healthy: true },
];
const balancer = new RandomLoadBalancer(servers);

for (let i = 0; i < 5; i++) {
  const lease = balancer.acquire();
  console.log("Selected:", lease.server.id);
  console.log("Active:", lease.server.activeConnections);
  lease.release();
  console.log("After completion:", lease.server.activeConnections);
  console.log("---");
}