import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateUser } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";
import {
  checkLoginRateLimit,
  getClientIp,
  parseJsonBodyWithLimit,
  recordLoginFailure,
  resetLoginFailures,
  verifySameOrigin,
} from "@/lib/security";

const loginSchema = z.object({
  email: z.string().email("Email không đúng định dạng."),
  password: z.string().min(6, "Mật khẩu cần tối thiểu 6 ký tự.").max(128),
});

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req, { requireJson: true });
  if (originErr) return originErr;

  const parsedBody = await parseJsonBodyWithLimit(req, 16384);
  if (parsedBody.errorResponse) return parsedBody.errorResponse;

  try {
    const parsed = loginSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu đăng nhập không hợp lệ." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rateCheck = checkLoginRateLimit(ip, parsed.data.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau ${rateCheck.retryAfterSeconds} giây.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    if (!user) {
      recordLoginFailure(ip, parsed.data.email);
      return NextResponse.json(
        { error: "Email hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    resetLoginFailures(ip, parsed.data.email);
    const sessionUser = {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      title: user.title,
      role: user.role,
    };

    await setSessionCookie(sessionUser);
    return NextResponse.json({ user: sessionUser });
  } catch (err) {
    console.error("[auth/login] Error:", err);
    return NextResponse.json(
      { error: "Lỗi xử lý đăng nhập. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
