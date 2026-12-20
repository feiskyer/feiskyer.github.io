---
title: "kubernetes多节点部署解析 - feisky"
description: "基于 CentOS 7 演示 Kubernetes 多节点集群的部署过程，讲解如何使用 Ansible 和 kubernetes-ansible 自动化安装组件，并配置 sshpass 等依赖完成多机搭建。"
url: "https://feisky.xyz/posts/2014-11-19-kubernetes%E5%A4%9A%E8%8A%82%E7%82%B9%E9%83%A8%E7%BD%B2%E8%A7%A3%E6%9E%90-feisky/"
author: "Pengfei Ni"
date: 2014-11-19T21:12:00+00:00
lastmod: 2014-11-19T21:12:00+00:00
license: "CC BY-SA 4.0"
---

# kubernetes多节点部署解析 - feisky

【摘要】注：以下操作均基于centos7系统。安装ansibleansilbe可以通过yum或者pip安装，由于kubernetes-ansible用到了密码，故而还需要安装sshpass：pip install ansiblewget http://sourceforge.net/projects/ssh... [阅读全文](http://www.cnblogs.com/feisky/p/4108477.html)
