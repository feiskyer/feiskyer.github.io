---
title: "Upgrade CentOS kernel"
description: "记录在 CentOS 7 上升级内核的方法，对比 elrepo 提供的长期支持版 kernel-lt（4.4）与主线稳定版 kernel-ml（4.5）的区别，并给出通过 rpm 导入密钥完成安装的具体步骤。"
url: "https://feisky.xyz/posts/2016-03-30-upgrade-centos-kernel/"
author: "Pengfei Ni"
date: 2016-03-30T12:20:15+08:00
lastmod: 2026-08-14T20:37:26+08:00
tags: ["Linux"]
license: "CC BY-SA 4.0"
---

# Upgrade CentOS kernel

终于耐不住要升级下kernel了，目前epel提供两个版本: kernel-lt (4.4)和kernel-ml (4.5):

- The kernel-ml packages are built from the sources available from the "mainline stable" branch of The Linux Kernel Archives (external link). The kernel configuration is based upon the default RHEL-7 configuration with added functionality enabled as appropriate. The packages are intentionally named kernel-ml so as not to conflict with the RHEL-7 kernels and, as such, they may be installed and updated alongside the regular kernel.
- The kernel-lt packages are built from the sources available from The Linux Kernel Archives (external link), just like the kernel-ml packages. The difference is that kernel-lt is based on a "long term support" branch and kernel-ml is based on the "mainline stable" branch.


升级到lt的步骤很简单：

```sh
rpm --import https://www.elrepo.org/RPM-GPG-KEY-elrepo.org
yum install -y http://www.elrepo.org/elrepo-release-7.0-2.el7.elrepo.noarch.rpm
yum --enablerepo=elrepo-kernel install -y kernel-lt
```

然后重启机器即可。

```sh
$  uname -r
4.4.6-1.el7.elrepo.x86_64
```

当然了，相应的内核头文件和开发库也需要安装下：

```sh
yum --enablerepo=elrepo-kernel install -y kernel-lt-headers kernel-lt-tools kernel-lt-devel
```

参考 http://elrepo.org/tiki/kernel-lt http://elrepo.org/tiki/kernel-ml
