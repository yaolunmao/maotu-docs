---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const ImportSvgStr = defineClientComponent(() => import('./import-svg-str.vue'))
</script>
<import-svg-str></import-svg-str>