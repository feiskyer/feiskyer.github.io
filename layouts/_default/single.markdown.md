{{- /* Markdown twin of a page (/<permalink>index.md) for AI agents.
     Front matter values are JSON-encoded, which is also valid YAML.
     Site-absolute and bundle-relative links are rewritten to absolute URLs
     so the file still works when read outside the site. */ -}}
{{- $base := strings.TrimSuffix "/" .Site.BaseURL -}}
{{- $body := .RenderShortcodes -}}
{{- $body = replaceRE `(\]\(|src=")/([^/])` (printf "${1}%s/${2}" $base) $body -}}
{{- $body = replaceRE `\]\(([^/#:)\s][^):\s]*)([\s)])` (printf "](%s${1}${2}" .Permalink) $body -}}
---
title: {{ .Title | jsonify }}
{{- with .Description }}
description: {{ . | jsonify }}
{{- end }}
url: {{ .Permalink | jsonify }}
author: {{ .Site.Params.author | default "Pengfei Ni" | jsonify }}
{{- if not .Date.IsZero }}
date: {{ .Date.Format "2006-01-02T15:04:05-07:00" }}
{{- end }}
{{- if not .Lastmod.IsZero }}
lastmod: {{ .Lastmod.Format "2006-01-02T15:04:05-07:00" }}
{{- end }}
{{- with .Params.tags }}
tags: {{ . | jsonify }}
{{- end }}
license: {{ .Site.Params.seo.license | default "CC BY-SA 4.0" | jsonify }}
---

# {{ .Title }}

{{ strings.TrimSpace $body }}
