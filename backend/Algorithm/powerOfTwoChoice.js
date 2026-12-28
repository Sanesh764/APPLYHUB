class RandomLoadBalancer {
  constructor(servers) {
    this.servers = servers;
  }

  acquire() {
    const healthyServers = this.servers.filter((server) => server.healthy);

    if (healthyServers.length === 0) {
      throw new Error("No healthy server available");
    }

    let selectedServer;

    if (healthyServers.length === 1) {
      selectedServer = healthyServers[0];
    } else {
      // 1. Do alag random servers chunein
      const firstIndex = Math.floor(Math.random() * healthyServers.length);
      let secondIndex;
      do {
        secondIndex = Math.floor(Math.random() * healthyServers.length);
      } while (secondIndex === firstIndex);

      const first = healthyServers[firstIndex];
      const second = healthyServers[secondIndex];

      // 2. Dono mein se jiske activeConnections kam hain usse select karein
      if (first.activeConnections < second.activeConnections) {
        selectedServer = first;
      } else if (second.activeConnections < first.activeConnections) {
        selectedServer = second;
      } else {
        // Equal hone par random tie-breaker
        selectedServer = Math.random() < 0.5 ? first : second;
      }
    }

    // 3. Connection increment aur lease return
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
