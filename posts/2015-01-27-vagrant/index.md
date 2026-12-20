---
title: "vagrant"
description: "Vagrant 是一款跨平台虚拟机管理工具，可封装并分发一致的开发环境。本文介绍它的安装方法与基本用法，方便团队共享环境。"
url: "https://feisky.xyz/posts/2015-01-27-vagrant/"
author: "Pengfei Ni"
date: 2015-01-27T00:00:00+00:00
lastmod: 2026-11-18T10:03:49+08:00
tags: ["vagrant"]
license: "CC BY-SA 4.0"
---

# vagrant

简易虚拟机管理工具vagrant


### Vagrant简介

Vagrant是一款跨平台的虚拟机管理工具，可以用来封装跨平台的开发环境，分发给团队成员共享。

### 如何安装

1.安装 VirtualBox

Vagrant支持VMWare和VirtualBox，不过VMWare版本是收费的，简易使用VirtualBox版本。

VirtualBox下载地址见<http://www.virtualbox.org>

2.安装 Vagrant

下载Vagrant <http://downloads.vagrantup.com/>，根据提示安装。

首次使用可以下载官方封装好的基础镜像：
Ubuntu precise 32 VirtualBox <http://files.vagrantup.com/precise32.box>
Ubuntu precise 64 VirtualBox <http://files.vagrantup.com/precise64.box>

<http://www.vagrantbox.es/>提供了丰富的镜像资源，需要时可以去下载。

3.添加镜像到 Vagrant

假设我们下载的镜像存放路径是 ~/box/precise64.box，在终端里输入：

```
$ vagrant box add ubuntu ~/box/precise64.box
```

如果上一步没有下载镜像，可以在添加镜像的时候自动下载:

```
$ vagrant box add base http://files.vagrantup.com/lucid32.box  
```

4.创建虚拟机

创建一个开发目录，用作虚拟机的工作目录，然后使用ubuntu这个镜像初始化虚拟机：

```
$ cd ~/dev  # 切换目录
$ vagrant init ubuntu  # 初始化
$ vagrant up  # 启动虚拟机
```

启动完毕后就可以通过SSH登录了：

```
$ vagrant ssh  # SSH 登录
```

注意如果机器上未安装ssh，则可以下载xshell、putty等工具连接，默认端口会自动映射到本机2222端口。


5.配置文件

Vagrant 初始化成功后，会在初始化的目录里生成一个 Vagrantfile 的配置文件，可以修改配置文件进行个性化的定制。如配置内网ip地址

```
config.vm.network :private_network, ip: "192.168.33.10"
```

配置hostname，并将虚拟机的80端口映射到本机8080端口

```
config.vm.hostname = "ubuntu"
config.vm.network :forwarded_port, guest: 80, host: 8080
```

6.打包分发

执行下面的语句，会在当前目录生成一个 package.box 的文件，将这个文件传给其他用户，其他用户只要添加这个 box就可以创建一个相同的虚拟机了：
```
$ vagrant package
```


7.常用命令

```
$ vagrant init  # 初始化
$ vagrant up  # 启动虚拟机
$ vagrant halt  # 关闭虚拟机
$ vagrant reload  # 重启虚拟机
$ vagrant ssh  # SSH 至虚拟机
$ vagrant status  # 查看虚拟机运行状态
$ vagrant destroy  # 销毁当前虚拟机
```

8.注意事项

使用 Apache/Nginx 时会出现诸如图片修改后但页面刷新仍然是旧文件的情况，是由于静态文件缓存造成的。需要对虚拟机里的 Apache/Nginx 配置文件进行修改：

Apache 配置添加:

EnableSendfile off

Nginx 配置添加:

sendfile off;
