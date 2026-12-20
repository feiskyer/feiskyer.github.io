---
title: "docker网络配置方法总结 - feisky"
description: "系统梳理 Docker 的网络配置方法，从默认的 docker0 网桥、容器间通信，到自定义网络接口和跨主机通信，帮助读者理解并掌握容器网络的多种配置方式。"
url: "https://feisky.xyz/posts/2014-11-18-docker%E7%BD%91%E7%BB%9C%E9%85%8D%E7%BD%AE%E6%96%B9%E6%B3%95%E6%80%BB%E7%BB%93-feisky/"
author: "Pengfei Ni"
date: 2014-11-18T18:17:00+00:00
lastmod: 2014-11-18T18:17:00+00:00
license: "CC BY-SA 4.0"
---

# docker网络配置方法总结 - feisky

【摘要】docker启动时，会在宿主主机上创建一个名为docker0的虚拟网络接口，默认选择172.17.42.1/16，一个16位的子网掩码给容器提供了65534个IP地址。docker0只是一个在绑定到这上面的其他网卡间自动转发数据包的虚拟以太网桥，它可以使容器和主机相互通信,容器与容器间通信。问题是，... [阅读全文](http://www.cnblogs.com/feisky/p/4105497.html)
