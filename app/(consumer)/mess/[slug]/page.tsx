"use client";

import React from "react";

export default function MessPage({ params }: { params: { slug: string } }) {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Mess: {params.slug}</h1>
    </div>
  );
}