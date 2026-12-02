---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const ImportSvgFilepath = defineClientComponent(() => import('./import-svg-filepath.vue'))
</script>
<import-svg-filepath></import-svg-filepath>