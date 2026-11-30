import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({plugins:[react(),VitePWA({registerType:'autoUpdate',manifest:{name:'Khata Boli',short_name:'Khata Boli',description:'Voice-first udhaar ledger for kirana shops',theme_color:'#1e1b4b',background_color:'#ffffff',display:'standalone',start_url:'/',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]}})]})
