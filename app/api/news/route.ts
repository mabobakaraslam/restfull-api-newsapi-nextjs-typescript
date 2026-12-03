//File: news/route.ts located in app/api/

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 10;

  const apiKey = process.env.NEWS_API_KEY;
  const response = await fetch(
    `https://newsapi.org/v2/top-headlines?country=us` +
    `&page=${page}&pageSize=${pageSize}&apiKey=${apiKey}`
  );
  const data = await response.json();

  return NextResponse.json(data);
}