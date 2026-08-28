import { defineConfig } from 'prisma/config';

// Com prisma.config.ts o CLI não carrega .env sozinho; o arquivo é opcional
try {
  process.loadEnvFile();
} catch {
  // sem .env: usa as variáveis já presentes no ambiente
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'node prisma/seed.ts',
  },
});
