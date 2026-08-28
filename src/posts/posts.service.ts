import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';

const authorSelect = {
  select: {
    id: true,
    name: true,
    username: true,
    avatar: true,
  },
} as const;

const postInclude = {
  author: authorSelect,
  comments: {
    include: {
      author: authorSelect,
    },
    orderBy: {
      createdAt: 'desc',
    },
  },
} as const;

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async create(createPostDto: CreatePostDto) {
    return this.prisma.post.create({
      data: createPostDto,
      include: {
        author: authorSelect,
      },
    });
  }

  async findAll() {
    return this.prisma.post.findMany({
      include: postInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return post;
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: postInclude,
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return post;
  }

  async update(id: number, updatePostDto: UpdatePostDto, userId: string) {
    const existingPost = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      throw new NotFoundException('Post não encontrado');
    }

    // Apenas o autor pode editar o próprio post
    if (existingPost.authorId !== userId) {
      throw new BadRequestException('Você só pode editar seus próprios posts');
    }

    return this.prisma.post.update({
      where: { id },
      data: updatePostDto,
      include: {
        author: authorSelect,
      },
    });
  }

  async remove(id: number, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    // Apenas o autor pode deletar o próprio post
    if (post.authorId !== userId) {
      throw new BadRequestException('Você só pode deletar seus próprios posts');
    }

    return this.prisma.post.delete({
      where: { id },
    });
  }

  async incrementLikes(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return this.prisma.post.update({
      where: { id },
      data: {
        likes: {
          increment: 1,
        },
      },
      include: postInclude,
    });
  }
}
