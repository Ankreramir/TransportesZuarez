import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        servicios: resolve(import.meta.dirname, "servicios.html"),
        contacto: resolve(import.meta.dirname, "contacto.html"),
        flota: resolve(import.meta.dirname, "flota.html"),
      },
    },
  },
});
