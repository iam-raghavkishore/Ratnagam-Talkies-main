import { adminCookie, adminRequestOrigin, changeAdminPassword, readAdminSession, signInAdmin, signOutAdmin } from "../../../../lib/portfolio-admin";

export const dynamic = "force-dynamic";

function navigate(path: string, cookie?: string) {
  const headers = new Headers({ Location: path, "Cache-Control": "no-store" });
  if (cookie !== undefined) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export async function POST(request: Request) {
  const origin = adminRequestOrigin(request);
  if (!origin) return new Response("Studio access is required.", { status: 403 });
  if (Number(request.headers.get("content-length")) > 8192) return new Response("Request too large.", { status: 413 });

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/x-www-form-urlencoded")) return new Response("Unsupported request format.", { status: 415 });

  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > 8192) return new Response("Request too large.", { status: 413 });
    const form = new URLSearchParams(rawBody);
    const field = (name: string) => form.get(name) ?? "";
    switch (field("action")) {
      case "login": {
        const result = await signInAdmin(field("username"), field("password"));
        return "token" in result && result.token ? navigate("/admin", adminCookie(result.token, origin)) : navigate(`/admin?notice=${result.error}`);
      }
      case "password": {
        const session = await readAdminSession();
        if (!session) return navigate("/admin?notice=signin");
        const result = await changeAdminPassword(session.account, field("current"), field("password"), field("confirm"));
        return "token" in result && result.token ? navigate("/admin?notice=changed", adminCookie(result.token, origin)) : navigate(`/admin?panel=password&notice=${result.error}`);
      }
      case "logout":
        await signOutAdmin();
        return navigate("/admin", adminCookie("", origin));
      default:
        return navigate("/admin");
    }
  } catch (error) {
    console.error("Portfolio auth request failed", error);
    return new Response("Authentication service unavailable.", { status: 500 });
  }
}
