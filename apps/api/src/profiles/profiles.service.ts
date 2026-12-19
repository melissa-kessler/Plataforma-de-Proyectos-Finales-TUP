import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { UserRole, UserStatus } from '../users/entities/user.entity';
import { paginate, type PaginatedResult } from '../common/pagination';
import type { UpdateProfileDto } from './dto/update-profile.dto';
import type { FindProfilesQueryDto } from './dto/find-profiles-query.dto';
import { ProjectsService } from '../projects/projects.service';
import type { PublicProjectCard } from '../projects/types/public-project-card.type';

export interface PublicProfile {
  userId: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  avatarUrl: string | null;
  position: string | null;
  publicEmail: string | null;
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  skills: string[];
  updatedAt: Date;
}

export interface PublicProfileDetail extends PublicProfile {
  projects: PublicProjectCard[];
}

export interface MyProfile extends PublicProfileDetail {
  isPublic: boolean;
}

export interface PublicSkill {
  name: string;
  count: number;
}

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(Profile)
    private readonly profilesRepository: Repository<Profile>,
    private readonly projectsService: ProjectsService,
  ) {}

  async createDefault(userId: string, isPublic: boolean): Promise<void> {
    await this.profilesRepository
      .createQueryBuilder()
      .insert()
      .into(Profile)
      .values({ userId, isPublic })
      .orIgnore()
      .execute();
  }

  async findMine(userId: string): Promise<MyProfile> {
    const profile = await this.profilesRepository.findOne({
      where: { userId },
      relations: { user: true },
    });

    if (!profile) {
      throw new NotFoundException(
        `Perfil del usuario con id ${userId} no encontrado`,
      );
    }

    const projects =
      await this.projectsService.findPublicApprovedByMemberId(userId);

    return this.toMyProfile(profile, projects);
  }

  async updateMine(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<MyProfile> {
    const profile =
      (await this.profilesRepository.findOneBy({ userId })) ??
      this.profilesRepository.create({ userId });

    if (updateProfileDto.isPublic !== undefined) {
      profile.isPublic = updateProfileDto.isPublic;
    }

    if (updateProfileDto.avatarUrl !== undefined) {
      profile.avatarUrl = updateProfileDto.avatarUrl;
    }

    if (updateProfileDto.position !== undefined) {
      profile.position = updateProfileDto.position;
    }

    if (updateProfileDto.publicEmail !== undefined) {
      profile.publicEmail =
        updateProfileDto.publicEmail !== null
          ? updateProfileDto.publicEmail.trim().toLowerCase()
          : null;
    }

    if (updateProfileDto.bio !== undefined) {
      profile.bio = updateProfileDto.bio;
    }

    if (updateProfileDto.githubUrl !== undefined) {
      profile.githubUrl = updateProfileDto.githubUrl;
    }

    if (updateProfileDto.linkedinUrl !== undefined) {
      profile.linkedinUrl = updateProfileDto.linkedinUrl;
    }

    if (updateProfileDto.websiteUrl !== undefined) {
      profile.websiteUrl = updateProfileDto.websiteUrl;
    }

    if (updateProfileDto.skills !== undefined) {
      profile.skills = this.normalizeSkills(updateProfileDto.skills);
    }

    await this.profilesRepository.save(profile);

    return this.findMine(userId);
  }

  async findPublic(
    query: FindProfilesQueryDto,
  ): Promise<PaginatedResult<PublicProfile>> {
    const { skip, take } = query;
    const search = query.search?.trim();

    const qb = this.profilesRepository
      .createQueryBuilder('profile')
      .innerJoin('profile.user', 'user')
      .addSelect(['user.id', 'user.firstName', 'user.lastName', 'user.roles'])
      .where('profile.isPublic = :isPublic', { isPublic: true })
      .andWhere('user.status = :status', { status: UserStatus.ACTIVE });

    if (search) {
      qb.andWhere(
        `(user.firstName ILIKE :search OR user.lastName ILIKE :search OR (user.firstName || ' ' || user.lastName) ILIKE :search OR profile.position ILIKE :search)`,
        { search: `%${search}%` },
      );
    }
    if (query.role) {
      qb.andWhere(':role = ANY(user.roles)', { role: query.role });
    }
    if (query.skills?.length) {
      qb.andWhere(
        'ARRAY(SELECT LOWER(s) FROM unnest(profile.skills) AS s) && :skills::text[]',
        { skills: query.skills.map((s) => s.toLowerCase()) },
      );
    }

    const [profiles, total] = await qb
      .orderBy('user.lastName', 'ASC')
      .addOrderBy('user.firstName', 'ASC')
      .addOrderBy('profile.userId', 'ASC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(
      profiles.map((profile) => this.toPublicProfile(profile)),
      total,
      query,
    );
  }

  async findPublicByUserId(userId: string): Promise<PublicProfileDetail> {
    const profile = await this.profilesRepository.findOne({
      where: {
        userId,
        isPublic: true,
        user: { status: UserStatus.ACTIVE },
      },
      relations: { user: true },
    });

    if (!profile) {
      throw new NotFoundException(`Perfil con id ${userId} no encontrado`);
    }

    const projects =
      await this.projectsService.findPublicApprovedByMemberId(userId);

    return this.toPublicProfileDetail(profile, projects);
  }

  private toPublicProfile(profile: Profile): PublicProfile {
    return {
      userId: profile.userId,
      firstName: profile.user.firstName,
      lastName: profile.user.lastName,
      roles: profile.user.roles,
      avatarUrl: profile.avatarUrl,
      position: profile.position,
      publicEmail: profile.publicEmail,
      bio: profile.bio,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      websiteUrl: profile.websiteUrl,
      skills: profile.skills ?? [],
      updatedAt: profile.updatedAt,
    };
  }

  private normalizeSkills(skills: string[]): string[] {
    const seen = new Set<string>();
    const normalized: string[] = [];

    for (const rawSkill of skills) {
      const skill = rawSkill.trim();
      if (!skill) continue;

      const key = skill.toLowerCase();
      if (seen.has(key)) continue;

      seen.add(key);
      normalized.push(skill);
    }

    return normalized;
  }

  private toPublicProfileDetail(
    profile: Profile,
    projects: PublicProjectCard[],
  ): PublicProfileDetail {
    return {
      ...this.toPublicProfile(profile),
      projects,
    };
  }

  private toMyProfile(
    profile: Profile,
    projects: PublicProjectCard[],
  ): MyProfile {
    return {
      ...this.toPublicProfileDetail(profile, projects),
      isPublic: profile.isPublic,
    };
  }

  async findPublicSkills(role?: UserRole): Promise<PublicSkill[]> {
    const params: unknown[] = [UserStatus.ACTIVE];
    if (role) params.push(role);

    const rows: { name: string; count: number }[] =
      await this.profilesRepository.query(
        `SELECT MIN(skill) AS name, COUNT(*)::int AS count
        FROM profiles p
        INNER JOIN users u ON u.id = p.user_id
        CROSS JOIN LATERAL unnest(p.skills) AS skill
        WHERE p.is_public = true
          AND u.status = $1
          ${role ? 'AND $2 = ANY(u.roles)' : ''}
        GROUP BY LOWER(skill)
        ORDER BY count DESC, LOWER(skill) ASC
        LIMIT 50`,
        params,
      );

    return rows;
  }
}
