---
layout: false 
---
<script setup>
import { defineClientComponent } from 'vitepress'
const ImportVue = defineClientComponent(() => import('./import-vue.vue'))
</script>
<import-vue></import-vue>