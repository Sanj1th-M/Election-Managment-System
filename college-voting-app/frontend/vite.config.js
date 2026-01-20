import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        host: true,
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                secure: false
            },
            '/uploads': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                secure: false
            }
        }
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
        minify: 'terser',
        terserOptions: {
            compress: {
                // Remove console.log in production builds
                drop_console: true,
                // Remove debugger statements
                drop_debugger: true,
                // Additional optimizations
                pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace']
            },
            format: {
                // Remove comments in production
                comments: false
            }
        },
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ['react', 'react-dom', 'react-router-dom'],
                    animations: ['framer-motion'],
                    utils: ['axios']
                }
            }
        }
    }
});
