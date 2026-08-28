import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';

// Banco sqlite local usado quando a variável não vem do ambiente
process.env.DATABASE_URL ??= 'file:./dev.db';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/auth/me (GET) sem token responde 401', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('/blog-posts (GET) lista posts com autor', async () => {
    const response = await request(app.getHttpServer())
      .get('/blog-posts')
      .expect(200);

    const posts = response.body as { title: string; author: unknown }[];
    expect(Array.isArray(posts)).toBe(true);
    if (posts.length > 0) {
      expect(posts[0].title).toBeDefined();
      expect(posts[0].author).toBeDefined();
    }
  });

  afterEach(async () => {
    await app.close();
  });
});
