import { NextResponse } from "next/server";
import {
  createPreset,
  listPresets,
  PresetValidationError,
} from "@/lib/presets";

export const dynamic = "force-dynamic";

export async function GET() {
  const presets = listPresets();
  return NextResponse.json({ presets });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      shipSlug?: unknown;
      name?: unknown;
      note?: unknown;
      overrides?: unknown;
    };

    if (typeof body.shipSlug !== "string" || !body.shipSlug.trim()) {
      return NextResponse.json(
        { error: "Kapal wajib dipilih." },
        { status: 400 }
      );
    }

    const preset = createPreset({
      shipSlug: body.shipSlug.trim(),
      name: typeof body.name === "string" ? body.name : "",
      note: typeof body.note === "string" ? body.note : "",
      overrides:
        body.overrides && typeof body.overrides === "object"
          ? (body.overrides as Record<number, string>)
          : typeof body.overrides === "string"
            ? body.overrides
            : {},
    });

    return NextResponse.json({ preset }, { status: 201 });
  } catch (err) {
    if (err instanceof PresetValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Gagal menyimpan preset ke database." },
      { status: 500 }
    );
  }
}
