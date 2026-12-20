---
title: "How to disable ubuntu services"
description: "介绍在 Ubuntu 上通过 Upstart override 机制永久禁用或启用系统服务的方法，帮助你精细控制开机自启项。"
url: "https://feisky.xyz/posts/2015-03-18-how-to-disable-ubuntu-services/"
author: "Pengfei Ni"
date: 2015-03-18T00:00:00+00:00
lastmod: 2026-11-18T10:03:49+08:00
tags: ["Linux","ubuntu"]
license: "CC BY-SA 4.0"
---

# How to disable ubuntu services

To toggle a service from starting or stopping permanently you would need to:

    echo manual | sudo tee /etc/init/SERVICE.override

where the stanza manual will stop Upstart from automatically loading the service on next boot. Any service with the .override ending will take precedence over the original service file. You will only be able to start the service manually afterwards. If you do not want this then simply delete the .override. For example:

    echo manual | sudo tee /etc/init/mysql.override

Will put the MySQL service into manual mode. If you do not want this, afterwards you can simply do

    sudo rm /etc/init/mysql.override

and Reboot for the service to start automatically again. Of course to enable a service, the most common way is by installing it. If you install Apache, Nginx, MySQL or others, they automatically start upon finishing installation and will start every time the computer boots. Disabling as mentioned above will make state of the service manual.
