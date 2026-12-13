import { NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json(
        { error: "Live AI functionality is disabled in this portfolio version." },
        { status: 503 }
    );
}
