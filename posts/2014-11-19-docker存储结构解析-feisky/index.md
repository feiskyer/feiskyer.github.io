---
title: "docker存储结构解析 - feisky"
description: "解析 Docker 的存储结构与存储引擎，对比 AUFS、LVM thin provisioning、OverlayFS 等方案在不同 Linux 发行版上的可用性和实现原理，帮助理解容器镜像与数据层的组织方式。"
url: "https://feisky.xyz/posts/2014-11-19-docker%E5%AD%98%E5%82%A8%E7%BB%93%E6%9E%84%E8%A7%A3%E6%9E%90-feisky/"
author: "Pengfei Ni"
date: 2014-11-19T21:11:00+00:00
lastmod: 2014-11-19T21:11:00+00:00
license: "CC BY-SA 4.0"
---

# docker存储结构解析 - feisky

【摘要】由于aufs并未并入内核，故而目前只有Ubuntu系统上能够使用aufs作为docker的存储引擎，而其他系统上使用lvm thin provisioning（overlayfs是一个和aufs类似的union filesystem，未来有可能进入内核，但目前还没有；Lvm snapshot are... [阅读全文](http://www.cnblogs.com/feisky/p/4106212.html)
