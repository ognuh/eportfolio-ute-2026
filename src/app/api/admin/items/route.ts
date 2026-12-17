import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import {
  isSafePublicHttpUrl,
  parseJsonBodyWithLimit,
  verifySameOrigin,
} from "@/lib/security";
import {
  deleteAchievement,
  deleteActivity,
  deleteEducation,
  deletePost,
  deleteProject,
  deleteSkill,
  invalidatePortfolioCache,
  updateProfile,
  upsertAchievement,
  upsertActivity,
  upsertEducation,
  upsertPost,
  upsertProject,
  upsertSkill,
} from "@/lib/store";

const entitySchema = z.enum([
  "PROFILE",
  "EDUCATION",
  "SKILL",
  "PROJECT",
  "ACHIEVEMENT",
  "ACTIVITY",
  "POST",
]);

const httpUrlSchema = z
  .string()
  .refine(
    isSafePublicHttpUrl,
    "URL phải dùng giao thức https:// hoặc http:// và không trỏ tới địa chỉ nội bộ."
  );

const optionalHttpUrlSchema = httpUrlSchema.nullable().optional().or(z.literal(""));

const avatarUrlSchema = z
  .string()
  .max(300)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith("/") && !val.startsWith("//") && !val.includes("..")) {
      return true;
    }
    return isSafePublicHttpUrl(val);
  }, "Đường dẫn ảnh phải là /avatar.jpg hoặc URL https:// công khai hợp lệ.")
  .nullable()
  .optional()
  .or(z.literal(""));

function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || `item-${Date.now()}`;
}

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req, { requireJson: true });
  if (originErr) return originErr;

  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Quản trị (Admin) mới có quyền chỉnh sửa hồ sơ." },
      { status: 403 }
    );
  }

  const parsedBody = await parseJsonBodyWithLimit(req, 65536);
  if (parsedBody.errorResponse) return parsedBody.errorResponse;

  try {
    const body = parsedBody.data;
    const entity = entitySchema.parse(body.entity);
    const data = body.data || {};

    switch (entity) {
      case "PROFILE": {
        const schema = z.object({
          fullName: z.string().min(2).max(120),
          studentId: z.string().min(2).max(60),
          className: z.string().min(2).max(60),
          university: z.string().min(2).max(160),
          faculty: z.string().min(2).max(120),
          major: z.string().min(2).max(120),
          specialization: z.string().min(2).max(160),
          domainName: z.string().min(4).max(120),
          summaryVi: z.string().min(10).max(1200),
          summaryEn: z.string().min(10).max(1200),
          careerGoalVi: z.string().min(10).max(1000),
          careerGoalEn: z.string().min(10).max(1000),
          email: z.string().email(),
          githubUrl: httpUrlSchema,
          linkedinUrl: httpUrlSchema,
          location: z.string().min(2).max(120),
          avatarLabel: z.string().min(1).max(4).default("PH"),
          avatarUrl: avatarUrlSchema,
          isPlaceholder: z.boolean().default(false),
        });
        const validated = schema.parse(data);
        const saved = await updateProfile(
          {
            ...validated,
            avatarUrl: validated.avatarUrl || null,
          },
          session
        );
        invalidatePortfolioCache();
        return NextResponse.json({ item: saved });
      }
      case "EDUCATION": {
        const schema = z.object({
          id: z.string().optional(),
          school: z.string().min(2).max(160),
          program: z.string().min(2).max(160),
          period: z.string().min(2).max(60),
          gpaNote: z.string().max(160).nullable().optional(),
          highlightsVi: z.array(z.string().min(2)).min(1),
          highlightsEn: z.array(z.string().min(2)).min(1),
          sortOrder: z.number().int().min(0).default(1),
        });
        const v = schema.parse(data);
        const saved = await upsertEducation({ ...v, gpaNote: v.gpaNote ?? null }, session);
        invalidatePortfolioCache();
        return NextResponse.json({ item: saved });
      }
      case "SKILL": {
        const schema = z.object({
          id: z.string().optional(),
          name: z.string().min(2).max(160),
          category: z.string().min(2).max(80),
          domainCode: z.number().int().min(1).max(6),
          proficiency: z.number().int().min(1).max(8),
          levelLabel: z.string().min(2).max(60),
          evidenceNote: z.string().min(4).max(400),
          evidenceRef: z.string().max(120).nullable().optional(),
          sortOrder: z.number().int().min(0).default(1),
        });
        const v = schema.parse(data);
        const saved = await upsertSkill({ ...v, evidenceRef: v.evidenceRef ?? null }, session);
        invalidatePortfolioCache();
        return NextResponse.json({ item: saved });
      }
      case "PROJECT": {
        const schema = z.object({
          id: z.string().optional(),
          slug: z.string().optional(),
          titleVi: z.string().min(3).max(200),
          titleEn: z.string().min(3).max(200),
          featured: z.boolean().default(false),
          period: z.string().min(2).max(60),
          problemVi: z.string().min(10).max(1000),
          problemEn: z.string().min(10).max(1000),
          roleVi: z.string().min(5).max(800),
          roleEn: z.string().min(5).max(800),
          tools: z.array(z.string().min(1)).min(1),
          resultVi: z.string().min(10).max(1000),
          resultEn: z.string().min(10).max(1000),
          repoUrl: optionalHttpUrlSchema,
          demoUrl: optionalHttpUrlSchema,
          evidenceUrl: optionalHttpUrlSchema,
          domainCodes: z.array(z.number().int().min(1).max(6)).min(1),
          isPlaceholder: z.boolean().default(false),
          requestVerification: z.boolean().optional(),
        });
        const v = schema.parse(data);
        const saved = await upsertProject(
          {
            ...v,
            slug: v.slug ? normalizeSlug(v.slug) : normalizeSlug(v.titleVi),
            repoUrl: v.repoUrl || null,
            demoUrl: v.demoUrl || null,
            evidenceUrl: v.evidenceUrl || null,
          },
          session
        );
        invalidatePortfolioCache(saved.verifyCode || undefined);
        return NextResponse.json({ item: saved });
      }
      case "ACHIEVEMENT": {
        const schema = z.object({
          id: z.string().optional(),
          titleVi: z.string().min(3).max(200),
          titleEn: z.string().min(3).max(200),
          issuer: z.string().min(2).max(160),
          issuedDate: z.string().min(4).max(30),
          credentialUrl: optionalHttpUrlSchema,
          fileHash: z.string().max(128).nullable().optional().or(z.literal("")),
          descriptionVi: z.string().min(5).max(1000),
          descriptionEn: z.string().min(5).max(1000),
          domainCode: z.number().int().min(1).max(6).default(4),
          isPlaceholder: z.boolean().default(false),
          requestVerification: z.boolean().optional(),
        });
        const v = schema.parse(data);
        const saved = await upsertAchievement(
          {
            ...v,
            credentialUrl: v.credentialUrl || null,
            fileHash: v.fileHash || null,
          },
          session
        );
        invalidatePortfolioCache(saved.verifyCode || undefined);
        return NextResponse.json({ item: saved });
      }
      case "ACTIVITY": {
        const schema = z.object({
          id: z.string().optional(),
          year: z.number().int().min(2018).max(2035),
          category: z.string().min(2).max(80),
          titleVi: z.string().min(3).max(200),
          titleEn: z.string().min(3).max(200),
          organization: z.string().min(2).max(160),
          roleVi: z.string().min(2).max(120),
          roleEn: z.string().min(2).max(120),
          summaryVi: z.string().min(5).max(800),
          summaryEn: z.string().min(5).max(800),
          evidenceUrl: optionalHttpUrlSchema,
          isPlaceholder: z.boolean().default(false),
          requestVerification: z.boolean().optional(),
        });
        const v = schema.parse(data);
        const saved = await upsertActivity(
          {
            ...v,
            evidenceUrl: v.evidenceUrl || null,
          },
          session
        );
        invalidatePortfolioCache(saved.verifyCode || undefined);
        return NextResponse.json({ item: saved });
      }
      case "POST": {
        const schema = z.object({
          id: z.string().optional(),
          slug: z.string().optional(),
          titleVi: z.string().min(3).max(200),
          titleEn: z.string().min(3).max(200),
          excerptVi: z.string().min(5).max(500),
          excerptEn: z.string().min(5).max(500),
          contentVi: z.string().min(10).max(10000),
          contentEn: z.string().min(10).max(10000),
          tags: z.array(z.string().min(1)).min(1),
          publishedAt: z.string().min(4).max(30),
          isPlaceholder: z.boolean().default(false),
        });
        const v = schema.parse(data);
        const saved = await upsertPost(
          {
            ...v,
            slug: v.slug ? normalizeSlug(v.slug) : normalizeSlug(v.titleVi),
          },
          session
        );
        invalidatePortfolioCache();
        return NextResponse.json({ item: saved });
      }
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Không thể lưu thay đổi. Kiểm tra lại dữ liệu nhập." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const originErr = verifySameOrigin(req, { requireJson: true });
  if (originErr) return originErr;

  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Chỉ tài khoản Quản trị (Admin) mới có quyền xóa mục." },
      { status: 403 }
    );
  }

  const parsedBody = await parseJsonBodyWithLimit(req, 16384);
  if (parsedBody.errorResponse) return parsedBody.errorResponse;

  try {
    const body = parsedBody.data;
    const entity = entitySchema.parse(body.entity);
    const id = z.string().min(1).parse(body.id);

    switch (entity) {
      case "EDUCATION":
        await deleteEducation(id, session);
        break;
      case "SKILL":
        await deleteSkill(id, session);
        break;
      case "PROJECT":
        await deleteProject(id, session);
        break;
      case "ACHIEVEMENT":
        await deleteAchievement(id, session);
        break;
      case "ACTIVITY":
        await deleteActivity(id, session);
        break;
      case "POST":
        await deletePost(id, session);
        break;
      default:
        return NextResponse.json({ error: "Không thể xóa mục định danh chính." }, { status: 400 });
    }
    invalidatePortfolioCache();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể xóa mục đã chọn." },
      { status: 500 }
    );
  }
}
