---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const Install = defineClientComponent(() => import('./install.vue'))
</script>
<install></install>