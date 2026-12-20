---
title: "docker底层技术概览 - feisky"
description: "概览 Docker 依赖的 Linux 内核底层技术，从早期基于 LXC 到自研 libcontainer，剖析 namespace、cgroups 等容器隔离机制，理解容器引擎相比 KVM、Xen 虚拟化的资源优势。"
url: "https://feisky.xyz/posts/2014-11-19-docker%E5%BA%95%E5%B1%82%E6%8A%80%E6%9C%AF%E6%A6%82%E8%A7%88-feisky/"
author: "Pengfei Ni"
date: 2014-11-19T21:11:00+00:00
lastmod: 2014-11-19T21:11:00+00:00
license: "CC BY-SA 4.0"
---

# docker底层技术概览 - feisky

【摘要】docker解决了云计算环境难于分发并且管理复杂，而用KVM、Xen等虚拟化又浪费系统资源的问题。Docker最初是基于lxc构建了容器引擎，为了提供跨平台支持，后又专门开发了libcontainer来抽象容器引擎。但无论是libcontainer还是lxc，其底层所依赖的内核特性都是相同的。我们来... [阅读全文](http://www.cnblogs.com/feisky/p/4105739.html)
