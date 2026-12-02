---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const ImportCustomSvg = defineClientComponent(() => import('./import-custom-svg.vue'))
</script>
<import-custom-svg></import-custom-svg>