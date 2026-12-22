export default {server:{hmr:false},build:{target:'esnext',rollupOptions:{output:{manualChunks(id){if(id.includes('@dimforge'))return 'rapier'}}}}}
