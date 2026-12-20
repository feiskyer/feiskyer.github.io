---
title: "重新开启HTTPS"
description: "GitHub Pages 自定义域名不支持 HTTPS，借助 Cloudflare 可以免费开启。文章给出添加站点、修改域名 NS 记录到 Cloudflare 的具体步骤，顺带获得 CDN 加速与 DNS 解析能力。"
url: "https://feisky.xyz/posts/2017-10-16-%E9%87%8D%E6%96%B0%E5%BC%80%E5%90%AFhttps/"
author: "Pengfei Ni"
date: 2017-10-16T10:14:39+00:00
lastmod: 2017-10-16T10:14:39+00:00
tags: ["https"]
license: "CC BY-SA 4.0"
---

# 重新开启HTTPS

github pages为未配置自定义域名的网站（格式为`<username>.github.io`）自动开启了https，但一直不支持配置自定义域名网站的https。好在Cloudflare提供了类似的功能，并且还自带CDN和域名解析的功能，开启也很简单：

- 点击 [Add Websites](https://www.cloudflare.com/a/add-site) 输入域名按照向导新建一个网站，Cloudflare会自动扫描DNS记录
- 然后配置域名的NS记录为`serena.ns.cloudflare.com` 和 `zod.ns.cloudflare.com`
- 最后等待域名解析生效即可
