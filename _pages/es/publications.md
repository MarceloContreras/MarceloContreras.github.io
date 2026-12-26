---
layout: page
lang: es
permalink: /es/publications/
title: Publicaciones
---

{% capture papers %}{% bibliography %}{% endcapture %}

<div class="publications">
{{ papers | replace: '{Preprint accepted at', '{KEEP' | replace: 'Preprint accepted at', 'Preprint aceptado en' | replace: '{KEEP', '{Preprint accepted at' | replace: '>Code</a>', '>Código</a>' }}
</div>
