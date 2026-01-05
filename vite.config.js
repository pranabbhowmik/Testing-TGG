// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host: true,  // Allows access from your local network
//     // host: '192.168.2.209',  // Allows access from your local network
//     port: 5006,       // You can change the port if needed  
//     proxy: {
//       '/WBCivil': {
//         target: 'https://tggiot.com',
//         changeOrigin: true,
//         secure: true,
//         rewrite: (path) => path // Keep the full path
//       }
//     }
//   }
// })


// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vitejs.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     proxy: {
//       '/api': {
//         target: 'http://49.206.196.35:8028',
//         changeOrigin: true,
//       },
//     }
//   }
// })

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5010,
    host: '0.0.0.0', // allow external access
    // allowedHosts: ['minemate.in'], // Allow requests from minemate.in
  },
  plugins: [react()],
});