import profile from "@/data/profile";

export const dynamic = "force-static";

export function GET() {
  // Contact details are already public on the site; nothing private is exposed here.
  return Response.json(profile);
}
