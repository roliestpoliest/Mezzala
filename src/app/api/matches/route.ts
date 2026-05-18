import { NextResponse } from "next/server";
import { getMatches } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(getMatches(), {
    headers: {
      "Cache-Control": "public, s-maxage=31536000, immutable",
    },
  });
}
