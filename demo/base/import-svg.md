---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const ImportSvg = defineClientComponent(() => import('./import-svg.vue'))
</script>
<import-svg></import-svg>