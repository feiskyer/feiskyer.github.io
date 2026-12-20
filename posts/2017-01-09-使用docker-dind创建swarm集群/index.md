---
title: "使用docker dind创建swarm集群"
description: "在 macOS 上 Docker for Mac 只能创建一台虚拟机，借助 dind（Docker in Docker）无需额外虚拟机即可搭建多节点 Swarm 集群。文章给出初始化 Swarm、批量启动 worker 节点的完整脚本。"
url: "https://feisky.xyz/posts/2017-01-09-%E4%BD%BF%E7%94%A8docker-dind%E5%88%9B%E5%BB%BAswarm%E9%9B%86%E7%BE%A4/"
author: "Pengfei Ni"
date: 2017-01-09T21:01:18+00:00
lastmod: 2017-01-09T21:01:18+00:00
tags: ["Docker"]
license: "CC BY-SA 4.0"
---

# 使用docker dind创建swarm集群

在OS X系统上，由于Docker for Mac只能创建一台虚拟机，所以要创建多节点swarm集群的话，就需要额外启动其他的虚拟机，并手动安装和配置docker。不过借助dind (docker in docker)，不需要创建额外的虚拟机也可以启动一个swarm集群。

```sh
docker swarm init
SWARM_TOKEN=$(docker swarm join-token -q worker)
NUM_WORKERS=3

for i in $(seq "${NUM_WORKERS}"); do
    docker run -d --privileged --name worker-${i} --hostname=worker-${i} --restart=always -p ${i}2375:2375 docker:1.12-dind
    docker --host=localhost:${i}2375 swarm join --token ${SWARM_TOKEN} ${SWARM_MASTER}:2377
done

```

这时，查询系统的node列表为:

```sh
$ docker node ls
ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
82rg1gpkhm5fajnexre6p0v34 *  moby      Ready   Active        Leader
a0hhwgtqsxosx9gg6h6wqmx68    worker-3  Ready   Active
bn93fte7yflatee3y88qq7ff0    worker-1  Ready   Active
emy5y7qr2y26hk3dtqgkvnak3    worker-2  Ready   Active
```

当然，也可以启动一个游Mano Marks创建的swarm集群可视化容器，更直观的查看集群的状态：

```
docker run -it -d -p 8000:8080 -v /var/run/docker.sock:/var/run/docker.sock manomarks/visualizer
```

![](https://feisky.xyz/images/docker_visualizer.png)


参考文档<http://blog.terranillius.com/post/swarm_dind/>。
