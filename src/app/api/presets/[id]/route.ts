import { NextResponse } from "next/server";
import {
  deletePreset,
  getPresetById,
  PresetValidationError,
  updatePreset,
} from "@/lib/presets";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = Number(id);
  const detail = getPresetById(parsed);
  if (!detail) {
    return NextResponse.json({ error: "Preset tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const parsed = Number(id);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return NextResponse.json({ error: "ID preset tidak valid." }, { status: 400 });
    }

    const body = (await request.json()) as {
      shipSlug?: unknown;
      name?: unknown;
      note?: unknown;
      overrides?: unknown;
    };

    const preset = updatePreset(parsed, {
      shipSlug: typeof body.shipSlug === "string" ? body.shipSlug : undefined,
      name: typeof body.name === "string" ? body.name : "",
      note: typeof body.note === "string" ? body.note : "",
      overrides:
        body.overrides && typeof body.overrides === "object"
          ? (body.overrides as Record<number, string>)
          : typeof body.overrides === "string"
            ? body.overrides
            : {},
    });

    return NextResponse.json({ preset });
  } catch (err) {
    if (err instanceof PresetValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Gagal memperbarui preset." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = Number(id);
  const result = deletePreset(parsed);
  if (!result.deleted) {
    return NextResponse.json({ error: "Preset tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
